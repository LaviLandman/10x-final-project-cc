// Sign-up, sign-in, the token and the seed passwords (specs/stage-3.md sections 4.3 to 4.5 and 4.10).

import assert from 'node:assert/strict';
import { after, before, describe, mock, test } from 'node:test';
import { SignJWT, UnsecuredJWT } from 'jose';
import { setSeedPassword } from '../../prisma/seed-passwords.ts';
import { createApp } from '../../server/app.ts';
import { assertError, bearer, ME_KEYS, newSignUp, start, TEST_JWT_SECRET, TEST_PREFIX, type Reply, type TestContext, type TestUser } from './helpers.ts';

const WRONG = 'Email or password is wrong.';
const ENDED = 'Your session has ended. Please sign in again.';
const EMAIL = 'Enter a valid email address.';
const PASSWORD = 'Password must be 8 to 128 characters.';
const USERNAME = 'Username must be 3 to 32 letters (a-z), digits or underscores.';
const NAME = 'Name must be 1 to 80 characters.';

let t: TestContext;
let user: TestUser;

before(async () => {
  t = await start();
  user = await t.signUp();
});

after(async () => {
  await t.finish();
});

describe('sign-up', () => {
  test('answers 201 with a token and the new user, with the defaults of a new user', async () => {
    const fields = newSignUp();
    const reply = await t.visitor('POST', '/auth/register', { ...fields, email: `  ${fields.email.toUpperCase()} `, username: fields.username.toUpperCase(), displayName: '  Dana Levi  ' });
    assert.equal(reply.status, 201);
    assert.deepEqual(Object.keys(reply.body).sort(), ['token', 'user']);
    assert.deepEqual(Object.keys(reply.body.user).sort(), ME_KEYS);
    const { id, joinedAt, ...rest } = reply.body.user;
    assert.ok(id);
    assert.ok(Math.abs(Date.now() - Date.parse(joinedAt)) < 2 * 86_400_000);
    assert.deepEqual(rest, { username: fields.username, email: fields.email, displayName: 'Dana Levi', bio: '', avatarUrl: null, role: 'Member' });
    const me = await t.visitor('GET', '/me', undefined, bearer(reply.body.token));
    assert.deepEqual(me.body, reply.body.user);
  });

  test('stores an Argon2id hash with the settings of section 4.3, and a different one for the same password', async () => {
    const twin = await t.signUp({ password: user.password });
    const rows = await t.db.user.findMany({ where: { id: { in: [user.id, twin.id] } }, select: { passwordHash: true } });
    assert.equal(rows.length, 2);
    for (const row of rows) assert.ok(row.passwordHash?.startsWith('$argon2id$v=19$m=19456,t=2,p=1$'));
    assert.ok(rows[0]!.passwordHash !== rows[1]!.passwordHash);
  });

  test('each broken rule answers 400 with its message, in the order of the table', async () => {
    const good = newSignUp();
    const cases: [Record<string, unknown>, string][] = [
      ...[undefined, null, 5, '', 'no-at.example.com', 'a@b', 'a@@example.com', 'a b@example.com', 'a@exa mple.com', 'a\u0000@example.com', `${'a'.repeat(243)}@example.com`].map((email): [Record<string, unknown>, string] => [{ email }, EMAIL]),
      ...[undefined, null, 12345678, '1234567', 'x'.repeat(129)].map((password): [Record<string, unknown>, string] => [{ password }, PASSWORD]),
      ...[undefined, 'ab', 'a'.repeat(33), 'bad-name', 'bad name', ' abc', 'abc\u212a', '\u05d0\u05d1\u05d2'].map((username): [Record<string, unknown>, string] => [{ username }, USERNAME]),
      ...[undefined, '', '   ', 'x'.repeat(81), 'a\u0000b'].map((displayName): [Record<string, unknown>, string] => [{ displayName }, NAME]),
      [{ email: '', password: '', username: '', displayName: '' }, EMAIL],
      [{ password: '', username: '', displayName: '' }, PASSWORD],
      [{ username: '', displayName: '' }, USERNAME],
      [{ email: '', role: 'admin' }, 'Unknown field: role.'],
      [{ passwordHash: 'x' }, 'Unknown field: passwordHash.'],
    ];
    for (const [change, message] of cases) {
      assertError(await t.visitor('POST', '/auth/register', { ...good, ...change }), 400, 'VALIDATION_ERROR', message);
    }
    assertError(await t.visitor('POST', '/auth/register', []), 400, 'VALIDATION_ERROR', 'Request body must be a JSON object.');
    assert.equal(await t.db.user.count({ where: { username: good.username } }), 0);
  });

  test('the longest and shortest allowed values are accepted', async () => {
    const { username } = newSignUp();
    const long = await t.signUp({ username: username.padEnd(32, 'x'), password: ' '.repeat(128), displayName: 'n'.repeat(80), email: `${username.padEnd(242, 'a')}@example.com` });
    assert.equal(long.email.length, 254);
    await t.signUp({ password: '12345678' });
  });

  test('a registered email and a taken username answer 409, the email first', async () => {
    const other = newSignUp();
    const emailTaken = 'This email is already registered. Sign in instead.';
    assertError(await t.visitor('POST', '/auth/register', { ...other, email: user.email.toUpperCase() }), 409, 'EMAIL_TAKEN', emailTaken);
    assertError(await t.visitor('POST', '/auth/register', { ...other, username: user.username.toUpperCase() }), 409, 'USERNAME_TAKEN', 'This username is taken.');
    assertError(await t.visitor('POST', '/auth/register', { ...other, email: user.email, username: user.username }), 409, 'EMAIL_TAKEN', emailTaken);
  });

  test('two sign-ups at the same moment with one email create one user', async () => {
    const [a, b] = [newSignUp(), newSignUp()];
    const replies = await Promise.all([t.visitor('POST', '/auth/register', a), t.visitor('POST', '/auth/register', { ...b, email: a.email })]);
    assert.deepEqual(replies.map((reply) => reply.status).sort(), [201, 409]);
    assert.equal(await t.db.user.count({ where: { email: a.email } }), 1);
  });

  test('two sign-ups at the same moment with one username create one user', async () => {
    const [a, b] = [newSignUp(), newSignUp()];
    const replies = await Promise.all([t.visitor('POST', '/auth/register', a), t.visitor('POST', '/auth/register', { ...b, username: a.username })]);
    assert.deepEqual(replies.map((reply) => reply.status).sort(), [201, 409]);
    assertError(replies.find((reply) => reply.status === 409)!, 409, 'USERNAME_TAKEN');
  });
});

