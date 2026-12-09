import { readFile, writeFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { siteOrigin } from '../src/data/published-pages.ts';
import {
  assertIndexablePage,
  commitPattern,
  fingerprintPattern,
  getCanonicalUrl,
  indexNowKeyPattern,
  productionBranch,
  readSearchPage,
  searchReleasePath,
} from './search-pages.mjs';

const siteHost = new URL(siteOrigin).hostname;
const indexNowEndpoint = 'https://api.indexnow.org/indexnow';
const redirects = new Set([301, 302, 303, 307, 308]);

if (import.meta.main) await submitProductionRelease();

async function submitProductionRelease() {
  const [previousFile, acceptedFile] = process.argv.slice(2);
  const { CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_PAGES_PROJECT, CLOUDFLARE_API_TOKEN, INDEXNOW_KEY } =
    process.env;
  if (
    !/^[a-f0-9]{32}$/i.test(CLOUDFLARE_ACCOUNT_ID ?? '') ||
    !/^[a-z0-9-]+$/.test(CLOUDFLARE_PAGES_PROJECT ?? '') ||
    !CLOUDFLARE_API_TOKEN ||
    !indexNowKeyPattern.test(INDEXNOW_KEY ?? '') ||
    !previousFile ||
    !acceptedFile
  ) {
    throw new Error(
      'Missing or invalid Cloudflare Pages or IndexNow configuration. See the README.',
    );
  }

  const api = `https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/pages/projects/${CLOUDFLARE_PAGES_PROJECT}`;
  const getDeployment = async () => {
    const response = await request(api, {
      headers: { Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}` },
    });
    if (!response.ok) throw new Error(`Cloudflare Pages API returned HTTP ${response.status}.`);
    const project = (await response.json()).result;
    if (!project?.domains?.includes(siteHost)) {
      throw new Error(`The Cloudflare Pages project does not list ${siteHost} as a custom domain.`);
    }
    return project.canonical_deployment;
  };
  const previous = await readPreviousRelease(previousFile);
  const current = await reconcileIndexNow({ previous, key: INDEXNOW_KEY, getDeployment });
  await writeFile(acceptedFile, `${JSON.stringify(current)}\n`);
}

export async function reconcileIndexNow({
  previous,
  key,
  getDeployment,
  send = request,
  wait = delay,
}) {
  const deployment = await getDeployment();
  const trigger = deployment?.deployment_trigger?.metadata;
  if (
    !deployment?.id ||
    deployment.environment !== 'production' ||
    deployment.is_skipped ||
    trigger?.branch !== productionBranch ||
    !commitPattern.test(trigger?.commit_hash ?? '') ||
    deployment.latest_stage?.name !== 'deploy' ||
    deployment.latest_stage.status !== 'success'
  ) {
    throw new Error('Cloudflare has no successful active production deployment for main.');
  }

  const current = await readLiveRelease(trigger.commit_hash, send, wait);
  const changed = findChangedPaths(previous, current);
  if (previous && !changed.length) {
    console.log('IndexNow: no meaningful changes since the last accepted release.');
    return previous;
  }

  const keyLocation = new URL(`/${key}.txt`, siteOrigin).href;
  const keyResponse = await send(keyLocation);
  if (
    keyResponse.status !== 200 ||
    !/^text\/plain\b/i.test(keyResponse.headers.get('content-type') ?? '') ||
    (await keyResponse.text()).trim() !== key
  ) {
    throw new Error('IndexNow verification file did not match the configured production key.');
  }

  const paths = previous ? changed : Object.keys(current.pages);
  const verified = await Promise.all(paths.map((path) => verifyChangedPage(path, current, send)));
  const urlList = verified.filter(Boolean);
  if ((await getDeployment())?.id !== deployment.id) {
    throw new Error(
      'Production changed during verification. Re-run against the current deployment.',
    );
  }
  if (!previous) {
    console.log(`IndexNow: verified ${urlList.length} canonical URLs as the initial baseline.`);
  } else if (urlList.length) {
    await notifyIndexNow({ host: siteHost, key, keyLocation, urlList }, send, wait);
  } else {
    console.log(
      'IndexNow: changed URLs now redirect or carry an intentional indexing restriction.',
    );
  }
  return current;
}

function findChangedPaths(previous, current) {
  const previousPages = previous?.pages ?? {};
  const paths = new Set([...Object.keys(previousPages), ...Object.keys(current.pages)]);
  return [...paths].filter(
    (path) => previousPages[path]?.fingerprint !== current.pages[path]?.fingerprint,
  );
}

async function readPreviousRelease(file) {
  const contents = await readFile(file, 'utf8').catch((error) => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  return contents === null ? null : validateRelease(JSON.parse(contents));
}

async function readLiveRelease(expectedCommit, send, wait) {
  const url = new URL(searchReleasePath, siteOrigin).href;
  for (const pause of [0, 1000, 3000, 8000, 15000]) {
    if (pause) await wait(pause);
    const response = await send(url);
    if (response.status !== 200) continue;
    const release = validateRelease(await response.json());
    if (release.commit === expectedCommit) return release;
  }
  throw new Error('The canonical domain is not serving the active Cloudflare Pages release.');
}

function validateRelease(release) {
  if (
    !commitPattern.test(release?.commit ?? '') ||
    !release.pages ||
    typeof release.pages !== 'object' ||
    Array.isArray(release.pages)
  ) {
    throw new Error('Invalid production search release.');
  }
  for (const [path, page] of Object.entries(release.pages)) {
    getCanonicalUrl(path);
    if (!fingerprintPattern.test(page?.fingerprint ?? '')) {
      throw new Error(`Invalid search fingerprint for ${path}`);
    }
  }
  return release;
}

async function verifyChangedPage(path, current, send) {
  const url = getCanonicalUrl(path);
  const response = await send(url);
  const published = current.pages[path];
  const isHtml = /^text\/html\b/i.test(response.headers.get('content-type') ?? '');
  if (!published && [404, 410].includes(response.status)) return url;
  if (!published && redirects.has(response.status)) return null;
  if (response.status !== 200 || !isHtml)
    throw new Error(`Unexpected HTTP ${response.status} for ${url}`);

  const page = readSearchPage(await response.text(), response.headers.get('x-robots-tag') ?? '');
  if (!published && /\b(?:noindex|none)\b/i.test(page.robots)) return null;
  assertIndexablePage(page, url);
  if (page.fingerprint !== published?.fingerprint) {
    throw new Error(`Live content does not match the search release for ${url}`);
  }
  return url;
}

async function notifyIndexNow(payload, send, wait) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const response = await send(indexNowEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload),
    });
    if ([200, 202].includes(response.status)) {
      console.log(`IndexNow: ${payload.urlList.length} URL(s) accepted (HTTP ${response.status}).`);
      return;
    }
    const retryAfter = response.headers.get('retry-after');
    const retryDelay = !retryAfter
      ? 5000 * (attempt + 1)
      : /^\d+$/.test(retryAfter)
        ? Number(retryAfter) * 1000
        : Math.max(0, Date.parse(retryAfter) - Date.now());
    if (
      response.status !== 429 ||
      attempt === 2 ||
      !Number.isFinite(retryDelay) ||
      retryDelay > 45000
    ) {
      throw new Error(`IndexNow returned HTTP ${response.status}. The prior receipt was retained.`);
    }
    await wait(retryDelay);
  }
}

function request(url, options) {
  return fetch(url, {
    cache: 'no-cache',
    redirect: 'manual',
    signal: AbortSignal.timeout(10000),
    ...options,
  });
}
