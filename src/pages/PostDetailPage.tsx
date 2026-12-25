import React, { useState } from 'react';
import type { EnrichedComment, EnrichedPost } from '../types';
import { api } from '../api/endpoints';
import { asApiError } from '../api/client';
import { useViewer } from '../context/AppContext';
import { useLoad } from '../hooks/useLoad';
import { Link } from '../router/Link';
import { useRouter } from '../router/useRouter';
import { Avatar } from '../components/Avatar';
import { CommentList } from '../components/CommentList';
import { CommentIcon } from '../components/Icons';
import { BackToFeedLink } from '../components/BackToFeedLink';
import { LikeButton } from '../components/LikeButton';
import { EditPostForm } from '../components/EditPostForm';
import { InlineConfirm } from '../components/InlineConfirm';
import { LoadError } from '../components/LoadError';
import { PostDetailSkeleton } from '../components/Skeletons';
import { formatRelativeTime } from '../utils/formatRelativeTime';

interface PostDetailPageProps {
  postId: string;
}

interface PostScreenData {
  post: EnrichedPost;
  comments: EnrichedComment[];
}

type Mode = 'view' | 'edit' | 'confirm-delete';

export const PostDetailPage: React.FC<PostDetailPageProps> = ({ postId }) => {
  const viewer = useViewer();
  const { navigate } = useRouter();
  const { state, retry, update } = useLoad<PostScreenData>(`post:${postId}`, async () => {
    const [post, { comments }] = await Promise.all([api.getPost(postId), api.getComments(postId)]);
    return { post, comments };
  });
  const [mode, setMode] = useState<{ postId: string; mode: Mode }>({ postId, mode: 'view' });
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // A new post id starts in view mode (the same screen component shows every post).
  const currentMode: Mode = mode.postId === postId ? mode.mode : 'view';
  const setCurrentMode = (next: Mode) => setMode({ postId, mode: next });

  if (state.status === 'loading') {
    return (
      <div className="post-detail-page">
        <BackToFeedLink />
        <PostDetailSkeleton />
      </div>
    );
  }

  if (state.status === 'error' && state.error.status === 404) {
    return (
      <div className="post-detail-page">
        <BackToFeedLink />

        <div className="card empty-state-card">
          <div className="empty-state-icon" aria-hidden="true">⚠️</div>
          <h1 className="empty-state-title">Post Not Found</h1>
          <p className="empty-state-description">
            The requested post (ID: <code>{postId}</code>) does not exist or has been removed.
          </p>
          <Link to="/" className="btn btn-primary">
            Return to Feed
          </Link>
        </div>
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="post-detail-page">
        <BackToFeedLink />
        <LoadError headingLevel={1} onRetry={retry} />
      </div>
    );
  }

  const { post, comments } = state.data;
  const isOwnPost = post.author.id === viewer?.id;
  const setPost = (change: (p: EnrichedPost) => EnrichedPost) => update((d) => ({ ...d, post: change(d.post) }));

  const handleDelete = async () => {
    setDeleting(true);
    setDeleteError(null);
    try {
      await api.deletePost(post.id);
    } catch (err) {
      const failure = asApiError(err);
      if (failure.status !== 404) {
        setDeleteError(failure.unreachable ? `${failure.message} Nothing was deleted.` : failure.message);
        setDeleting(false);
        return;
      }
      // 404: the post is gone already, which is what the user asked for.
    }
    // The feed replaces this screen in the history, so Back does not return to the deleted post.
    navigate('/', true);
  };

  const handleCommentAdded = (comment: EnrichedComment) =>
    update((d) => ({
      post: { ...d.post, commentsCount: d.post.commentsCount + 1 },
      comments: [...d.comments, comment],
    }));

  const handleCommentDeleted = (commentId: string) =>
    update((d) => {
      const comments = d.comments.filter((c) => c.id !== commentId);
      return { post: { ...d.post, commentsCount: comments.length }, comments };
    });

  return (
    <div className="post-detail-page">
      {/* Back to Feed Navigation Bar */}
      <BackToFeedLink />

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
                <span className="meta-time">
                  <span className="post-separator meta-dot" aria-hidden="true">·</span>
                  <time dateTime={post.createdAt} className="post-timestamp">
                    {formatRelativeTime(post.createdAt)}
                  </time>
                </span>
              </div>
            </div>
          </Link>
        </header>

        {currentMode === 'edit' ? (
          <EditPostForm
            post={post}
            onSaved={(saved) => {
              setPost(() => saved);
              setCurrentMode('view');
            }}
            onCancel={() => setCurrentMode('view')}
          />
        ) : (
          <>
            <div className="expanded-post-content">
              <p>{post.content}</p>
            </div>

            {post.tags.length > 0 && (
              <div className="post-tags-container expanded-post-tags">
                {post.tags.map((tag) => (
                  <span key={tag} className="post-tag" title={`#${tag}`}>
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </>
        )}

        <div className="post-actions-bar">
          <LikeButton post={post} onChange={(like) => setPost((p) => ({ ...p, ...like }))} />

          <span className="comment-count-static">
            <CommentIcon size={18} />
            <span className="action-count">{post.commentsCount}</span>
            <span className="visually-hidden">{post.commentsCount === 1 ? 'comment' : 'comments'}</span>
          </span>

          {isOwnPost && currentMode === 'view' && (
            <div className="owner-actions owner-actions-end">
              <button type="button" onClick={() => setCurrentMode('edit')} className="btn-text">
                Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  setDeleteError(null);
                  setCurrentMode('confirm-delete');
                }}
                className="btn-text btn-text-danger"
              >
                Delete
              </button>
            </div>
          )}
        </div>

        {isOwnPost && currentMode === 'confirm-delete' && (
          <InlineConfirm
            question="Delete this post?"
            busy={deleting}
            error={deleteError}
            onConfirm={handleDelete}
            onCancel={() => setCurrentMode('view')}
          />
        )}
      </article>

      {/* Attached Comments Discussion */}
      <CommentList
        postId={post.id}
        comments={comments}
        isOwnPost={isOwnPost}
        onAdded={handleCommentAdded}
        onDeleted={handleCommentDeleted}
      />
    </div>
  );
};
