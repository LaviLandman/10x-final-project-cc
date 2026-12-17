export interface User {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  avatarUrl?: string; // Optional: tests fallback initials badge
  role: string;
  joinedAt: string;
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
 * A post as the screens show it. The counts are not stored on Post: they are
 * counted from the Like and Comment records, so they can never disagree.
 */
export interface EnrichedPost extends Post {
  author: User;
  likesCount: number;
  commentsCount: number;
  isLikedByCurrentUser: boolean;
}

export interface EnrichedComment extends Comment {
  author: User;
}
