import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFile } from 'node:fs/promises';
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
    plugins: [retireDevelopmentWorker()],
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

function retireDevelopmentWorker() {
  return {
    name: 'retire-development-worker',
    async configureServer(server) {
      const worker = await readFile(new URL('./scripts/dev-service-worker.js', import.meta.url), 'utf8');
      server.middlewares.use((request, response, next) => {
        if (request.url?.split('?', 1)[0] !== '/service-worker.js') return next();
        response.setHeader('Content-Type', 'text/javascript; charset=utf-8');
        response.setHeader('Cache-Control', 'no-store');
        response.end(worker);
      });
    },
  };
}
