import { useCallback, useEffect, useRef, useState } from 'react';
import type { EnrichedPost, PostPage } from '../types';
import { useLoad } from './useLoad';

type MoreStatus = 'idle' | 'loading' | 'error';

/**
 * A list of posts in pages of 10 with Load more (specs/stage-2.md sections 4.6 and 4.7), for the
 * feed and the profile. `key` names the list (for example the chosen tag): a new key loads page 1 again.
 * A failed Load more keeps the posts already shown.
 */
export function usePostPages(key: string, loadPage: (cursor: string | null) => Promise<PostPage>) {
  const first = useLoad(key, () => loadPage(null));
  const { state, update } = first;
  const [more, setMore] = useState<{ key: string; status: MoreStatus }>({ key, status: 'idle' });
  const currentKey = useRef(key);

  useEffect(() => {
    currentKey.current = key;
  }, [key]);

  const moreStatus: MoreStatus = more.key === key ? more.status : 'idle';

  const loadMore = async () => {
    if (state.status !== 'ready' || !state.data.nextCursor || moreStatus === 'loading') return;
    const listKey = key;
    setMore({ key: listKey, status: 'loading' });
    try {
      const page = await loadPage(state.data.nextCursor);
      if (currentKey.current !== listKey) return;
      update((data) => {
        // A post shown already (for example one created on this screen) is not added twice.
        const known = new Set(data.posts.map((p) => p.id));
        return { posts: [...data.posts, ...page.posts.filter((p) => !known.has(p.id))], nextCursor: page.nextCursor };
      });
      setMore({ key: listKey, status: 'idle' });
    } catch {
      if (currentKey.current === listKey) setMore({ key: listKey, status: 'error' });
    }
  };

  const changePost = useCallback(
    (postId: string, change: (post: EnrichedPost) => EnrichedPost) =>
      update((data) => ({ ...data, posts: data.posts.map((p) => (p.id === postId ? change(p) : p)) })),
    [update],
  );

  const addFirst = useCallback(
    (post: EnrichedPost) => update((data) => ({ ...data, posts: [post, ...data.posts] })),
    [update],
  );

  return { ...first, moreStatus, loadMore, changePost, addFirst };
}
