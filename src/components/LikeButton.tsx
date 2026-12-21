import React from 'react';
import type { EnrichedPost, LikeState } from '../types';
import { useLike } from '../hooks/useLike';
import { HeartIcon } from './Icons';

interface LikeButtonProps {
  post: EnrichedPost;
  onChange: (state: LikeState) => void;
}

/** The like button with its optimistic count and the "not saved" line (specs/stage-2.md section 4.7). */
export const LikeButton: React.FC<LikeButtonProps> = ({ post, onChange }) => {
  const { toggle, failed } = useLike(post.id, post, onChange);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    void toggle();
  };

  return (
    <span className="like-wrapper">
      <button
        type="button"
        onClick={handleClick}
        className={`action-btn like-btn ${post.isLikedByCurrentUser ? 'like-btn-active' : ''}`}
        aria-label={`Like post by ${post.author.displayName}`}
        aria-pressed={post.isLikedByCurrentUser}
      >
        <HeartIcon size={18} filled={post.isLikedByCurrentUser} />
        <span className="action-count">{post.likesCount}</span>
      </button>
      <span role="status" className="like-failed">
        {failed ? 'Your like was not saved.' : ''}
      </span>
    </span>
  );
};
