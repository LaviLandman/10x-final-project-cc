// Input checks (specs/stage-2.md section 4.4 and specs/stage-3.md section 4.3). The server checks every input, whatever the frontend checked.

import { validationError } from './errors.ts';

export const POST_MAX = 2000;
export const COMMENT_MAX = 1000;
export const TAGS_MAX = 6;
export const LIMIT_DEFAULT = 10;
export const LIMIT_MAX = 50;
export const EMAIL_MAX = 254;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;
export const NAME_MAX = 80;
export const BIO_MAX = 300;
export const AVATAR_URL_MAX = 500;

export const SIGN_UP_FIELDS = ['email', 'password', 'username', 'displayName'] as const;
export const SIGN_IN_FIELDS = ['email', 'password'] as const;
export const GOOGLE_FIELDS = ['credential'] as const;
export const PROFILE_FIELDS = ['displayName', 'bio', 'avatarUrl'] as const;

const ID_PATTERN = /^[A-Za-z0-9-]{1,64}$/;
const USERNAME_PATTERN = /^[a-z0-9_]{1,32}$/;
const NEW_USERNAME_PATTERN = /^[A-Za-z0-9_]{3,32}$/;
const EMAIL_PATTERN = /^[^\s\p{Cc}@]+@[^\s\p{Cc}@]+\.[^\s\p{Cc}@]+$/u;
const CONTROL_CHARACTER = /\p{Cc}/u;
const TAG_PATTERN = /^[A-Za-z0-9]{1,24}$/;
const CURSOR_PATTERN = /^[A-Za-z0-9_-]{1,200}$/;
const ISO_TIME_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

const TEXT = {
  bodyObject: 'Request body must be a JSON object.',
  postContent: `Post text must be 1 to ${POST_MAX} characters.`,
  commentContent: `Comment text must be 1 to ${COMMENT_MAX} characters.`,
  tags: `Tags must be up to ${TAGS_MAX} words of 1 to 24 letters or digits, without duplicates.`,
  editEmpty: 'Send content, tags, or both.',
  limit: `limit must be a whole number from 1 to ${LIMIT_MAX}.`,
  cursor: 'cursor is not valid.',
  tag: 'tag is not valid.',
  email: 'Enter a valid email address.',
  password: `Password must be ${PASSWORD_MIN} to ${PASSWORD_MAX} characters.`,
  username: 'Username must be 3 to 32 letters (a-z), digits or underscores.',
  displayName: `Name must be 1 to ${NAME_MAX} characters.`,
  credentials: 'Enter your email and password.',
  googleCredential: "Send Google's credential.",
  bio: `Description must be up to ${BIO_MAX} characters.`,
  avatarUrl: 'Picture must be a link that starts with https://.',
  profileEmpty: 'Send displayName, bio or avatarUrl.',
} as const;

/** A route id (`:id`): anything else is answered as not found, never looked up. */
export function isValidId(value: string): boolean {
  return ID_PATTERN.test(value);
}

/** A route username, matched without regard to letter case; null when it cannot be a username. */
export function normalizeUsername(value: string): string | null {
  const lower = value.toLowerCase();
  return USERNAME_PATTERN.test(lower) ? lower : null;
}

/** The parsed body as an object with only the allowed fields. */
export function readBody(body: unknown, allowed: readonly string[]): Record<string, unknown> {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) throw validationError(TEXT.bodyObject);
  for (const key of Object.keys(body)) {
    if (!allowed.includes(key)) throw validationError(`Unknown field: ${key.slice(0, 64)}.`);
  }
  return body as Record<string, unknown>;
}

function readText(value: unknown, max: number, message: string): string {
  if (typeof value !== 'string') throw validationError(message);
  const trimmed = value.trim();
  // PostgreSQL cannot store the NUL character; without this check the answer would be 500.
  if (trimmed.length < 1 || trimmed.length > max || trimmed.includes('\0')) throw validationError(message);
  return trimmed;
}

export const readPostContent = (value: unknown): string => readText(value, POST_MAX, TEXT.postContent);
export const readCommentContent = (value: unknown): string => readText(value, COMMENT_MAX, TEXT.commentContent);

/** 0 to 6 tags, each 1 to 24 letters or digits, no duplicates (letter case ignored). Stored as typed. */
export function readTags(value: unknown): string[] {
  if (!Array.isArray(value) || value.length > TAGS_MAX) throw validationError(TEXT.tags);
  const seen = new Set<string>();
  for (const tag of value) {
    if (typeof tag !== 'string' || !TAG_PATTERN.test(tag)) throw validationError(TEXT.tags);
    const key = tag.toLowerCase();
    if (seen.has(key)) throw validationError(TEXT.tags);
    seen.add(key);
  }
  return value as string[];
}

/** The email as it is stored, trimmed and in lower case; null when it cannot be an email address. */
export function normalizeEmail(value: string): string | null {
  const email = value.trim().toLowerCase();
  return email.length <= EMAIL_MAX && EMAIL_PATTERN.test(email) ? email : null;
}

export function isValidPassword(value: string): boolean {
  return value.length >= PASSWORD_MIN && value.length <= PASSWORD_MAX;
}

function readDisplayName(value: unknown): string {
  const name = readText(value, NAME_MAX, TEXT.displayName);
  if (CONTROL_CHARACTER.test(name)) throw validationError(TEXT.displayName);
  return name;
}

