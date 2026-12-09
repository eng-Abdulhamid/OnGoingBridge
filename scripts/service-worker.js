const cachePrefix = 'co-translator-release-';
const cacheName = cachePrefix + release.version;
const entries = new Map(release.entries);
const redirects = new Map(release.redirects);
const catalogKey = '/.offline-catalog';
const clientPrefix = '/.offline-client/';
const normalCheckInterval = 60_000;
const reconnectCheckInterval = 5_000;
const pinGracePeriod = 120_000;
let maintenance;
let snapshot;
let lastCheck = -Infinity;

self.addEventListener('install', (event) => {
  event.waitUntil(prepareSnapshot().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(activateRelease());
});

self.addEventListener('message', (event) => {
  if (!['check-release', 'reconnected'].includes(event.data)) return;
  event.waitUntil(checkForRelease(event.data === 'reconnected'));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin ||
      request.headers.has('Authorization') || request.headers.has('Range')) return;

  if (request.mode === 'navigate' || (!url.search && entries.has(getPagePath(url.pathname)))) {
    event.respondWith(navigate(request, url, event.resultingClientId));
  } else if (!url.search && isAssetPath(url.pathname)) {
    event.respondWith(serveAsset(request, url.pathname, event.clientId));
  }
});

async function navigate(request, url, clientId) {
  if (!url.search && isAssetPath(url.pathname)) {
    return serveAsset(request, url.pathname, '').catch(offlinePage);
  }
  try {
    return await fetch(request, { cache: 'no-cache' });
  } catch {}
  if (url.search) return offlinePage();
  const fallback = await readOfflineNavigation(request, url, clientId).catch(() => null);
  return fallback ?? offlinePage();
}

async function readOfflineNavigation(request, url, clientId) {
  const destination = redirects.get(url.pathname);
  if (request.mode === 'navigate' && destination) {
    return Response.redirect(new URL(destination, url), 301);
  }

  const path = getPagePath(url.pathname);
  if (!entries.has(path) || !isPage(path)) return null;
  const cache = await caches.open(cacheName);
  const response = await cache.match(path);
  if (response && clientId) await pinSnapshot(cache, clientId);
  return response;
}

async function serveAsset(request, path, clientId) {
  if (path.startsWith('/_astro/')) {
    const response = await readImmutableAsset(path).catch(() => null);
    return response ?? fetch(request);
  }

  const pinned = await readPinnedAsset(path, clientId).catch(() => null);
  if (pinned) return pinned;

  try {
    return await fetch(request);
  } catch (error) {
    const response = await caches.match(path, { cacheName }).catch(() => null);
    if (response) return response;
    throw error;
  }
}

function getPagePath(path) {
  if (['/404', '/404.html', '/404/'].includes(path)) return '/404';
  const directory = path.replace(/\/index\.html$/, '/');
  return directory.endsWith('/') ? directory : directory + '/';
}

function isPage(path) {
  return path.endsWith('/') || path === '/404';
}

function isAssetPath(path) {
  return (entries.has(path) && !isPage(path)) || path.startsWith('/_astro/');
}

async function pinSnapshot(cache, clientId) {
  const pin = new Response(null, { headers: { 'X-Pinned-At': String(Date.now()) } });
  await cache.put(clientPrefix + clientId, pin).catch(() => {});
}

async function readImmutableAsset(path) {
  const response = await caches.match(path, { cacheName });
  if (response) return response;
  for (const name of await getReleaseCaches()) {
    if (name === cacheName) continue;
    const cached = await caches.match(path, { cacheName: name });
    if (cached) return cached;
  }
  return null;
}

async function readPinnedAsset(path, clientId) {
  if (!clientId) return null;
  for (const name of await getReleaseCaches()) {
    if (!await caches.match(clientPrefix + clientId, { cacheName: name })) continue;
    return caches.match(path, { cacheName: name });
  }
  return null;
}

async function checkForRelease(isReconnect) {
  const interval = isReconnect ? reconnectCheckInterval : normalCheckInterval;
  if (maintenance) return maintenance;
  if (Date.now() - lastCheck < interval) {
    const catalog = await caches.match(catalogKey, { cacheName }).catch(() => null);
    if (catalog || maintenance) return maintenance;
  }
  lastCheck = Date.now();
  maintenance = refreshRelease().finally(() => { maintenance = undefined; });
  return maintenance;
}

async function refreshRelease() {
  await self.registration.update().catch(() => {});
  if (self.registration.installing || self.registration.waiting ||
      self.registration.active?.state !== 'activated') return;
  try {
    if (!await caches.match(catalogKey, { cacheName })) await prepareSnapshot();
    await removeDeadPins(await caches.open(cacheName), await getLivePins());
  } catch {}
}

function prepareSnapshot() {
  snapshot ??= writeSnapshot().finally(() => { snapshot = undefined; });
  return snapshot;
}

