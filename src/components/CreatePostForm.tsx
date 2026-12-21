import React, { useState } from 'react';
import type { EnrichedPost } from '../types';
import { useCurrentUser } from '../context/AppContext';
import { api } from '../api/endpoints';
import { asApiError } from '../api/client';
import { Avatar } from './Avatar';
import { SendIcon } from './Icons';
import { SUGGESTED_TAGS, TagPicker } from './TagPicker';

const MAX_POST_LENGTH = 2000;
const DEFAULT_TAGS = ['AI'];

interface CreatePostFormProps {
  /** Called with the saved post, as the server answered it. */
  onCreated: (post: EnrichedPost) => void;
}

export const CreatePostForm: React.FC<CreatePostFormProps> = ({ onCreated }) => {
  const currentUser = useCurrentUser();
  const [content, setContent] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>(DEFAULT_TAGS);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = content.trim();
    if (!text || publishing) return;

    setPublishing(true);
    setError(null);
    try {
      const post = await api.createPost(text, selectedTags);
      setContent('');
      setSelectedTags(DEFAULT_TAGS);
      onCreated(post);
    } catch (err) {
      // The text and the tags stay, so nothing typed is lost (specs/stage-2.md section 4.7).
      const failure = asApiError(err);
      setError(failure.unreachable ? `${failure.message} Your post was not saved.` : failure.message);
    } finally {
      setPublishing(false);
    }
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

        <TagPicker options={SUGGESTED_TAGS} selected={selectedTags} onToggle={toggleTag} disabled={publishing} />

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        {/* Actions bar */}
        <div className="composer-actions">
          <span className="composer-char-count">
            {content.length} / {MAX_POST_LENGTH} characters
          </span>
          <button type="submit" disabled={!isValid || publishing} className="btn btn-primary">
            <SendIcon size={14} />
            <span>{publishing ? 'Publishing...' : 'Publish Pulse'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
