import React from 'react';
import { useApp } from '../context/AppContext';
import { Link } from '../router/Link';
import { Avatar } from '../components/Avatar';
import { CommentList } from '../components/CommentList';
import { ArrowLeftIcon, HeartIcon, CommentIcon } from '../components/Icons';
import { formatRelativeTime } from '../utils/formatRelativeTime';

interface PostDetailPageProps {
  postId: string;
}

export const PostDetailPage: React.FC<PostDetailPageProps> = ({ postId }) => {
  const { getPost, getPostComments, toggleLike } = useApp();

  const post = getPost(postId);
  const comments = getPostComments(postId);

  if (!post) {
    return (
      <div className="post-detail-page">
        <div className="back-nav-bar">
          <Link to="/" className="back-btn">
            <ArrowLeftIcon size={16} />
            <span>Back to Feed</span>
          </Link>
        </div>

        <div className="card empty-state-card">
          <div className="empty-state-icon" aria-hidden="true">⚠️</div>
          <h2 className="empty-state-title">Post Not Found</h2>
          <p className="empty-state-description">
            The requested pulse (ID: <code>{postId}</code>) does not exist or has been removed.
          </p>
          <Link to="/" className="btn btn-primary">
            Return to Feed
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="post-detail-page">
      {/* Back to Feed Navigation Bar */}
      <div className="back-nav-bar">
        <Link to="/" className="back-btn">
          <ArrowLeftIcon size={16} />
          <span>Back to Feed</span>
        </Link>
      </div>

      {/* Expanded Single Post */}
      <article className="card expanded-post-card" aria-labelledby="post-detail-heading">
        <h1 id="post-detail-heading" className="visually-hidden">
          Post by {post.author.displayName}
        </h1>
        <header className="expanded-post-header">
          <Link to={`/profile/${post.author.username}`} className="post-author-link">
            <Avatar user={post.author} size="md" decorative loading="eager" />
            <div className="post-author-info">
              <div className="post-author-names">
                <span className="post-author-display-name">{post.author.displayName}</span>
                <span className="post-author-username">@{post.author.username}</span>
              </div>
              <div className="post-meta-sub">
                <span className="post-role-badge">{post.author.role}</span>
                <span className="post-separator">·</span>
                <time dateTime={post.createdAt} className="post-timestamp">
                  {formatRelativeTime(post.createdAt)}
                </time>
              </div>
            </div>
          </Link>
        </header>

        <div className="expanded-post-content">
          <p>{post.content}</p>
        </div>

        {post.tags.length > 0 && (
          <div className="post-tags-container expanded-post-tags">
            {post.tags.map((tag) => (
              <span key={tag} className="post-tag">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="post-actions-bar">
          <button
            type="button"
            onClick={() => toggleLike(post.id)}
            className={`action-btn like-btn ${post.isLikedByCurrentUser ? 'like-btn-active' : ''}`}
            aria-label={`Like post by ${post.author.displayName}`}
            aria-pressed={post.isLikedByCurrentUser}
          >
            <HeartIcon size={18} filled={post.isLikedByCurrentUser} />
            <span className="action-count">{post.likesCount}</span>
          </button>

          <span className="action-btn comment-btn comment-count-static">
            <CommentIcon size={18} />
            <span className="action-count">{comments.length}</span>
            <span className="visually-hidden">
              {comments.length === 1 ? 'comment' : 'comments'}
            </span>
          </span>
        </div>
      </article>

      {/* Attached Comments Discussion */}
      <CommentList postId={post.id} comments={comments} />
    </div>
  );
};
