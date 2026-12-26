// Finds or creates the user of a Google account (specs/stage-3.md section 4.3, "Google users").

import { randomInt } from 'node:crypto';
import type { Db } from './db.ts';
import { ApiError, isDuplicate, MESSAGES } from './errors.ts';
import type { MeRow } from './serialize.ts';
import { NAME_MAX, normalizeEmail } from './validate.ts';

/** What Google says about the person who signed in. */
export interface GoogleAccount {
  sub: string;
  email: string;
  emailVerified: boolean;
  name: string;
}

/**
 * Checks an ID token with Google's public keys. Null: the token is not valid, or not for this app.
 * It throws only when Google cannot be reached.
 */
export type GoogleCheck = (credential: string) => Promise<GoogleAccount | null>;

const USERNAME_BASE_MAX = 24;
const LONG_SUFFIX_TRIES = 5;

const digits = (count: number): string => String(randomInt(10 ** count)).padStart(count, '0');

/** The usernames to try, in order. Made from the name, never from the email, which is private. */
export function* usernamesFor(name: string): Generator<string> {
  const words = name.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, USERNAME_BASE_MAX).replace(/^_+|_+$/g, '');
  const base = words.replaceAll('_', '').length < 3 ? 'member' : words;
  yield base;
  yield `${base}_${digits(4)}`;
  for (let i = 0; i < LONG_SUFFIX_TRIES; i++) yield `${base}_${digits(7)}`;
}

/** The name as it is saved: one line of at most 80 characters, without half an emoji at the end. */
export function displayNameFor(name: string, username: string): string {
  const characters = [...name.replace(/\p{Cc}+/gu, ' ').trim()];
  while (characters.join('').length > NAME_MAX) characters.pop();
  return characters.join('').trim() || username;
}

export async function signInGoogleUser(
  db: Db,
  account: GoogleAccount,
  newUser: { bio: string; avatarUrl: null; role: string; joinedAt: Date },
): Promise<MeRow> {
  const { sub: googleSub, name } = account;
  const findBySub = () => db.user.findUnique({ where: { googleSub }, omit: { email: false } });

  const failed = () => new ApiError(401, 'GOOGLE_SIGN_IN_FAILED', MESSAGES.googleFailed);
  if (googleSub === '' || !account.emailVerified) throw failed();

  const known = await findBySub();
  if (known) return known;

  const email = normalizeEmail(account.email);
  if (email === null) throw failed();
  for (const username of usernamesFor(name)) {
    try {
      return await db.user.create({
        data: { ...newUser, email, googleSub, username, displayName: displayNameFor(name, username) },
        omit: { email: false },
      });
    } catch (error) {
      if (!isDuplicate(error)) throw error;
      // Any of the three unique keys can be the reason. First: another first sign-in with this account.
      const created = await findBySub();
      if (created) return created;
      const owner = await db.user.findUnique({ where: { email }, select: { passwordHash: true } });
      if (owner) {
        throw new ApiError(409, 'EMAIL_TAKEN', owner.passwordHash ? MESSAGES.emailHasPassword : MESSAGES.emailOtherAccount);
      }
      // The username is taken: try the next one.
    }
  }
  throw new Error('No free username was found.');
}
