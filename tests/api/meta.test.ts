// GET /api/health, GET /api/me, GET /api/tags, unknown addresses and the common headers.

import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { assertError, ME_KEYS, start, type TestContext } from './helpers.ts';

let t: TestContext;

before(async () => {
  t = await start();
});

after(async () => {
  await t.finish();
});

test('GET /api/health answers 200 ok when the database answers', async () => {
  const reply = await t.api('GET', '/health');
  assert.equal(reply.status, 200);
  assert.deepEqual(reply.body, { status: 'ok' });
});

test('GET /api/me is the signed-in user, with the email field; a visitor gets 401', async () => {
  const reply = await t.api('GET', '/me');
  assert.equal(reply.status, 200);
  assert.deepEqual(Object.keys(reply.body).sort(), ME_KEYS);
  assert.equal(reply.body.id, t.currentUserId);
  assertError(await t.visitor('GET', '/me'), 401, 'UNAUTHENTICATED', 'Sign in to do this.');
});

test('GET /api/tags counts every tag in use, ordered by the newest post that has it', async () => {
  const reply = await t.api('GET', '/tags');
  assert.equal(reply.status, 200);
  const posts = await t.db.post.findMany({ select: { tags: true }, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }] });
  const expected = new Map<string, number>();
  for (const post of posts) for (const tag of new Set(post.tags)) expected.set(tag, (expected.get(tag) ?? 0) + 1);
  assert.equal(reply.body.total, posts.length);
  assert.deepEqual(reply.body.tags, [...expected].map(([name, count]) => ({ name, count })));
});

test('every response has Cache-Control no-store, nosniff, and no X-Powered-By', async () => {
  for (const path of ['/health', '/posts', '/nothing-here']) {
    const reply = await t.api('GET', path);
    assert.equal(reply.headers.get('cache-control'), 'no-store', path);
    assert.equal(reply.headers.get('x-content-type-options'), 'nosniff', path);
    assert.equal(reply.headers.get('x-powered-by'), null, path);
    assert.match(reply.headers.get('content-type') ?? '', /^application\/json/, path);
  }
});

test('an unknown address answers 404 NOT_FOUND', async () => {
  assertError(await t.api('GET', '/nothing-here'), 404, 'NOT_FOUND', 'Unknown API address.');
  assertError(await t.api('POST', '/health', {}), 404, 'NOT_FOUND', 'Unknown API address.');
  const outside = await fetch(t.base.replace(/\/api$/, '/index.html'));
  assert.equal(outside.status, 404);
  assert.equal(((await outside.json()) as { error: { code: string } }).error.code, 'NOT_FOUND');
});
