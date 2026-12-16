import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Avatar } from './Avatar';
import { SendIcon } from './Icons';

const MAX_POST_LENGTH = 2000;

const SUGGESTED_TAGS = ['AI', 'React', 'TypeScript', 'Architecture', 'Quantization', 'WebStandards'];

export const CreatePostForm: React.FC = () => {
  const { currentUser, createPost } = useApp();
  const [content, setContent] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>(['AI']);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    createPost(content.trim().slice(0, MAX_POST_LENGTH), selectedTags);
    setContent('');
  };

  const isValid = content.trim().length > 0;

  return (
    <div className="card composer-card">
      <div className="composer-header">
        <Avatar user={currentUser} size="md" decorative loading="eager" />
        <div className="composer-author-meta">
          <span className="composer-author-name">{currentUser.displayName}</span>
          <span className="composer-author-handle">Publishing as @{currentUser.username}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="composer-form">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share an engineering breakthrough, benchmark result, or architectural insight..."
          rows={3}
          maxLength={MAX_POST_LENGTH}
          className="composer-textarea"
          aria-label="Post content"
        />

        {/* Tag selection pills */}
        <div className="composer-tags-section">
          <span className="composer-tags-label">Tags:</span>
          <div className="composer-tags-list">
            {SUGGESTED_TAGS.map((tag) => {
              const isSelected = selectedTags.includes(tag);
              return (
                <button
                  type="button"
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  aria-pressed={isSelected}
                  className={`tag-pill ${isSelected ? 'tag-pill-active' : ''}`}
                >
                  #{tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Actions bar */}
        <div className="composer-actions">
          <span className="composer-char-count">
            {content.length} / {MAX_POST_LENGTH} characters
          </span>
          <button
            type="submit"
            disabled={!isValid}
            className="btn btn-primary"
          >
            <SendIcon size={14} />
            <span>Publish Pulse</span>
          </button>
        </div>
      </form>
    </div>
  );
};
