// GET /api/users/:username and GET /api/users/:username/posts (specs/stage-2.md section 4.3, specs/stage-3.md section 4.4).

import { Router } from 'express';
import { viewer } from '../currentUser.ts';
import type { Db } from '../db.ts';
import { findUser } from '../lookups.ts';
import { readPostPage } from '../pages.ts';
import { toUser } from '../serialize.ts';
import { readCursor, readLimit } from '../validate.ts';

export function usersRouter(db: Db): Router {
  const router = Router();

  router.get('/users/:username', async (req, res) => {
    const user = await findUser(db, req.params.username);
    // One after another on one connection (see prisma/seed.ts on parallel connections through the pooler).
    const postsCount = await db.post.count({ where: { authorId: user.id } });
    const likesReceived = await db.like.count({ where: { post: { authorId: user.id } } });
    const followersCount = await db.follow.count({ where: { followedId: user.id } });
    const followingCount = await db.follow.count({ where: { followerId: user.id } });
    const me = viewer(res);
    const isFollowedByCurrentUser = me !== null && (await db.follow.count({ where: { followerId: me.id, followedId: user.id } })) > 0;
    res.json({ user: toUser(user), stats: { postsCount, likesReceived, followersCount, followingCount }, isFollowedByCurrentUser });
  });

  router.get('/users/:username/posts', async (req, res) => {
    const user = await findUser(db, req.params.username);
    const limit = readLimit(req.query.limit);
    const cursor = readCursor(req.query.cursor);
    res.json(await readPostPage(db, { authorId: user.id }, limit, cursor, viewer(res)?.id));
  });

  return router;
}
