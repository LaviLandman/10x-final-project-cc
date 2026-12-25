// The posts endpoints (specs/stage-2.md sections 4.3, 4.4 and 4.6) and the cascade of section 4.2.

import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import {
  TEST_PREFIX,
  assertError,
  assertPostShape,
  isNewestFirst,
  start,
  type TestContext,
} from './helpers.ts';

let t: TestContext;

before(async () => {
  t = await start();
});

after(async () => {
  await t.finish();
});

const POST_TEXT = 'Post text must be 1 to 2000 characters.';
const TAGS_TEXT = 'Tags must be up to 6 words of 1 to 24 letters or digits, without duplicates.';
const LIMIT_TEXT = 'limit must be a whole number from 1 to 50.';

/** A post by another (seeded) user, for the 403 checks. */
async function othersPost(): Promise<{ id: string; content: string; tags: string[]; updatedAt: Date }> {
  const post = await t.db.post.findFirst({
    where: { authorId: t.otherUserId },
    select: { id: true, content: true, tags: true, updatedAt: true },
  });
  assert.ok(post, 'the seeded posts of another user are missing');
  return post;
}

/** Walks every page with the given query; returns the pages. */
async function allPages(path: string, limit: number): Promise<any[][]> {
  const pages: any[][] = [];
  let cursor: string | null = null;
  do {
    const sep = path.includes('?') ? '&' : '?';
    const reply = await t.api('GET', `${path}${sep}limit=${limit}${cursor ? `&cursor=${cursor}` : ''}`);
    assert.equal(reply.status, 200, reply.text);
    pages.push(reply.body.posts);
    cursor = reply.body.nextCursor;
    assert.ok(pages.length < 100, 'too many pages');
  } while (cursor);
  return pages;
}

describe('GET /api/posts', () => {
  test('default page: 10 posts, newest first, in the Post shape', async () => {
    const reply = await t.api('GET', '/posts');
    assert.equal(reply.status, 200);
    assert.deepEqual(Object.keys(reply.body).sort(), ['nextCursor', 'posts']);
    const total = await t.db.post.count();
    assert.equal(reply.body.posts.length, Math.min(10, total));
    for (const post of reply.body.posts) assertPostShape(post);
    assert.ok(isNewestFirst(reply.body.posts));
  });

  test('pages of 10 cover every post exactly once; the last page has nextCursor null', async () => {
    const total = await t.db.post.count();
    const pages = await allPages('/posts', 10);
    assert.equal(pages.length, Math.max(1, Math.ceil(total / 10)));
    pages.forEach((page, i) => assert.equal(page.length, i < pages.length - 1 ? 10 : total - 10 * (pages.length - 1)));
    const ids = pages.flat().map((post) => post.id);
    assert.equal(new Set(ids).size, total);
    assert.ok(isNewestFirst(pages.flat()));
  });

  test('counts and isLikedByCurrentUser match the Like and Comment rows', async () => {
    const reply = await t.api('GET', '/posts?limit=50');
    for (const post of reply.body.posts) {
      assert.equal(post.likesCount, await t.db.like.count({ where: { postId: post.id } }), post.id);
      assert.equal(post.commentsCount, await t.db.comment.count({ where: { postId: post.id } }), post.id);
      const liked = await t.db.like.count({ where: { postId: post.id, userId: t.currentUserId } });
      assert.equal(post.isLikedByCurrentUser, liked > 0, post.id);
    }
  });

  test('limit: 1 and 50 are accepted; anything else is 400', async () => {
    assert.equal((await t.api('GET', '/posts?limit=1')).body.posts.length, 1);
    assert.equal((await t.api('GET', '/posts?limit=50')).status, 200);
    for (const bad of ['0', '51', '-1', '1.5', 'abc', '', '1e1', '%201']) {
      assertError(await t.api('GET', `/posts?limit=${bad}`), 400, 'VALIDATION_ERROR', LIMIT_TEXT);
    }
    assertError(await t.api('GET', '/posts?limit=1&limit=2'), 400, 'VALIDATION_ERROR', LIMIT_TEXT);
  });

  test('cursor: a value that was not returned as nextCursor is 400', async () => {
    const good = (await t.api('GET', '/posts?limit=1')).body.nextCursor as string;
    const encode = (text: string) => Buffer.from(text, 'utf8').toString('base64url');
    const bad = [
      'not a cursor',
      '!!!!',
      encode('hello'),
      encode('2026-01-01T00:00:00.000Z'),
      encode('2026-13-01T00:00:00.000Z|p1'),
      encode('2026-01-01T00:00:00.000Z|bad id'),
      encode('2026-01-01T00:00:00.000Z|p1|x'),
      `${good}=`,
      'a'.repeat(201),
    ];
    for (const cursor of bad) {
      assertError(await t.api('GET', `/posts?cursor=${encodeURIComponent(cursor)}`), 400, 'VALIDATION_ERROR', 'cursor is not valid.');
    }
  });

  test('a cursor still works after its post is deleted, and new posts never shift the next page', async () => {
    const first = await t.createPost(`${TEST_PREFIX} cursor 1`);
    const second = await t.createPost(`${TEST_PREFIX} cursor 2`);
    const third = await t.createPost(`${TEST_PREFIX} cursor 3`);
    // Newest first: third, second, first. Page 1 with limit 2 ends at second.
    const page1 = await t.api('GET', '/posts?limit=2');
    assert.deepEqual(page1.body.posts.map((p: any) => p.id), [third.body.id, second.body.id]);
    assert.equal((await t.api('DELETE', `/posts/${second.body.id}`)).status, 204);
    await t.createPost(`${TEST_PREFIX} cursor 4 (published between two requests)`);
    const page2 = await t.api('GET', `/posts?limit=2&cursor=${page1.body.nextCursor}`);
    assert.equal(page2.status, 200);
    assert.equal(page2.body.posts[0].id, first.body.id);
  });

  test('tag: only posts that have exactly that tag; an invalid tag is 400', async () => {
    const tagged = await t.db.post.findFirst({ where: { NOT: { tags: { isEmpty: true } } }, select: { tags: true } });
    assert.ok(tagged);
    const tag = tagged.tags[0]!;
    const pages = await allPages(`/posts?tag=${tag}`, 50);
    const posts = pages.flat();
    assert.equal(posts.length, await t.db.post.count({ where: { tags: { has: tag } } }));
    for (const post of posts) assert.ok(post.tags.includes(tag));
    const none = await t.api('GET', '/posts?tag=NoSuchTag123');
    assert.deepEqual(none.body, { posts: [], nextCursor: null });
    for (const bad of ['a-b', 'x'.repeat(25), '%23ai', '']) {
      assertError(await t.api('GET', `/posts?tag=${bad}`), 400, 'VALIDATION_ERROR', 'tag is not valid.');
    }
  });
});

