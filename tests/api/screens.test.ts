// What the sign-in screens and their checks rely on: the check of the return address
// (specs/stage-3.md section 4.7) and npm run test:remove-user (section 4.11).

import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { safeNext, signInAddress } from '../../src/router/nextAddress.ts';
import { newSignUp, start, TEST_PREFIX, type TestContext } from './helpers.ts';
import { removeReviewUser } from './remove-user.ts';

const ORIGIN = 'http://localhost:3000';
let t: TestContext;

before(async () => {
  t = await start();
});

after(async () => {
  await t.finish();
});

test('next: an address inside the app is kept', () => {
  for (const next of ['/posts/p1', '/?tag=ai', '/profile/alex_ai?a=//evil.example#x', '/%2F/evil.example']) {
    assert.equal(safeNext(next, ORIGIN), next);
  }
});

test('next: anything else leads to the feed', () => {
  const bad = [
    null, '', '//evil.example', '///evil.example', '/\t/evil.example', '/\n/evil.example', '/\\evil.example', '\\\\evil.example',
    '/.//evil.example', '/x/..//evil.example', '/%2e//evil.example', '/.\\/evil.example', 'https://evil.example', 'https:evil.example',
    'http://localhost:3000@evil.example/', 'http://localhost:3000//evil.example', 'javascript:alert(1)', 'data:text/html,x',
    'blob:http://localhost:3000/x', 'http://[', '/auth/login', '/auth/register/', '/AUTH/Login?next=/x',
  ];
  for (const next of bad) assert.equal(safeNext(next, ORIGIN), '/', String(next));
});

test('the sign-in address carries the current screen, and keeps next between the two pages', () => {
  assert.equal(signInAddress('login', '/', ''), '/auth/login');
  assert.equal(signInAddress('login', '/posts/p1', '?a=1'), '/auth/login?next=%2Fposts%2Fp1%3Fa%3D1');
  assert.equal(signInAddress('register', '/auth/login', '?next=%2Fposts%2Fp1'), '/auth/register?next=%2Fposts%2Fp1');
  assert.equal(signInAddress('register', '/auth/login', ''), '/auth/register');
});

test('test:remove-user deletes a review user with everything they made, and refuses everyone else', async () => {
  const review = newSignUp().username.replace('apitest_', 'review_');
  const user = await t.signUp({ username: review });
  const post = await user.api('POST', '/posts', { content: `${TEST_PREFIX} review` });
  await user.api('POST', `/posts/${post.body.id}/comments`, { content: 'x' });
  await user.api('PUT', `/posts/${post.body.id}/like`);
  await user.api('PUT', '/posts/p1/like');
  const other = await t.signUp();
  const outside = await t.signUp({ username: `${review}_2`, email: `${review}@example.org` });

  for (const name of ['', 'alex_ai', other.username, outside.username, `${review}_3`, review.toUpperCase()]) {
    assert.ok(await removeReviewUser(t.db, name), name);
  }
  assert.equal(await t.db.user.count({ where: { id: { in: [user.id, other.id, outside.id] } } }), 3);
  assert.equal(await removeReviewUser(t.db, review), null);
  assert.equal(await t.db.user.count({ where: { id: user.id } }), 0);
  assert.equal(await t.db.post.count({ where: { id: post.body.id } }), 0);
  assert.equal(await t.db.like.count({ where: { userId: user.id } }), 0);
});
