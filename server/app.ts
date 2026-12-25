// Builds the Express app (specs/stage-2.md section 4.3, specs/stage-3.md section 4.4). server/index.ts starts it; the API tests use it directly.

import express, { type Express, type RequestHandler } from 'express';
import type { Db } from './db.ts';
import { ApiError, MESSAGES, errorHandler } from './errors.ts';
import { authenticate, currentUserLoader } from './currentUser.ts';
import { authRouter } from './routes/auth.ts';
import { commentsRouter } from './routes/comments.ts';
import { likesRouter } from './routes/likes.ts';
import { healthRouter, metaRouter } from './routes/meta.ts';
import { postsRouter } from './routes/posts.ts';
import { usersRouter } from './routes/users.ts';
import { createTokens } from './tokens.ts';

const BODY_LIMIT = '16kb';

/** Headers on every response: never cached, no content type guessing (X-Powered-By is switched off below). */
const securityHeaders: RequestHandler = (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  res.set('X-Content-Type-Options', 'nosniff');
  next();
};

/**
 * A request that has a body must send JSON (415 otherwise). This also refuses the form posts that
 * another website could send to the server, because a browser cannot send JSON to another site without
 * asking it first (CORS), and this server never allows that.
 */
const requireJsonBody: RequestHandler = (req, _res, next) => {
  const length = req.headers['content-length'];
  const hasBody = req.headers['transfer-encoding'] !== undefined || (length !== undefined && length !== '0');
  if (hasBody && !req.is('application/json')) {
    next(new ApiError(415, 'UNSUPPORTED_MEDIA_TYPE', MESSAGES.unsupportedType));
    return;
  }
  next();
};

const unknownAddress: RequestHandler = (_req, _res, next) => {
  next(new ApiError(404, 'NOT_FOUND', MESSAGES.unknownAddress));
};

export interface AppOptions {
  /** Signs the sign-in tokens: JWT_SECRET, or a random key in the tests. */
  jwtSecret: string;
}

export function createApp(db: Db, { jwtSecret }: AppOptions): Express {
  const app = express();
  app.disable('x-powered-by');
  app.set('etag', false);
  app.set('query parser', 'simple'); // ?a=1&a=2 becomes an array, which the input checks refuse

  const tokens = createTokens(jwtSecret);
  const currentUser = currentUserLoader(db);

  app.use(securityHeaders);
  app.use(requireJsonBody);
  app.use(express.json({ limit: BODY_LIMIT, strict: false })); // strict: false so `null` or `[]` get the clearer "must be an object" message
  app.use('/api', healthRouter(db));
  app.use('/api/auth', authRouter(db, tokens));
  app.use('/api', authenticate(db, tokens)); // every address below refuses a bad token
  app.use('/api', metaRouter(db, currentUser));
  app.use('/api', postsRouter(db, currentUser));
  app.use('/api', usersRouter(db, currentUser));
  app.use('/api', commentsRouter(db, currentUser));
  app.use('/api', likesRouter(db, currentUser));
  app.use(unknownAddress);
  app.use(errorHandler);
  return app;
}
