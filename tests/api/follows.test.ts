// Following and the personal feed (specs/stage-3.md section 4.8), and profile editing (section 4.4).

import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { assertError, assertPostShape, assertUserShape, isNewestFirst, ME_KEYS, start, TEST_PREFIX, type TestContext, type TestUser } from './helpers.ts';

let t: TestContext;
let reader: TestUser;
let writer: TestUser;
let other: TestUser;

before(async () => {
  t = await start();
  [reader, writer, other] = [await t.signUp(), await t.signUp(), await t.signUp()];
});

after(async () => {
  await t.finish();
});

const follow = (by: TestUser, who: TestUser) => by.api('PUT', `/users/${who.username}/follow`);
const unfollow = (by: TestUser, who: TestUser) => by.api('DELETE', `/users/${who.username}/follow`);
const rows = (by: TestUser, who: TestUser) => t.db.follow.count({ where: { followerId: by.id, followedId: who.id } });

describe('follow and unfollow', () => {
  test('a double follow leaves one row, also at the same moment; a double unfollow is no error', async () => {
    assert.deepEqual((await follow(reader, writer)).body, { followersCount: 1, isFollowedByCurrentUser: true });
    assert.deepEqual((await follow(reader, writer)).body, { followersCount: 1, isFollowedByCurrentUser: true });
    for (const reply of await Promise.all([follow(reader, other), follow(reader, other)])) assert.equal(reply.status, 200);
    assert.equal(await rows(reader, writer), 1);
    assert.equal(await rows(reader, other), 1);

    assert.deepEqual((await unfollow(reader, writer)).body, { followersCount: 0, isFollowedByCurrentUser: false });
    assert.deepEqual((await unfollow(reader, writer)).body, { followersCount: 0, isFollowedByCurrentUser: false });
    await unfollow(reader, other);
  });

  test('following yourself is refused by the server, and by the database itself', async () => {
    assertError(await follow(reader, reader), 400, 'VALIDATION_ERROR', 'You cannot follow yourself.');
    await assert.rejects(t.db.follow.create({ data: { followerId: reader.id, followedId: reader.id } }));
    assert.equal(await rows(reader, reader), 0);
  });

  test('an unknown user is 404; the username is matched without regard to letter case', async () => {
    assertError(await reader.api('PUT', '/users/nobody_here_123/follow'), 404, 'NOT_FOUND', 'User not found.');
    assertError(await reader.api('DELETE', '/users/%ZZ/follow'), 404, 'NOT_FOUND', 'User not found.');
    assert.equal((await reader.api('PUT', `/users/${writer.username.toUpperCase()}/follow`)).status, 200);
    await unfollow(reader, writer);
  });

  test('the profile shows the counts, and whether the reader follows; a visitor follows no one', async () => {
    await follow(reader, writer);
    const path = `/users/${writer.username}`;
    const mine = await reader.api('GET', path);
    assert.deepEqual([mine.body.stats.followersCount, mine.body.stats.followingCount, mine.body.isFollowedByCurrentUser], [1, 0, true]);
    assert.equal((await other.api('GET', path)).body.isFollowedByCurrentUser, false);
    assert.equal((await t.visitor('GET', path)).body.isFollowedByCurrentUser, false);
    assert.equal((await reader.api('GET', `/users/${reader.username}`)).body.stats.followingCount, 1);
    await unfollow(reader, writer);
  });
});

describe('GET /api/feed', () => {
  test('empty for someone who follows no one', async () => {
    assert.deepEqual((await reader.api('GET', '/feed')).body, { posts: [], nextCursor: null });
  });

  test('only the followed users, newest first, in pages; nothing after an unfollow', async () => {
    // 12 posts, two of them at the same time, so the pages are cut inside a tie and past the default 10.
    const at = Date.now() - 60_000;
    await t.db.post.createMany({
      data: Array.from({ length: 12 }, (_, i) => ({ authorId: writer.id, content: `${TEST_PREFIX} ${i}`, createdAt: new Date(at + Math.floor(i / 2) * 1000), updatedAt: new Date() })),
    });
    await other.api('POST', '/posts', { content: `${TEST_PREFIX} not followed` });
    await reader.api('POST', '/posts', { content: `${TEST_PREFIX} my own` });
    await follow(reader, writer);

    const first = await reader.api('GET', '/feed');
    assert.equal(first.body.posts.length, 10);
    const second = await reader.api('GET', `/feed?cursor=${first.body.nextCursor}`);
    assert.equal(second.body.nextCursor, null);
    const all = [...first.body.posts, ...second.body.posts];
    assert.equal(new Set(all.map((p) => p.id)).size, 12);
    assert.ok(isNewestFirst(all));
    for (const post of all) {
      assertPostShape(post);
      assert.equal(post.author.id, writer.id);
    }

    await unfollow(reader, writer);
    assert.deepEqual((await reader.api('GET', '/feed')).body.posts, []);
  });

  test('limit and cursor are checked', async () => {
    assertError(await reader.api('GET', '/feed?limit=0'), 400, 'VALIDATION_ERROR', 'limit must be a whole number from 1 to 50.');
    assertError(await reader.api('GET', '/feed?cursor=nope'), 400, 'VALIDATION_ERROR', 'cursor is not valid.');
  });
});

