// GET/POST /api/posts/:id/comments and DELETE /api/comments/:id (specs/stage-2.md sections 4.3 and 4.4).

import { Router } from 'express';
import type { Db } from '../db.ts';
import { forbidden, isParentGone, isRecordGone, MESSAGES, notFound } from '../errors.ts';
import type { User } from '../../prisma/generated/client.ts';
import { OLDEST_FIRST, toComment } from '../serialize.ts';
import { isValidId, readBody, readCommentContent } from '../validate.ts';
import { findPostAuthorId } from '../lookups.ts';

const COMMENT_FIELDS = ['content'] as const;

export function commentsRouter(db: Db, currentUser: () => Promise<User>): Router {
  const router = Router();

  router.get('/posts/:id/comments', async (req, res) => {
    const postId = req.params.id;
    await findPostAuthorId(db, postId); // 404 for an unknown or malformed post
    const comments = await db.comment.findMany({ where: { postId }, include: { author: true }, orderBy: OLDEST_FIRST });
    res.json({ comments: comments.map(toComment) });
  });

  // Order of the checks (section 4.4): not found, then the input.
  router.post('/posts/:id/comments', async (req, res) => {
    const postId = req.params.id;
    await findPostAuthorId(db, postId);
    const body = readBody(req.body, COMMENT_FIELDS);
    const content = readCommentContent(body.content);
    const me = await currentUser();
    try {
      const comment = await db.comment.create({
        // createdAt in whole milliseconds, as for posts (section 4.2).
        data: { postId, authorId: me.id, content, createdAt: new Date() },
        include: { author: true },
      });
      res.status(201).json(toComment(comment));
    } catch (error) {
      if (isParentGone(error)) throw notFound(MESSAGES.postNotFound); // the post was deleted in the meantime
      throw error;
    }
  });

  // Order of the checks (section 4.4): not found, then not the author.
  router.delete('/comments/:id', async (req, res) => {
    const { id } = req.params;
    if (!isValidId(id)) throw notFound(MESSAGES.commentNotFound);
    const comment = await db.comment.findUnique({ where: { id }, select: { authorId: true } });
    if (!comment) throw notFound(MESSAGES.commentNotFound);
    const me = await currentUser();
    if (comment.authorId !== me.id) throw forbidden();
    try {
      await db.comment.delete({ where: { id, authorId: me.id } });
    } catch (error) {
      if (isRecordGone(error)) throw notFound(MESSAGES.commentNotFound); // deleted in the meantime
      throw error;
    }
    res.status(204).end();
  });

  return router;
}
