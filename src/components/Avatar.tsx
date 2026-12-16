import React, { useState } from 'react';
import { User } from '../types';

interface AvatarProps {
  user: User;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({ user, size = 'md', className = '' }) => {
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
        alt={`${user.displayName} avatar`}
        className={`avatar-img ${sizeClass} ${className}`.trim()}
        onError={() => setImgError(true)}
        loading="lazy"
      />
    );
  }

  return (
    <div
      className={`avatar-fallback ${sizeClass} ${className}`.trim()}
      role="img"
      aria-label={`${user.displayName} avatar`}
      title={user.displayName}
    >
      <span aria-hidden="true">{getInitials(user.displayName)}</span>
    </div>
  );
};
