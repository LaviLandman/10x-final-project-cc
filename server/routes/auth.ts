// POST /api/auth/register and /api/auth/login (specs/stage-3.md sections 4.3 and 4.4).
// These addresses do not look at the Authorization header: an old token must not block a new sign-in.

import { Router } from 'express';
import type { Db } from '../db.ts';
import { ApiError, isDuplicate, MESSAGES } from '../errors.ts';
import { hashPassword, isPasswordCorrect } from '../passwords.ts';
import { toMe, type MeRow } from '../serialize.ts';
import type { Tokens } from '../tokens.ts';
import { normalizeEmail, readBody, readCredentials, readSignUp, SIGN_IN_FIELDS, SIGN_UP_FIELDS } from '../validate.ts';

export const NEW_USER = { bio: '', avatarUrl: null, role: 'Member' } as const;

/** Today's date in UTC, as joinedAt stores it. */
const today = (): Date => new Date(new Date().toISOString().slice(0, 10));

export function authRouter(db: Db, tokens: Tokens): Router {
  const router = Router();

  // Checked when no hash can be compared, so that answer takes as long as one for a wrong password.
  // Made when the server starts, not at the first sign-in, which would then be slower. A server that
  // cannot make a hash is of no use, so a failure here ends the process.
  const madeUpHash = hashPassword(crypto.randomUUID());

  const session = async (user: MeRow) => ({ token: await tokens.issue(user.id), user: toMe(user) });

  router.post('/register', async (req, res) => {
    const { email, password, username, displayName } = readSignUp(readBody(req.body, SIGN_UP_FIELDS));
    const passwordHash = await hashPassword(password);
    try {
      const user = await db.user.create({
        data: { ...NEW_USER, email, passwordHash, username, displayName, joinedAt: today() },
        omit: { email: false },
      });
      res.status(201).json(await session(user));
    } catch (error) {
      // The unique keys decide, so two sign-ups at the same moment cannot both succeed.
      if (!isDuplicate(error)) throw error;
      if (await db.user.findUnique({ where: { email }, select: { id: true } })) {
        throw new ApiError(409, 'EMAIL_TAKEN', MESSAGES.emailTaken);
      }
      throw new ApiError(409, 'USERNAME_TAKEN', MESSAGES.usernameTaken);
    }
  });

  router.post('/login', async (req, res) => {
    const credentials = readCredentials(readBody(req.body, SIGN_IN_FIELDS));
    const email = normalizeEmail(credentials.email); // null: no user can have it
    const found =
      email === null
        ? null
        : await db.user.findUnique({ where: { email }, omit: { email: false, passwordHash: false } });
    const isCorrect = await isPasswordCorrect(found?.passwordHash ?? (await madeUpHash), credentials.password);
    if (!found?.passwordHash || !isCorrect) {
      throw new ApiError(401, 'INVALID_CREDENTIALS', MESSAGES.invalidCredentials);
    }
    res.json(await session(found));
  });

  router.use((_req, _res, next) => {
    next(new ApiError(404, 'NOT_FOUND', MESSAGES.unknownAddress));
  });

  return router;
}
