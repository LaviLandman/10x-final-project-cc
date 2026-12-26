// The permissions table (specs/stage-3.md section 4.6): for every row a visitor, a user who may not, and a
// user who may. PERMISSIONS below is the table; the last test compares it with the routes the server has,
// so a new endpoint cannot be added without a row here.

import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { createApp } from '../../server/app.ts';
import { assertError, counts, start, TEST_JWT_SECRET, TEST_PREFIX, type Reply, type TestContext, type TestUser } from './helpers.ts';

const SIGN_IN = 'Sign in to do this.';
const NOT_YOURS = 'You can only change your own posts and comments.';
const NOT_YOUR_COMMENT = 'You can only delete your own comments and comments on your own posts.';

let t: TestContext;
let owner: TestUser; // wrote the post
let guest: TestUser; // commented on it
let stranger: TestUser; // did neither
let postId: string;
let commentId: string;

before(async () => {
  t = await start();
  [owner, guest, stranger] = [await t.signUp(), await t.signUp(), await t.signUp()];
});

after(async () => {
  await t.finish();
});

/** A new post by the owner with a comment by the guest. */
async function newPost(): Promise<void> {
  const post = await owner.api('POST', '/posts', { content: `${TEST_PREFIX} permissions`, tags: ['AI'] });
  assert.equal(post.status, 201);
  postId = post.body.id;
  const comment = await guest.api('POST', `/posts/${postId}/comments`, { content: 'by the guest' });
  assert.equal(comment.status, 201);
  commentId = comment.body.id;
}

const snapshot = async () => ({
  counts: await counts(t.db),
  post: await t.db.post.findUnique({ where: { id: postId }, include: { likes: true, comments: true } }),
});

interface Row {
  /** The route as the server knows it. */
  route: string;
  request: () => [method: string, path: string, body?: unknown];
  /** 403 for a signed-in user who may not; missing when every signed-in user may. */
  refused?: { who: () => TestUser; message: string };
  allowed: { who: () => TestUser; status: number; check: (reply: Reply) => Promise<void> | void }[];
}

