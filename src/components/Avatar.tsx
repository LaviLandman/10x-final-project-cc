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
  const [imgError, setImgError] = useState(false);

  const getInitials = (name: string): string => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const sizeClass = `avatar-${size}`;

  if (user.avatarUrl && !imgError) {
    return (
      <img
        src={user.avatarUrl}
        alt={decorative ? '' : `${user.displayName} avatar`}
        className={`avatar-img ${sizeClass} ${className}`.trim()}
        onError={() => setImgError(true)}
        loading={loading}
      />
    );
  }

  return (
    <div
      className={`avatar-fallback ${sizeClass} ${className}`.trim()}
      {...(decorative
        ? { 'aria-hidden': true }
        : { role: 'img', 'aria-label': `${user.displayName} avatar` })}
      title={user.displayName}
    >
      <span aria-hidden="true">{getInitials(user.displayName)}</span>
    </div>
  );
};
