// The like endpoints (specs/stage-2.md section 4.3) and one like per user per post (AC2-7).
// Every like is on a post this file created, so it goes with the post when the post is deleted.

import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { Prisma } from '../../prisma/generated/client.ts';
import { TEST_PREFIX, assertError, start, type TestContext } from './helpers.ts';

let t: TestContext;

before(async () => {
  t = await start();
});

after(async () => {
  await t.finish();
});

async function testPost(label: string): Promise<string> {
  const reply = await t.createPost(`${TEST_PREFIX} ${label}`);
  assert.equal(reply.status, 201, reply.text);
  return reply.body.id;
}

describe('PUT and DELETE /api/posts/:id/like', () => {
  test('like twice adds one like; unlike twice removes it; the post agrees each time (AC2-7)', async () => {
    const postId = await testPost('like twice');
    for (let i = 0; i < 2; i++) {
      const reply = await t.api('PUT', `/posts/${postId}/like`);
      assert.equal(reply.status, 200, reply.text);
      assert.deepEqual(reply.body, { likesCount: 1, isLikedByCurrentUser: true });
    }
    let post = await t.api('GET', `/posts/${postId}`);
    assert.equal(post.body.likesCount, 1);
    assert.equal(post.body.isLikedByCurrentUser, true);
    for (let i = 0; i < 2; i++) {
      const reply = await t.api('DELETE', `/posts/${postId}/like`);
      assert.equal(reply.status, 200, reply.text);
      assert.deepEqual(reply.body, { likesCount: 0, isLikedByCurrentUser: false });
    }
    post = await t.api('GET', `/posts/${postId}`);
    assert.equal(post.body.likesCount, 0);
    assert.equal(post.body.isLikedByCurrentUser, false);
  });

  test('likesCount counts every user\'s likes, after the change', async () => {
    const postId = await testPost('like count');
    await t.db.like.create({ data: { postId, userId: t.otherUserId } });
    assert.deepEqual((await t.api('PUT', `/posts/${postId}/like`)).body, { likesCount: 2, isLikedByCurrentUser: true });
    assert.deepEqual((await t.api('DELETE', `/posts/${postId}/like`)).body, { likesCount: 1, isLikedByCurrentUser: false });
  });

  test('likes sent at the same moment all answer 200 and leave one row', async () => {
    const postId = await testPost('like race');
    const replies = await Promise.all(Array.from({ length: 5 }, () => t.api('PUT', `/posts/${postId}/like`)));
    for (const reply of replies) {
      assert.equal(reply.status, 200, reply.text);
      assert.equal(reply.body.isLikedByCurrentUser, true);
    }
    assert.equal(await t.db.like.count({ where: { postId } }), 1);
    assert.equal((await t.api('GET', `/posts/${postId}`)).body.likesCount, 1);
  });

  test('the database refuses a second like row by the same user (unique key, AC2-7)', async () => {
    const postId = await testPost('like unique');
    await t.db.like.create({ data: { postId, userId: t.otherUserId } });
    await assert.rejects(
      t.db.like.create({ data: { postId, userId: t.otherUserId } }),
      (error) => error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002',
    );
    assert.equal(await t.db.like.count({ where: { postId } }), 1);
  });

  test('an unknown or malformed post is 404', async () => {
    for (const method of ['PUT', 'DELETE']) {
      for (const id of ['p999999', 'bad_id', '%ZZ', '%E0%A4%A']) {
        assertError(await t.api(method, `/posts/${id}/like`), 404, 'NOT_FOUND', 'Post not found.');
      }
    }
  });

  test('a body is not needed; a body that is not JSON is 415, a JSON body is ignored', async () => {
    const postId = await testPost('like body');
    assertError(await t.api('PUT', `/posts/${postId}/like`, 'x', { 'Content-Type': 'text/plain' }), 415, 'UNSUPPORTED_MEDIA_TYPE');
    assertError(await t.api('PUT', `/posts/${postId}/like`, '{"a": ', { 'Content-Type': 'application/json' }), 400, 'INVALID_JSON');
    assert.equal(await t.db.like.count({ where: { postId } }), 0);
    assert.deepEqual((await t.api('PUT', `/posts/${postId}/like`, { userId: t.otherUserId })).body, { likesCount: 1, isLikedByCurrentUser: true });
    assert.equal(await t.db.like.count({ where: { postId, userId: t.currentUserId } }), 1);
  });
});
