import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Avatar } from './Avatar';
import { SendIcon } from './Icons';

const SUGGESTED_TAGS = ['AI', 'React', 'TypeScript', 'Architecture', 'Quantization', 'WebStandards'];

export const CreatePostForm: React.FC = () => {
  const { currentUser, createPost } = useApp();
  const [content, setContent] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>(['AI']);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || isSubmitting) return;

    setIsSubmitting(true);
    createPost(content, selectedTags);
    setContent('');
    setIsSubmitting(false);
  };

  const isValid = content.trim().length > 0;

  return (
    <div className="card composer-card">
      <div className="composer-header">
        <Avatar user={currentUser} size="md" />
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
          <span className="composer-char-count">{content.length} characters</span>
          <button
            type="submit"
            disabled={!isValid || isSubmitting}
            className="btn btn-primary"
            aria-label="Publish post"
          >
            <SendIcon size={14} />
            <span>Publish Pulse</span>
          </button>
        </div>
      </form>
    </div>
  );
};
