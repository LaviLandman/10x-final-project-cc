// Pages of posts (the feed and the profile list) and of comments (specs/stage-2.md section 4.6).

import type { Db } from './db.ts';
import type { Prisma } from '../prisma/generated/client.ts';
import { NEWEST_FIRST, OLDEST_FIRST, postInclude, toComment, toPost, type CommentBody, type PostBody } from './serialize.ts';
import { encodeCursor, type Cursor } from './validate.ts';

export interface PostPage {
  posts: PostBody[];
  nextCursor: string | null;
}

export interface CommentPage {
  comments: CommentBody[];
  nextCursor: string | null;
}

/** Splits off the extra row that was read to know whether another page follows. */
function cutPage<Row extends Cursor>(rows: Row[], limit: number): { page: Row[]; nextCursor: string | null } {
  const page = rows.slice(0, limit);
  const last = page.at(-1);
  return { page, nextCursor: rows.length > limit && last ? encodeCursor({ createdAt: last.createdAt, id: last.id }) : null };
}

/**
 * One page of posts, newest first. With a cursor, only posts older than the cursor's point:
 * an earlier createdAt, or the same createdAt and a smaller id.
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
  const { page, nextCursor } = cutPage(rows, limit);
  return { posts: page.map(toPost), nextCursor };
}

/** One page of a post's comments, oldest first. With a cursor, only comments newer than the cursor's point. */
export async function readCommentPage(db: Db, postId: string, limit: number, cursor: Cursor | undefined): Promise<CommentPage> {
  const after: Prisma.CommentWhereInput = cursor
    ? {
        OR: [
          { createdAt: { gt: cursor.createdAt } },
          { createdAt: cursor.createdAt, id: { gt: cursor.id } },
        ],
      }
    : {};
  const rows = await db.comment.findMany({
    where: { AND: [{ postId }, after] },
    orderBy: OLDEST_FIRST,
    take: limit + 1,
    include: { author: true },
  });
  const { page, nextCursor } = cutPage(rows, limit);
  return { comments: page.map(toComment), nextCursor };
}
