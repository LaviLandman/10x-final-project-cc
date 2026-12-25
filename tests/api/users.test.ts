// GET /api/users/:username and GET /api/users/:username/posts (specs/stage-2.md sections 4.3 and 4.4).

import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { assertError, assertPostShape, assertUserShape, isNewestFirst, start, type TestContext } from './helpers.ts';

let t: TestContext;

before(async () => {
  t = await start();
});

after(async () => {
  await t.finish();
});

test('profile: the user and stats counted from the rows', async () => {
  const reply = await t.api('GET', '/users/alex_ai');
  assert.equal(reply.status, 200);
  assert.deepEqual(Object.keys(reply.body).sort(), ['isFollowedByCurrentUser', 'stats', 'user']);
  assertUserShape(reply.body.user);
  const { id } = reply.body.user;
  assert.deepEqual(reply.body.stats, {
    postsCount: await t.db.post.count({ where: { authorId: id } }),
    likesReceived: await t.db.like.count({ where: { post: { authorId: id } } }),
    followersCount: await t.db.follow.count({ where: { followedId: id } }),
    followingCount: await t.db.follow.count({ where: { followerId: id } }),
  });
  assert.equal(reply.body.isFollowedByCurrentUser, false);
});

test('the username is matched without regard to letter case', async () => {
  const reply = await t.api('GET', '/users/ALEX_Ai');
  assert.equal(reply.status, 200);
  assert.equal(reply.body.user.username, 'alex_ai');
});

test('a user without an avatar has avatarUrl null', async () => {
  const user = await t.db.user.findFirst({ where: { avatarUrl: null } });
  assert.ok(user, 'the seed has users without an avatar');
  const reply = await t.api('GET', `/users/${user.username}`);
  assert.equal(reply.body.user.avatarUrl, null);
});

test('an unknown or impossible username is 404', async () => {
  for (const name of ['nobody_here_123', 'bad-name', 'x'.repeat(33), '%20', '%ZZ', '%E0%A4%A']) {
    assertError(await t.api('GET', `/users/${name}`), 404, 'NOT_FOUND', 'User not found.');
    assertError(await t.api('GET', `/users/${name}/posts`), 404, 'NOT_FOUND', 'User not found.');
  }
});

test('posts of a user: only theirs, newest first, in pages', async () => {
  const author = await t.db.post.groupBy({ by: ['authorId'], _count: { id: true }, orderBy: { _count: { id: 'desc' } }, take: 1 });
  const authorId = author[0]!.authorId;
  const total = author[0]!._count.id;
  const user = await t.db.user.findUnique({ where: { id: authorId } });
  assert.ok(user);
  const limit = Math.max(1, Math.ceil(total / 2)); // at least two pages when the user has two or more posts
  const seen: any[] = [];
  let cursor: string | null = null;
  do {
    const reply = await t.api('GET', `/users/${user.username}/posts?limit=${limit}${cursor ? `&cursor=${cursor}` : ''}`);
    assert.equal(reply.status, 200, reply.text);
    for (const post of reply.body.posts) assertPostShape(post);
    seen.push(...reply.body.posts);
    cursor = reply.body.nextCursor;
  } while (cursor);
  assert.equal(seen.length, total);
  assert.equal(new Set(seen.map((post) => post.id)).size, total);
  for (const post of seen) assert.equal(post.author.id, authorId);
  assert.ok(isNewestFirst(seen));
});

test('a user with no posts gets an empty list', async () => {
  const user = await t.db.user.findFirst({ where: { posts: { none: {} } } });
  if (!user) return; // every user has posts in this database
  const reply = await t.api('GET', `/users/${user.username}/posts`);
  assert.deepEqual(reply.body, { posts: [], nextCursor: null });
});

test('limit and cursor are checked as in GET /api/posts; an unknown user is 404 first', async () => {
  assertError(await t.api('GET', '/users/alex_ai/posts?limit=0'), 400, 'VALIDATION_ERROR', 'limit must be a whole number from 1 to 50.');
  assertError(await t.api('GET', '/users/alex_ai/posts?cursor=nope'), 400, 'VALIDATION_ERROR', 'cursor is not valid.');
  assertError(await t.api('GET', '/users/nobody_here_123/posts?limit=0'), 404, 'NOT_FOUND', 'User not found.');
});
