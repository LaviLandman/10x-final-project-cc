import React from 'react';
import { UNREACHABLE_MESSAGE } from '../api/client';

interface LoadErrorProps {
  onRetry: () => void;
  /** 1 when the screen has no other <h1> (it did not load), 2 inside a screen that has one. */
  headingLevel?: 1 | 2;
}

/** "Could not reach the server." with Try again (specs/stage-2.md section 4.7). */
export const LoadError: React.FC<LoadErrorProps> = ({ onRetry, headingLevel = 2 }) => {
  const Heading = headingLevel === 1 ? 'h1' : 'h2';
  return (
    <div className="card empty-state-card" role="alert">
      <div className="empty-state-icon" aria-hidden="true">🔌</div>
      <Heading className="empty-state-title">{UNREACHABLE_MESSAGE}</Heading>
      <p className="empty-state-description">Please try again in a moment.</p>
      <button type="button" onClick={onRetry} className="btn btn-primary">
        Try again
      </button>
    </div>
  );
};
