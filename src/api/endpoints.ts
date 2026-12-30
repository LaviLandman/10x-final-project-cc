// One typed function per endpoint the screens use (specs/stage-2.md section 4.3, specs/stage-3.md section 4.4).
// Ids, usernames, cursors and tags are encoded, so user text never changes the address.

import { request } from './client';
import type {
  CommentPage,
  EnrichedComment,
  EnrichedPost,
  FollowState,
  LikeState,
  Me,
  PostPage,
  ProfileFields,
  Session,
  SignUpFields,
  TagList,
  User,
  UserProfile,
} from '../types';

const segment = encodeURIComponent;

/** Builds "?a=1&b=2" from the values that are set, or "" when none is. */
function query(values: Record<string, string | null | undefined>): string {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(values)) {
    if (value) params.set(name, value);
  }
  const text = params.toString();
  return text ? `?${text}` : '';
}

export const api = {
  signUp: (fields: SignUpFields) => request<Session>('POST', '/auth/register', fields),
  signIn: (email: string, password: string) => request<Session>('POST', '/auth/login', { email, password }),
  signInWithGoogle: (credential: string) => request<Session>('POST', '/auth/google', { credential }),
  getMe: () => request<Me>('GET', '/me'),
  updateMe: (fields: ProfileFields) => request<Me>('PATCH', '/me', fields),
  getSuggestions: () => request<{ users: User[] }>('GET', '/me/suggestions'),
  getTags: () => request<TagList>('GET', '/tags'),

  getPosts: (options: { tag?: string | null; cursor?: string | null }) =>
    request<PostPage>('GET', `/posts${query({ tag: options.tag, cursor: options.cursor })}`),
  getFollowingPosts: (cursor?: string | null) => request<PostPage>('GET', `/feed${query({ cursor })}`),
  getPost: (id: string) => request<EnrichedPost>('GET', `/posts/${segment(id)}`),
  createPost: (content: string, tags: string[]) => request<EnrichedPost>('POST', '/posts', { content, tags }),
  updatePost: (id: string, changes: { content?: string; tags?: string[] }) =>
    request<EnrichedPost>('PATCH', `/posts/${segment(id)}`, changes),
  deletePost: (id: string) => request<void>('DELETE', `/posts/${segment(id)}`),

  getComments: (postId: string, cursor?: string | null) =>
    request<CommentPage>('GET', `/posts/${segment(postId)}/comments${query({ cursor })}`),
  addComment: (postId: string, content: string) =>
    request<EnrichedComment>('POST', `/posts/${segment(postId)}/comments`, { content }),
  deleteComment: (id: string) => request<void>('DELETE', `/comments/${segment(id)}`),

  like: (postId: string) => request<LikeState>('PUT', `/posts/${segment(postId)}/like`),
  unlike: (postId: string) => request<LikeState>('DELETE', `/posts/${segment(postId)}/like`),

  getUser: (username: string) => request<UserProfile>('GET', `/users/${segment(username)}`),
  getUserPosts: (username: string, cursor?: string | null) =>
    request<PostPage>('GET', `/users/${segment(username)}/posts${query({ cursor })}`),

  follow: (username: string) => request<FollowState>('PUT', `/users/${segment(username)}/follow`),
  unfollow: (username: string) => request<FollowState>('DELETE', `/users/${segment(username)}/follow`),
};