async function writeSnapshot() {
  const destination = await caches.open(cacheName);
  if (await destination.match(catalogKey)) return;
  try {
    const previous = await readPreviousSnapshots();
    const queue = release.entries.values();
    const tasks = Array.from({ length: 4 }, () => storeResources(queue, destination, previous));
    const results = await Promise.allSettled(tasks);
    const failure = results.find((result) => result.status === 'rejected');
    if (failure) throw failure.reason;
    await destination.put(catalogKey, new Response(JSON.stringify(release.entries)));
  } catch (error) {
    await caches.delete(cacheName).catch(() => {});
    throw error;
  }
}

async function readPreviousSnapshots() {
  const previous = [];
  for (const name of await getReleaseCaches()) {
    if (name === cacheName) continue;
    const cache = await caches.open(name);
    const catalog = await cache.match(catalogKey);
    if (catalog) previous.push({ cache, entries: new Map(await catalog.json()) });
  }
  return previous;
}

async function storeResources(queue, destination, previous) {
  for (const [path, digest] of queue) {
    const reusable = previous.find((snapshot) => snapshot.entries.get(path) === digest);
    const cached = await reusable?.cache.match(path);
    await destination.put(path, cached ?? await fetchVerified(path, digest));
  }
}

async function fetchVerified(path, digest) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60_000);
  try {
    const response = await fetch(path, {
      cache: path.startsWith('/_astro/') ? 'default' : 'no-cache',
      credentials: 'omit',
      priority: 'low',
      redirect: 'error',
      signal: controller.signal,
    });
    const cacheControl = response.headers.get('Cache-Control') ?? '';
    const vary = response.headers.get('Vary') ?? '';
    if ((!response.ok && !(path === '/404' && response.status === 404)) ||
        /\b(?:private|no-store)\b/i.test(cacheControl) ||
        /(?:^|,)\s*(?:\*|cookie|authorization)\s*(?:,|$)/i.test(vary)) {
      throw new Error(`Offline resource unavailable: ${path} (${response.status})`);
    }
    const content = await response.clone().arrayBuffer();
    const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', content));
    const actual = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
    if (actual !== digest) throw new Error(`Offline resource differs from release: ${path}`);
    return response;
  } finally {
    clearTimeout(timeout);
  }
}

async function getReleaseCaches() {
  return (await caches.keys()).filter((name) => name.startsWith(cachePrefix)).reverse();
}

async function activateRelease() {
  const names = (await getReleaseCaches()).filter((name) => name !== cacheName);
  try {
    if (names.length) await pruneSnapshots(names);
    else await pinInitialPages();
  } catch {}
  await self.clients.claim();
}

async function pinInitialPages() {
  const cache = await caches.open(cacheName);
  const clients = await self.clients.matchAll({ includeUncontrolled: true });
  await Promise.all(clients.filter(({ url }) => {
    const page = new URL(url);
    return !page.search && entries.has(getPagePath(page.pathname));
  }).map(({ id }) => pinSnapshot(cache, id)));
}

async function pruneSnapshots(names) {
  const livePins = await getLivePins();
  let hasPrevious = false;
  for (const name of names) {
    const cache = await caches.open(name);
    const isPinned = await removeDeadPins(cache, livePins, 0);
    const isComplete = await cache.match(catalogKey);
    if (!isPinned && (hasPrevious || !isComplete)) {
      await caches.delete(name);
    }
    if (isComplete) hasPrevious = true;
  }
}

async function getLivePins() {
  const clients = await self.clients.matchAll({ includeUncontrolled: true });
  return new Set(clients.map(({ id }) => self.location.origin + clientPrefix + id));
}

async function removeDeadPins(cache, livePins, gracePeriod = pinGracePeriod) {
  let hasLivePins = false;
  for (const key of await cache.keys()) {
    if (!new URL(key.url).pathname.startsWith(clientPrefix)) continue;
    const pin = await cache.match(key);
    const created = Number(pin?.headers.get('X-Pinned-At'));
    if (livePins.has(key.url) || Date.now() - created < gracePeriod) hasLivePins = true;
    else await cache.delete(key);
  }
  return hasLivePins;
}

function offlinePage() {
  return new Response(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Page unavailable offline | ${release.siteName}</title>
<style>
:root { color-scheme: dark; }
body { margin: 2rem auto; max-width: 40rem; padding: 0 1rem; font: 1rem/1.6 system-ui, sans-serif; color: #ffffff; background: #000000; overflow-wrap: anywhere; }
a { color: inherit; }
a:is(:hover, :focus-visible) { color: color-mix(in srgb, #ff6b35 88%, #000000); }
</style>
</head>
<body>
<main><h1>Page unavailable offline</h1>
<p>Reconnect to the internet and reload this page, or return to the home page.</p>
<p><a href="${release.homePath}">Go to the home page</a></p></main>
</body>
</html>`, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Retry-After': '60' } });
}
