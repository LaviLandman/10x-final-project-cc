import React, { useEffect, useRef } from 'react';

interface InlineConfirmProps {
  question: string;
  busy: boolean;
  error: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * The inline question before a delete ("Delete this post?"), instead of a browser dialog
 * (specs/stage-2.md scenario 5). Focus moves to Cancel, the safe choice.
 */
export const InlineConfirm: React.FC<InlineConfirmProps> = ({ question, busy, error, onConfirm, onCancel }) => {
  const cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    cancelRef.current?.focus();
  }, []);

  return (
    <div className="inline-confirm" role="group" aria-label={question}>
      <span className="inline-confirm-question">{question}</span>
      <div className="inline-confirm-actions">
        <button type="button" onClick={onConfirm} disabled={busy} className="btn btn-danger">
          {busy ? 'Deleting...' : 'Delete'}
        </button>
        <button type="button" ref={cancelRef} onClick={onCancel} disabled={busy} className="btn btn-secondary">
          Cancel
        </button>
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};
