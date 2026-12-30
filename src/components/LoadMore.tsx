import React from 'react';
import { UNREACHABLE_MESSAGE } from '../api/client';

interface LoadMoreProps {
  status: 'idle' | 'loading' | 'error';
  onLoadMore: () => void;
}

/** The button below a list that has another page; after a failure it offers Try again (specs/stage-2.md section 4.7). */
export const LoadMore: React.FC<LoadMoreProps> = ({ status, onLoadMore }) => (
  <div className="load-more">
    {status === 'error' && (
      <p className="form-error" role="alert">
        {UNREACHABLE_MESSAGE}
      </p>
    )}
    <button type="button" onClick={onLoadMore} disabled={status === 'loading'} className="btn btn-secondary load-more-btn">
      {status === 'loading' ? 'Loading...' : status === 'error' ? 'Try again' : 'Load more'}
    </button>
  </div>
);
