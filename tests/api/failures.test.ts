// Failure answers that need no real database (specs/stage-2.md sections 4.3 and 4.4):
// 503 when the database cannot be reached, 500 for anything unexpected (and what the server logs),
// the body checks that come before any not found answer, and the 404 answers for a post or comment
// deleted at the same moment (a stand-in database whose lookups succeed and whose writes fail).
// No rows are read or written.

import assert from 'node:assert/strict';
import { after, before, describe, mock, test } from 'node:test';
import { Prisma } from '../../prisma/generated/client.ts';
import { createDb, type Db } from '../../server/db.ts';
import { createTokens } from '../../server/tokens.ts';
import { assertError, bearer, newSignUp, serve, TEST_JWT_SECRET, type Reply, type Served } from './helpers.ts';

// Nothing listens on port 1, so every connection is refused at once (Prisma error P1001). No credentials.
const UNREACHABLE = 'postgresql://127.0.0.1:1/devpulse';
const UNAVAILABLE_TEXT = 'The server cannot reach the database. Please try again.';
const SECRET_TEXT = 'connection to db.example-host.test failed: SELECT * FROM "Post" at /srv/app/server/x.ts:1:1';

/** Captures what the server logs with console.error while `run` runs. */
async function captureErrors(run: () => Promise<void>): Promise<string[]> {
  const lines: string[] = [];
  const spy = mock.method(console, 'error', (...args: unknown[]) => {
    lines.push(args.map(String).join(' '));
  });
  try {
    await run();
  } finally {
    spy.mock.restore();
  }
  return lines;
}

/** A token of a user who exists only in the stand-in databases below. */
const signedIn = async () => bearer(await createTokens(TEST_JWT_SECRET).issue('u-me'));

describe('the database cannot be reached: 503 on every endpoint', () => {
  let db: Db;
  let app: Served;

  before(async () => {
    db = createDb(UNREACHABLE);
    app = await serve(db);
  });

  after(async () => {
    await app.close();
    await db.$disconnect();
  });

  test('GET /api/health and the data endpoints answer 503 SERVICE_UNAVAILABLE', async () => {
    const requests: [string, string, unknown?][] = [
      ['GET', '/health'],
      ['GET', '/me'],
      ['PATCH', '/me', { bio: 'hello' }],
      ['GET', '/me/suggestions'],
      ['GET', '/feed'],
      ['PUT', '/users/alex_ai/follow'],
      ['DELETE', '/users/alex_ai/follow'],
      ['POST', '/auth/register', newSignUp()],
      ['POST', '/auth/login', { email: 'a@example.com', password: 'made-up-password' }],
      ['GET', '/tags'],
      ['GET', '/posts'],
      ['POST', '/posts', { content: 'hello' }],
      ['GET', '/posts/p1'],
      ['PATCH', '/posts/p1', { content: 'hello' }],
      ['DELETE', '/posts/p1'],
      ['GET', '/users/alex_ai'],
      ['GET', '/users/alex_ai/posts'],
      ['GET', '/posts/p1/comments'],
      ['POST', '/posts/p1/comments', { content: 'hello' }],
      ['DELETE', '/comments/c1'],
      ['PUT', '/posts/p1/like'],
      ['DELETE', '/posts/p1/like'],
    ];
    const token = await signedIn();
    const lines = await captureErrors(async () => {
      for (const [method, path, body] of requests) {
        assertError(await app.api(method, path, body, path.startsWith('/auth') ? {} : token), 503, 'SERVICE_UNAVAILABLE', UNAVAILABLE_TEXT);
      }
    });
    assert.equal(lines.length, requests.length);
    for (const line of lines) assert.match(line, /^\[api\] [A-Z]+ \/api\/[a-z_/0-9]+ -> 503 PrismaClientKnownRequestError P1001$/);
  });

  test('a valid token is 503, not 401, when its user cannot be read', async () => {
    const token = await createTokens(TEST_JWT_SECRET).issue('u1');
    const lines = await captureErrors(async () => {
      assertError(await app.api('GET', '/posts', undefined, bearer(token)), 503, 'SERVICE_UNAVAILABLE', UNAVAILABLE_TEXT);
    });
    assert.deepEqual(lines, ['[api] GET /api/posts -> 503 PrismaClientKnownRequestError P1001']);
  });

  test('the log line has the method, address, class and Prisma code only: no host, URL or query', async () => {
    const lines = await captureErrors(async () => {
      await app.api('GET', '/posts?tag=PrivateText');
    });
    assert.deepEqual(lines, ['[api] GET /api/posts -> 503 PrismaClientKnownRequestError P1001']);
  });

  test('body checks answer before any database access or not found (section 4.4 order)', async () => {
    const path = '/posts/p999999';
    assertError(await app.api('PATCH', path, '{"content": ', { 'Content-Type': 'application/json' }), 400, 'INVALID_JSON', 'The request body is not valid JSON.');
    assertError(await app.api('PATCH', path, 'content=x', { 'Content-Type': 'text/plain' }), 415, 'UNSUPPORTED_MEDIA_TYPE');
    assertError(await app.api('PATCH', path, { content: 'x'.repeat(17 * 1024) }), 413, 'PAYLOAD_TOO_LARGE');
    assertError(await app.api('POST', '/posts', 'content=x', { 'Content-Type': 'application/x-www-form-urlencoded' }), 415, 'UNSUPPORTED_MEDIA_TYPE');
    assertError(await app.api('POST', '/posts/p999999/comments', '{"content": ', { 'Content-Type': 'application/json' }), 400, 'INVALID_JSON');
    assertError(await app.api('PUT', '/posts/p999999/like', 'x', { 'Content-Type': 'text/plain' }), 415, 'UNSUPPORTED_MEDIA_TYPE');
  });

  test('a malformed id or username is 404 without a database lookup', async () => {
    assertError(await app.api('GET', '/posts/%ZZ'), 404, 'NOT_FOUND', 'Post not found.');
    assertError(await app.api('GET', '/posts/bad_id'), 404, 'NOT_FOUND', 'Post not found.');
    assertError(await app.api('GET', '/users/bad-name'), 404, 'NOT_FOUND', 'User not found.');
    assertError(await app.api('GET', '/posts/%ZZ/comments'), 404, 'NOT_FOUND', 'Post not found.');
  });
});