describe('POST /api/posts', () => {
  test('creates a post by the current user: trimmed text, tags as sent, 201', async () => {
    const reply = await t.createPost(`   ${TEST_PREFIX} hello <b>world</b>   `, ['TypeScript', 'ai']);
    assert.equal(reply.status, 201);
    assertPostShape(reply.body);
    assert.equal(reply.body.content, `${TEST_PREFIX} hello <b>world</b>`);
    assert.deepEqual(reply.body.tags, ['TypeScript', 'ai']);
    assert.equal(reply.body.author.id, t.currentUserId);
    assert.equal(reply.body.likesCount, 0);
    assert.equal(reply.body.commentsCount, 0);
    assert.equal(reply.body.isLikedByCurrentUser, false);
    const stored = await t.db.post.findUnique({ where: { id: reply.body.id } });
    assert.equal(stored?.content, `${TEST_PREFIX} hello <b>world</b>`);
    assert.equal(stored?.createdAt.toISOString(), reply.body.createdAt);
    const first = await t.api('GET', '/posts?limit=1');
    assert.equal(first.body.posts[0].id, reply.body.id, 'the new post is first in the feed');
  });

  test('tags are optional (no tags); 2000 characters and 6 tags of 24 characters are accepted', async () => {
    const noTags = await t.createPost(`${TEST_PREFIX} no tags`);
    assert.equal(noTags.status, 201);
    assert.deepEqual(noTags.body.tags, []);
    const longest = `${TEST_PREFIX} ${'x'.repeat(2000 - TEST_PREFIX.length - 1)}`;
    const tags = ['a', 'b', 'c', 'd', 'e', 'f'].map((letter) => letter.repeat(24));
    const full = await t.createPost(longest, tags);
    assert.equal(full.status, 201, full.text);
    assert.equal(full.body.content.length, 2000);
  });

  test('content checks', async () => {
    for (const content of ['', '   ', 'x'.repeat(2001), 42, null, ['a']]) {
      assertError(await t.api('POST', '/posts', { content }), 400, 'VALIDATION_ERROR', POST_TEXT);
    }
    assertError(await t.api('POST', '/posts', { tags: [] }), 400, 'VALIDATION_ERROR', POST_TEXT);
    assertError(await t.api('POST', '/posts', { content: 'a\u0000b' }), 400, 'VALIDATION_ERROR', POST_TEXT);
  });

  test('tags checks', async () => {
    const content = `${TEST_PREFIX} refused`;
    const badTags = [
      ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
      ['has space'],
      ['dash-ed'],
      ['#hash'],
      [''],
      ['x'.repeat(25)],
      ['React', 'react'],
      [1],
      'AI',
      null,
    ];
    for (const tags of badTags) {
      assertError(await t.api('POST', '/posts', { content, tags }), 400, 'VALIDATION_ERROR', TAGS_TEXT);
    }
  });

  test('body checks: unknown field, not an object, bad JSON, too large, not JSON', async () => {
    const content = `${TEST_PREFIX} refused`;
    assertError(await t.api('POST', '/posts', { content, authorId: 'u2' }), 400, 'VALIDATION_ERROR', 'Unknown field: authorId.');
    for (const body of ['[]', 'null', '"text"', '42']) {
      assertError(
        await t.api('POST', '/posts', body, { 'Content-Type': 'application/json' }),
        400,
        'VALIDATION_ERROR',
        'Request body must be a JSON object.',
      );
    }
    assertError(await t.api('POST', '/posts'), 400, 'VALIDATION_ERROR', 'Request body must be a JSON object.');
    assertError(
      await t.api('POST', '/posts', '{"content": ', { 'Content-Type': 'application/json' }),
      400,
      'INVALID_JSON',
      'The request body is not valid JSON.',
    );
    assertError(
      await t.api('POST', '/posts', { content: 'x'.repeat(17 * 1024) }),
      413,
      'PAYLOAD_TOO_LARGE',
      'The request body is too large (16 KB at most).',
    );
    for (const type of ['text/plain', 'application/x-www-form-urlencoded', 'multipart/form-data; boundary=x']) {
      assertError(
        await t.api('POST', '/posts', 'content=hello', { 'Content-Type': type }),
        415,
        'UNSUPPORTED_MEDIA_TYPE',
        'Send the request body as JSON (Content-Type: application/json).',
      );
    }
    const latest = await t.db.post.findFirst({ orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], select: { content: true } });
    assert.notEqual(latest?.content, content, 'a refused post was saved');
  });
});