describe('sign-in', () => {
  test('answers 200 with a token and the user; the email is trimmed and in any letter case', async () => {
    const reply = await t.visitor('POST', '/auth/login', { email: ` ${user.email.toUpperCase()} `, password: user.password });
    assert.equal(reply.status, 200);
    assert.equal(reply.body.user.id, user.id);
    assert.equal((await t.visitor('GET', '/me', undefined, bearer(reply.body.token))).body.id, user.id);
  });

  test('a wrong password, an unknown email and a user without a password give the same answer', async () => {
    const without = await t.db.user.create({ data: { ...newSignUpRow(), passwordHash: null } });
    t.trackUser(without.id);
    const attempts = [
      { email: user.email, password: `${user.password}x` },
      { email: user.email, password: ` ${user.password}` },
      { email: user.email, password: 'short' },
      { email: `nobody-${user.email}`, password: user.password },
      { email: `${without.username}@example.com`, password: user.password },
      { email: 'not an email', password: user.password },
      { email: 'a\u0000@example.com', password: user.password },
    ];
    const replies: Reply[] = [];
    for (const attempt of attempts) replies.push(await t.visitor('POST', '/auth/login', attempt));
    for (const reply of replies) {
      assertError(reply, 401, 'INVALID_CREDENTIALS', WRONG);
      assert.equal(reply.text, replies[0]!.text);
      assert.equal(reply.headers.get('www-authenticate'), null);
    }
  });

  test('a missing, empty or non-text value answers 400', async () => {
    for (const change of [{ email: undefined }, { email: ' ' }, { email: 5 }, { password: undefined }, { password: '' }, { password: ['x'] }]) {
      assertError(await t.visitor('POST', '/auth/login', { email: user.email, password: user.password, ...change }), 400, 'VALIDATION_ERROR', 'Enter your email and password.');
    }
    assertError(await t.visitor('POST', '/auth/login', { email: user.email, password: user.password, userId: 'u1' }), 400, 'VALIDATION_ERROR', 'Unknown field: userId.');
  });

  test('an old token does not block sign-in, sign-up or the health check', async () => {
    const old = bearer('not-a-token');
    assert.equal((await t.visitor('POST', '/auth/login', { email: user.email, password: user.password }, old)).status, 200);
    assertError(await t.visitor('POST', '/auth/register', {}, old), 400, 'VALIDATION_ERROR');
    assert.equal((await t.visitor('GET', '/health', undefined, old)).status, 200);
    assertError(await t.visitor('GET', '/auth/nothing', undefined, old), 404, 'NOT_FOUND', 'Unknown API address.');
  });
});

