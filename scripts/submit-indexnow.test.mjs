import assert from 'node:assert/strict';
import { test } from 'node:test';
import { siteOrigin } from '../src/data/published-pages.ts';
import { getCanonicalUrl, readSearchPage, searchReleasePath } from './search-pages.mjs';
import { reconcileIndexNow } from './submit-indexnow.mjs';

const key = 'test-indexnow-key';
const oldCommit = 'a'.repeat(40);
const currentCommit = 'b'.repeat(40);
const existingPath = '/AboutMe/';
const addedPath = '/Steps/';
const removedPath = '/Retired/';
const redirectedPath = '/Moved/';

test('records the first verified release without notifying IndexNow', async () => {
  const fixture = setUpRelease({ previous: null });
  assert.deepEqual(await reconcileIndexNow(fixture), fixture.current);
  assert.deepEqual(fixture.posts, []);
});

test('notifies only added, updated and deleted canonical URLs', async () => {
  const fixture = setUpRelease();
  assert.deepEqual(await reconcileIndexNow(fixture), fixture.current);
  assert.deepEqual(fixture.posts, [
    {
      host: new URL(siteOrigin).hostname,
      key,
      keyLocation: `${siteOrigin}/${key}.txt`,
      urlList: [existingPath, removedPath, addedPath].map(getCanonicalUrl),
    },
  ]);
});

test('skips duplicate notifications across identical redeployments', async () => {
  const fixture = setUpRelease();
  const previous = { ...fixture.current, commit: oldCommit };
  assert.deepEqual(await reconcileIndexNow({ ...fixture, previous }), previous);
  assert.deepEqual(fixture.posts, []);
});

test('rejects preview and failed deployments before requesting site pages', async () => {
  for (const deployment of [
    { environment: 'preview' },
    { latest_stage: { name: 'deploy', status: 'failure' } },
  ]) {
    const fixture = setUpRelease({ deployment });
    await assert.rejects(reconcileIndexNow(fixture), /no successful active production deployment/);
    assert.deepEqual(fixture.requests, []);
  }
});

test('requires the public key and matching live page content', async () => {
  const keyMismatch = setUpRelease({ publicKey: 'wrong-key' });
  await assert.rejects(reconcileIndexNow(keyMismatch), /verification file/);
  assert.deepEqual(keyMismatch.posts, []);

  const stalePage = setUpRelease({ stalePage: true });
  await assert.rejects(reconcileIndexNow(stalePage), /Live content does not match/);
  assert.deepEqual(stalePage.posts, []);
});

test('waits on rate limits and fails without accepting a rejected release', async () => {
  const limited = setUpRelease({ postStatuses: [429, 202] });
  assert.deepEqual(await reconcileIndexNow(limited), limited.current);
  assert.deepEqual(limited.waits, [1000]);

  const forbidden = setUpRelease({ postStatuses: [403] });
  await assert.rejects(reconcileIndexNow(forbidden), /HTTP 403/);
});

test('ignores layout wrappers and fingerprints visible copy and destination changes', () => {
  const original = readSearchPage(pageHtml(existingPath, '<p>Profile</p>')).fingerprint;
  const restyled = readSearchPage(
    pageHtml(existingPath, '<div class="profile"><p><span> Profile </span></p></div>'),
  ).fingerprint;
  const edited = readSearchPage(
    pageHtml(existingPath, '<p><a href="/Steps/">Profile</a></p>'),
  ).fingerprint;
  assert.equal(original, restyled);
  assert.notEqual(original, edited);
});

function setUpRelease({
  deployment,
  postStatuses = [202],
  publicKey = key,
  stalePage,
  ...options
} = {}) {
  const oldPage = pageHtml(existingPath, 'Old profile');
  const updatedPage = pageHtml(existingPath, 'Updated profile');
  const addedPage = pageHtml(addedPath, 'Client acquisition');
  const current = makeRelease(currentCommit, {
    [existingPath]: updatedPage,
    [addedPath]: addedPage,
  });
  const previous = makeRelease(oldCommit, {
    [existingPath]: oldPage,
    [removedPath]: pageHtml(removedPath, 'Deleted'),
    [redirectedPath]: pageHtml(redirectedPath, 'Moved'),
  });
  const posts = [];
  const requests = [];
  const waits = [];
  const send = async (url, request) => {
    requests.push(url);
    if (url === 'https://api.indexnow.org/indexnow') {
      assert.equal(request.method, 'POST');
      posts.push(JSON.parse(request.body));
      return new Response(null, { status: postStatuses.shift(), headers: { 'Retry-After': '1' } });
    }
    assert.equal(new URL(url).origin, siteOrigin);
    const { pathname } = new URL(url);
    if (pathname === searchReleasePath) return Response.json(current);
    if (pathname === `/${key}.txt`) return new Response(publicKey);
    if (pathname === removedPath) return new Response(null, { status: 404 });
    if (pathname === redirectedPath) return Response.redirect(getCanonicalUrl(existingPath), 301);
    const html = pathname === addedPath ? addedPage : stalePage ? oldPage : updatedPage;
    return new Response(html, { headers: { 'Content-Type': 'text/html' } });
  };
  return {
    previous,
    current,
    getDeployment: async () => ({
      id: 'test-deployment',
      environment: 'production',
      deployment_trigger: { metadata: { branch: 'main', commit_hash: currentCommit } },
      latest_stage: { name: 'deploy', status: 'success' },
      ...deployment,
    }),
    key,
    send,
    posts,
    requests,
    waits,
    wait: async (duration) => waits.push(duration),
    ...options,
  };
}

function makeRelease(commit, pages) {
  const fingerprints = Object.entries(pages).map(([path, html]) => [
    path,
    {
      fingerprint: readSearchPage(html).fingerprint,
    },
  ]);
  return { commit, pages: Object.fromEntries(fingerprints) };
}

function pageHtml(path, content) {
  return `<head><title>Test Page</title><meta name="description" content="A test page">
    <link rel="canonical" href="${getCanonicalUrl(path)}"></head><main>${content}</main>`;
}
