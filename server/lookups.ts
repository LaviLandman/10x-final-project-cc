// Lookups that several routes share (specs/stage-2.md section 4.4: not found comes before the other checks).

import type { Db } from './db.ts';
import { MESSAGES, notFound } from './errors.ts';
import { isValidId } from './validate.ts';

/** The post's author id, or 404 when the id is malformed or the post does not exist. */
export async function findPostAuthorId(db: Db, id: string): Promise<string> {
  if (!isValidId(id)) throw notFound(MESSAGES.postNotFound);
  const post = await db.post.findUnique({ where: { id }, select: { authorId: true } });
  if (!post) throw notFound(MESSAGES.postNotFound);
  return post.authorId;
}
