// GET /api/health and GET /api/tags (specs/stage-2.md section 4.3), GET and PATCH /api/me (specs/stage-3.md section 4.4).

import { Router } from 'express';
import { signedInUser } from '../currentUser.ts';
import type { Db } from '../db.ts';
import { invalidToken, isRecordGone, MESSAGES, logError } from '../errors.ts';
import { NEWEST_FIRST, toMe } from '../serialize.ts';
import { PROFILE_FIELDS, readBody, readProfileEdit } from '../validate.ts';

/** Mounted before the token check: a bad token does not matter here (specs/stage-3.md section 4.5). */
export function healthRouter(db: Db): Router {
  const router = Router();

  router.get('/health', async (req, res) => {
    try {
      await db.user.findFirst({ select: { id: true } });
      res.json({ status: 'ok' });
    } catch (error) {
      // Any failure here means the database did not answer as it should.
      logError(req, error, 503);
      res.status(503).json({ error: { code: 'SERVICE_UNAVAILABLE', message: MESSAGES.unavailable } });
    }
  });

  return router;
}

export function metaRouter(db: Db): Router {
  const router = Router();

  router.get('/me', async (_req, res) => {
    const { id } = signedInUser(res);
    const me = await db.user.findUnique({ where: { id }, omit: { email: false } });
    if (!me) throw invalidToken(); // deleted in the meantime
    res.json(toMe(me));
  });

  router.patch('/me', async (req, res) => {
    const { id } = signedInUser(res);
    const data = readProfileEdit(readBody(req.body, PROFILE_FIELDS));
    try {
      res.json(toMe(await db.user.update({ where: { id }, data, omit: { email: false } })));
    } catch (error) {
      if (isRecordGone(error)) throw invalidToken(); // deleted in the meantime
      throw error;
    }
  });

  // Every tag in use with its number of posts, ordered by the newest post that has it
  // (the order of the Stage 1 filter bar); total is the number of all posts.
  router.get('/tags', async (_req, res) => {
    const posts = await db.post.findMany({ select: { tags: true }, orderBy: NEWEST_FIRST });
    const counts = new Map<string, number>();
    for (const post of posts) {
      for (const tag of new Set(post.tags)) counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
    res.json({ total: posts.length, tags: [...counts].map(([name, count]) => ({ name, count })) });
  });

  return router;
}