/** A user row as another way of signing up could leave it. */
function newSignUpRow() {
  const { email, username, displayName } = newSignUp();
  return { email, username, displayName, bio: '', role: 'Member', joinedAt: new Date() };
}

describe('the token', () => {
  const key = new TextEncoder().encode(TEST_JWT_SECRET);
  const now = Math.floor(Date.now() / 1000);
  const claims = () => ({ sub: user.id, iat: now, exp: now + 3600, iss: 'devpulse', aud: 'devpulse-api' });
  const sign = (payload: Record<string, unknown>, alg = 'HS256', signingKey: Uint8Array = key) =>
    new SignJWT(payload).setProtectedHeader({ alg }).sign(signingKey);

  test('holds the five claims only and is valid for one hour', () => {
    const [head = '', body = ''] = user.token.split('.');
    assert.deepEqual(JSON.parse(Buffer.from(head, 'base64url').toString()), { alg: 'HS256' });
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString());
    assert.deepEqual(Object.keys(payload).sort(), ['aud', 'exp', 'iat', 'iss', 'sub']);
    assert.equal(payload.sub, user.id);
    assert.equal(payload.exp - payload.iat, 3600);
  });

  test('a hand-made token with the right key and claims works (so the next test refuses for the named reason)', async () => {
    assert.equal((await t.visitor('GET', '/me', undefined, bearer(await sign(claims())))).body.id, user.id);
  });

  test('every bad token answers 401 INVALID_TOKEN, also on addresses that anyone may read', async () => {
    const [head = '', body = '', signature = ''] = user.token.split('.');
    const otherBody = Buffer.from(JSON.stringify({ ...claims(), sub: t.currentUserId })).toString('base64url');
    const gone = await t.signUp();
    await t.db.user.delete({ where: { id: gone.id } });
    const { sub, ...noSub } = claims();
    const { exp, ...noExp } = claims();
    const { iat, ...noIat } = claims();
    const { iss, ...noIss } = claims();
    const { aud, ...noAud } = claims();
    const bad: Record<string, string> = {
      'changed content': `${head}.${otherBody}.${signature}`,
      'changed signature': `${head}.${body}.${signature.startsWith('A') ? 'B' : 'A'}${signature.slice(1)}`,
      'no signature': `${head}.${body}.`,
      expired: await sign({ ...claims(), iat: now - 7200, exp: now - 3600 }),
      'another key': await sign(claims(), 'HS256', new TextEncoder().encode('x'.repeat(40))),
      'another algorithm': await sign(claims(), 'HS512'),
      'alg none': new UnsecuredJWT(claims()).encode(),
      'wrong issuer': await sign({ ...claims(), iss: 'someone' }),
      'wrong audience': await sign({ ...claims(), aud: 'something' }),
      'no user': await sign(noSub),
      'no expiry': await sign(noExp),
      'no time of issue': await sign(noIat),
      'no issuer': await sign(noIss),
      'no audience': await sign(noAud),
      'an id that cannot exist': await sign({ ...claims(), sub: 'a\u0001b' }),
      'a user who no longer exists': gone.token,
      'not a token': 'hello',
    };
    for (const [name, token] of Object.entries(bad)) {
      for (const [method, path] of [['GET', '/me'], ['GET', '/posts?limit=1']] as const) {
        const reply = await t.visitor(method, path, undefined, bearer(token));
        assert.equal(reply.status, 401, `${name} on ${path}`);
        assertError(reply, 401, 'INVALID_TOKEN', ENDED);
        assert.equal(reply.headers.get('www-authenticate'), 'Bearer', name);
      }
    }
    for (const header of [user.token, `Basic ${user.token}`, 'Bearer', `Bearer ${user.token} x`]) {
      assertError(await t.visitor('GET', '/me', undefined, { Authorization: header }), 401, 'INVALID_TOKEN', ENDED);
    }
  });

  test('the body checks answer before the token, and the token before not found and the input', async () => {
    const old = bearer('hello');
    assertError(await t.visitor('POST', '/posts', '{', { ...old, 'Content-Type': 'application/json' }), 400, 'INVALID_JSON');
    assertError(await t.visitor('PATCH', '/posts/bad_id', { nope: 1 }, old), 401, 'INVALID_TOKEN');
    assertError(await t.visitor('DELETE', '/posts/%ZZ', undefined, old), 401, 'INVALID_TOKEN');
  });

  test('new posts, comments and likes carry the signed-in user', async () => {
    const post = await user.api('POST', '/posts', { content: `${TEST_PREFIX} signed in` });
    assert.equal(post.status, 201);
    assert.equal(post.body.author.id, user.id);
    const comment = await user.api('POST', `/posts/${post.body.id}/comments`, { content: `${TEST_PREFIX} signed in` });
    assert.equal(comment.body.author.id, user.id);
    assert.equal((await user.api('PUT', `/posts/${post.body.id}/like`)).body.isLikedByCurrentUser, true);
    assert.equal(await t.db.like.count({ where: { postId: post.body.id, userId: user.id } }), 1);
    assert.equal((await user.api('GET', `/posts/${post.body.id}`)).body.isLikedByCurrentUser, true);
    assert.equal((await t.visitor('GET', `/posts/${post.body.id}`)).body.isLikedByCurrentUser, false);
    assertError(await t.api('DELETE', `/posts/${post.body.id}`), 403, 'FORBIDDEN'); // another signed-in user
    assert.equal((await user.api('DELETE', `/posts/${post.body.id}`)).status, 204);
  });

  test('the server refuses a short key, without showing it', () => {
    const short = 'k'.repeat(31);
    assert.throws(() => createApp(t.db, { jwtSecret: short }), (error: Error) => /JWT_SECRET/.test(error.message) && !error.message.includes(short));
  });
});

