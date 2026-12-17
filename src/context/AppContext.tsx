import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Post, Comment, Like, EnrichedPost, EnrichedComment } from '../types';
import { INITIAL_USERS, INITIAL_POSTS, INITIAL_COMMENTS, INITIAL_LIKES } from '../data/mockData';

interface AppContextType {
  currentUser: User;
  users: User[];
  posts: Post[];
  comments: Comment[];
  likes: Like[];
  createPost: (content: string, tags: string[]) => Post;
  toggleLike: (postId: string) => void;
  addComment: (postId: string, content: string) => Comment;
  getUser: (idOrUsername: string) => User | undefined;
  getPost: (postId: string) => EnrichedPost | undefined;
  getEnrichedPosts: () => EnrichedPost[];
  getPostComments: (postId: string) => EnrichedComment[];
  getUserPosts: (userId: string) => EnrichedPost[];
  isPostLikedByCurrentUser: (postId: string) => boolean;
  resetToDefaultMockData: () => void;
}

const STORAGE_KEYS = {
  // Raise the version whenever the mock data changes, so data saved by an older version is not reused
  POSTS: 'devpulse_posts_v2',
  LIKES: 'devpulse_likes_v2',
  COMMENTS: 'devpulse_comments_v2',
};

// Keys of older versions: removed once at startup so they do not stay in the browser
const OLD_STORAGE_KEYS = ['devpulse_posts_v1', 'devpulse_likes_v1', 'devpulse_comments_v1'];

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users] = useState<User[]>(INITIAL_USERS);
  const currentUser = users[0]; // Active session persona: Alex Rivera (@alex_ai)

  // Initialize state with localStorage fallbacks
  const [posts, setPosts] = useState<Post[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.POSTS);
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback if localStorage fails or throws SecurityError
    }
    return INITIAL_POSTS;
  });

  const [likes, setLikes] = useState<Like[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LIKES);
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback
    }
    return INITIAL_LIKES;
  });

  const [comments, setComments] = useState<Comment[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.COMMENTS);
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback
    }
    return INITIAL_COMMENTS;
  });

  useEffect(() => {
    try {
      OLD_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
    } catch {
      // Ignore storage security errors
    }
  }, []);

  // Sync mutations to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
    } catch {
      // Ignore storage quota or security errors
    }
  }, [posts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.LIKES, JSON.stringify(likes));
    } catch {
      // Ignore
    }
  }, [likes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(comments));
    } catch {
      // Ignore
    }
  }, [comments]);

  const getUser = (idOrUsername: string): User | undefined => {
    const clean = idOrUsername.startsWith('@') ? idOrUsername.slice(1) : idOrUsername;
    return users.find((u) => u.id === clean || u.username.toLowerCase() === clean.toLowerCase());
  };

  const isPostLikedByCurrentUser = (postId: string): boolean => {
    return likes.some((l) => l.postId === postId && l.userId === currentUser.id);
  };

  const enrichPost = (post: Post): EnrichedPost => {
    const author = getUser(post.authorId) || {
      id: post.authorId,
      username: 'anonymous',
      displayName: 'Anonymous Engineer',
      bio: 'Community builder',
      role: 'Engineer',
      joinedAt: 'Recent',
    };
    return {
      ...post,
      // Counted from the records themselves (single source of truth), so every screen agrees
      likesCount: likes.filter((l) => l.postId === post.id).length,
      commentsCount: comments.filter((c) => c.postId === post.id).length,
      author,
      isLikedByCurrentUser: isPostLikedByCurrentUser(post.id),
    };
  };

  const getPost = (postId: string): EnrichedPost | undefined => {
    const post = posts.find((p) => p.id === postId);
    if (!post) return undefined;
    return enrichPost(post);
  };

  const getEnrichedPosts = (): EnrichedPost[] => {
    return posts.map(enrichPost);
  };

  const getUserPosts = (userId: string): EnrichedPost[] => {
    return posts.filter((p) => p.authorId === userId).map(enrichPost);
  };

  const getPostComments = (postId: string): EnrichedComment[] => {
    return comments
      .filter((c) => c.postId === postId)
      // Oldest first, as specified in specs/stage-1.md (chronological discussion)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      .map((c) => {
        const author = getUser(c.authorId) || {
          id: c.authorId,
          username: 'anonymous',
          displayName: 'Anonymous Engineer',
          bio: 'Community member',
          role: 'Engineer',
          joinedAt: 'Recent',
        };
        return { ...c, author };
      });
  };

  const createPost = (content: string, tags: string[]): Post => {
    const newPost: Post = {
      id: `p-${Date.now()}`,
      authorId: currentUser.id,
      content: content.trim(),
      tags: tags.filter((t) => t.trim().length > 0),
      createdAt: new Date().toISOString(),
    };

    setPosts((prev) => [newPost, ...prev]);
    return newPost;
  };

  const toggleLike = (postId: string): void => {
    const alreadyLiked = isPostLikedByCurrentUser(postId);

    if (alreadyLiked) {
      setLikes((prev) => prev.filter((l) => !(l.postId === postId && l.userId === currentUser.id)));
    } else {
      const newLike: Like = {
        id: `l-${Date.now()}`,
        userId: currentUser.id,
        postId,
        createdAt: new Date().toISOString(),
      };
      setLikes((prev) => [newLike, ...prev]);
    }
  };

  const addComment = (postId: string, content: string): Comment => {
    const newComment: Comment = {
      id: `c-${Date.now()}`,
      postId,
      authorId: currentUser.id,
      content: content.trim(),
      createdAt: new Date().toISOString(),
    };

    setComments((prev) => [...prev, newComment]);
    return newComment;
  };

  const resetToDefaultMockData = (): void => {
    try {
      localStorage.removeItem(STORAGE_KEYS.POSTS);
      localStorage.removeItem(STORAGE_KEYS.LIKES);
      localStorage.removeItem(STORAGE_KEYS.COMMENTS);
    } catch {
      // Ignore
    }
    setPosts(INITIAL_POSTS);
    setLikes(INITIAL_LIKES);
    setComments(INITIAL_COMMENTS);
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        posts,
        comments,
        likes,
        createPost,
        toggleLike,
        addComment,
        getUser,
        getPost,
        getEnrichedPosts,
        getPostComments,
        getUserPosts,
        isPostLikedByCurrentUser,
        resetToDefaultMockData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
