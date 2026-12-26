// POST /api/auth/google (specs/stage-3.md sections 4.3 and 4.4). The app gets a stand-in for the check
// with Google, so these tests never contact Google.

import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { after, before, describe, test } from 'node:test';
import { displayNameFor, usernamesFor, type GoogleAccount } from '../../server/googleUsers.ts';
import { assertError, bearer, ME_KEYS, serve, start, TEST_PREFIX, type TestContext } from './helpers.ts';

const FAILED = 'Google sign-in did not work. Please try again.';
const UNAVAILABLE = 'Google sign-in is not available right now.';

/** The accounts the stand-in knows, by credential. */
const accounts = new Map<string, GoogleAccount>();
let isGoogleDown = false;
let t: TestContext;

/** A made-up Google account; returns its credential. */
function account(fields: Partial<GoogleAccount> = {}): string {
  const id = randomBytes(6).toString('hex');
  accounts.set(id, { sub: `test-${id}`, email: `apitest_${id}@example.com`, emailVerified: true, name: `Apitest ${id}`, ...fields });
  return id;
}

const signIn = (credential: unknown) => t.visitor('POST', '/auth/google', { credential });

before(async () => {
  t = await start(async (credential) => {
    if (isGoogleDown) throw new Error(`no connection for ${credential}`);
    return accounts.get(credential) ?? null;
  });
});

after(async () => {
  await t.finish();
});

