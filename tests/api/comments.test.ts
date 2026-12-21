// The comments endpoints (specs/stage-2.md sections 4.3 and 4.4). Comments of seeded posts are only read;
// every write is on a post this file created, so its comments go with it when the post is deleted.

import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { TEST_PREFIX, assertCommentShape, assertError, start, type TestContext } from './helpers.ts';

let t: TestContext;

before(async () => {
  t = await start();
});

after(async () => {
  await t.finish();
});

const COMMENT_TEXT = 'Comment text must be 1 to 1000 characters.';
const FORBIDDEN_TEXT = 'You can only change your own posts and comments.';

async function testPost(label: string): Promise<string> {
  const reply = await t.createPost(`${TEST_PREFIX} ${label}`);
  assert.equal(reply.status, 201, reply.text);
  return reply.body.id;
}

/** True when the comments are oldest first, and comments with the same time are ordered by id. */
function isOldestFirst(comments: { createdAt: string; id: string }[]): boolean {
  return comments.every((comment, i) => {
    if (i === 0) return true;
    const prev = comments[i - 1];
    return prev.createdAt < comment.createdAt || (prev.createdAt === comment.createdAt && prev.id < comment.id);
  });
}

describe('GET /api/posts/:id/comments', () => {
  test('a seeded post: every comment from the rows, oldest first, in the Comment shape', async () => {
    const row = await t.db.comment.findFirst({ select: { postId: true }, orderBy: { id: 'asc' } });
    assert.ok(row, 'the seeded comments are missing');
    const reply = await t.api('GET', `/posts/${row.postId}/comments`);
    assert.equal(reply.status, 200, reply.text);
    assert.deepEqual(Object.keys(reply.body), ['comments']);
    const { comments } = reply.body;
    assert.equal(comments.length, await t.db.comment.count({ where: { postId: row.postId } }));
    for (const comment of comments) {
      assertCommentShape(comment);
      assert.equal(comment.postId, row.postId);
    }
    assert.ok(isOldestFirst(comments));
  });

  test('a post without comments gives an empty list', async () => {
    const postId = await testPost('no comments');
    const reply = await t.api('GET', `/posts/${postId}/comments`);
    assert.equal(reply.status, 200);
    assert.deepEqual(reply.body, { comments: [] });
  });

  test('comments with the same time are ordered by id', async () => {
    const postId = await testPost('same time');
    const at = new Date();
    const ids = ['b', 'a', 'c'].map((letter) => `${postId}-${letter}`); // unique to this run's post
    for (const id of ids) {
      await t.db.comment.create({ data: { id, postId, authorId: t.otherUserId, content: `${TEST_PREFIX} ${id}`, createdAt: at } });
    }
    const reply = await t.api('GET', `/posts/${postId}/comments`);
    assert.deepEqual(reply.body.comments.map((c: { id: string }) => c.id), [...ids].sort());
  });

  test('an unknown or malformed post is 404', async () => {
    for (const id of ['p999999', 'bad_id', '%ZZ', '%E0%A4%A']) {
      assertError(await t.api('GET', `/posts/${id}/comments`), 404, 'NOT_FOUND', 'Post not found.');
    }
  });
});

describe('POST /api/posts/:id/comments', () => {
  test('adds a comment by the current user: trimmed text, 201, at the end of the list', async () => {
    const postId = await testPost('comment target');
    const first = await t.api('POST', `/posts/${postId}/comments`, { content: `  ${TEST_PREFIX} first  ` });
    assert.equal(first.status, 201, first.text);
    assertCommentShape(first.body);
    assert.equal(first.body.content, `${TEST_PREFIX} first`);
    assert.equal(first.body.postId, postId);
    assert.equal(first.body.author.id, t.currentUserId);
    const second = await t.api('POST', `/posts/${postId}/comments`, { content: `${TEST_PREFIX} second` });
    assert.equal(second.status, 201);
    const list = await t.api('GET', `/posts/${postId}/comments`);
    assert.deepEqual(list.body.comments.map((c: { id: string }) => c.id), [first.body.id, second.body.id]);
    assert.deepEqual(list.body.comments[0], first.body);
    const post = await t.api('GET', `/posts/${postId}`);
    assert.equal(post.body.commentsCount, 2);
    // createdAt is set by the server in whole milliseconds (section 4.2): the row equals the answer exactly.
    const row = await t.db.comment.findUnique({ where: { id: first.body.id } });
    assert.equal(row?.createdAt.toISOString(), first.body.createdAt);
  });

  test('1 and 1000 characters are accepted (an emoji counts as 2)', async () => {
    const postId = await testPost('comment lengths');
    for (const content of ['x', 'x'.repeat(1000), '\u{1F600}'.repeat(500)]) {
      const reply = await t.api('POST', `/posts/${postId}/comments`, { content });
      assert.equal(reply.status, 201, reply.text);
      assert.equal(reply.body.content, content);
    }
  });

  test('content checks', async () => {
    const postId = await testPost('comment checks');
    for (const body of [{}, { content: '' }, { content: '   ' }, { content: 'x'.repeat(1001) }, { content: '\u{1F600}'.repeat(501) }, { content: 5 }, { content: null }, { content: ['x'] }]) {
      assertError(await t.api('POST', `/posts/${postId}/comments`, body), 400, 'VALIDATION_ERROR', COMMENT_TEXT);
    }
    assert.equal(await t.db.comment.count({ where: { postId } }), 0);
  });

  test('body checks: unknown field, not an object, bad JSON, too large, not JSON', async () => {
    const path = `/posts/${await testPost('comment body')}/comments`;
    assertError(await t.api('POST', path, { content: 'x', authorId: t.otherUserId }), 400, 'VALIDATION_ERROR', 'Unknown field: authorId.');
    assertError(await t.api('POST', path, [{ content: 'x' }]), 400, 'VALIDATION_ERROR', 'Request body must be a JSON object.');
    assertError(await t.api('POST', path, 'null', { 'Content-Type': 'application/json' }), 400, 'VALIDATION_ERROR', 'Request body must be a JSON object.');
    assertError(await t.api('POST', path, '{"content": ', { 'Content-Type': 'application/json' }), 400, 'INVALID_JSON', 'The request body is not valid JSON.');
    assertError(await t.api('POST', path, { content: 'x'.repeat(17 * 1024) }), 413, 'PAYLOAD_TOO_LARGE');
    assertError(await t.api('POST', path, 'content=x', { 'Content-Type': 'application/x-www-form-urlencoded' }), 415, 'UNSUPPORTED_MEDIA_TYPE');
  });

  test('an unknown or malformed post is 404, before any input check', async () => {
    for (const id of ['p999999', 'bad_id', '%ZZ']) {
      assertError(await t.api('POST', `/posts/${id}/comments`, { content: 'x' }), 404, 'NOT_FOUND', 'Post not found.');
      assertError(await t.api('POST', `/posts/${id}/comments`, { unknown: 1 }), 404, 'NOT_FOUND', 'Post not found.');
    }
  });
});