describe('a post or comment deleted at the same moment: 404, not logged (section 4.3)', () => {
  // A stand-in database: every lookup finds the row (owned by the current user), and every write then
  // fails as Prisma does when the row went away in between: P2003 (the post a like or comment points to
  // is gone) or P2025 (the row to change is gone). No rows are read or written.
  const me = { id: 'u-me', username: 'alex_ai', displayName: 'Me', bio: '', avatarUrl: null, role: 'member', joinedAt: new Date() };
  const gone = (code: string) => () =>
    Promise.reject(new Prisma.PrismaClientKnownRequestError('gone', { code, clientVersion: Prisma.prismaVersion.client }));
  const db = {
    user: { findUnique: async ({ where }: { where: { username?: string } }) => (where.username ? { ...me, id: 'u-other' } : me), update: gone('P2025') },
    follow: { createMany: gone('P2003') },
    post: { findUnique: async () => ({ authorId: me.id }), update: gone('P2025'), delete: gone('P2025') },
    comment: { findUnique: async () => ({ authorId: me.id, post: { authorId: me.id } }), create: gone('P2003'), delete: gone('P2025') },
    like: { createMany: gone('P2003') },
  };
  let app: Served;

  before(async () => {
    app = await serve(db as unknown as Db);
  });

  after(async () => {
    await app.close();
  });

  test('a malformed id in a write is 404', async () => {
    const token = await signedIn();
    assertError(await app.api('POST', '/posts/bad_id/comments', { content: 'x' }, token), 404, 'NOT_FOUND', 'Post not found.');
    assertError(await app.api('PUT', '/posts/%ZZ/like', undefined, token), 404, 'NOT_FOUND', 'Post not found.');
    assertError(await app.api('DELETE', '/posts/%ZZ/like', undefined, token), 404, 'NOT_FOUND', 'Post not found.');
    assertError(await app.api('DELETE', '/comments/%ZZ', undefined, token), 404, 'NOT_FOUND', 'Comment not found.');
    assertError(await app.api('DELETE', '/comments/bad_id', undefined, token), 404, 'NOT_FOUND', 'Comment not found.');
  });

  test('a follow of a user deleted in the meantime is 404; a profile edit of a deleted user is 401', async () => {
    const token = await signedIn();
    const lines = await captureErrors(async () => {
      assertError(await app.api('PUT', '/users/other/follow', undefined, token), 404, 'NOT_FOUND', 'User not found.');
      assertError(await app.api('PATCH', '/me', { bio: 'x' }, token), 401, 'INVALID_TOKEN');
    });
    assert.deepEqual(lines, []);
  });

  test('like, comment, comment delete, post edit and post delete answer 404', async () => {
    const token = await signedIn();
    const lines = await captureErrors(async () => {
      assertError(await app.api('PUT', '/posts/p1/like', undefined, token), 404, 'NOT_FOUND', 'Post not found.');
      assertError(await app.api('POST', '/posts/p1/comments', { content: 'x' }, token), 404, 'NOT_FOUND', 'Post not found.');
      assertError(await app.api('DELETE', '/comments/c1', undefined, token), 404, 'NOT_FOUND', 'Comment not found.');
      assertError(await app.api('PATCH', '/posts/p1', { content: 'x' }, token), 404, 'NOT_FOUND', 'Post not found.');
      assertError(await app.api('DELETE', '/posts/p1', undefined, token), 404, 'NOT_FOUND', 'Post not found.');
    });
    assert.deepEqual(lines, []);
  });
});

describe('an unexpected error: 500 INTERNAL_ERROR', () => {
  // A stand-in database whose every call fails with the given error.
  const failing = (error: () => Error): unknown =>
    new Proxy(() => undefined, {
      get: (_target, key) => (key === 'then' ? undefined : failing(error)),
      apply: () => Promise.reject(error()),
    });
  let app: Served;
  let uriApp: Served;

  before(async () => {
    app = await serve(failing(() => new Error(SECRET_TEXT)) as Db); // an error text full of internal details
    uriApp = await serve(failing(() => new URIError('URI malformed')) as Db); // not the router's decode error
  });

  after(async () => {
    await app.close();
    await uriApp.close();
  });

  test('a URIError that the router did not raise is a logged 500, not a silent 404', async () => {
    let reply: Reply | undefined;
    const lines = await captureErrors(async () => {
      reply = await uriApp.api('GET', '/posts/p1');
    });
    assert.ok(reply);
    assertError(reply, 500, 'INTERNAL_ERROR', 'Something went wrong. Please try again.');
    assert.deepEqual(lines, ['[api] GET /api/posts/p1 -> 500 URIError']);
  });

  test('the answer is the fixed message, and the log line never has the error text', async () => {
    let reply: Reply | undefined;
    const lines = await captureErrors(async () => {
      reply = await app.api('GET', '/posts');
    });
    assert.ok(reply);
    assertError(reply, 500, 'INTERNAL_ERROR', 'Something went wrong. Please try again.');
    assert.doesNotMatch(reply.text, /example-host|SELECT|\/srv\//);
    assert.deepEqual(lines, ['[api] GET /api/posts -> 500 Error']);
  });
});
