import { readFile, writeFile } from 'node:fs/promises';
import { publishedPages, siteOrigin } from '../src/data/published-pages.ts';
import { readPageRedirects } from './page-redirects.mjs';
import {
  assertIndexablePage,
  commitPattern,
  getCanonicalUrl,
  indexNowKeyPattern,
  productionBranch,
  readSearchPage,
  searchReleasePath,
} from './search-pages.mjs';

const output = new URL('../dist/', import.meta.url);

await buildSearchRelease();

async function buildSearchRelease() {
  const redirects = await readPageRedirects();
  const pages = await Promise.all(
    Object.values(publishedPages).map(async ({ href, contentUpdatedOn }) => {
      const url = getCanonicalUrl(href);
      if (redirects.has(href)) throw new Error(`Sitemap URL is a redirect: ${url}`);
      assertContentDate(contentUpdatedOn, url);
      const html = await readFile(new URL(`.${href}index.html`, output), 'utf8');
      const page = readSearchPage(html);
      assertIndexablePage(page, url);
      return [href, { fingerprint: page.fingerprint, lastmod: contentUpdatedOn }];
    }),
  );
  await verifySitemap(pages);

  const commit = process.env.CF_PAGES_COMMIT_SHA;
  if (commit && !commitPattern.test(commit))
    throw new Error('Invalid Cloudflare Pages commit SHA.');
  const release = { commit: commit ?? null, pages: Object.fromEntries(pages) };
  await writeFile(new URL(`.${searchReleasePath}`, output), `${JSON.stringify(release)}\n`);
  await writeIndexNowKey();
}

function assertContentDate(date, url) {
  const parsed = new Date(date);
  if (
    !Number.isFinite(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== date ||
    parsed.getTime() > Date.now()
  ) {
    throw new Error(`Invalid content update date for ${url}: ${date}`);
  }
}

async function verifySitemap(pages) {
  const contents = await readFile(new URL('sitemap-index.xml', output), 'utf8');
  const files = [...contents.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    ([, location]) => new URL(location),
  );
  const expected = new Map(
    pages.map(([path, { lastmod }]) => [getCanonicalUrl(path), new Date(lastmod).toISOString()]),
  );
  for (const file of files) {
    if (file.origin !== siteOrigin || !/^\/sitemap-\d+\.xml$/.test(file.pathname)) {
      throw new Error(`Invalid sitemap file: ${file.href}`);
    }
    const sitemap = await readFile(new URL(`.${file.pathname}`, output), 'utf8');
    const entries = [
      ...sitemap.matchAll(/<url><loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod><\/url>/g),
    ];
    if (entries.length !== [...sitemap.matchAll(/<url>/g)].length) {
      throw new Error(`Unexpected sitemap entry in ${file.pathname}`);
    }
    for (const [, url, date] of entries) {
      if (date !== expected.get(url)) throw new Error(`Unexpected sitemap URL or lastmod: ${url}`);
      expected.delete(url);
    }
  }
  if (expected.size) throw new Error(`Sitemap is missing ${[...expected.keys()].join(', ')}`);
}

async function writeIndexNowKey() {
  const key = process.env.INDEXNOW_KEY;
  if (process.env.CF_PAGES_BRANCH !== productionBranch || !key) return;
  if (!indexNowKeyPattern.test(key)) throw new Error('Invalid IndexNow key format.');
  await writeFile(new URL(`${key}.txt`, output), `${key}\n`);
}
