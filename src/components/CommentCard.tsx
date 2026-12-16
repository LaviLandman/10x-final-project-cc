import React from 'react';
import { EnrichedComment } from '../types';
import { Link } from '../router/Link';
import { Avatar } from './Avatar';
import { formatRelativeTime } from '../utils/formatRelativeTime';

interface CommentCardProps {
  comment: EnrichedComment;
}

export const CommentCard: React.FC<CommentCardProps> = ({ comment }) => {
  return (
    <div className="comment-card" id={`comment-${comment.id}`}>
      <div className="comment-avatar-col">
        {/* Same target as the name link below, so it is skipped by keyboard and screen readers */}
        <Link to={`/profile/${comment.author.username}`} tabIndex={-1} aria-hidden="true">
          <Avatar user={comment.author} size="sm" decorative />
        </Link>
      </div>

      <div className="comment-content-col">
        <div className="comment-header">
          <Link to={`/profile/${comment.author.username}`} className="comment-author-link">
            <span className="comment-author-name">{comment.author.displayName}</span>
            <span className="comment-author-username">@{comment.author.username}</span>
          </Link>
          <span className="comment-separator">·</span>
          <time dateTime={comment.createdAt} className="comment-timestamp">
            {formatRelativeTime(comment.createdAt)}
          </time>
        </div>

        <p className="comment-text">{comment.content}</p>
      </div>
    </div>
  );
};