describe('DELETE /api/comments/:id', () => {
  test('the author deletes a comment: 204 without a body, then 404', async () => {
    const postId = await testPost('comment delete');
    const created = await t.api('POST', `/posts/${postId}/comments`, { content: `${TEST_PREFIX} to delete` });
    const reply = await t.api('DELETE', `/comments/${created.body.id}`);
    assert.equal(reply.status, 204);
    assert.equal(reply.text, '');
    assert.equal(await t.db.comment.count({ where: { id: created.body.id } }), 0);
    assertError(await t.api('DELETE', `/comments/${created.body.id}`), 404, 'NOT_FOUND', 'Comment not found.');
    assert.equal((await t.api('GET', `/posts/${postId}`)).body.commentsCount, 0);
  });

  test('another user\'s comment is 403 and still exists (AC2-9)', async () => {
    const postId = await testPost('others comment');
    const theirs = await t.db.comment.create({ data: { postId, authorId: t.otherUserId, content: `${TEST_PREFIX} theirs` } });
    assertError(await t.api('DELETE', `/comments/${theirs.id}`), 403, 'FORBIDDEN', FORBIDDEN_TEXT);
    assert.ok(await t.db.comment.findUnique({ where: { id: theirs.id } }));
    const seeded = await t.db.comment.findFirst({ where: { authorId: t.otherUserId, NOT: { postId } }, select: { id: true } });
    assert.ok(seeded, 'the seeded comments of another user are missing');
    assertError(await t.api('DELETE', `/comments/${seeded.id}`), 403, 'FORBIDDEN', FORBIDDEN_TEXT);
    assert.ok(await t.db.comment.findUnique({ where: { id: seeded.id } }));
  });

  test('an unknown or malformed comment is 404', async () => {
    for (const id of ['c999999', 'bad_id', '%ZZ', '%E0%A4%A']) {
      assertError(await t.api('DELETE', `/comments/${id}`), 404, 'NOT_FOUND', 'Comment not found.');
    }
  });

  test('a body is not needed; a body that is not JSON is 415', async () => {
    const postId = await testPost('comment delete body');
    const created = await t.api('POST', `/posts/${postId}/comments`, { content: `${TEST_PREFIX} x` });
    assertError(await t.api('DELETE', `/comments/${created.body.id}`, 'x', { 'Content-Type': 'text/plain' }), 415, 'UNSUPPORTED_MEDIA_TYPE');
    assert.equal((await t.api('DELETE', `/comments/${created.body.id}`, { ignored: true })).status, 204);
  });
});

describe('deleting a post through the API (AC2-6)', () => {
  test('its comments and likes made through the API are deleted with it', async () => {
    const postId = await testPost('cascade via api');
    assert.equal((await t.api('POST', `/posts/${postId}/comments`, { content: `${TEST_PREFIX} c` })).status, 201);
    assert.equal((await t.api('PUT', `/posts/${postId}/like`)).status, 200);
    assert.equal(await t.db.comment.count({ where: { postId } }), 1);
    assert.equal(await t.db.like.count({ where: { postId } }), 1);
    assert.equal((await t.api('DELETE', `/posts/${postId}`)).status, 204);
    assert.equal(await t.db.comment.count({ where: { postId } }), 0);
    assert.equal(await t.db.like.count({ where: { postId } }), 0);
  });
});
