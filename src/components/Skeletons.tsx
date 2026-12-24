import React from 'react';

// Grey placeholders in the shape of what is loading (specs/stage-2.md section 4.7), CSS only.
// Each region carries data-loading, and one visually hidden "Loading..." text tells screen readers.

const LoadingText: React.FC = () => (
  <p role="status" className="visually-hidden">
    Loading...
  </p>
);

const PostCardShape: React.FC = () => (
  <div className="card post-card skeleton-card" aria-hidden="true">
    <div className="skeleton-row">
      <span className="skeleton skeleton-circle avatar-md" />
      <div className="skeleton-lines">
        <span className="skeleton skeleton-line skeleton-w40" />
        <span className="skeleton skeleton-line skeleton-w25" />
      </div>
    </div>
    <span className="skeleton skeleton-line" />
    <span className="skeleton skeleton-line skeleton-w85" />
    <span className="skeleton skeleton-line skeleton-w60" />
  </div>
);

/** Post cards (the feed and the profile list). */
export const PostListSkeleton: React.FC<{ count?: number }> = ({ count = 3 }) => (
  <div className="feed-stream" data-loading="true">
    <LoadingText />
    {Array.from({ length: count }, (_, i) => (
      <PostCardShape key={i} />
    ))}
  </div>
);

/** The whole page while the current user loads. */
export const PageSkeleton: React.FC = () => <PostListSkeleton count={2} />;

/** The post screen: the post, then its discussion. */
export const PostDetailSkeleton: React.FC = () => (
  <div className="skeleton-stack" data-loading="true">
    <LoadingText />
    <PostCardShape />
    <div className="card skeleton-card" aria-hidden="true">
      <span className="skeleton skeleton-line skeleton-w25" />
      {[0, 1].map((i) => (
        <div className="skeleton-row" key={i}>
          <span className="skeleton skeleton-circle avatar-sm" />
          <div className="skeleton-lines">
            <span className="skeleton skeleton-line skeleton-w40" />
            <span className="skeleton skeleton-line skeleton-w85" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

/** The profile card, then the first post cards. */
export const ProfileSkeleton: React.FC = () => (
  <div className="skeleton-stack" data-loading="true">
    <LoadingText />
    <div className="card profile-card skeleton-card" aria-hidden="true">
      <div className="skeleton-row">
        <span className="skeleton skeleton-circle avatar-lg" />
        <div className="skeleton-lines">
          <span className="skeleton skeleton-line skeleton-tall skeleton-w60" />
          <span className="skeleton skeleton-line skeleton-w40" />
        </div>
      </div>
      <span className="skeleton skeleton-line skeleton-w85" />
      <span className="skeleton skeleton-line skeleton-tall" />
    </div>
    <PostCardShape />
  </div>
);

/**
 * The tag chips of the feed's filter bar while the tag list loads (specs/ui-polish.md section 3):
 * grey chip shapes, not controls, hidden from screen readers. The feed's own "Loading..." is the
 * only loading text. Each holds a non-breaking space so it gets the height of a line of chip text.
 */
export const TagChipsSkeleton: React.FC<{ count: number }> = ({ count }) => (
  <>
    {Array.from({ length: count }, (_, i) => (
      <span key={i} className="skeleton skeleton-chip" aria-hidden="true">
        {'\u00a0'}
      </span>
    ))}
  </>
);
