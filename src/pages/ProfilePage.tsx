import React, { useEffect } from 'react';
import type { FollowState, LikeState } from '../types';
import { api } from '../api/endpoints';
import { useApp, useViewer } from '../context/AppContext';
import { useLoad } from '../hooks/useLoad';
import { usePostPages } from '../hooks/usePostPages';
import { Link } from '../router/Link';
import { useRouter } from '../router/useRouter';
import { BackToFeedLink } from '../components/BackToFeedLink';
import { FollowButton } from '../components/FollowButton';
import { Avatar } from '../components/Avatar';
import { PostCard } from '../components/PostCard';
import { PostList } from '../components/PostList';
import { LoadError } from '../components/LoadError';
import { ProfileSkeleton } from '../components/Skeletons';
import { formatMonthYear } from '../utils/formatMonthYear';

interface ProfilePageProps {
  username: string;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ username }) => {
  const { navigate } = useRouter();
  const viewer = useViewer();
  const { signOut } = useApp();
  // Usernames are matched without regard to letter case (section 4.3), so one key per profile.
  const key = username.toLowerCase();
  const profile = useLoad(`user:${key}`, () => api.getUser(username));
  const posts = usePostPages(`user-posts:${key}`, (cursor) => api.getUserPosts(username, cursor));
  const user = profile.state.status === 'ready' ? profile.state.data.user : null;

  // One URL per profile: /profile/ALEX_AI is replaced with /profile/alex_ai
  useEffect(() => {
    if (user && username !== user.username) {
      navigate(`/profile/${user.username}`, true);
    }
  }, [user, username, navigate]);

  if (profile.state.status === 'loading') {
    return (
      <div className="profile-page">
        <BackToFeedLink />
        <ProfileSkeleton />
      </div>
    );
  }

  if (profile.state.status === 'error' && profile.state.error.status === 404) {
    return (
      <div className="profile-page">
        <BackToFeedLink />

        <div className="card empty-state-card">
          <div className="empty-state-icon" aria-hidden="true">👤</div>
          <h1 className="empty-state-title">User Not Found</h1>
          <p className="empty-state-description">
            No builder profile matches the username <code>@{username}</code>.
          </p>
          <Link to="/" className="btn btn-primary">
            Return to Feed
          </Link>
        </div>
      </div>
    );
  }

  if (profile.state.status === 'error') {
    const retryAll = () => {
      profile.retry();
      posts.retry();
    };
    return (
      <div className="profile-page">
        <BackToFeedLink />
        <LoadError headingLevel={1} onRetry={retryAll} />
      </div>
    );
  }

  const { user: shownUser, stats, isFollowedByCurrentUser } = profile.state.data;

  const isOwnProfile = viewer?.id === shownUser.id;

  // A like on this screen also changes the Likes Received total.
  const handleLikeChange = (postId: string, before: LikeState, like: LikeState) => {
    posts.changePost(postId, (p) => ({ ...p, ...like }));
    const delta = like.likesCount - before.likesCount;
    if (delta !== 0) {
      profile.update((d) => ({ ...d, stats: { ...d.stats, likesReceived: Math.max(0, d.stats.likesReceived + delta) } }));
    }
  };

  const handleFollowChange = ({ followersCount, isFollowedByCurrentUser }: FollowState) =>
    profile.update((d) => ({ ...d, stats: { ...d.stats, followersCount }, isFollowedByCurrentUser }));

  return (
    <div className="profile-page">
      {/* Back to Feed Navigation */}
      <BackToFeedLink />

      {/* Profile Hero Card */}
      <section className="card profile-card" aria-labelledby="profile-name">
        <div className="profile-header-top">
          <div className="profile-avatar-wrapper">
            {/* Not decorative: a missing avatar must still be announced (initials badge) */}
            <Avatar user={shownUser} size="lg" loading="eager" />
          </div>

          <div className="profile-main-meta">
            <h1 id="profile-name" className="profile-display-name">{shownUser.displayName}</h1>
            <div className="profile-handle-row">
              <span className="profile-handle">@{shownUser.username}</span>
              <span className="profile-role-pill">{shownUser.role}</span>
            </div>
          </div>
        </div>

        {shownUser.bio && <p className="profile-bio">{shownUser.bio}</p>}

        {isOwnProfile ? (
          <div className="profile-own-actions">
            <Link to="/settings" className="btn btn-secondary">
              Settings
            </Link>
            <button type="button" onClick={signOut} className="btn btn-secondary">
              Sign out
            </button>
          </div>
        ) : (
          <FollowButton key={shownUser.id} user={shownUser} isFollowed={isFollowedByCurrentUser} onChange={handleFollowChange} />
        )}

        {/* Stats Metrics Bar: counted by the server over all of the user's posts */}
        <dl className="profile-stats-bar">
          <div className="profile-stat-item">
            <dt className="stat-label">{stats.postsCount === 1 ? 'Post' : 'Posts'}</dt>
            <dd className="stat-value">{stats.postsCount}</dd>
          </div>
          <div className="profile-stat-item">
            <dt className="stat-label">Likes Received</dt>
            <dd className="stat-value">{stats.likesReceived}</dd>
          </div>
          <div className="profile-stat-item">
            <dt className="stat-label">{stats.followersCount === 1 ? 'Follower' : 'Followers'}</dt>
            <dd className="stat-value">{stats.followersCount}</dd>
          </div>
          <div className="profile-stat-item">
            <dt className="stat-label">Following</dt>
            <dd className="stat-value">{stats.followingCount}</dd>
          </div>
          <div className="profile-stat-item">
            <dt className="stat-label">Joined</dt>
            <dd className="stat-value">{formatMonthYear(shownUser.joinedAt)}</dd>
          </div>
        </dl>
      </section>

      {/* Authored Posts Stream */}
      <section className="profile-posts-section">
        <div className="profile-posts-header">
          <h2 className="profile-posts-title">Activity &amp; Posts</h2>
          <span className="profile-posts-count">
            {stats.postsCount} {stats.postsCount === 1 ? 'post' : 'posts'}
          </span>
        </div>

        <PostList
          state={posts.state}
          moreStatus={posts.moreStatus}
          onRetry={posts.retry}
          onLoadMore={posts.loadMore}
          renderPost={(post) => (
            <PostCard key={post.id} post={post} onLikeChange={(like) => handleLikeChange(post.id, post, like)} />
          )}
          empty={
            <div className="card empty-state-card">
              <div className="empty-state-icon" aria-hidden="true">📝</div>
              <h3 className="empty-state-title">No posts yet</h3>
              <p className="empty-state-description">
                {shownUser.displayName} hasn't published any posts to the community feed yet.
              </p>
            </div>
          }
        />
      </section>
    </div>
  );
};
