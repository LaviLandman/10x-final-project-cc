import React, { useRef, useState } from 'react';
import type { FollowState, User } from '../types';
import { api } from '../api/endpoints';
import { useApp } from '../context/AppContext';
import { signInAddress } from '../router/nextAddress';
import { useRouter } from '../router/useRouter';

interface FollowButtonProps {
  user: User;
  isFollowed: boolean;
  onChange: (state: FollowState) => void;
}

/**
 * Follow or Following (specs/stage-3.md section 4.8). It changes when the server has answered.
 * A visitor's click opens the sign-in screen.
 */
export const FollowButton: React.FC<FollowButtonProps> = ({ user, isFollowed, onChange }) => {
  const { isSignedIn } = useApp();
  const { path, search, navigate } = useRouter();
  const [failed, setFailed] = useState(false);
  const busy = useRef(false); // Not `disabled`: that would take the keyboard focus away

  const toggle = async () => {
    if (!isSignedIn) {
      navigate(signInAddress('login', path, search));
      return;
    }
    if (busy.current) return;
    busy.current = true;
    setFailed(false);
    try {
      onChange(isFollowed ? await api.unfollow(user.username) : await api.follow(user.username));
    } catch {
      setFailed(true);
    } finally {
      busy.current = false;
    }
  };

  const label = isFollowed ? 'Following' : 'Follow';
  return (
    <div className="follow-control">
      <button
        type="button"
        onClick={toggle}
        aria-label={`${label} ${user.displayName}`}
        className={`btn ${isFollowed ? 'btn-secondary' : 'btn-primary'}`}
      >
        {label}
      </button>
      <span className="follow-failed" role="status">
        {failed ? 'This was not saved. Please try again.' : ''}
      </span>
    </div>
  );
};
