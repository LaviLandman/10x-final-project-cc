import React from 'react';
import { EnrichedPost } from '../types';
import { Link } from '../router/Link';
import { useApp } from '../context/AppContext';
import { Avatar } from './Avatar';
import { HeartIcon, CommentIcon } from './Icons';
import { formatRelativeTime } from '../utils/formatRelativeTime';

interface PostCardProps {
  post: EnrichedPost;
}

export const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const { toggleLike } = useApp();

  const handleLikeClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleLike(post.id);
  };

  return (
    <article className="card post-card" id={`post-${post.id}`}>
      {/* Post Author Header */}
      <div className="post-header">
        <Link to={`/profile/${post.author.username}`} className="post-author-link">
          <Avatar user={post.author} size="md" decorative />
          <div className="post-author-info">
            <div className="post-author-names">
              <span className="post-author-display-name">{post.author.displayName}</span>
              <span className="post-author-username">@{post.author.username}</span>
            </div>
            <div className="post-meta-sub">
              <span className="post-role-badge">{post.author.role}</span>
              <span className="meta-time">
                <span className="post-separator meta-dot" aria-hidden="true">·</span>
                <time dateTime={post.createdAt} className="post-timestamp">
                  {formatRelativeTime(post.createdAt)}
                </time>
              </span>
            </div>
          </div>
        </Link>
      </div>

      {/* Post Content */}
      <div className="post-body">
        <Link to={`/posts/${post.id}`} className="post-body-link">
          <p className="post-content-text">{post.content}</p>
        </Link>
      </div>

      {/* Tags */}
      {post.tags.length > 0 && (
        <div className="post-tags-container">
          {post.tags.map((tag) => (
            <span key={tag} className="post-tag">
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Action Bar */}
      <div className="post-actions-bar">
        {/* Like Button */}
        <button
          type="button"
          onClick={handleLikeClick}
          className={`action-btn like-btn ${post.isLikedByCurrentUser ? 'like-btn-active' : ''}`}
          aria-label={`Like post by ${post.author.displayName}`}
          aria-pressed={post.isLikedByCurrentUser}
        >
          <HeartIcon size={18} filled={post.isLikedByCurrentUser} />
          <span className="action-count">{post.likesCount}</span>
        </button>

        {/* Comment Link Button */}
        <Link
          to={`/posts/${post.id}`}
          className="action-btn comment-btn"
          aria-label={`View discussion with ${post.commentsCount} ${post.commentsCount === 1 ? 'comment' : 'comments'}`}
        >
          <CommentIcon size={18} />
          <span className="action-count">{post.commentsCount}</span>
        </Link>
      </div>
    </article>
  );
};
