import React, { useState } from 'react';
import { User } from '../types';

interface AvatarProps {
  user: User;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  /**
   * Set when the user's name is already shown or announced next to the avatar
   * (for example inside an author link). The avatar is then hidden from screen
   * readers so the name is not read twice.
   */
  decorative?: boolean;
  /** Use 'eager' for avatars that are visible on first load (navbar, composer). */
  loading?: 'lazy' | 'eager';
}

export const Avatar: React.FC<AvatarProps> = ({
  user,
  size = 'md',
  className = '',
  decorative = false,
  loading = 'lazy',
}) => {
  // The link that failed, not just that one did: a new link gets its own try
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const getInitials = (name: string): string => {
    // Whole characters: an emoji is two units of a JavaScript text and must not be cut in half
    const parts = name.trim().split(/\s+/).map((word) => [...word]);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return parts[0].slice(0, 2).join('').toUpperCase();
  };

  const sizeClass = `avatar-${size}`;

  if (user.avatarUrl && user.avatarUrl !== failedUrl) {
    return (
      <img
        src={user.avatarUrl}
        referrerPolicy="no-referrer" // members choose the link: its site must not learn which screen is open
        alt={decorative ? '' : `${user.displayName} avatar`}
        className={`avatar-img ${sizeClass} ${className}`.trim()}
        onError={() => setFailedUrl(user.avatarUrl ?? null)}
        loading={loading}
      />
    );
  }

  return (
    <div
      className={`avatar-fallback ${sizeClass} ${className}`.trim()}
      {...(decorative
        ? { 'aria-hidden': true }
        : { role: 'img', 'aria-label': `${user.displayName} avatar`, title: user.displayName })}
    >
      <span aria-hidden="true">{getInitials(user.displayName)}</span>
    </div>
  );
};
