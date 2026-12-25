import React, { useState } from 'react';
import type { EnrichedPost, LikeState } from '../types';
import { useApp } from '../context/AppContext';
import { useLike } from '../hooks/useLike';
import { signInAddress } from '../router/nextAddress';
import { useRouter } from '../router/useRouter';
import { HeartIcon } from './Icons';

interface LikeButtonProps {
  post: EnrichedPost;
  onChange: (state: LikeState) => void;
}

/**
 * The like button with its optimistic count and the "not saved" line (specs/stage-2.md section 4.7).
 * A visitor's click opens the sign-in screen (specs/stage-3.md section 4.7).
 */
export const LikeButton: React.FC<LikeButtonProps> = ({ post, onChange }) => {
  const { isSignedIn } = useApp();
  const { path, search, navigate } = useRouter();
  // True after the user's own like, until the post shows as not liked: only then the heart moves, not on
  // a post that was liked already or when a late answer arrives (specs/ui-polish.md section 4).
  const [justLiked, setJustLiked] = useState(false);
  const { toggle, failed } = useLike(post.id, post, (state) => {
    if (!state.isLikedByCurrentUser) setJustLiked(false);
    onChange(state);
  });

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isSignedIn) {
      navigate(signInAddress('login', path, search));
      return;
    }
    setJustLiked(!post.isLikedByCurrentUser);
    void toggle();
  };

  return (
    <span className="like-wrapper">
      <button
        type="button"
        onClick={handleClick}
        className={`action-btn like-btn ${post.isLikedByCurrentUser ? 'like-btn-active' : ''}`}
        aria-label={`${isSignedIn ? 'Like' : 'Sign in to like'} the post by ${post.author.displayName}`}
        aria-pressed={isSignedIn ? post.isLikedByCurrentUser : undefined}
      >
        <span className={`like-heart ${justLiked && post.isLikedByCurrentUser ? 'like-heart-pop' : ''}`}>
          <HeartIcon size={18} filled={post.isLikedByCurrentUser} />
        </span>
        <span className="action-count">{post.likesCount}</span>
      </button>
      <span role="status" className="like-failed">
        {failed ? 'Your like was not saved.' : ''}
      </span>
    </span>
  );
};
