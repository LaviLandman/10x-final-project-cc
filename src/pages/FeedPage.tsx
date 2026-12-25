import React, { useRef, useState } from 'react';
import type { EnrichedPost } from '../types';
import { api } from '../api/endpoints';
import { useLoad } from '../hooks/useLoad';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { usePostPages } from '../hooks/usePostPages';
import { useViewer } from '../context/AppContext';
import { CreatePostForm } from '../components/CreatePostForm';
import { EmptyFollowingFeed } from '../components/EmptyFollowingFeed';
import { PostCard } from '../components/PostCard';
import { PostList } from '../components/PostList';
import { SignInInvite } from '../components/SignInInvite';
import { TagChipsSkeleton } from '../components/Skeletons';

/**
 * Tags shown before "More tags (+N)" (specs/stage-2.md section 4.7): 3 on phones, where every chip is
 * 44px high, so the bar stays at two rows; 5 on wider screens. 640px is the phone breakpoint of the CSS.
 */
const VISIBLE_TAGS_PHONE = 3;
const VISIBLE_TAGS_WIDE = 5;

const VIEWS = [
  { name: 'everyone', label: 'Everyone' },
  { name: 'following', label: 'Following' },
] as const;

export const FeedPage: React.FC = () => {
  const viewer = useViewer();
  const [view, setView] = useState<'everyone' | 'following'>('everyone');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [showAllTags, setShowAllTags] = useState(false);
  const isPhone = useMediaQuery('(max-width: 640px)');
  const visibleTags = isPhone ? VISIBLE_TAGS_PHONE : VISIBLE_TAGS_WIDE;

  const tags = useLoad('tags', api.getTags);
  const isPersonal = view === 'following';
  const activeView = useRef<HTMLButtonElement>(null);
  const feed = usePostPages(isPersonal ? 'following' : `feed:${selectedTag ?? ''}`, (cursor) =>
    isPersonal ? api.getFollowingPosts(cursor) : api.getPosts({ tag: selectedTag, cursor }),
  );

  const tagList = tags.state.status === 'ready' ? tags.state.data.tags : [];
  const total = tags.state.status === 'ready' ? tags.state.data.total : null;

  // Collapsed: the first tags, plus the chosen tag if it is not among them.
  let shownTags = showAllTags ? tagList : tagList.slice(0, visibleTags);
  if (!showAllTags && selectedTag && !shownTags.some((t) => t.name === selectedTag)) {
    const chosen = tagList.find((t) => t.name === selectedTag);
    if (chosen) shownTags = [...shownTags, chosen];
  }
  const newPostId = feed.state.status === 'ready' ? feed.state.data.newPostId : undefined;
  const hiddenCount = tagList.length - shownTags.length;

  const chooseTag = (tag: string | null) => {
    feed.clearNew(); // A quick change of tag and back shows the same list: the new post must not fade in again
    setSelectedTag(tag);
  };

  const chooseView = (next: typeof view) => {
    feed.clearNew();
    setView(next);
  };

  const showFollowedPosts = () => {
    activeView.current?.focus(); // The button that was clicked goes away
    feed.retry();
  };

  const handleCreated = (post: EnrichedPost) => {
    // Your own posts are not in the personal feed: show the new one where it is.
    if (isPersonal) {
      setSelectedTag(null);
      setView('everyone');
    } else if (!selectedTag || post.tags.includes(selectedTag)) feed.addFirst(post);
    // The counts of All Pulses and the tags changed: read them again (a failure keeps the old ones).
    if (tags.state.status === 'error') {
      tags.retry();
      return;
    }
    api.getTags().then(
      (fresh) => tags.update(() => fresh),
      () => undefined,
    );
  };

  const retry = () => {
    if (tags.state.status === 'error') tags.retry();
    feed.retry();
  };

  return (
    <div className="feed-page">
      <h1 className="visually-hidden">Community feed</h1>
      {/* Interactive Post Composer */}
      {viewer ? <CreatePostForm onCreated={handleCreated} /> : <SignInInvite to="to share a post, like and comment" />}

      {viewer && (
        <div className="feed-views" role="group" aria-label="Whose posts to show">
          {VIEWS.map(({ name, label }) => (
            <button
              type="button"
              key={name}
              ref={view === name ? activeView : undefined}
              aria-pressed={view === name}
              onClick={() => chooseView(name)}
              className={`feed-view ${view === name ? 'feed-view-active' : ''}`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {/* Feed Filters & Controls: the personal feed has no tag filter */}
      {!isPersonal && (
        <div className="feed-filter-bar">
          <div className="feed-filter-tags" id="feed-filter-tags">
            <button
              type="button"
              aria-pressed={selectedTag === null}
              onClick={() => chooseTag(null)}
              className={`filter-chip ${selectedTag === null ? 'filter-chip-active' : ''}`}
            >
              All Pulses{total === null ? '' : ` (${total})`}
            </button>
            {/* While the tags load: one placeholder per tag that will show, and one for "More tags" */}
            {tags.state.status === 'loading' && <TagChipsSkeleton count={visibleTags + 1} />}
            {shownTags.map((tag) => (
              <button
                type="button"
                key={tag.name}
                aria-pressed={selectedTag === tag.name}
                onClick={() => chooseTag(selectedTag === tag.name ? null : tag.name)}
                className={`filter-chip ${selectedTag === tag.name ? 'filter-chip-active' : ''}`}
                title={`#${tag.name}`}
              >
                <span className="chip-label">#{tag.name}</span>
              </button>
            ))}
            {tagList.length > visibleTags && (
              <button
                type="button"
                aria-expanded={showAllTags}
                aria-controls="feed-filter-tags"
                onClick={() => setShowAllTags((open) => !open)}
                className="filter-chip filter-chip-more"
              >
                {showAllTags ? 'Fewer tags' : `More tags (+${hiddenCount})`}
              </button>
            )}
          </div>
          {/* Only the tags failed: the posts still show, so the bar offers its own Try again. */}
          {tags.state.status === 'error' && feed.state.status !== 'error' && (
            <p className="form-error tags-error" role="alert">
              Could not load the tags.
              <button type="button" onClick={tags.retry} className="btn-text tags-retry">
                Try again
              </button>
            </p>
          )}
        </div>
      )}

      {/* Feed Posts Stream */}
      <PostList
        state={feed.state}
        moreStatus={feed.moreStatus}
        onRetry={retry}
        onLoadMore={feed.loadMore}
        renderPost={(post) => (
          <PostCard
            key={post.id}
            post={post}
            onLikeChange={(like) => feed.changePost(post.id, (p) => ({ ...p, ...like }))}
            isNew={post.id === newPostId}
            onEntered={feed.clearNew}
          />
        )}
        empty={
          isPersonal ? (
            <EmptyFollowingFeed onShowPosts={showFollowedPosts} />
          ) : (
            <div className="card empty-state-card">
              <div className="empty-state-icon" aria-hidden="true">📡</div>
              <h2 className="empty-state-title">No posts found</h2>
              <p className="empty-state-description">
                {selectedTag
                  ? `No posts currently match the #${selectedTag} topic filter.`
                  : 'The community feed is currently clear. Be the first to publish a post!'}
              </p>
              {selectedTag && (
                <button type="button" onClick={() => chooseTag(null)} className="btn btn-secondary">
                  Clear filter
                </button>
              )}
            </div>
          )
        }
      />
    </div>
  );
};
