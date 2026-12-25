// Response shapes of specs/stage-2.md section 4.3 and specs/stage-3.md section 4.4. Only these fields leave the server.

import type { Prisma, User } from '../prisma/generated/client.ts';

/** A user as the database client returns it: without the private fields (server/db.ts). */
export type PublicUser = Omit<User, 'email' | 'passwordHash' | 'googleSub'>;
export type MeRow = PublicUser & Pick<User, 'email'>;

export interface UserBody {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string | null;
  role: string;
  joinedAt: string;
}

/** The signed-in user's own account: the only answer with an email. */
export interface MeBody extends UserBody {
  email: string | null;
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

export interface CommentBody {
  id: string;
  postId: string;
  content: string;
  createdAt: string;
  author: UserBody;
}

export function toUser(user: PublicUser): UserBody {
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

export function toMe(user: MeRow): MeBody {
  return { ...toUser(user), email: user.email };
}

/**
 * What every post read loads in one query: the author, the like and comment counts (section 4.2, "Counts"),
 * and at most one like by the signed-in user, which decides isLikedByCurrentUser. No user has an empty id,
 * so a visitor (undefined) likes nothing.
 */
export function postInclude(viewerId: string | undefined) {
  return {
    author: true,
    _count: { select: { likes: true, comments: true } },
    likes: { where: { userId: viewerId ?? '' }, select: { id: true }, take: 1 },
  } satisfies Prisma.PostInclude;
}

type WithAuthor<Row extends { author: unknown }> = Omit<Row, 'author'> & { author: PublicUser };

export type PostRow = WithAuthor<Prisma.PostGetPayload<{ include: ReturnType<typeof postInclude> }>>;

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

export type CommentRow = WithAuthor<Prisma.CommentGetPayload<{ include: { author: true } }>>;

export function toComment(comment: CommentRow): CommentBody {
  return {
    id: comment.id,
    postId: comment.postId,
    content: comment.content,
    createdAt: comment.createdAt.toISOString(),
    author: toUser(comment.author),
  };
}

/** Oldest first; comments with the same time are ordered by id (section 4.3). */
export const OLDEST_FIRST = [{ createdAt: 'asc' }, { id: 'asc' }] satisfies Prisma.CommentOrderByWithRelationInput[];

/** Newest first; posts with the same time are ordered by id, so the order is stable (section 4.6). */
export const NEWEST_FIRST = [{ createdAt: 'desc' }, { id: 'desc' }] satisfies Prisma.PostOrderByWithRelationInput[];
