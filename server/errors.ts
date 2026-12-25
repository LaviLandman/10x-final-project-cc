// Error answers of the API (specs/stage-2.md sections 4.3 and 4.4, specs/stage-3.md sections 4.3 to 4.5).
// An error body never contains the connection string, database or Prisma error text, SQL, file paths or stacks.

import type { ErrorRequestHandler, Request } from 'express';
import { Prisma } from '../prisma/generated/client.ts';

export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'INVALID_JSON'
  | 'NOT_FOUND'
  | 'FORBIDDEN'
  | 'UNAUTHENTICATED'
  | 'INVALID_TOKEN'
  | 'GOOGLE_SIGN_IN_FAILED'
  | 'GOOGLE_UNAVAILABLE'
  | 'INVALID_CREDENTIALS'
  | 'EMAIL_TAKEN'
  | 'USERNAME_TAKEN'
  | 'PAYLOAD_TOO_LARGE'
  | 'UNSUPPORTED_MEDIA_TYPE'
  | 'SERVICE_UNAVAILABLE'
  | 'INTERNAL_ERROR';

/** An expected error: its status, code and message are sent to the client as they are. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: ErrorCode;

  constructor(status: number, code: ErrorCode, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export const MESSAGES = {
  invalidJson: 'The request body is not valid JSON.',
  tooLarge: 'The request body is too large (16 KB at most).',
  unsupportedType: 'Send the request body as JSON (Content-Type: application/json).',
  unknownAddress: 'Unknown API address.',
  unavailable: 'The server cannot reach the database. Please try again.',
  internal: 'Something went wrong. Please try again.',
  forbidden: 'You can only change your own posts and comments.',
  forbiddenComment: 'You can only delete your own comments and comments on your own posts.',
  postNotFound: 'Post not found.',
  commentNotFound: 'Comment not found.',
  userNotFound: 'User not found.',
  followSelf: 'You cannot follow yourself.',
  unauthenticated: 'Sign in to do this.',
  invalidToken: 'Your session has ended. Please sign in again.',
  invalidCredentials: 'Email or password is wrong.',
  emailTaken: 'This email is already registered. Sign in instead.',
  usernameTaken: 'This username is taken.',
  emailHasPassword: 'This email is registered with a password. Sign in with your password.',
  emailOtherAccount: 'This email is already registered with another account.',
  googleFailed: 'Google sign-in did not work. Please try again.',
  googleUnavailable: 'Google sign-in is not available right now.',
} as const;

export const validationError = (message: string): ApiError => new ApiError(400, 'VALIDATION_ERROR', message);
export const notFound = (message: string): ApiError => new ApiError(404, 'NOT_FOUND', message);
export const forbidden = (message: string = MESSAGES.forbidden): ApiError => new ApiError(403, 'FORBIDDEN', message);
export const unauthenticated = (): ApiError => new ApiError(401, 'UNAUTHENTICATED', MESSAGES.unauthenticated);
export const invalidToken = (): ApiError => new ApiError(401, 'INVALID_TOKEN', MESSAGES.invalidToken);

// Prisma codes that mean the database could not be reached or did not answer in time.
const UNAVAILABLE_CODES = new Set(['P1000', 'P1001', 'P1002', 'P1008', 'P1011', 'P1017', 'P2024']);
// What the pg driver says when a connection cannot be opened (checked on Node 24 with Prisma 7.10.1).
const UNAVAILABLE_TEXT = /connection timeout|ECONNREFUSED|ECONNRESET|ETIMEDOUT|ENOTFOUND|EAI_AGAIN/;

/** True when the error means the database is unreachable (answered with 503, not 500). */
export function isDatabaseUnavailable(error: unknown): boolean {
  if (error instanceof Prisma.PrismaClientInitializationError) return true;
  if (error instanceof Prisma.PrismaClientKnownRequestError) return UNAVAILABLE_CODES.has(error.code);
  if (!(error instanceof Error)) return false;
  const cause = error.cause instanceof Error ? error.cause.message : '';
  return UNAVAILABLE_TEXT.test(error.message) || UNAVAILABLE_TEXT.test(cause);
}

