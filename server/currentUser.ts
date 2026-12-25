// Who makes the request (specs/stage-3.md section 4.5). Only the signed token decides, never a value in the request.
// Until the branch feature/permissions, a request without a token acts as the seeded user (section 4.10).

import type { RequestHandler, Response } from 'express';
import type { Db } from './db.ts';
import { invalidToken } from './errors.ts';
import type { PublicUser } from './serialize.ts';
import type { Tokens } from './tokens.ts';

export const CURRENT_USERNAME = 'alex_ai';

export type CurrentUser = (res: Response) => Promise<PublicUser>;

/** The database has no current user: run `npm run db:seed`. (The class name is what the server log shows.) */
export class CurrentUserMissingError extends Error {
  constructor() {
    super(`The seeded user ${CURRENT_USERNAME} is missing. Run npm run db:seed.`);
    this.name = 'CurrentUserMissingError';
  }
}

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

/** The token's user; without a token the seeded user, loaded once per server. */
export function currentUserLoader(db: Db): CurrentUser {
  let seeded: PublicUser | null = null;
  return async (res) => {
    const signedIn = res.locals.user as PublicUser | undefined;
    if (signedIn) return signedIn;
    seeded ??= await db.user.findUnique({ where: { username: CURRENT_USERNAME } });
    if (!seeded) throw new CurrentUserMissingError();
    return seeded;
  };
}
