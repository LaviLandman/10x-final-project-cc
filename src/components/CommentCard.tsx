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
      </div>
    </div>
  );
};