/** True for the Prisma error "the record to change was not found" (it was deleted in the meantime). */
export function isRecordGone(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025';
}

/** True for the Prisma error "a unique key already has this value". */
export function isDuplicate(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}

/** True for the Prisma error "a foreign key points to nothing": the post was deleted in the meantime. */
export function isParentGone(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003';
}

/**
 * One console line per unexpected error: method, address (without the query), error class and Prisma code.
 * Never the error message (it can contain the database host), the connection string or the request body.
 */
export function logError(req: Request, error: unknown, status: number): void {
  const name = error instanceof Error ? error.constructor.name : typeof error;
  const code = error instanceof Prisma.PrismaClientKnownRequestError ? ` ${error.code}` : '';
  const path = req.originalUrl.split('?')[0]; // the full address, without the query (it can hold user text)
  console.error(`[api] ${req.method} ${path} -> ${status} ${name}${code}`);
}

/** The not found message for an address: the post, comment or user it names, otherwise an unknown address. */
function notFoundMessage(url: string): string {
  if (/^\/api\/posts\/[^/?]+(\/comments|\/like)?(\?|$)/.test(url)) return MESSAGES.postNotFound;
  if (/^\/api\/comments\/[^/?]+(\?|$)/.test(url)) return MESSAGES.commentNotFound;
  if (/^\/api\/users\/[^/?]+(\/posts|\/follow)?(\?|$)/.test(url)) return MESSAGES.userNotFound;
  return MESSAGES.unknownAddress;
}

function send(res: Parameters<ErrorRequestHandler>[2], status: number, code: ErrorCode, message: string): void {
  res.status(status).json({ error: { code, message } });
}

/** Errors that Express's JSON body parser raises, by their `type`. */
function bodyParserError(error: unknown): { status: number; code: ErrorCode; message: string } | null {
  if (typeof error !== 'object' || error === null || !('type' in error)) return null;
  switch ((error as { type: unknown }).type) {
    case 'entity.parse.failed':
      return { status: 400, code: 'INVALID_JSON', message: MESSAGES.invalidJson };
    case 'entity.too.large':
      return { status: 413, code: 'PAYLOAD_TOO_LARGE', message: MESSAGES.tooLarge };
    case 'charset.unsupported':
    case 'encoding.unsupported':
      return { status: 415, code: 'UNSUPPORTED_MEDIA_TYPE', message: MESSAGES.unsupportedType };
    case 'request.aborted':
    case 'request.size.invalid':
      return { status: 400, code: 'INVALID_JSON', message: MESSAGES.invalidJson };
    default:
      return null;
  }
}

function isRouterDecodeError(error: unknown): boolean {
  return error instanceof URIError && (error as URIError & { status?: unknown }).status === 400;
}

export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  if (error instanceof ApiError) {
    if (error.code === 'UNAUTHENTICATED' || error.code === 'INVALID_TOKEN') res.set('WWW-Authenticate', 'Bearer');
    send(res, error.status, error.code, error.message);
    return;
  }
  const parsed = bodyParserError(error);
  if (parsed) {
    send(res, parsed.status, parsed.code, parsed.message);
    return;
  }
  // Express's router cannot decode a bad percent-escape in an address part (such as /api/posts/%ZZ) and
  // raises a URIError with status 400. Such an id or username cannot exist, so it is not found (section 4.4).
  // Any other URIError is a bug in our code: it stays an unexpected, logged 500.
  if (isRouterDecodeError(error)) {
    send(res, 404, 'NOT_FOUND', notFoundMessage(req.originalUrl));
    return;
  }
  if (isDatabaseUnavailable(error)) {
    logError(req, error, 503);
    send(res, 503, 'SERVICE_UNAVAILABLE', MESSAGES.unavailable);
    return;
  }
  logError(req, error, 500);
  send(res, 500, 'INTERNAL_ERROR', MESSAGES.internal);
};
