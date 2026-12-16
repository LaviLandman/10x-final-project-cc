import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CreatePostForm } from '../components/CreatePostForm';
import { PostCard } from '../components/PostCard';

export const FeedPage: React.FC = () => {
  const { getEnrichedPosts } = useApp();
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const allPosts = getEnrichedPosts();

  // Extract all unique tags
  const allTags = Array.from(new Set(allPosts.flatMap((p) => p.tags)));

  const filteredPosts = selectedTag
    ? allPosts.filter((p) => p.tags.includes(selectedTag))
    : allPosts;

  return (
    <div className="feed-page">
      <h1 className="visually-hidden">Community feed</h1>
      {/* Interactive Post Composer */}
      <CreatePostForm />

      {/* Feed Filters & Controls */}
      <div className="feed-filter-bar">
        <div className="feed-filter-tags">
          <button
            type="button"
            aria-pressed={selectedTag === null}
            onClick={() => setSelectedTag(null)}
            className={`filter-chip ${selectedTag === null ? 'filter-chip-active' : ''}`}
          >
            All Pulses ({allPosts.length})
          </button>
          {allTags.map((tag) => (
            <button
              type="button"
              key={tag}
              aria-pressed={selectedTag === tag}
              onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
              className={`filter-chip ${selectedTag === tag ? 'filter-chip-active' : ''}`}
            >
              #{tag}
            </button>
          ))}
        </div>
      </div>

      {/* Feed Posts Stream */}
      <div className="feed-stream">
        {filteredPosts.length > 0 ? (
          filteredPosts.map((post) => <PostCard key={post.id} post={post} />)
        ) : (
          <div className="card empty-state-card">
            <div className="empty-state-icon" aria-hidden="true">📡</div>
            <h3 className="empty-state-title">No pulses found</h3>
            <p className="empty-state-description">
              {selectedTag
                ? `No posts currently match the #${selectedTag} topic filter.`
                : 'The community feed is currently clear. Be the first to publish a pulse!'}
            </p>
            {selectedTag && (
              <button type="button" onClick={() => setSelectedTag(null)} className="btn btn-secondary">
                Clear filter
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
