// Who makes the request (specs/stage-3.md sections 4.5 and 4.6). Only the signed token decides, never a value
// in the request.

import type { RequestHandler, Response } from 'express';
import type { Db } from './db.ts';
import { invalidToken, unauthenticated } from './errors.ts';
import type { PublicUser } from './serialize.ts';
import type { Tokens } from './tokens.ts';

/**
 * Checks the Authorization header of every request that has one, before the routes run. A bad token, or one
 * whose user no longer exists, answers 401 on every address: it is never treated as a visitor.
 */
export function authenticate(db: Db, tokens: Tokens): RequestHandler {
  return async (req, res, next) => {
    const header = req.headers.authorization;
    if (header !== undefined) {
      const token = /^Bearer +([^\s]+)$/i.exec(header)?.[1];
      const userId = token === undefined ? null : await tokens.read(token);
      const user = userId === null ? null : await db.user.findUnique({ where: { id: userId } });
      if (!user) throw invalidToken();
      res.locals.user = user;
    }
    next();
  };
}

const READS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * A visitor changes nothing: every request that is not a read needs a sign-in, whatever its address
 * (/api/auth is mounted before this). A new endpoint is so protected before anyone thinks of it, and
 * a visitor cannot learn which posts exist.
 */
export const signInToWrite: RequestHandler = (req, res, next) => {
  if (!READS.has(req.method) && viewer(res) === null) throw unauthenticated();
  next();
};

/** The signed-in user, or null for a visitor: for what anyone may read. */
export function viewer(res: Response): PublicUser | null {
  return (res.locals.user as PublicUser | undefined) ?? null;
}

/** The signed-in user; a visitor gets 401. For every write and every private read. */
export function signedInUser(res: Response): PublicUser {
  const user = viewer(res);
  if (user === null) throw unauthenticated();
  return user;
}