describe('GET /api/posts/:id', () => {
  test('a seeded post, with counts from the rows', async () => {
    const reply = await t.api('GET', '/posts/p1');
    assert.equal(reply.status, 200);
    assertPostShape(reply.body);
    assert.equal(reply.body.id, 'p1');
    assert.equal(reply.body.likesCount, await t.db.like.count({ where: { postId: 'p1' } }));
    assert.equal(reply.body.commentsCount, await t.db.comment.count({ where: { postId: 'p1' } }));
  });

  test('an unknown or malformed id is 404', async () => {
    for (const id of ['p999999', 'bad_id', 'x'.repeat(65), '%20', 'p1%27--', '%ZZ', '%E0%A4%A']) {
      assertError(await t.api('GET', `/posts/${id}`), 404, 'NOT_FOUND', 'Post not found.');
    }
    for (const method of ['PATCH', 'DELETE']) {
      assertError(await t.api(method, '/posts/%ZZ', method === 'PATCH' ? { content: 'x' } : undefined), 404, 'NOT_FOUND', 'Post not found.');
    }
  });

  test('isLikedByCurrentUser is true after the current user likes the post', async () => {
    const created = await t.createPost(`${TEST_PREFIX} liked`);
    await t.db.like.create({ data: { userId: t.currentUserId, postId: created.body.id } });
    await t.db.like.create({ data: { userId: t.otherUserId, postId: created.body.id } });
    const reply = await t.api('GET', `/posts/${created.body.id}`);
    assert.equal(reply.body.isLikedByCurrentUser, true);
    assert.equal(reply.body.likesCount, 2);
  });
});

