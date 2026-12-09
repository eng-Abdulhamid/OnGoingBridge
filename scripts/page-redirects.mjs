import { readFile } from 'node:fs/promises';

const pagePath = /^\/(?:[\w-]+(?:\/[\w-]+)*\/?)?$/;

export async function readPageRedirects() {
  const contents = await readFile(new URL('../public/_redirects', import.meta.url), 'utf8');
  const redirects = new Map();

  for (const line of contents.split(/\r?\n/)) {
    const [source, destination, status] = line.trim().split(/\s+/);
    if (status !== '301' || !pagePath.test(source) || !pagePath.test(destination)) continue;
    if (!redirects.has(source)) redirects.set(source, destination);
  }

  return redirects;
}
