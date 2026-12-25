import React, { useState } from 'react';
import { api } from '../api/endpoints';
import { useLoad } from '../hooks/useLoad';
import { Link } from '../router/Link';
import { Avatar } from './Avatar';
import { FollowButton } from './FollowButton';

/**
 * The personal feed without posts: a message and up to 3 people to follow (specs/stage-3.md section 4.7).
 * The list stays after a follow, so several people can be followed; `onShowPosts` then loads the feed.
 */
export const EmptyFollowingFeed: React.FC<{ onShowPosts: () => void }> = ({ onShowPosts }) => {
  const [followed, setFollowed] = useState<readonly string[]>([]);
  const { state, retry } = useLoad('suggestions', api.getSuggestions);
  const users = state.status === 'ready' ? state.data.users : [];

  return (
    <div className="card empty-state-card" data-loading={state.status === 'loading' ? '' : undefined}>
      <div className="empty-state-icon" aria-hidden="true">👋</div>
      <h2 className="empty-state-title">Nothing here yet</h2>
      <p className="empty-state-description">
        The posts of the people you follow show here.{users.length > 0 && ' Some people to follow:'}
      </p>
      {users.length > 0 && (
        <ul className="suggestions">
          {users.map((user) => (
            <li key={user.id} className="suggestion">
              <Link to={`/profile/${user.username}`} className="suggestion-user">
                <Avatar user={user} decorative />
                <span className="suggestion-names">
                  <strong>{user.displayName}</strong>
                  <span className="suggestion-username">@{user.username}</span>
                </span>
              </Link>
              <FollowButton
                user={user}
                isFollowed={followed.includes(user.id)}
                onChange={({ isFollowedByCurrentUser }) =>
                  setFollowed((ids) => (isFollowedByCurrentUser ? [...ids, user.id] : ids.filter((id) => id !== user.id)))
                }
              />
            </li>
          ))}
        </ul>
      )}
      {followed.length > 0 && (
        <button type="button" onClick={onShowPosts} className="btn btn-primary">
          Show their posts
        </button>
      )}
      {state.status === 'error' && (
        <p className="form-error" role="alert">
          Could not load people to follow.
          <button type="button" onClick={retry} className="btn-text tags-retry">
            Try again
          </button>
        </p>
      )}
    </div>
  );
};
