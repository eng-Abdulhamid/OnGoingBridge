import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readPageRedirects } from './page-redirects.mjs';
import { siteName } from '../src/data/published-pages.ts';

const output = new URL('../dist/', import.meta.url);
const worker = await readFile(new URL('./service-worker.js', import.meta.url), 'utf8');
const assetDirectory = /^(?:_astro|fonts|icons)\//;
const assetExtension = /\.(?:avif|css|gif|ico|jpe?g|js|mjs|otf|png|svg|ttf|webp|woff2?)$/i;
const pdfRuntime = /^_astro\/(?:pdf|pdf_viewer|pdf\.worker\.min)\.[\w-]+\.(?:css|js|mjs)$/;
const certificatePreview = /^_astro\/certificate-/;
const maximumBytes = 24 * 1024 * 1024;
const redirects = await readPageRedirects();
const homePath = redirects.get('/') ?? '/';

const files = (await readdir(output, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile())
  .map((entry) => pathToFileURL(join(entry.parentPath, entry.name)).href.slice(output.href.length))
  .filter((file) => file !== 'index.html' || !redirects.has('/'))
  .filter((file) => !pdfRuntime.test(file) && !certificatePreview.test(file))
  .filter((file) => /(?:^|\/)index\.html$/.test(file) || file === '404.html' ||
    (assetDirectory.test(file) && assetExtension.test(file)))
  .sort();
const resources = await Promise.all(files.map(describeResource));
const bytes = resources.reduce((total, resource) => total + resource.bytes, 0);
const resourcePaths = new Set(resources.map(({ path }) => path));
if (!resourcePaths.has(homePath) || !resourcePaths.has('/404') || bytes > maximumBytes) {
  throw new Error(`Invalid offline snapshot: ${resources.length} files, ${bytes} bytes`);
}

for (const destination of redirects.values()) {
  if (!resourcePaths.has(destination)) throw new Error(`Missing offline redirect target: ${destination}`);
}

const manifest = {
  siteName,
  entries: resources.map(({ path, digest }) => [path, digest]),
  redirects: [...redirects],
  homePath,
};
const version = digestBytes(worker + JSON.stringify(manifest)).slice(0, 24);
await writeFile(new URL('service-worker.js', output),
  `const release = ${JSON.stringify({ version, ...manifest })};\n${worker}`);
console.log(`Offline snapshot ${version}: ${resources.length} files, ${(bytes / 1024 ** 2).toFixed(1)} MiB`);

async function describeResource(file) {
  const content = await readFile(new URL(file, output));
  const path = file === '404.html' ? '/404' : '/' + file.replace(/index\.html$/, '');
  return { path, digest: digestBytes(content), bytes: content.length };
}

function digestBytes(content) {
  return createHash('sha256').update(content).digest('hex');
}
