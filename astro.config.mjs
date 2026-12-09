import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readPageRedirects } from './scripts/page-redirects.mjs';
import { publishedPages, siteOrigin } from './src/data/published-pages.ts';

const homeRedirect = (await readPageRedirects()).get('/');
const pageDates = new Map(
  Object.values(publishedPages).map(({ href, contentUpdatedOn }) => [href, contentUpdatedOn]),
);

export default defineConfig({
  site: siteOrigin,
  output: 'static',
  prefetch: true,
  outDir: './dist',

  redirects: homeRedirect ? { '/': { status: 301, destination: homeRedirect } } : undefined,

  vite: {
    optimizeDeps: {
      include: ['three'],
    },
  },

  integrations: [
    sitemap({
      filter: (url) => pageDates.has(new URL(url).pathname),
      serialize: (entry) => ({ ...entry, lastmod: pageDates.get(new URL(entry.url).pathname) }),
    }),
  ],
});