test('suggestions: up to 3, without the reader and those they follow, most posts first', async () => {
  const before = (await reader.api('GET', '/me/suggestions')).body.users;
  assert.equal(before.length, 3);
  const sizes: number[] = [];
  for (const user of before) {
    assertUserShape(user);
    assert.notEqual(user.id, reader.id);
    sizes.push(await t.db.post.count({ where: { authorId: user.id } }));
  }
  assert.deepEqual(sizes, sizes.toSorted((a, b) => b - a));
  await reader.api('PUT', `/users/${before[0].username}/follow`);
  const later = (await reader.api('GET', '/me/suggestions')).body.users;
  assert.ok(!later.some((u: { id: string }) => u.id === before[0].id));
  await reader.api('DELETE', `/users/${before[0].username}/follow`);
});

describe('PATCH /api/me', () => {
  test('changes only the given fields; the new name shows on posts and comments', async () => {
    const post = await writer.api('POST', '/posts', { content: `${TEST_PREFIX} named` });
    await writer.api('POST', `/posts/${post.body.id}/comments`, { content: 'x' });
    const reply = await writer.api('PATCH', '/me', { displayName: '  New Name  ', avatarUrl: 'https://example.com/a.png?x=1' });
    assert.equal(reply.status, 200, reply.text);
    assert.deepEqual(Object.keys(reply.body).sort(), ME_KEYS);
    assert.deepEqual([reply.body.displayName, reply.body.avatarUrl, reply.body.bio, reply.body.username], ['New Name', 'https://example.com/a.png?x=1', '', writer.username]);
    assert.equal((await t.visitor('GET', `/posts/${post.body.id}`)).body.author.displayName, 'New Name');
    assert.equal((await t.visitor('GET', `/posts/${post.body.id}/comments`)).body.comments[0].author.displayName, 'New Name');

    const next = await writer.api('PATCH', '/me', { bio: '  two\nlines  ', avatarUrl: null });
    assert.deepEqual([next.body.displayName, next.body.avatarUrl, next.body.bio], ['New Name', null, 'two\nlines']);
    assert.equal((await writer.api('PATCH', '/me', { bio: '' })).body.bio, '');
    assert.equal((await writer.api('PATCH', '/me', { bio: 'b'.repeat(300) })).status, 200);
  });

  test('every wrong value is refused, and nothing changes', async () => {
    const earlier = (await writer.api('GET', '/me')).body;
    const NAME = 'Name must be 1 to 80 characters.';
    const BIO = 'Description must be up to 300 characters.';
    const PICTURE = 'Picture must be a link that starts with https://.';
    const refused: [unknown, string][] = [
      [{}, 'Send displayName, bio or avatarUrl.'],
      [[], 'Request body must be a JSON object.'],
      [{ displayName: '  ' }, NAME],
      [{ displayName: 'x'.repeat(81) }, NAME],
      [{ displayName: 'a\u0000b' }, NAME],
      [{ displayName: null }, NAME],
      [{ bio: 'x'.repeat(301) }, BIO],
      [{ bio: 'a\u0000b' }, BIO],
      [{ bio: null }, BIO],
      ...['', 'http://example.com/a.png', 'javascript:alert(1)', 'data:image/png;base64,AAAA', 'https:example.com', 'https://', 'https://user:pass@example.com/a.png', 'https://user@example.com/a.png', 'https://example.com/a b', 'https://exa\nmple.com', ' https://example.com', `https://example.com/${'x'.repeat(481)}`, 5].map(
        (avatarUrl): [unknown, string] => [{ avatarUrl }, PICTURE],
      ),
      [{ username: 'new_name' }, 'Unknown field: username.'],
      [{ role: 'Admin' }, 'Unknown field: role.'],
      [{ email: 'a@example.com' }, 'Unknown field: email.'],
      [{ id: reader.id, bio: 'x' }, 'Unknown field: id.'],
      [{ displayName: 'Good Name', avatarUrl: 'nope' }, PICTURE],
    ];
    for (const [body, message] of refused) assertError(await writer.api('PATCH', '/me', body), 400, 'VALIDATION_ERROR', message);
    assert.deepEqual((await writer.api('GET', '/me')).body, earlier);
  });
});