test('no answer has a private field, and nothing secret is logged', async () => {
  const logged: string[] = [];
  const spies = (['log', 'info', 'warn', 'error'] as const).map((name) =>
    mock.method(console, name, (...args: unknown[]) => void logged.push(args.map(String).join(' '))));
  const replies: Reply[] = [];
  try {
    replies.push(await t.visitor('POST', '/auth/login', { email: user.email, password: user.password }));
    replies.push(await t.visitor('POST', '/auth/login', { email: user.email, password: 'wrong-password' }));
    replies.push(await t.visitor('POST', '/auth/register', { ...newSignUp(), email: user.email }));
    replies.push(await user.api('GET', '/me'));
    const post = await user.api('POST', '/posts', { content: `${TEST_PREFIX} private` });
    const outside = [post, await user.api('POST', `/posts/${post.body.id}/comments`, { content: 'x' })];
    for (const path of [`/users/${user.username}`, `/users/${user.username}/posts`, '/posts?limit=5', `/posts/${post.body.id}`, `/posts/${post.body.id}/comments`]) {
      outside.push(await t.visitor('GET', path));
    }
    for (const reply of outside) assert.ok(!reply.text.includes(user.email) && !reply.text.includes('"email"'), 'an email is in a public answer');
    replies.push(...outside);
  } finally {
    for (const spy of spies) spy.mock.restore();
  }
  for (const reply of replies) {
    assert.ok(!reply.text.includes(user.password), 'a password is in an answer');
    assert.doesNotMatch(reply.text, /argon2|passwordHash|googleSub/i);
  }
  assert.deepEqual(logged, []);
});

test('the seed password: set, changed, removed, and an address someone else has', async () => {
  const seeded = await t.signUp({ email: `first-${newSignUp().email}` });
  const clash = await t.signUp({ email: `second-${newSignUp().email}` });
  await t.signUp({ email: `${clash.username}@example.com` });
  const users = [seeded, clash].map(({ id, username }) => ({ id, username }));
  const email = `${seeded.username}@example.com`;
  const signIn = async (password: string) => (await t.visitor('POST', '/auth/login', { email, password })).status;

  assert.deepEqual(await setSeedPassword(t.db, users, 'first-password'), [clash.username]);
  assert.equal(await signIn('first-password'), 200);
  const row = await t.db.user.findUnique({ where: { id: clash.id }, select: { email: true, passwordHash: true } });
  assert.deepEqual(row, { email: null, passwordHash: null });

  await setSeedPassword(t.db, users, 'second-password');
  assert.deepEqual([await signIn('first-password'), await signIn('second-password')], [401, 200]);

  assert.deepEqual(await setSeedPassword(t.db, users, ''), []);
  assert.equal(await signIn('second-password'), 401);
  const cleared = await t.db.user.findUnique({ where: { id: seeded.id }, select: { email: true, passwordHash: true } });
  assert.deepEqual(cleared, { email: null, passwordHash: null });
});
