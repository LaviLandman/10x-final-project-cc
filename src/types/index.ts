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
  likesCount: number;
  commentsCount: number;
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

export interface EnrichedPost extends Post {
  author: User;
  isLikedByCurrentUser: boolean;
}

export interface EnrichedComment extends Comment {
  author: User;
}
