// Post pages for the feed and the profile list (specs/stage-2.md section 4.6).

import type { Db } from './db.ts';
import type { Prisma } from '../prisma/generated/client.ts';
import { NEWEST_FIRST, postInclude, toPost, type PostBody } from './serialize.ts';
import { encodeCursor, type Cursor } from './validate.ts';

export interface PostPage {
  posts: PostBody[];
  nextCursor: string | null;
}

/**
 * One page of posts, newest first. With a cursor, only posts older than the cursor's point:
 * an earlier createdAt, or the same createdAt and a smaller id. One extra row is read to know
 * whether another page follows.
 */
export async function readPostPage(
  db: Db,
  filter: Prisma.PostWhereInput,
  limit: number,
  cursor: Cursor | undefined,
  viewerId: string | undefined,
): Promise<PostPage> {
  const after: Prisma.PostWhereInput = cursor
    ? {
        OR: [
          { createdAt: { lt: cursor.createdAt } },
          { createdAt: cursor.createdAt, id: { lt: cursor.id } },
        ],
      }
    : {};
  const rows = await db.post.findMany({
    where: { AND: [filter, after] },
    orderBy: NEWEST_FIRST,
    take: limit + 1,
    include: postInclude(viewerId),
  });
  const page = rows.slice(0, limit);
  const last = page.at(-1);
  return {
    posts: page.map(toPost),
    nextCursor: rows.length > limit && last ? encodeCursor({ createdAt: last.createdAt, id: last.id }) : null,
  };
}
