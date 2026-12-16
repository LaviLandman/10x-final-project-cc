import React from 'react';
import { useApp } from '../context/AppContext';
import { Link } from '../router/Link';
import { Avatar } from '../components/Avatar';
import { PostCard } from '../components/PostCard';
import { ArrowLeftIcon } from '../components/Icons';

interface ProfilePageProps {
  username: string;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ username }) => {
  const { users, getUserPosts } = useApp();

  // Profiles are addressed by username only, so each profile has one URL
  const user = users.find((u) => u.username.toLowerCase() === username.toLowerCase());
  const userPosts = user ? getUserPosts(user.id) : [];

  if (!user) {
    return (
      <div className="profile-page">
        <div className="back-nav-bar">
          <Link to="/" className="back-btn">
            <ArrowLeftIcon size={16} />
            <span>Back to Feed</span>
          </Link>
        </div>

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

  // Calculate cumulative stats
  const totalLikesReceived = userPosts.reduce((acc, p) => acc + p.likesCount, 0);

  return (
    <div className="profile-page">
      {/* Back to Feed Navigation */}
      <div className="back-nav-bar">
        <Link to="/" className="back-btn">
          <ArrowLeftIcon size={16} />
          <span>Back to Feed</span>
        </Link>
      </div>

      {/* Profile Hero Card */}
      <section className="card profile-card" aria-labelledby="profile-name">
        <div className="profile-header-top">
          <div className="profile-avatar-wrapper">
            {/* Not decorative: a missing avatar must still be announced (initials badge) */}
            <Avatar user={user} size="lg" loading="eager" />
          </div>

          <div className="profile-main-meta">
            <h1 id="profile-name" className="profile-display-name">{user.displayName}</h1>
            <div className="profile-handle-row">
              <span className="profile-handle">@{user.username}</span>
              <span className="profile-role-pill">{user.role}</span>
            </div>
          </div>
        </div>

        <p className="profile-bio">{user.bio}</p>

        {/* Stats Metrics Bar */}
        <div className="profile-stats-bar">
          <div className="profile-stat-item">
            <span className="stat-value">{userPosts.length}</span>
            <span className="stat-label">{userPosts.length === 1 ? 'Pulse' : 'Pulses'}</span>
          </div>
          <div className="profile-stat-item">
            <span className="stat-value">{totalLikesReceived}</span>
            <span className="stat-label">Likes Received</span>
          </div>
          <div className="profile-stat-item">
            <span className="stat-value">{user.joinedAt}</span>
            <span className="stat-label">Joined</span>
          </div>
        </div>
      </section>

      {/* Authored Posts Stream */}
      <section className="profile-posts-section">
        <div className="profile-posts-header">
          <h2 className="profile-posts-title">Activity &amp; Posts</h2>
          <span className="profile-posts-count">
            {userPosts.length} {userPosts.length === 1 ? 'post' : 'posts'}
          </span>
        </div>

        <div className="feed-stream">
          {userPosts.length > 0 ? (
            userPosts.map((post) => <PostCard key={post.id} post={post} />)
          ) : (
            <div className="card empty-state-card">
              <div className="empty-state-icon" aria-hidden="true">📝</div>
              <h3 className="empty-state-title">No posts yet</h3>
              <p className="empty-state-description">
                {user.displayName} hasn't published any pulses to the community feed yet.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
