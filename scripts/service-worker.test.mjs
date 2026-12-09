import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const workerSource = await readFile(new URL('./service-worker.js', import.meta.url), 'utf8');
const devWorkerSource = await readFile(new URL('./dev-service-worker.js', import.meta.url), 'utf8');
const origin = 'https://ongoingbridge.test';
const releaseCache = 'co-translator-release-test';
const offlineResponses = {
  '/AboutMe/': 'previous profile',
  '/VoicesOfTranslators/': 'previous testimonial page',
  '/_astro/page.hash.css': 'cached stylesheet',
  '/icons/websiteicon.svg': 'previous icon',
};

test('online navigation and prefetch prefer the current HTML to an older snapshot', async () => {
  const worker = createWorker();

  for (const mode of ['navigate', 'same-origin']) {
    const response = await worker.request('/AboutMe/', { mode });
    assert.equal(await response.text(), 'latest response');
  }
  assert.deepEqual(
    worker.fetchCalls.map(({ options }) => options.cache),
    ['no-cache', 'no-cache'],
  );
});

test('online redirects and errors reach the browser without reverting to an offline page', async () => {
  const worker = createWorker((request) => {
    const url = new URL(request.url);
    if (url.pathname === '/') return Response.redirect(origin + '/ContactMe/', 302);
    return new Response('removed', { status: 404 });
  });

  const redirect = await worker.request('/');
  assert.equal(redirect.status, 302);
  assert.equal(redirect.headers.get('location'), origin + '/ContactMe/');
  const removed = await worker.request('/VoicesOfTranslators/');
  assert.equal(removed.status, 404);
  assert.equal(await removed.text(), 'removed');
});

test('a failed network request uses the verified snapshot and pins the offline page', async () => {
  const worker = createWorker(unavailable);
  const response = await worker.request('/AboutMe/', { resultingClientId: 'offline-tab' });

  assert.equal(await response.text(), 'previous profile');
  assert.equal(worker.snapshot.has('/.offline-client/offline-tab'), true);

  const redirect = await worker.request('/');
  assert.equal(redirect.status, 301);
  assert.equal(redirect.headers.get('location'), origin + '/AboutMe/');

  for (const path of ['/unknown/', '/AboutMe/?fresh=1']) {
    const fallback = await worker.request(path);
    assert.equal(fallback.status, 503);
  }
});

test('mutable assets use current content unless the requesting page was pinned offline', async () => {
  let isNetworkAvailable = false;
  const worker = createWorker(() => {
    if (!isNetworkAvailable) return unavailable();
    return new Response('current icon');
  });
  await worker.request('/AboutMe/', { resultingClientId: 'offline-tab' });
  isNetworkAvailable = true;

  const liveIcon = await worker.request('/icons/websiteicon.svg', { mode: 'no-cors' });
  assert.equal(await liveIcon.text(), 'current icon');
  const pinnedIcon = await worker.request('/icons/websiteicon.svg', {
    mode: 'no-cors',
    clientId: 'offline-tab',
  });
  assert.equal(await pinnedIcon.text(), 'previous icon');
});

test('fingerprinted assets can come directly from the verified cache', async () => {
  const worker = createWorker();
  const style = await worker.request('/_astro/page.hash.css', { mode: 'same-origin' });

  assert.equal(await style.text(), 'cached stylesheet');
  assert.equal(worker.fetchCalls.length, 0);
});

test('the development worker replaces itself without intercepting requests or clearing storage', async () => {
  const handlers = new Map();
  const lifecycle = [];
  runInNewContext(devWorkerSource, {
    self: {
      addEventListener: (type, handler) => handlers.set(type, handler),
      skipWaiting: async () => {
        lifecycle.push('skip waiting');
      },
      registration: {
        unregister: async () => {
          lifecycle.push('unregister');
        },
      },
    },
  });

  assert.deepEqual([...handlers.keys()], ['install', 'activate']);
  for (const handler of handlers.values()) {
    let pending;
    handler({
      waitUntil: (promise) => {
        pending = promise;
      },
    });
    await pending;
  }
  assert.deepEqual(lifecycle, ['skip waiting', 'unregister']);
});

function createWorker(network = () => new Response('latest response')) {
  const handlers = new Map();
  const fetchCalls = [];
  const snapshot = new Map(
    Object.entries(offlineResponses).map(([path, body]) => [path, new Response(body)]),
  );
  const match = async (path) => snapshot.get(path)?.clone();
  runInNewContext(workerSource, {
    URL,
    Response,
    fetch: async (request, options) => {
      fetchCalls.push({ request, options });
      return network(request);
    },
    caches: {
      keys: async () => [releaseCache],
      match,
      open: async () => ({
        match,
        put: async (path, response) => {
          snapshot.set(path, response);
        },
      }),
    },
    self: {
      location: { origin },
      addEventListener: (type, handler) => handlers.set(type, handler),
    },
    release: {
      version: 'test',
      siteName: 'OnGoingBridge',
      homePath: '/AboutMe/',
      redirects: [['/', '/AboutMe/']],
      entries: Object.keys(offlineResponses).map((path) => [path, 'hash']),
    },
  });

  return { request, fetchCalls, snapshot };

  function request(path, { mode = 'navigate', clientId = '', resultingClientId = '' } = {}) {
    let pending;
    handlers.get('fetch')({
      request: { method: 'GET', url: origin + path, mode, headers: new Headers() },
      resultingClientId,
      clientId,
      respondWith: (promise) => {
        pending = promise;
      },
    });
    return pending;
  }
}

function unavailable() {
  throw new TypeError('Network unavailable');
}
