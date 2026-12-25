// Following and the personal feed (specs/stage-3.md sections 4.4 and 4.8).

import { Router } from 'express';
import { signedInUser } from '../currentUser.ts';
import type { Db } from '../db.ts';
import { isParentGone, MESSAGES, notFound, validationError } from '../errors.ts';
import { findUser } from '../lookups.ts';
import { readPostPage } from '../pages.ts';
import { toUser } from '../serialize.ts';
import { readCursor, readLimit } from '../validate.ts';

const SUGGESTIONS = 3;

export function followsRouter(db: Db): Router {
  const router = Router();

  const countFollowers = (userId: string): Promise<number> => db.follow.count({ where: { followedId: userId } });

  // Both are idempotent, like the likes.
  router.put('/users/:username/follow', async (req, res) => {
    const me = signedInUser(res);
    const user = await findUser(db, req.params.username);
    if (user.id === me.id) throw validationError(MESSAGES.followSelf);
    try {
      await db.follow.createMany({ data: [{ followerId: me.id, followedId: user.id }], skipDuplicates: true });
    } catch (error) {
      if (isParentGone(error)) throw notFound(MESSAGES.userNotFound); // the user was deleted in the meantime
      throw error;
    }
    res.json({ followersCount: await countFollowers(user.id), isFollowedByCurrentUser: true });
  });

  router.delete('/users/:username/follow', async (req, res) => {
    const me = signedInUser(res);
    const user = await findUser(db, req.params.username);
    await db.follow.deleteMany({ where: { followerId: me.id, followedId: user.id } });
    res.json({ followersCount: await countFollowers(user.id), isFollowedByCurrentUser: false });
  });

  // The posts of the users I follow, in the pages of GET /api/posts.
  router.get('/feed', async (req, res) => {
    const me = signedInUser(res);
    const limit = readLimit(req.query.limit);
    const cursor = readCursor(req.query.cursor);
    res.json(await readPostPage(db, { author: { followers: { some: { followerId: me.id } } } }, limit, cursor, me.id));
  });

  router.get('/me/suggestions', async (_req, res) => {
    const me = signedInUser(res);
    const users = await db.user.findMany({
      where: { id: { not: me.id }, followers: { none: { followerId: me.id } } },
      orderBy: [{ posts: { _count: 'desc' } }, { username: 'asc' }],
      take: SUGGESTIONS,
    });
    res.json({ users: users.map(toUser) });
  });

  return router;
}
