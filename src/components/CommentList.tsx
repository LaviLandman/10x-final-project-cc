import React, { useState } from 'react';
import type { EnrichedComment } from '../types';
import { useViewer } from '../context/AppContext';
import { api } from '../api/endpoints';
import { asApiError } from '../api/client';
import { CommentCard } from './CommentCard';
import { LoadMore } from './LoadMore';
import { SendIcon } from './Icons';
import { Avatar } from './Avatar';
import { SignInInvite } from './SignInInvite';

const MAX_COMMENT_LENGTH = 1000;

interface CommentListProps {
  postId: string;
  /** The comments on the screen; `total` also counts the ones not loaded yet. */
  comments: EnrichedComment[];
  total: number;
  hasMore: boolean;
  moreStatus: 'idle' | 'loading' | 'error';
  onLoadMore: () => void;
  /** On their own post a user may delete every comment (specs/stage-3.md section 4.6). */
  isOwnPost: boolean;
  onAdded: (comment: EnrichedComment) => void;
  onDeleted: (commentId: string) => void;
}

export const CommentList: React.FC<CommentListProps> = ({
  postId,
  comments,
  total,
  hasMore,
  moreStatus,
  onLoadMore,
  isOwnPost,
  onAdded,
  onDeleted,
}) => {
  const viewer = useViewer();
  const [commentText, setCommentText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newCommentId, setNewCommentId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = commentText.trim();
    if (!text || sending) return;

    setSending(true);
    setError(null);
    try {
      const comment = await api.addComment(postId, text);
      setCommentText('');
      setNewCommentId(comment.id);
      onAdded(comment);
    } catch (err) {
      // The typed reply stays (specs/stage-2.md section 4.7).
      const failure = asApiError(err);
      setError(failure.unreachable ? `${failure.message} Your comment was not saved.` : failure.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="discussion-section">
      <div className="discussion-header">
        <h2 className="discussion-title">
          Discussion <span className="discussion-count">({total})</span>
        </h2>
      </div>

      {/* Interactive Reply Input */}
      {viewer ? (
        <form onSubmit={handleSubmit} className="comment-composer">
          <Avatar user={viewer} size="sm" decorative />
          <div className="comment-input-wrapper">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a constructive reply..."
              maxLength={MAX_COMMENT_LENGTH}
              className="comment-input"
              aria-label="Write a reply"
              aria-describedby={error ? 'comment-error' : undefined}
            />
            <button
              type="submit"
              disabled={!commentText.trim() || sending}
              className="btn btn-primary comment-submit-btn"
              aria-label={sending ? 'Sending...' : 'Submit comment'}
            >
              <SendIcon size={14} />
            </button>
          </div>
        </form>
      ) : (
        <SignInInvite to="to reply" />
      )}
      {error && (
        <p className="form-error" id="comment-error" role="alert">
          {error}
        </p>
      )}

      {/* Comments List */}
      <div className="comments-stream">
        {comments.map((comment) => (
          <CommentCard
            key={comment.id}
            comment={comment}
            canDelete={isOwnPost || comment.author.id === viewer?.id}
            onDeleted={onDeleted}
            isNew={comment.id === newCommentId}
          />
        ))}
        {hasMore && <LoadMore status={moreStatus} onLoadMore={onLoadMore} />}
        {comments.length === 0 && !hasMore && (
          <div className="empty-comments-notice">
            <span className="empty-comments-icon" aria-hidden="true">💬</span>
            <p className="empty-comments-text">No comments yet. Start the conversation!</p>
          </div>
        )}
      </div>
    </section>
  );
};
