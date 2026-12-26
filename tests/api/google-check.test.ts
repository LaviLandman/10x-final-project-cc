// The check of Google's ID token (specs/stage-3.md section 4.3). Google's library runs for real, but with a key
// made here in place of Google's keys, so these tests never contact Google. They use no database.

import assert from 'node:assert/strict';
import { createHmac, generateKeyPairSync, sign, type KeyObject } from 'node:crypto';
import { describe, test } from 'node:test';
import { OAuth2Client } from 'google-auth-library';
import { createGoogleCheck } from '../../server/google.ts';

const CLIENT_ID = 'devpulse-test.apps.googleusercontent.com';
const KEY_ID = 'test-key';
const google = generateKeyPairSync('rsa', { modulusLength: 2048 });
const stranger = generateKeyPairSync('rsa', { modulusLength: 2048 });
const publicPem = google.publicKey.export({ type: 'spki', format: 'pem' }).toString();

/** A client that has the test key instead of Google's keys. */
function clientWith(loadKeys: () => Promise<unknown>): OAuth2Client {
  const client = new OAuth2Client();
  client.getFederatedSignonCertsAsync = loadKeys as OAuth2Client['getFederatedSignonCertsAsync'];
  return client;
}

const check = createGoogleCheck(CLIENT_ID, clientWith(async () => ({ certs: { [KEY_ID]: publicPem }, format: 'PEM' })));

const encode = (value: object): string => Buffer.from(JSON.stringify(value)).toString('base64url');

function unsigned(claims: object, header: object): string {
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    iss: 'https://accounts.google.com',
    aud: CLIENT_ID,
    sub: '1234567890',
    email: 'google_check@example.com',
    email_verified: true,
    name: 'Google Check',
    iat: now,
    exp: now + 3600,
    ...claims,
  };
  return `${encode({ alg: 'RS256', kid: KEY_ID, typ: 'JWT', ...header })}.${encode(payload)}`;
}

function token(claims: object = {}, key: KeyObject = google.privateKey, header: object = {}): string {
  const text = unsigned(claims, header);
  return `${text}.${sign('RSA-SHA256', Buffer.from(text), key).toString('base64url')}`;
}

describe('the check of Google\'s ID token', () => {
  test('a valid token gives the account', async () => {
    const account = { sub: '1234567890', email: 'google_check@example.com', emailVerified: true, name: 'Google Check' };
    assert.deepEqual(await check(token()), account);
    assert.deepEqual(await check(token({ iss: 'accounts.google.com' })), account);
  });

  test('missing or unusual claims are never read as a verified email', async () => {
    assert.deepEqual(await check(token({ email: undefined, email_verified: undefined, name: undefined })), {
      sub: '1234567890', email: '', emailVerified: false, name: '',
    });
    assert.equal((await check(token({ email_verified: false })))?.emailVerified, false);
    assert.equal((await check(token({ email_verified: 'true' })))?.emailVerified, false);
  });

  test('a token that is not valid, or not for this app, gives null', async () => {
    const now = Math.floor(Date.now() / 1000);
    const [head, , signature] = token().split('.');
    const hmacText = unsigned({}, { alg: 'HS256' });
    const bad: Record<string, string> = {
      'another app': token({ aud: 'another-app.apps.googleusercontent.com' }),
      'no audience': token({ aud: undefined }),
      'another issuer': token({ iss: 'https://accounts.example.com' }),
      expired: token({ iat: now - 7200, exp: now - 3600 }),
      'no expiry': token({ exp: undefined }),
      'signed with another key': token({}, stranger.privateKey),
      'an unknown key id': token({}, google.privateKey, { kid: 'another-key' }),
      'a changed payload': `${head}.${unsigned({ sub: '999' }, {}).split('.')[1]}.${signature}`,
      'no signature': `${unsigned({}, { alg: 'none' })}.`,
      'signed with the public key as a password': `${hmacText}.${createHmac('sha256', publicPem).update(hmacText).digest('base64url')}`,
      'not a token': 'hello',
      'three empty parts': '..',
    };
    for (const [name, credential] of Object.entries(bad)) assert.equal(await check(credential), null, name);
  });

  test('one check loads the keys once', async () => {
    let loads = 0;
    const counting = createGoogleCheck(CLIENT_ID, clientWith(async () => {
      loads += 1;
      return { certs: { [KEY_ID]: publicPem }, format: 'PEM' };
    }));
    assert.ok(await counting(token()));
    assert.equal(loads, 1);
  });

  test('it throws when Google cannot be reached or does not answer in time', async () => {
    const down = createGoogleCheck(CLIENT_ID, clientWith(async () => { throw new Error('no connection'); }));
    await assert.rejects(down(token()), /no connection/);
    const silent = createGoogleCheck(CLIENT_ID, clientWith(() => new Promise(() => {})), 20);
    await assert.rejects(silent(token()), /in time/);
  });
});
