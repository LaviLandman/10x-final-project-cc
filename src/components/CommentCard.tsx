import React, { useState } from 'react';
import type { EnrichedComment } from '../types';
import { Link } from '../router/Link';
import { api } from '../api/endpoints';
import { asApiError } from '../api/client';
import { Avatar } from './Avatar';
import { InlineConfirm } from './InlineConfirm';
import { formatRelativeTime } from '../utils/formatRelativeTime';

interface CommentCardProps {
  comment: EnrichedComment;
  /** True for the user's own comment and on the user's own post: only then Delete is offered. */
  canDelete: boolean;
  onDeleted: (commentId: string) => void;
  /** True for the comment the user just sent: it fades in (specs/ui-polish.md section 4). */
  isNew: boolean;
}

export const CommentCard: React.FC<CommentCardProps> = ({ comment, canDelete, onDeleted, isNew }) => {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    setDeleting(true);
    setError(null);
    try {
      await api.deleteComment(comment.id);
      onDeleted(comment.id);
    } catch (err) {
      const failure = asApiError(err);
      if (failure.status === 404) {
        onDeleted(comment.id); // Already gone: the screen catches up
        return;
      }
      setError(failure.unreachable ? `${failure.message} Nothing was deleted.` : failure.message);
      setDeleting(false);
    }
  };

  return (
    <div className={`comment-card ${isNew ? 'enter-new' : ''}`} id={`comment-${comment.id}`}>
      <div className="comment-avatar-col">
        {/* Not a link: the 44px name link next to it opens the profile */}
        <Avatar user={comment.author} size="sm" decorative />
      </div>

      <div className="comment-content-col">
        <div className="comment-header">
          <Link to={`/profile/${comment.author.username}`} className="comment-author-link">
            <span className="comment-author-name">{comment.author.displayName}</span>
            <span className="comment-author-username">@{comment.author.username}</span>
          </Link>
          {/* The dot and the time wrap as one unit; on phones the dot is hidden (see .meta-time) */}
          <span className="meta-time">
            <span className="comment-separator meta-dot" aria-hidden="true">·</span>
            <time dateTime={comment.createdAt} className="comment-timestamp">
              {formatRelativeTime(comment.createdAt)}
            </time>
          </span>
        </div>

        <p className="comment-text">{comment.content}</p>

        {canDelete &&
          (confirming ? (
            <InlineConfirm
              question="Delete this comment?"
              busy={deleting}
              error={error}
              onConfirm={handleDelete}
              onCancel={() => {
                setConfirming(false);
                setError(null);
              }}
            />
          ) : (
            <div className="owner-actions">
              <button type="button" onClick={() => setConfirming(true)} className="btn-text btn-text-danger">
                Delete
              </button>
            </div>
          ))}
      </div>
    </div>
  );
};
