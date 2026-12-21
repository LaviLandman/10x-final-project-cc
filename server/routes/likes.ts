// PUT and DELETE /api/posts/:id/like (specs/stage-2.md section 4.3). Both are idempotent.

import { Router } from 'express';
import type { Db } from '../db.ts';
import { isParentGone, MESSAGES, notFound } from '../errors.ts';
import type { User } from '../../prisma/generated/client.ts';
import { findPostAuthorId } from '../lookups.ts';

export function likesRouter(db: Db, currentUser: () => Promise<User>): Router {
  const router = Router();

  /** likesCount is counted after the change, from the Like rows (section 4.2, "Counts"). */
  const countLikes = (postId: string): Promise<number> => db.like.count({ where: { postId } });

  router.put('/posts/:id/like', async (req, res) => {
    const postId = req.params.id;
    await findPostAuthorId(db, postId);
    const me = await currentUser();
    try {
      // skipDuplicates: the database skips a like that already exists (INSERT ... ON CONFLICT DO NOTHING),
      // so two likes at the same moment both succeed and leave one row.
      await db.like.createMany({ data: [{ userId: me.id, postId }], skipDuplicates: true });
    } catch (error) {
      if (isParentGone(error)) throw notFound(MESSAGES.postNotFound); // the post was deleted in the meantime
      throw error;
    }
    res.json({ likesCount: await countLikes(postId), isLikedByCurrentUser: true });
  });

  router.delete('/posts/:id/like', async (req, res) => {
    const postId = req.params.id;
    await findPostAuthorId(db, postId);
    const me = await currentUser();
    await db.like.deleteMany({ where: { userId: me.id, postId } });
    res.json({ likesCount: await countLikes(postId), isLikedByCurrentUser: false });
  });

  return router;
}
