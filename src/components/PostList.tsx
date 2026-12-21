import React from 'react';
import type { EnrichedPost, PostPage } from '../types';
import type { Loaded } from '../hooks/useLoad';
import { UNREACHABLE_MESSAGE } from '../api/client';
import { LoadError } from './LoadError';
import { PostListSkeleton } from './Skeletons';

interface PostListProps {
  state: Loaded<PostPage>;
  moreStatus: 'idle' | 'loading' | 'error';
  onRetry: () => void;
  onLoadMore: () => void;
  renderPost: (post: EnrichedPost) => React.ReactNode;
  empty: React.ReactNode;
}

/**
 * The posts of the feed or a profile: placeholders, the error with Try again, the empty state,
 * or the posts with Load more (specs/stage-2.md section 4.7).
 */
export const PostList: React.FC<PostListProps> = ({ state, moreStatus, onRetry, onLoadMore, renderPost, empty }) => {
  if (state.status === 'loading') return <PostListSkeleton />;
  if (state.status === 'error') return <LoadError onRetry={onRetry} />;

  const { posts, nextCursor } = state.data;
  return (
    <div className="feed-stream">
      {posts.length > 0 ? posts.map(renderPost) : empty}

      {nextCursor && (
        <div className="load-more">
          {moreStatus === 'error' && (
            <p className="form-error" role="alert">
              {UNREACHABLE_MESSAGE}
            </p>
          )}
          <button
            type="button"
            onClick={onLoadMore}
            disabled={moreStatus === 'loading'}
            className="btn btn-secondary load-more-btn"
          >
            {moreStatus === 'loading' ? 'Loading...' : moreStatus === 'error' ? 'Try again' : 'Load more'}
          </button>
        </div>
      )}
    </div>
  );
};