const PERMISSIONS: Row[] = [
  {
    route: 'POST /posts',
    request: () => ['POST', '/posts', { content: `${TEST_PREFIX} mine` }],
    allowed: [{ who: () => stranger, status: 201, check: (reply) => assert.equal(reply.body.author.id, stranger.id) }],
  },
  {
    route: 'PATCH /posts/:id',
    request: () => ['PATCH', `/posts/${postId}`, { content: `${TEST_PREFIX} changed` }],
    refused: { who: () => stranger, message: NOT_YOURS },
    allowed: [{ who: () => owner, status: 200, check: (reply) => assert.equal(reply.body.content, `${TEST_PREFIX} changed`) }],
  },
  {
    route: 'DELETE /posts/:id',
    request: () => ['DELETE', `/posts/${postId}`],
    refused: { who: () => guest, message: NOT_YOURS },
    allowed: [{ who: () => owner, status: 204, check: async () => assert.equal(await t.db.post.count({ where: { id: postId } }), 0) }],
  },
  {
    route: 'POST /posts/:id/comments',
    request: () => ['POST', `/posts/${postId}/comments`, { content: 'x' }],
    allowed: [{ who: () => stranger, status: 201, check: (reply) => assert.equal(reply.body.author.id, stranger.id) }],
  },
  {
    route: 'DELETE /comments/:id',
    request: () => ['DELETE', `/comments/${commentId}`],
    refused: { who: () => stranger, message: NOT_YOUR_COMMENT },
    allowed: [
      { who: () => guest, status: 204, check: async () => assert.equal(await t.db.comment.count({ where: { id: commentId } }), 0) },
      { who: () => owner, status: 204, check: async () => assert.equal(await t.db.comment.count({ where: { id: commentId } }), 0) },
    ],
  },
  {
    route: 'PUT /posts/:id/like',
    request: () => ['PUT', `/posts/${postId}/like`],
    allowed: [{ who: () => stranger, status: 200, check: async () => assert.equal(await t.db.like.count({ where: { postId, userId: stranger.id } }), 1) }],
  },
  {
    route: 'DELETE /posts/:id/like',
    request: () => ['DELETE', `/posts/${postId}/like`],
    allowed: [
      {
        who: () => stranger,
        status: 200,
        check: async () => {
          // Only their own like goes: another user's like stays.
          await guest.api('PUT', `/posts/${postId}/like`);
          await stranger.api('DELETE', `/posts/${postId}/like`);
          assert.equal(await t.db.like.count({ where: { postId, userId: guest.id } }), 1);
        },
      },
    ],
  },
  {
    route: 'GET /me',
    request: () => ['GET', '/me'],
    allowed: [{ who: () => stranger, status: 200, check: (reply) => assert.equal(reply.body.email, stranger.email) }],
  },
  {
    route: 'PATCH /me',
    request: () => ['PATCH', '/me', { bio: 'changed' }],
    allowed: [
      {
        who: () => stranger,
        status: 200,
        check: async (reply) => {
          assert.equal(reply.body.id, stranger.id);
          assert.equal(await t.db.user.count({ where: { id: { in: [owner.id, guest.id] }, bio: 'changed' } }), 0);
        },
      },
    ],
  },
  {
    route: 'PUT /users/:username/follow',
    request: () => ['PUT', `/users/${owner.username}/follow`],
    allowed: [{ who: () => stranger, status: 200, check: async () => assert.equal(await t.db.follow.count({ where: { followerId: stranger.id, followedId: owner.id } }), 1) }],
  },
  {
    route: 'DELETE /users/:username/follow',
    request: () => ['DELETE', `/users/${owner.username}/follow`],
    allowed: [
      {
        who: () => stranger,
        status: 200,
        check: async () => {
          // Only their own follow goes: another user's follow stays.
          await guest.api('PUT', `/users/${owner.username}/follow`);
          await stranger.api('DELETE', `/users/${owner.username}/follow`);
          assert.equal(await t.db.follow.count({ where: { followerId: guest.id, followedId: owner.id } }), 1);
        },
      },
    ],
  },
  {
    route: 'GET /feed',
    request: () => ['GET', '/feed'],
    allowed: [{ who: () => stranger, status: 200, check: (reply) => assert.ok(Array.isArray(reply.body.posts)) }],
  },
  {
    route: 'GET /me/suggestions',
    request: () => ['GET', '/me/suggestions'],
    allowed: [{ who: () => stranger, status: 200, check: (reply) => assert.ok(!reply.body.users.some((u: { id: string }) => u.id === stranger.id)) }],
  },
];

/** Not in the table: open to everyone by design, with their own tests in auth.test.ts and google.test.ts. */
const OPEN_WRITES = ['POST /auth/register', 'POST /auth/login', 'POST /auth/google'];
/** Public reads (section 4.6), tested in the file of their endpoints and below. */
const OPEN_READS = [
  'GET /health',
  'GET /tags',
  'GET /posts',
  'GET /posts/:id',
  'GET /posts/:id/comments',
  'GET /users/:username',
  'GET /users/:username/posts',
];

for (const row of PERMISSIONS) {
  describe(row.route, () => {
    before(newPost);

    test('a visitor gets 401 and nothing changes', async () => {
      const earlier = await snapshot();
      const reply = await t.visitor(...row.request());
      assertError(reply, 401, 'UNAUTHENTICATED', SIGN_IN);
      assert.equal(reply.headers.get('www-authenticate'), 'Bearer');
      assert.deepEqual(await snapshot(), earlier);
    });

    const { refused } = row;
    if (refused) {
      test('a signed-in user who may not gets 403 and nothing changes', async () => {
        const earlier = await snapshot();
        assertError(await refused.who().api(...row.request()), 403, 'FORBIDDEN', refused.message);
        assert.deepEqual(await snapshot(), earlier);
      });
    }

    row.allowed.forEach(({ who, status, check }, i) => {
      test(`a user who may gets ${status}${row.allowed.length > 1 ? ` (${i + 1} of ${row.allowed.length})` : ''}`, async () => {
        if (i > 0) await newPost();
        const reply = await who().api(...row.request());
        assert.equal(reply.status, status, reply.text);
        await check(reply);
      });
    });
  });
}