describe('PATCH /api/posts/:id', () => {
  test('the author edits content, tags, or both; updatedAt moves on', async () => {
    const created = await t.createPost(`${TEST_PREFIX} before edit`, ['Old']);
    const id = created.body.id;
    const content = await t.api('PATCH', `/posts/${id}`, { content: `  ${TEST_PREFIX} after edit  ` });
    assert.equal(content.status, 200);
    assertPostShape(content.body);
    assert.equal(content.body.content, `${TEST_PREFIX} after edit`);
    assert.deepEqual(content.body.tags, ['Old']);
    assert.ok(content.body.updatedAt >= created.body.updatedAt);
    assert.equal(content.body.createdAt, created.body.createdAt);
    const tags = await t.api('PATCH', `/posts/${id}`, { tags: [] });
    assert.deepEqual(tags.body.tags, []);
    assert.equal(tags.body.content, `${TEST_PREFIX} after edit`);
    const both = await t.api('PATCH', `/posts/${id}`, { content: `${TEST_PREFIX} both`, tags: ['New'] });
    assert.equal(both.body.content, `${TEST_PREFIX} both`);
    assert.deepEqual(both.body.tags, ['New']);
  });

  test('input checks on the author\'s own post', async () => {
    const created = await t.createPost(`${TEST_PREFIX} edit checks`);
    const path = `/posts/${created.body.id}`;
    assertError(await t.api('PATCH', path, {}), 400, 'VALIDATION_ERROR', 'Send content, tags, or both.');
    assertError(await t.api('PATCH', path, { content: ' ' }), 400, 'VALIDATION_ERROR', POST_TEXT);
    assertError(await t.api('PATCH', path, { tags: ['a', 'A'] }), 400, 'VALIDATION_ERROR', TAGS_TEXT);
    assertError(await t.api('PATCH', path, { content: 'ok', likesCount: 9 }), 400, 'VALIDATION_ERROR', 'Unknown field: likesCount.');
    assertError(await t.api('PATCH', path, '[]', { 'Content-Type': 'application/json' }), 400, 'VALIDATION_ERROR', 'Request body must be a JSON object.');
    const stored = await t.db.post.findUnique({ where: { id: created.body.id } });
    assert.equal(stored?.content, `${TEST_PREFIX} edit checks`);
  });

  test('another user\'s post is 403 and stays unchanged, even with invalid input', async () => {
    const post = await othersPost();
    const msg = 'You can only change your own posts and comments.';
    assertError(await t.api('PATCH', `/posts/${post.id}`, { content: 'hijack' }), 403, 'FORBIDDEN', msg);
    assertError(await t.api('PATCH', `/posts/${post.id}`, {}), 403, 'FORBIDDEN', msg);
    const stored = await t.db.post.findUnique({ where: { id: post.id }, select: { content: true, tags: true, updatedAt: true } });
    assert.deepEqual(stored, { content: post.content, tags: post.tags, updatedAt: post.updatedAt });
  });

  test('an unknown post is 404, before any input check', async () => {
    assertError(await t.api('PATCH', '/posts/p999999', { content: 'x' }), 404, 'NOT_FOUND', 'Post not found.');
    assertError(await t.api('PATCH', '/posts/p999999', {}), 404, 'NOT_FOUND', 'Post not found.');
    assertError(await t.api('PATCH', '/posts/bad_id', { content: 'x' }), 404, 'NOT_FOUND', 'Post not found.');
  });
});

describe('DELETE /api/posts/:id', () => {
  test('the author deletes a post: 204 without a body, then 404', async () => {
    const created = await t.createPost(`${TEST_PREFIX} to delete`);
    const reply = await t.api('DELETE', `/posts/${created.body.id}`);
    assert.equal(reply.status, 204);
    assert.equal(reply.text, '');
    assertError(await t.api('GET', `/posts/${created.body.id}`), 404, 'NOT_FOUND', 'Post not found.');
    assertError(await t.api('DELETE', `/posts/${created.body.id}`), 404, 'NOT_FOUND', 'Post not found.');
  });

  test('deleting a post deletes its comments and likes (cascade, AC2-6)', async () => {
    const created = await t.createPost(`${TEST_PREFIX} cascade`);
    const postId = created.body.id;
    await t.db.comment.create({ data: { postId, authorId: t.otherUserId, content: `${TEST_PREFIX} comment` } });
    await t.db.comment.create({ data: { postId, authorId: t.currentUserId, content: `${TEST_PREFIX} comment 2` } });
    await t.db.like.create({ data: { postId, userId: t.otherUserId } });
    await t.db.like.create({ data: { postId, userId: t.currentUserId } });
    const before = await t.api('GET', `/posts/${postId}`);
    assert.equal(before.body.commentsCount, 2);
    assert.equal(before.body.likesCount, 2);
    assert.equal((await t.api('DELETE', `/posts/${postId}`)).status, 204);
    assert.equal(await t.db.comment.count({ where: { postId } }), 0);
    assert.equal(await t.db.like.count({ where: { postId } }), 0);
  });

  test('another user\'s post is 403 and still exists; an unknown post is 404', async () => {
    const post = await othersPost();
    assertError(await t.api('DELETE', `/posts/${post.id}`), 403, 'FORBIDDEN', 'You can only change your own posts and comments.');
    assert.ok(await t.db.post.findUnique({ where: { id: post.id } }));
    assertError(await t.api('DELETE', '/posts/p999999'), 404, 'NOT_FOUND', 'Post not found.');
  });
});
