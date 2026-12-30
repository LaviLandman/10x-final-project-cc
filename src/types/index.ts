export interface User {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  avatarUrl?: string | null; // Missing or null: the initials badge is shown (the API sends null)
  role: string;
  joinedAt: string;
}

/** The signed-in user's own account (specs/stage-3.md section 4.4). Only GET /api/me and the sign-in answers have the email. */
export interface Me extends User {
  email: string | null;
}

/** The answer to a sign-up or a sign-in. */
export interface Session {
  token: string;
  user: Me;
}

export interface SignUpFields {
  email: string;
  password: string;
  username: string;
  displayName: string;
}

export interface Post {
  id: string;
  authorId: string;
  content: string;
  tags: string[];
  createdAt: string;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  content: string;
  createdAt: string;
}

export interface Like {
  id: string;
  userId: string;
  postId: string;
  createdAt: string;
}

/**
 * A post as the API sends it and the screens show it (specs/stage-2.md section 4.3).
 * The counts are not stored on the post: the server counts the Like and Comment rows.
 */
export interface EnrichedPost {
  id: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  author: User;
  likesCount: number;
  commentsCount: number;
  isLikedByCurrentUser: boolean;
}

/** A comment as the API sends it (section 4.3). */
export interface EnrichedComment {
  id: string;
  postId: string;
  content: string;
  createdAt: string;
  author: User;
}

/** One page of posts (section 4.6): nextCursor is null on the last page. */
export interface PostPage {
  posts: EnrichedPost[];
  nextCursor: string | null;
}

/** One page of a post's comments, oldest first (section 4.6). */
export interface CommentPage {
  comments: EnrichedComment[];
  nextCursor: string | null;
}

/** GET /api/tags: total is the number of all posts. */
export interface TagList {
  total: number;
  tags: { name: string; count: number }[];
}

/** GET /api/users/:username. */
export interface UserProfile {
  user: User;
  stats: { postsCount: number; likesReceived: number; followersCount: number; followingCount: number };
  isFollowedByCurrentUser: boolean;
}

/** The answer to a follow or an unfollow. */
export interface FollowState {
  followersCount: number;
  isFollowedByCurrentUser: boolean;
}

/** The fields of PATCH /api/me (specs/stage-3.md section 4.4). */
export interface ProfileFields {
  displayName: string;
  bio: string;
  avatarUrl: string | null;
}

/** The answer to a like or an unlike. */
export interface LikeState {
  likesCount: number;
  isLikedByCurrentUser: boolean;
}
