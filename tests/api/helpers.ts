// Shared setup for the API tests (specs/stage-2.md section 4.10 and specs/stage-3.md section 4.11).
// Each test file starts the app in its own process on a free 127.0.0.1 port, uses the database in
// DATABASE_URL, and deletes exactly the rows it created, also when a test fails.

import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { createApp } from '../../server/app.ts';
import { createDb, type Db } from '../../server/db.ts';
import type { GoogleCheck } from '../../server/googleUsers.ts';

export interface Counts {
  users: number;
  posts: number;
  comments: number;
  likes: number;
  follows: number;
}

export interface Reply {
  status: number;
  headers: Headers;
  text: string;
  body: any; // parsed JSON, or null when the body is empty or not JSON
}

export interface TestContext {
  db: Db;
  base: string;
  /** The user this test file signed up: `api` sends their token. */
  currentUserId: string;
  /** A seeded user, for content that belongs to someone else. */
  otherUserId: string;
  /** Sends a request as the signed-in test user, unless the headers have an Authorization of their own. */
  api: Api;
  /** Sends a request without a token. */
  visitor: Api;
  /** Creates a post through the API and records its id for cleanup. */
  createPost: (content: string, tags?: string[]) => Promise<Reply>;
  /** Records a post id (created any other way) for cleanup. */
  track: (postId: string) => void;
  /** Signs up a new made-up user through the API and records it for cleanup. */
  signUp: (fields?: Partial<SignUpFields>) => Promise<TestUser>;
  /** Records a user id (created any other way) for cleanup. */
  trackUser: (userId: string) => void;
  /**
   * Deletes the recorded posts (their comments and likes go with them) and the recorded users with
   * everything they made, checks that the five table counts
   * are back to what they were at the start (AC2-2), then closes the server and Prisma.
   */
  finish: () => Promise<void>;
  countsAtStart: Counts;
}

export interface SignUpFields {
  email: string;
  password: string;
  username: string;
  displayName: string;
}

/** A signed-up test user, with a request function that sends its token. */
export interface TestUser extends SignUpFields {
  id: string;
  token: string;
  api: Api;
}

/** Made-up sign-up fields that no other run uses. */
export function newSignUp(): SignUpFields {
  const username = `apitest_${randomBytes(6).toString('hex')}`;
  return { email: `${username}@example.com`, password: randomBytes(12).toString('hex'), username, displayName: 'Api Test' };
}

export const bearer = (token: string): Record<string, string> => ({ Authorization: `Bearer ${token}` });

/** Marks every post the tests create, so a person can recognize one if a run is ever interrupted. */
export const TEST_PREFIX = '[api-test]';

export async function counts(db: Db): Promise<Counts> {
  // One after another, on one connection (see prisma/seed.ts).
  const users = await db.user.count();
  const posts = await db.post.count();
  const comments = await db.comment.count();
  const likes = await db.like.count();
  const follows = await db.follow.count();
  return { users, posts, comments, likes, follows };
}

/** Deletes these users with everything they made; their follows go with them. */
export async function deleteUsers(db: Db, userIds: string[]): Promise<void> {
  if (userIds.length === 0) return;
  await db.$transaction([
    db.like.deleteMany({ where: { userId: { in: userIds } } }),
    db.comment.deleteMany({ where: { authorId: { in: userIds } } }),
    db.post.deleteMany({ where: { authorId: { in: userIds } } }),
    db.user.deleteMany({ where: { id: { in: userIds } } }),
  ]);
}

export type Api = (method: string, path: string, body?: unknown, headers?: Record<string, string>) => Promise<Reply>;

export interface Served {
  base: string;
  api: Api;
  close: () => Promise<void>;
}

/** The key that signs the tokens of this test file: random, so the tests need no JWT_SECRET. */
export const TEST_JWT_SECRET = randomBytes(32).toString('base64');

/** Starts the app for the given database on a free 127.0.0.1 port. */
export async function serve(db: Db, googleCheck: GoogleCheck | null = null): Promise<Served> {
  const server: Server = await new Promise((resolve, reject) => {
    const s = createApp(db, { jwtSecret: TEST_JWT_SECRET, googleCheck }).listen(0, '127.0.0.1', (error?: Error) => (error ? reject(error) : resolve(s)));
  });
  const { port } = server.address() as AddressInfo;
  const base = `http://127.0.0.1:${port}/api`;

  const api: Api = async (method, path, body, headers = {}) => {
    const init: RequestInit = { method, headers: { ...headers } };
    if (body !== undefined) {
      init.body = typeof body === 'string' ? body : JSON.stringify(body);
      if (typeof body !== 'string') (init.headers as Record<string, string>)['Content-Type'] = 'application/json';
    }
    const response = await fetch(base + path, init);
    const text = await response.text();
    let parsed: unknown = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = null;
    }
    return { status: response.status, headers: response.headers, text, body: parsed };
  };

  const close = async (): Promise<void> => {
    const closed = new Promise<void>((resolve) => server.close(() => resolve()));
    server.closeAllConnections();
    await closed;
  };

  return { base, api, close };
}

