// GET /api/users/:username and GET /api/users/:username/posts (specs/stage-2.md section 4.3).

import { Router } from 'express';
import type { CurrentUser } from '../currentUser.ts';
import type { Db } from '../db.ts';
import { MESSAGES, notFound } from '../errors.ts';
import { readPostPage } from '../pages.ts';
import { toUser, type PublicUser } from '../serialize.ts';
import { normalizeUsername, readCursor, readLimit } from '../validate.ts';

export function usersRouter(db: Db, currentUser: CurrentUser): Router {
  const router = Router();

  /** The user, matched without regard to letter case; 404 when the name cannot exist or is unknown. */
  async function findUser(param: string): Promise<PublicUser> {
    const username = normalizeUsername(param);
    if (!username) throw notFound(MESSAGES.userNotFound);
    const user = await db.user.findUnique({ where: { username } });
    if (!user) throw notFound(MESSAGES.userNotFound);
    return user;
  }

  router.get('/users/:username', async (req, res) => {
    const user = await findUser(req.params.username);
    // One after another on one connection (see prisma/seed.ts on parallel connections through the pooler).
    const postsCount = await db.post.count({ where: { authorId: user.id } });
    const likesReceived = await db.like.count({ where: { post: { authorId: user.id } } });
    res.json({ user: toUser(user), stats: { postsCount, likesReceived } });
  });

  router.get('/users/:username/posts', async (req, res) => {
    const user = await findUser(req.params.username);
    const limit = readLimit(req.query.limit);
    const cursor = readCursor(req.query.cursor);
    const me = await currentUser(res);
    res.json(await readPostPage(db, { authorId: user.id }, limit, cursor, me.id));
  });

  return router;
}
