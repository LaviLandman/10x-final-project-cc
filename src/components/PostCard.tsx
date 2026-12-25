import React from 'react';
import type { EnrichedPost, LikeState } from '../types';
import { Link } from '../router/Link';
import { Avatar } from './Avatar';
import { CommentIcon } from './Icons';
import { LikeButton } from './LikeButton';
import { formatRelativeTime } from '../utils/formatRelativeTime';

interface PostCardProps {
  post: EnrichedPost;
  /** Called with the like state to show (at once after a click, then the server's answer). */
  onLikeChange: (state: LikeState) => void;
  /** True for the post the user just published: it fades in (specs/ui-polish.md section 4). */
  isNew?: boolean;
  /** Called when that fade ends. */
  onEntered?: () => void;
}

export const PostCard: React.FC<PostCardProps> = ({ post, onLikeChange, isNew = false, onEntered }) => {
  return (
    <article
      className={`card post-card ${isNew ? 'enter-new' : ''}`}
      id={`post-${post.id}`}
      onAnimationEnd={(e) => {
        // The heart's animation ends inside the card too: only the card's own counts.
        if (e.target === e.currentTarget) onEntered?.();
      }}
    >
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
            <span key={tag} className="post-tag" title={`#${tag}`}>
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Action Bar */}
      <div className="post-actions-bar">
        <LikeButton post={post} onChange={onLikeChange} />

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
