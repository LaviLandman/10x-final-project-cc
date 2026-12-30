import { useEffect, useRef, useState } from 'react';
import type { EnrichedComment, EnrichedPost } from '../types';
import { api } from '../api/endpoints';
import { asApiError } from '../api/client';
import { useLoad } from './useLoad';

type MoreStatus = 'idle' | 'loading' | 'error';

interface PostScreenData {
  post: EnrichedPost;
  /** The pages loaded so far, oldest first. */
  comments: EnrichedComment[];
  /** Comments the user sent on this screen that no loaded page holds yet. They show after `comments`. */
  sent: EnrichedComment[];
  nextCursor: string | null;
}

/**
 * The post's comment count, corrected by what the screen knows: after the last page it is the number of
 * comments shown, and it is never lower than that number.
 */
function withCount(data: PostScreenData): PostScreenData {
  const shown = data.comments.length + data.sent.length;
  const commentsCount = data.nextCursor ? Math.max(data.post.commentsCount, shown) : shown;
  return { ...data, post: { ...data.post, commentsCount } };
}

/** A post with its comments in pages of 10 and Load more (specs/stage-2.md section 4.7, "Comments in pages"). */
export function useCommentPages(postId: string) {
  const { state, retry, update } = useLoad<PostScreenData>(`post:${postId}`, async () => {
    const [post, page] = await Promise.all([api.getPost(postId), api.getComments(postId)]);
    return withCount({ post, comments: page.comments, sent: [], nextCursor: page.nextCursor });
  });
  const [more, setMore] = useState<{ postId: string; status: MoreStatus }>({ postId, status: 'idle' });
  const currentPostId = useRef(postId);
  // A page that was on its way while one of its comments was deleted must not bring that comment back.
  const deletedIds = useRef(new Set<string>());

  useEffect(() => {
    currentPostId.current = postId;
  }, [postId]);

  const moreStatus: MoreStatus = more.postId === postId ? more.status : 'idle';

  const loadMore = async () => {
    if (state.status !== 'ready' || !state.data.nextCursor || moreStatus === 'loading') return;
    setMore({ postId, status: 'loading' });
    try {
      const page = await api.getComments(postId, state.data.nextCursor);
      if (currentPostId.current !== postId) return;
      const inPage = new Set(page.comments.map((c) => c.id));
      update((data) =>
        withCount({
          ...data,
          comments: [...data.comments, ...page.comments.filter((c) => !deletedIds.current.has(c.id))],
          sent: data.sent.filter((c) => !inPage.has(c.id)),
          nextCursor: page.nextCursor,
        }),
      );
      setMore({ postId, status: 'idle' });
    } catch (err) {
      if (currentPostId.current !== postId) return;
      if (asApiError(err).status === 404) {
        setMore({ postId, status: 'idle' });
        retry(); // the post was deleted: the screen loads again and says so
        return;
      }
      setMore({ postId, status: 'error' });
    }
  };

  const changePost = (change: (post: EnrichedPost) => EnrichedPost) =>
    update((data) => ({ ...data, post: change(data.post) }));

  const addComment = (comment: EnrichedComment) =>
    update((data) => {
      // A page that was loaded after the comment was saved has it already.
      if (data.comments.some((c) => c.id === comment.id)) return data;
      const post = { ...data.post, commentsCount: data.post.commentsCount + 1 };
      return withCount({ ...data, post, sent: [...data.sent, comment] });
    });

  const removeComment = (commentId: string) => {
    deletedIds.current.add(commentId);
    update((data) => {
      const keep = (c: EnrichedComment) => c.id !== commentId;
      const post = { ...data.post, commentsCount: data.post.commentsCount - 1 };
      return withCount({ ...data, post, comments: data.comments.filter(keep), sent: data.sent.filter(keep) });
    });
  };

  return { state, retry, moreStatus, loadMore, changePost, addComment, removeComment };
}
