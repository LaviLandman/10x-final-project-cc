// Response shapes of specs/stage-2.md section 4.3. Only these fields leave the server.

import type { Prisma, User } from '../prisma/generated/client.ts';

export interface UserBody {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string | null;
  role: string;
  joinedAt: string;
}

export interface PostBody {
  id: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  author: UserBody;
  likesCount: number;
  commentsCount: number;
  isLikedByCurrentUser: boolean;
}

export function toUser(user: User): UserBody {
  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    role: user.role,
    joinedAt: user.joinedAt.toISOString().slice(0, 10), // a date: 2026-03-01
  };
}

/**
 * What every post read loads in one query: the author, the like and comment counts (section 4.2, "Counts"),
 * and at most one like by the current user, which decides isLikedByCurrentUser.
 */
export function postInclude(currentUserId: string) {
  return {
    author: true,
    _count: { select: { likes: true, comments: true } },
    likes: { where: { userId: currentUserId }, select: { id: true }, take: 1 },
  } satisfies Prisma.PostInclude;
}

export type PostRow = Prisma.PostGetPayload<{ include: ReturnType<typeof postInclude> }>;

export function toPost(post: PostRow): PostBody {
  return {
    id: post.id,
    content: post.content,
    tags: post.tags,
    createdAt: post.createdAt.toISOString(),
    updatedAt: post.updatedAt.toISOString(),
    author: toUser(post.author),
    likesCount: post._count.likes,
    commentsCount: post._count.comments,
    isLikedByCurrentUser: post.likes.length > 0,
  };
}

/** Newest first; posts with the same time are ordered by id, so the order is stable (section 4.6). */
export const NEWEST_FIRST = [{ createdAt: 'desc' }, { id: 'desc' }] satisfies Prisma.PostOrderByWithRelationInput[];
