import React from 'react';

/** The tags offered in the composer (Stage 1), and in the edit form with the post's own tags. */
export const SUGGESTED_TAGS = ['AI', 'React', 'TypeScript', 'Architecture', 'Quantization', 'WebStandards'];

/** A post has at most 6 tags (specs/stage-2.md section 4.4); the server checks it again. */
export const MAX_TAGS = 6;

interface TagPickerProps {
  options: string[];
  selected: string[];
  onToggle: (tag: string) => void;
  disabled?: boolean;
}

/** Tag pills that switch on and off. When 6 are on, the others are disabled. */
export const TagPicker: React.FC<TagPickerProps> = ({ options, selected, onToggle, disabled = false }) => (
  <div className="composer-tags-section">
    <span className="composer-tags-label">Tags:</span>
    <div className="composer-tags-list">
      {options.map((tag) => {
        const isSelected = selected.includes(tag);
        return (
          <button
            type="button"
            key={tag}
            onClick={() => onToggle(tag)}
            aria-pressed={isSelected}
            disabled={disabled || (!isSelected && selected.length >= MAX_TAGS)}
            className={`tag-pill ${isSelected ? 'tag-pill-active' : ''}`}
            title={`#${tag}`}
          >
            <span className="chip-label">#{tag}</span>
          </button>
        );
      })}
    </div>
  </div>
);

/** The suggested tags plus the post's own, without duplicates (letter case ignored). */
export function tagOptions(ownTags: string[]): string[] {
  const options = [...ownTags];
  for (const tag of SUGGESTED_TAGS) {
    if (!options.some((t) => t.toLowerCase() === tag.toLowerCase())) options.push(tag);
  }
  return options;
}