describe('POST /api/auth/google', () => {
  test('the first sign-in creates a user, the next ones sign the same user in', async () => {
    const credential = account();
    const first = await signIn(credential);
    assert.equal(first.status, 200, first.text);
    assert.deepEqual(Object.keys(first.body).sort(), ['token', 'user']);
    assert.deepEqual(Object.keys(first.body.user).sort(), ME_KEYS);
    assert.equal(first.body.user.username, `apitest_${credential}`);
    assert.equal(first.body.user.displayName, `Apitest ${credential}`);
    assert.deepEqual([first.body.user.bio, first.body.user.avatarUrl, first.body.user.role], ['', null, 'Member']);
    assert.doesNotMatch(first.text, /test-|googleSub/);

    const second = await signIn(credential);
    assert.equal(second.body.user.id, first.body.user.id);
    assert.equal(await t.db.user.count({ where: { googleSub: `test-${credential}` } }), 1);
    const row = await t.db.user.findUnique({ where: { id: first.body.user.id }, select: { passwordHash: true } });
    assert.equal(row?.passwordHash, null);

    const post = await t.visitor('POST', '/posts', { content: `${TEST_PREFIX} google` }, bearer(second.body.token));
    assert.equal(post.status, 201);
    assert.equal(post.body.author.id, first.body.user.id);
  });

  test('two first sign-ins at the same moment create one user', async () => {
    const credential = account();
    const replies = await Promise.all([signIn(credential), signIn(credential), signIn(credential)]);
    assert.deepEqual(replies.map((r) => r.status), [200, 200, 200]);
    assert.equal(new Set(replies.map((r) => r.body.user.id)).size, 1);
    assert.equal(await t.db.user.count({ where: { googleSub: `test-${credential}` } }), 1);
  });

  test('the account is known by its sub only: a new email signs in and does not change the saved one', async () => {
    const credential = account();
    const first = await signIn(credential);
    const again = await signIn(account({ sub: `test-${credential}`, email: 'apitest_changed@example.com' }));
    assert.equal(again.body.user.id, first.body.user.id);
    assert.equal(again.body.user.email, first.body.user.email);
  });

  test('the email of a password account is refused, and that account is unchanged (AC3-4)', async () => {
    const user = await t.signUp();
    const read = () => t.db.user.findUnique({ where: { id: user.id }, omit: { email: false, passwordHash: false, googleSub: false } });
    const earlier = await read();
    const credential = account({ email: user.email.toUpperCase() });
    assertError(await signIn(credential), 409, 'EMAIL_TAKEN', 'This email is registered with a password. Sign in with your password.');
    assert.deepEqual(await read(), earlier);
    assert.equal(await t.db.user.count({ where: { googleSub: `test-${credential}` } }), 0);
  });

  test('the email of another Google account is refused; a Google user cannot sign in with a password', async () => {
    const first = await signIn(account());
    const { email } = first.body.user;
    assertError(await signIn(account({ email })), 409, 'EMAIL_TAKEN', 'This email is already registered with another account.');
    assertError(await t.visitor('POST', '/auth/login', { email, password: 'made-up-password' }), 401, 'INVALID_CREDENTIALS');
  });

  test('a taken username gets digits', async () => {
    const name = `Apitest ${randomBytes(4).toString('hex')}`;
    const base = name.toLowerCase().replace(' ', '_');
    assert.equal((await signIn(account({ name }))).body.user.username, base);
    assert.match((await signIn(account({ name }))).body.user.username, new RegExp(`^${base}_\\d{4}$`));
  });

  test('a token Google does not confirm, an unverified email and an unusable email are refused', async () => {
    assertError(await signIn('unknown'), 401, 'GOOGLE_SIGN_IN_FAILED', FAILED);
    assertError(await signIn(account({ emailVerified: false })), 401, 'GOOGLE_SIGN_IN_FAILED', FAILED);
    assertError(await signIn(account({ email: '' })), 401, 'GOOGLE_SIGN_IN_FAILED', FAILED);
  });

  test('the body is checked', async () => {
    for (const credential of [undefined, null, '', '  ', 5, {}]) {
      assertError(await signIn(credential), 400, 'VALIDATION_ERROR', "Send Google's credential.");
    }
    assertError(await t.visitor('POST', '/auth/google', { credential: account(), email: 'a@example.com' }), 400, 'VALIDATION_ERROR', 'Unknown field: email.');
  });

  test('no Client ID is set: 503', async () => {
    const other = await serve(t.db);
    try {
      assertError(await other.api('POST', '/auth/google', { credential: account() }), 503, 'GOOGLE_UNAVAILABLE', UNAVAILABLE);
    } finally {
      await other.close();
    }
  });

  test('Google cannot be reached: 503 with its own code, and the log has no credential', async (context) => {
    const lines: string[] = [];
    context.mock.method(console, 'error', (...args: unknown[]) => lines.push(args.join(' ')));
    isGoogleDown = true;
    try {
      assertError(await signIn('secret-credential'), 503, 'GOOGLE_UNAVAILABLE', UNAVAILABLE);
    } finally {
      isGoogleDown = false;
    }
    assert.equal(lines.length, 1);
    assert.doesNotMatch(lines.join(), /secret-credential/);
  });
});

test('usernames made from a name', () => {
  const first = (name: string) => usernamesFor(name).next().value;
  assert.equal(first("Ana O'Neil"), 'ana_o_neil');
  assert.equal(first('  --Max  Power--  '), 'max_power');
  assert.equal(first('\u05d3\u05e0\u05d4 \u05db\u05d4\u05df'), 'member');
  assert.equal(first('A B'), 'member');
  assert.equal(first(''), 'member');
  assert.equal(first('x'.repeat(100)), 'x'.repeat(24));
  const all = [...usernamesFor('x'.repeat(100))];
  assert.equal(all.length, 7);
  assert.match(all[1]!, /^x{24}_\d{4}$/);
  for (const name of all.slice(2)) assert.match(name, /^x{24}_\d{7}$/);
});

test('the saved name: one line, at most 80 characters, never half an emoji', () => {
  assert.equal(displayNameFor(' Ana\nMaria ', 'ana'), 'Ana Maria');
  assert.equal(displayNameFor('\u0000', 'ana'), 'ana');
  assert.equal(displayNameFor(`${'x'.repeat(79)}\u{1F680}`, 'x'), 'x'.repeat(79));
  assert.equal(displayNameFor('x'.repeat(200), 'x').length, 80);
});
