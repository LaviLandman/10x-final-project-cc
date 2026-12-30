import { useCallback, useEffect, useRef, useState } from 'react';
import type { EnrichedPost, PostPage } from '../types';
import { useLoad } from './useLoad';

type MoreStatus = 'idle' | 'loading' | 'error';

/**
 * The loaded posts. `newPostId` marks a post the user just published, which fades in
 * (specs/ui-polish.md section 4). It is part of the loaded list, so a list that is loaded again has no mark.
 */
type PostListData = PostPage & { newPostId?: string };

/**
 * A list of posts in pages of 10 with Load more (specs/stage-2.md sections 4.6 and 4.7), for the
 * feed and the profile. `key` names the list (for example the chosen tag): a new key loads page 1 again.
 * A failed Load more keeps the posts already shown.
 */
export function usePostPages(key: string, loadPage: (cursor: string | null) => Promise<PostPage>) {
  const first = useLoad<PostListData>(key, () => loadPage(null));
  const { state, update } = first;
  const [more, setMore] = useState<{ key: string; status: MoreStatus }>({ key, status: 'idle' });
  // The number of the newest Load more request. A late answer or failure of an older one is ignored.
  const newest = useRef(0);

  useEffect(() => {
    // Another list, or coming back to one, starts again: no request sent before counts any more.
    newest.current += 1;
    setMore({ key, status: 'idle' });
  }, [key]);

  const moreStatus: MoreStatus = more.key === key ? more.status : 'idle';

  const loadMore = async () => {
    if (state.status !== 'ready' || !state.data.nextCursor || moreStatus === 'loading') return;
    const cursor = state.data.nextCursor;
    const request = ++newest.current;
    setMore({ key, status: 'loading' });
    try {
      const page = await loadPage(cursor);
      if (newest.current !== request) return;
      update((data) => {
        // Only the page that comes next is added: the list may have been loaded again since the request.
        if (data.nextCursor !== cursor) return data;
        // A post shown already (for example one created on this screen) is not added twice.
        const known = new Set(data.posts.map((p) => p.id));
        return { ...data, posts: [...data.posts, ...page.posts.filter((p) => !known.has(p.id))], nextCursor: page.nextCursor };
      });
      setMore({ key, status: 'idle' });
    } catch {
      if (newest.current === request) setMore({ key, status: 'error' });
    }
  };

  const changePost = useCallback(
    (postId: string, change: (post: EnrichedPost) => EnrichedPost) =>
      update((data) => ({ ...data, posts: data.posts.map((p) => (p.id === postId ? change(p) : p)) })),
    [update],
  );

  /** Shows a post the user just published, unless the list was loaded after it was saved and has it already. */
  const addFirst = useCallback(
    (post: EnrichedPost) =>
      update((data) =>
        data.posts.some((p) => p.id === post.id)
          ? data
          : { ...data, posts: [post, ...data.posts], newPostId: post.id },
      ),
    [update],
  );

  const clearNew = useCallback(() => update((data) => ({ ...data, newPostId: undefined })), [update]);

  return { ...first, moreStatus, loadMore, changePost, addFirst, clearNew };
}