function readBio(value: unknown): string {
  if (typeof value !== 'string') throw validationError(TEXT.bio);
  const bio = value.trim();
  if (bio.length > BIO_MAX || bio.includes('\0')) throw validationError(TEXT.bio);
  return bio;
}

/** Null (no picture) or an https link without a username or password in it. */
function readAvatarUrl(value: unknown): string | null {
  if (value === null) return null;
  // The pattern comes first: URL itself accepts "https:x" and silently drops tabs and line breaks.
  if (typeof value !== 'string' || value.length > AVATAR_URL_MAX || !/^https:\/\/[^\s\p{Cc}\\]+$/iu.test(value) || !URL.canParse(value)) {
    throw validationError(TEXT.avatarUrl);
  }
  const { username, password } = new URL(value);
  if (username !== '' || password !== '') throw validationError(TEXT.avatarUrl);
  return value;
}

export interface ProfileEdit {
  displayName?: string;
  bio?: string;
  avatarUrl?: string | null;
}

/** The fields to change, at least one (specs/stage-3.md section 4.4, "Profile checks"). */
export function readProfileEdit(body: Record<string, unknown>): ProfileEdit {
  if (Object.keys(body).length === 0) throw validationError(TEXT.profileEmpty);
  const edit: ProfileEdit = {};
  if (body.displayName !== undefined) edit.displayName = readDisplayName(body.displayName);
  if (body.bio !== undefined) edit.bio = readBio(body.bio);
  if (body.avatarUrl !== undefined) edit.avatarUrl = readAvatarUrl(body.avatarUrl);
  return edit;
}

export interface SignUp {
  email: string;
  password: string;
  username: string;
  displayName: string;
}

/** The sign-up fields, checked in the order of the table in section 4.3. The password is used exactly as typed. */
export function readSignUp(body: Record<string, unknown>): SignUp {
  const email = typeof body.email === 'string' ? normalizeEmail(body.email) : null;
  if (email === null) throw validationError(TEXT.email);
  const { password } = body;
  if (typeof password !== 'string' || !isValidPassword(password)) throw validationError(TEXT.password);
  // Tested before it is lower-cased: some letters outside a-z become one of them (U+212A becomes k).
  if (typeof body.username !== 'string' || !NEW_USERNAME_PATTERN.test(body.username)) throw validationError(TEXT.username);
  const username = body.username.toLowerCase();
  return { email, password, username, displayName: readDisplayName(body.displayName) };
}

/** The sign-in fields as typed. Values that break a sign-up rule are not refused here: they count as wrong. */
export function readCredentials(body: Record<string, unknown>): { email: string; password: string } {
  const { email, password } = body;
  if (typeof email !== 'string' || typeof password !== 'string' || email.trim() === '' || password === '') {
    throw validationError(TEXT.credentials);
  }
  return { email, password };
}

/** Google's ID token, as the button hands it over. */
export function readGoogleCredential(value: unknown): string {
  if (typeof value !== 'string' || value.trim() === '') throw validationError(TEXT.googleCredential);
  return value.trim();
}

export function editEmpty(): never {
  throw validationError(TEXT.editEmpty);
}

/** A query value given once as text; a repeated parameter (an array) is refused. */
function queryText(value: unknown, message: string): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'string') throw validationError(message);
  return value;
}

export function readLimit(value: unknown): number {
  const text = queryText(value, TEXT.limit);
  if (text === undefined) return LIMIT_DEFAULT;
  if (!/^\d{1,3}$/.test(text)) throw validationError(TEXT.limit);
  const limit = Number(text);
  if (limit < 1 || limit > LIMIT_MAX) throw validationError(TEXT.limit);
  return limit;
}

export function readTagQuery(value: unknown): string | undefined {
  const text = queryText(value, TEXT.tag);
  if (text !== undefined && !TAG_PATTERN.test(text)) throw validationError(TEXT.tag);
  return text;
}

export interface Cursor {
  createdAt: Date;
  id: string;
}

/** The page cursor of section 4.6: base64url of "<createdAt ISO>|<id>". */
export function encodeCursor(cursor: Cursor): string {
  return Buffer.from(`${cursor.createdAt.toISOString()}|${cursor.id}`, 'utf8').toString('base64url');
}

export function readCursor(value: unknown): Cursor | undefined {
  const text = queryText(value, TEXT.cursor);
  if (text === undefined) return undefined;
  if (!CURSOR_PATTERN.test(text)) throw validationError(TEXT.cursor);
  const decoded = Buffer.from(text, 'base64url').toString('utf8');
  // Only the exact encoding of a time and an id is accepted (base64url decoding itself is lenient).
  if (Buffer.from(decoded, 'utf8').toString('base64url') !== text) throw validationError(TEXT.cursor);
  const [time = '', id = '', ...rest] = decoded.split('|');
  if (rest.length > 0 || !ISO_TIME_PATTERN.test(time) || !ID_PATTERN.test(id)) throw validationError(TEXT.cursor);
  const createdAt = new Date(time);
  if (Number.isNaN(createdAt.getTime()) || createdAt.toISOString() !== time) throw validationError(TEXT.cursor);
  return { createdAt, id };
}
