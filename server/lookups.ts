// Lookups that several routes share (specs/stage-2.md section 4.4: not found comes before the other checks).

import type { Db } from './db.ts';
import { MESSAGES, notFound } from './errors.ts';
import type { PublicUser } from './serialize.ts';
import { isValidId, normalizeUsername } from './validate.ts';

/** The user, matched without regard to letter case; 404 when the name cannot exist or is unknown. */
export async function findUser(db: Db, param: string): Promise<PublicUser> {
  const username = normalizeUsername(param);
  if (!username) throw notFound(MESSAGES.userNotFound);
  const user = await db.user.findUnique({ where: { username } });
  if (!user) throw notFound(MESSAGES.userNotFound);
  return user;
}

/** The post's author id, or 404 when the id is malformed or the post does not exist. */
export async function findPostAuthorId(db: Db, id: string): Promise<string> {
  if (!isValidId(id)) throw notFound(MESSAGES.postNotFound);
  const post = await db.post.findUnique({ where: { id }, select: { authorId: true } });
  if (!post) throw notFound(MESSAGES.postNotFound);
  return post.authorId;
}