export async function start(googleCheck: GoogleCheck | null = null): Promise<TestContext> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is not set. Run the tests with npm run test:api.');
  const db = createDb(connectionString);
  const { base, api: send, close } = await serve(db, googleCheck);

  // Every new user is recorded here, also one from a sign-up that a test expected to be refused.
  const createdUsers = new Set<string>();
  const visitor: Api = async (method, path, body, headers) => {
    const reply = await send(method, path, body, headers);
    if ((path === '/auth/register' && reply.status === 201) || (path === '/auth/google' && reply.status === 200)) {
      createdUsers.add(reply.body.user.id);
    }
    return reply;
  };

  const other = await db.user.findFirst({ where: { posts: { some: {} } }, orderBy: { id: 'asc' } });
  assert.ok(other, 'the seeded users are missing: run npm run db:seed');

  const created = new Set<string>();
  const countsAtStart = await counts(db);

  const signUp: TestContext['signUp'] = async (fields = {}) => {
    const values = { ...newSignUp(), ...fields };
    const reply = await visitor('POST', '/auth/register', values);
    assert.equal(reply.status, 201, 'the test user could not sign up');
    const { token, user } = reply.body as { token: string; user: { id: string } };
    return {
      ...values,
      id: user.id,
      token,
      api: (method, path, body, headers = {}) => visitor(method, path, body, { ...bearer(token), ...headers }),
    };
  };

  const me = await signUp();
  const { api } = me;

  const createPost: TestContext['createPost'] = async (content, tags) => {
    const reply = await api('POST', '/posts', tags === undefined ? { content } : { content, tags });
    if (reply.status === 201 && typeof reply.body?.id === 'string') created.add(reply.body.id);
    return reply;
  };

  const finish = async (): Promise<void> => {
    try {
      if (created.size > 0) await db.post.deleteMany({ where: { id: { in: [...created] } } });
      await deleteUsers(db, [...createdUsers]);
      assert.deepEqual(await counts(db), countsAtStart, 'the five table counts changed during this test file');
    } finally {
      await close();
      await db.$disconnect();
    }
  };

  return {
    db,
    base,
    currentUserId: me.id,
    otherUserId: other.id,
    api,
    visitor,
    createPost,
    track: (postId) => created.add(postId),
    signUp,
    trackUser: (userId) => createdUsers.add(userId),
    finish,
    countsAtStart,
  };
}

/** The error shape of section 4.3, with the expected status, code and (optionally) message. */
export function assertError(reply: Reply, status: number, code: string, message?: string): void {
  assert.equal(reply.status, status, `expected ${status}, got ${reply.status}: ${reply.text}`);
  assert.deepEqual(Object.keys(reply.body ?? {}), ['error']);
  assert.deepEqual(Object.keys(reply.body.error).sort(), ['code', 'message']);
  assert.equal(reply.body.error.code, code);
  if (message !== undefined) assert.equal(reply.body.error.message, message);
  assertNoInternals(reply);
}

/** No database or Prisma text, SQL, file paths or stack traces in a response (AC2-14). */
export function assertNoInternals(reply: Reply): void {
  const forbidden = [/prisma/i, /postgres/i, /neon\.tech/i, /\bselect\b.*\bfrom\b/i, /\binsert into\b/i, /\/Users\//, /node_modules/, /\bat .+:\d+:\d+/, /\.ts\b/, /P\d{4}\b/];
  for (const pattern of forbidden) assert.doesNotMatch(reply.text, pattern, `response contains ${pattern}`);
}

export const USER_KEYS = ['avatarUrl', 'bio', 'displayName', 'id', 'joinedAt', 'role', 'username'];
export const ME_KEYS = [...USER_KEYS, 'email'].sort();
export const POST_KEYS = ['author', 'commentsCount', 'content', 'createdAt', 'id', 'isLikedByCurrentUser', 'likesCount', 'tags', 'updatedAt'];

export const COMMENT_KEYS = ['author', 'content', 'createdAt', 'id', 'postId'];

export function assertCommentShape(comment: any): void {
  assert.deepEqual(Object.keys(comment).sort(), COMMENT_KEYS);
  assertUserShape(comment.author);
  assert.equal(typeof comment.content, 'string');
  assert.equal(new Date(comment.createdAt).toISOString(), comment.createdAt);
}

export function assertUserShape(user: any): void {
  assert.deepEqual(Object.keys(user).sort(), USER_KEYS);
  assert.match(user.joinedAt, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(user.avatarUrl === null || typeof user.avatarUrl === 'string');
}

export function assertPostShape(post: any): void {
  assert.deepEqual(Object.keys(post).sort(), POST_KEYS);
  assertUserShape(post.author);
  assert.ok(Array.isArray(post.tags));
  assert.equal(typeof post.likesCount, 'number');
  assert.equal(typeof post.commentsCount, 'number');
  assert.equal(typeof post.isLikedByCurrentUser, 'boolean');
  assert.equal(new Date(post.createdAt).toISOString(), post.createdAt);
  assert.equal(new Date(post.updatedAt).toISOString(), post.updatedAt);
}

/** Newest first, then id descending (section 4.6). */
export function isNewestFirst(posts: { createdAt: string; id: string }[]): boolean {
  return posts.every((post, i) => {
    if (i === 0) return true;
    const prev = posts[i - 1]!;
    return prev.createdAt > post.createdAt || (prev.createdAt === post.createdAt && prev.id > post.id);
  });
}
