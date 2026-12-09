import { createHash } from 'node:crypto';
import { parse } from 'parse5';
import { siteOrigin } from '../src/data/published-pages.ts';

export const searchReleasePath = '/search-release.json';
export const productionBranch = 'main';
export const indexNowKeyPattern = /^[a-zA-Z0-9-]{8,128}$/;
export const commitPattern = /^[a-f0-9]{40}$/;
export const fingerprintPattern = /^[a-f0-9]{64}$/;

const robotsNames = new Set(['robots', 'bingbot', 'googlebot']);
const contentMetaNames = new Set(['description', 'og:image', 'og:image:alt']);
const contentAttributes = new Set(['alt', 'href', 'src']);
const ignoredElements = new Set(['script', 'style', 'template', 'svg', 'canvas', 'dialog']);
const presentationalElements = new Set(['div', 'span', 'picture']);

export function readSearchPage(html, robotsHeader = '') {
  const document = parse(html).childNodes.find(({ tagName }) => tagName === 'html');
  const head = document.childNodes.find(({ tagName }) => tagName === 'head');
  const main = findElement(document, 'main');
  const title = head.childNodes.find(({ tagName }) => tagName === 'title');
  const canonical = head.childNodes
    .filter((node) => node.tagName === 'link' && attribute(node, 'rel') === 'canonical')
    .map((node) => attribute(node, 'href'));
  const metadata = readMetadata(head);
  const description = metadata.description;
  const robots = [...metadata.robots, robotsHeader].join(', ');
  const structuredData = head.childNodes
    .filter(
      (node) => node.tagName === 'script' && attribute(node, 'type') === 'application/ld+json',
    )
    .map((node) => JSON.parse(node.childNodes[0]?.value ?? 'null'));
  const fingerprint = createHash('sha256')
    .update(
      JSON.stringify([
        compactContent(title),
        description,
        sourceAsset(metadata['og:image']),
        metadata['og:image:alt'],
        structuredData.map(normaliseSchemaAssets),
        compactContent(main),
      ]),
    )
    .digest('hex');

  return { canonical, hasContent: Boolean(title && description && main), robots, fingerprint };
}

export function assertIndexablePage(page, url) {
  if (!page.hasContent || page.canonical.length !== 1 || page.canonical[0] !== url) {
    throw new Error(`Missing search content or invalid canonical URL for ${url}`);
  }
  if (/\b(?:noindex|none|noarchive|nocache|nosnippet|max-snippet:\s*0)\b/i.test(page.robots)) {
    throw new Error(`Unexpected search or snippet restriction on ${url}`);
  }
}

export function isCanonicalPath(path) {
  return /^\/(?:[\w-]+\/)+$/.test(path);
}

export function getCanonicalUrl(path) {
  if (!isCanonicalPath(path)) throw new Error(`Invalid canonical path: ${path}`);
  return new URL(path, siteOrigin).href;
}

function readMetadata(head) {
  const metadata = { robots: [] };
  for (const node of head.childNodes.filter(({ tagName }) => tagName === 'meta')) {
    const name = (attribute(node, 'name') || attribute(node, 'property')).toLowerCase();
    const content = attribute(node, 'content');
    if (robotsNames.has(name)) metadata.robots.push(content);
    if (contentMetaNames.has(name)) metadata[name] = content;
  }
  return metadata;
}

function compactContent(node) {
  if (!node || ignoredElements.has(node.tagName)) return [];
  if (node.nodeName === '#text') {
    const text = node.value.replace(/\s+/g, ' ').trim();
    return text ? [text] : [];
  }
  if (!node.tagName || node.attrs.some(({ name }) => name === 'hidden')) return [];
  const children = node.childNodes.flatMap(compactContent);
  if (presentationalElements.has(node.tagName)) return children;
  const attributes = node.attrs
    .filter(({ name }) => contentAttributes.has(name))
    .map(({ name, value }) => [name, sourceAsset(value)])
    .sort(([first], [second]) => first.localeCompare(second));
  return [[node.tagName, attributes, children]];
}

function normaliseSchemaAssets(value) {
  if (typeof value === 'string') return sourceAsset(value);
  if (Array.isArray(value)) return value.map(normaliseSchemaAssets);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, field]) => [key, normaliseSchemaAssets(field)]),
  );
}

function sourceAsset(value) {
  return value?.replace(/(\/_astro\/[^/]+\.[\w-]+)_[\w]+(?=\.[\w]+$)/, '$1');
}

function findElement(node, tagName) {
  if (node.tagName === tagName) return node;
  for (const child of node.childNodes ?? []) {
    const found = findElement(child, tagName);
    if (found) return found;
  }
}

function attribute(node, name) {
  return node.attrs.find((item) => item.name === name)?.value ?? '';
}