describe('order of the checks and what a visitor sees', () => {
  before(newPost);

  test('a write by a visitor is 401 before not found and the input checks, also on an unknown address', async () => {
    assertError(await t.visitor('DELETE', '/posts/p999999'), 401, 'UNAUTHENTICATED');
    assertError(await t.visitor('DELETE', '/posts/%ZZ'), 401, 'UNAUTHENTICATED');
    assertError(await t.visitor('POST', '/posts', { nope: 1 }), 401, 'UNAUTHENTICATED');
    assertError(await t.visitor('PATCH', `/posts/${postId}`, {}), 401, 'UNAUTHENTICATED');
    assertError(await t.visitor('POST', '/nothing-here', {}), 401, 'UNAUTHENTICATED');
  });

  test('a signed-in user: not found, then not allowed, then the input', async () => {
    assertError(await stranger.api('PATCH', '/posts/p999999', {}), 404, 'NOT_FOUND');
    assertError(await stranger.api('PATCH', `/posts/${postId}`, {}), 403, 'FORBIDDEN');
    assertError(await owner.api('PATCH', `/posts/${postId}`, {}), 400, 'VALIDATION_ERROR');
  });

  test('a visitor reads posts, comments, tags and profiles, and likes nothing', async () => {
    await stranger.api('PUT', `/posts/${postId}/like`);
    for (const path of ['/posts', `/posts/${postId}`, `/posts/${postId}/comments`, '/tags', `/users/${owner.username}`, `/users/${owner.username}/posts`]) {
      const reply = await t.visitor('GET', path);
      assert.equal(reply.status, 200, path);
      assert.doesNotMatch(reply.text, /"isLikedByCurrentUser":true/, path);
    }
    assert.equal((await stranger.api('GET', `/posts/${postId}`)).body.isLikedByCurrentUser, true);
  });

  test('the body cannot say who the user is', async () => {
    for (const field of ['authorId', 'userId']) {
      assertError(await stranger.api('POST', '/posts', { content: 'x', [field]: owner.id }), 400, 'VALIDATION_ERROR', `Unknown field: ${field}.`);
      assertError(await stranger.api('POST', `/posts/${postId}/comments`, { content: 'x', [field]: owner.id }), 400, 'VALIDATION_ERROR', `Unknown field: ${field}.`);
    }
  });
});

test('every route of the server has a row above, or is in the list of open ones', () => {
  interface Layer {
    route?: { path: string; stack: { method: string }[] };
    handle: { stack?: Layer[] };
  }
  const found: string[] = [];
  const walk = (layers: Layer[]): void => {
    for (const layer of layers) {
      if (layer.route) for (const { method } of layer.route.stack) found.push(`${method.toUpperCase()} ${layer.route.path}`);
      else if (layer.handle.stack) walk(layer.handle.stack);
    }
  };
  walk((createApp(t.db, { jwtSecret: TEST_JWT_SECRET }) as unknown as { router: { stack: Layer[] } }).router.stack);
  assert.ok(found.includes('GET /posts'), 'the routes could not be read');
  const routes = found.map((route) => route.replace(/^POST \/(register|login|google)$/, 'POST /auth/$1'));
  assert.deepEqual(routes.sort(), [...PERMISSIONS.map((row) => row.route), ...OPEN_WRITES, ...OPEN_READS].sort());
});
