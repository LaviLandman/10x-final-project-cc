import React, { useState } from 'react';
import { EnrichedComment } from '../types';
import { CommentCard } from './CommentCard';
import { useApp } from '../context/AppContext';
import { SendIcon } from './Icons';
import { Avatar } from './Avatar';

const MAX_COMMENT_LENGTH = 1000;

interface CommentListProps {
  postId: string;
  comments: EnrichedComment[];
}

export const CommentList: React.FC<CommentListProps> = ({ postId, comments }) => {
  const { currentUser, addComment } = useApp();
  const [commentText, setCommentText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    addComment(postId, commentText.trim().slice(0, MAX_COMMENT_LENGTH));
    setCommentText('');
  };

  return (
    <section className="discussion-section">
      <div className="discussion-header">
        <h2 className="discussion-title">
          Discussion <span className="discussion-count">({comments.length})</span>
        </h2>
      </div>

      {/* Interactive Reply Input */}
      <form onSubmit={handleSubmit} className="comment-composer">
        <Avatar user={currentUser} size="sm" decorative />
        <div className="comment-input-wrapper">
          <input
            type="text"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Write a constructive reply..."
            maxLength={MAX_COMMENT_LENGTH}
            className="comment-input"
            aria-label="Write a reply"
          />
          <button
            type="submit"
            disabled={!commentText.trim()}
            className="btn btn-primary comment-submit-btn"
            aria-label="Submit comment"
          >
            <SendIcon size={14} />
          </button>
        </div>
      </form>

      {/* Comments List */}
      <div className="comments-stream">
        {comments.length > 0 ? (
          comments.map((comment) => <CommentCard key={comment.id} comment={comment} />)
        ) : (
          <div className="empty-comments-notice">
            <span className="empty-comments-icon" aria-hidden="true">💬</span>
            <p className="empty-comments-text">No comments yet. Start the conversation!</p>
          </div>
        )}
      </div>
    </section>
  );
};
