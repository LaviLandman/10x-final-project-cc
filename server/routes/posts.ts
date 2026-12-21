// GET/POST /api/posts and GET/PATCH/DELETE /api/posts/:id (specs/stage-2.md sections 4.3 and 4.4).

import { Router } from 'express';
import type { Db } from '../db.ts';
import { forbidden, isRecordGone, MESSAGES, notFound } from '../errors.ts';
import type { User } from '../../prisma/generated/client.ts';
import { readPostPage } from '../pages.ts';
import { postInclude, toPost } from '../serialize.ts';
import {
  editEmpty,
  isValidId,
  readBody,
  readCursor,
  readLimit,
  readPostContent,
  readTagQuery,
  readTags,
} from '../validate.ts';

const POST_FIELDS = ['content', 'tags'] as const;

/** The post's author id, or 404 when the id is malformed or the post does not exist. */
export async function findPostAuthorId(db: Db, id: string): Promise<string> {
  if (!isValidId(id)) throw notFound(MESSAGES.postNotFound);
  const post = await db.post.findUnique({ where: { id }, select: { authorId: true } });
  if (!post) throw notFound(MESSAGES.postNotFound);
  return post.authorId;
}

export function postsRouter(db: Db, currentUser: () => Promise<User>): Router {
  const router = Router();
  const findAuthorId = (id: string): Promise<string> => findPostAuthorId(db, id);

  router.get('/posts', async (req, res) => {
    const limit = readLimit(req.query.limit);
    const cursor = readCursor(req.query.cursor);
    const tag = readTagQuery(req.query.tag);
    const me = await currentUser();
    res.json(await readPostPage(db, tag ? { tags: { has: tag } } : {}, limit, cursor, me.id));
  });

  router.post('/posts', async (req, res) => {
    const body = readBody(req.body, POST_FIELDS);
    const content = readPostContent(body.content);
    const tags = body.tags === undefined ? [] : readTags(body.tags);
    const me = await currentUser();
    const post = await db.post.create({
      // createdAt in whole milliseconds, so the page cursor carries it exactly (section 4.2).
      data: { authorId: me.id, content, tags, createdAt: new Date() },
      include: postInclude(me.id),
    });
    res.status(201).json(toPost(post));
  });

  router.get('/posts/:id', async (req, res) => {
    const { id } = req.params;
    if (!isValidId(id)) throw notFound(MESSAGES.postNotFound);
    const me = await currentUser();
    const post = await db.post.findUnique({ where: { id }, include: postInclude(me.id) });
    if (!post) throw notFound(MESSAGES.postNotFound);
    res.json(toPost(post));
  });

  // Order of the checks (section 4.4): not found, then not the author, then the input.
  router.patch('/posts/:id', async (req, res) => {
    const { id } = req.params;
    const authorId = await findAuthorId(id);
    const me = await currentUser();
    if (authorId !== me.id) throw forbidden();
    const body = readBody(req.body, POST_FIELDS);
    if (body.content === undefined && body.tags === undefined) editEmpty();
    const content = body.content === undefined ? undefined : readPostContent(body.content);
    const tags = body.tags === undefined ? undefined : readTags(body.tags);
    try {
      const post = await db.post.update({
        where: { id, authorId: me.id },
        data: { content, tags },
        include: postInclude(me.id),
      });
      res.json(toPost(post));
    } catch (error) {
      if (isRecordGone(error)) throw notFound(MESSAGES.postNotFound); // deleted in the meantime
      throw error;
    }
  });

  router.delete('/posts/:id', async (req, res) => {
    const { id } = req.params;
    const authorId = await findAuthorId(id);
    const me = await currentUser();
    if (authorId !== me.id) throw forbidden();
    try {
      // Its comments and likes go with it (ON DELETE CASCADE, section 4.2).
      await db.post.delete({ where: { id, authorId: me.id } });
    } catch (error) {
      if (isRecordGone(error)) throw notFound(MESSAGES.postNotFound);
      throw error;
    }
    res.status(204).end();
  });

  return router;
}
