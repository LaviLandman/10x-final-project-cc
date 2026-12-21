import React, { useState } from 'react';
import type { EnrichedPost } from '../types';
import { api } from '../api/endpoints';
import { asApiError } from '../api/client';
import { TagPicker, tagOptions } from './TagPicker';

const MAX_POST_LENGTH = 2000;

interface EditPostFormProps {
  post: EnrichedPost;
  onSaved: (post: EnrichedPost) => void;
  onCancel: () => void;
}

const sameTags = (a: string[], b: string[]) => a.length === b.length && a.every((tag) => b.includes(tag));

/**
 * Edit of the user's own post (specs/stage-2.md scenario 4 and section 4.7): the text and the tag
 * pills. Only the fields that changed are sent. Save is disabled while the text is empty or nothing
 * changed; Cancel restores the old text and tags.
 */
export const EditPostForm: React.FC<EditPostFormProps> = ({ post, onSaved, onCancel }) => {
  const [content, setContent] = useState(post.content);
  const [tags, setTags] = useState<string[]>(post.tags);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [options] = useState(() => tagOptions(post.tags));

  const text = content.trim();
  const contentChanged = text !== post.content;
  const tagsChanged = !sameTags(tags, post.tags);
  const canSave = text.length > 0 && (contentChanged || tagsChanged) && !saving;

  const toggleTag = (tag: string) => {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;
    setSaving(true);
    setError(null);
    try {
      const saved = await api.updatePost(post.id, {
        ...(contentChanged ? { content: text } : {}),
        ...(tagsChanged ? { tags } : {}),
      });
      onSaved(saved);
    } catch (err) {
      const failure = asApiError(err);
      setError(failure.unreachable ? `${failure.message} Your changes were not saved.` : failure.message);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="composer-form edit-post-form">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={5}
        maxLength={MAX_POST_LENGTH}
        className="composer-textarea"
        aria-label="Post content"
        autoFocus
      />

      <TagPicker options={options} selected={tags} onToggle={toggleTag} disabled={saving} />

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="composer-actions">
        <span className="composer-char-count">
          {content.length} / {MAX_POST_LENGTH} characters
        </span>
        <div className="edit-post-buttons">
          <button type="button" onClick={onCancel} disabled={saving} className="btn btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={!canSave} className="btn btn-primary">
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </form>
  );
};
