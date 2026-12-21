// GET /api/health, GET /api/me, GET /api/tags (specs/stage-2.md section 4.3).

import { Router } from 'express';
import type { Db } from '../db.ts';
import { MESSAGES, logError } from '../errors.ts';
import type { User } from '../../prisma/generated/client.ts';
import { NEWEST_FIRST, toUser } from '../serialize.ts';

export function metaRouter(db: Db, currentUser: () => Promise<User>): Router {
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

  router.get('/me', async (_req, res) => {
    res.json(toUser(await currentUser()));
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
