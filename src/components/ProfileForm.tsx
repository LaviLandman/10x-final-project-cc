import React, { useId, useRef, useState } from 'react';
import { asApiError } from '../api/client';
import { api } from '../api/endpoints';
import { useApp, useCurrentUser } from '../context/AppContext';
import { FormField } from './FormField';

/** Name, picture link and description on /settings. The server checks them and words every message. */
export const ProfileForm: React.FC = () => {
  const me = useCurrentUser();
  const { updateMe } = useApp();
  const [displayName, setDisplayName] = useState(me.displayName);
  const [avatarUrl, setAvatarUrl] = useState(me.avatarUrl ?? '');
  const [bio, setBio] = useState(me.bio);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);
  const changedSinceSubmit = useRef(false);
  const bioId = useId();

  /** Any change takes "Saved." away, also one typed while the answer is on its way. */
  const change = (set: (value: string) => void) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    set(e.target.value);
    changedSinceSubmit.current = true;
    setStatus((s) => (s === 'saved' ? 'idle' : s));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy.current) return;
    busy.current = true;
    changedSinceSubmit.current = false;
    setStatus('saving');
    setError(null);
    try {
      updateMe(await api.updateMe({ displayName, bio, avatarUrl: avatarUrl.trim() || null }));
      setStatus(changedSinceSubmit.current ? 'idle' : 'saved');
    } catch (err) {
      setError(asApiError(err).message);
      setStatus('idle');
    } finally {
      busy.current = false;
    }
  };

  return (
    <form onSubmit={handleSubmit} className="auth-form settings-form" noValidate>
      <FormField label="Name" type="text" name="displayName" autoComplete="name" value={displayName} onChange={change(setDisplayName)} />
      <FormField
        label="Picture link"
        type="url"
        name="avatarUrl"
        autoComplete="off"
        value={avatarUrl}
        onChange={change(setAvatarUrl)}
        hint="An address that starts with https://. Leave it empty to show your initials."
      />
      <div className="form-field">
        <label htmlFor={bioId} className="form-label">
          Description
        </label>
        <textarea id={bioId} name="bio" rows={4} className="form-input" aria-describedby={`${bioId}-hint`} value={bio} onChange={change(setBio)} />
        <p id={`${bioId}-hint`} className="form-hint">
          Up to 300 characters.
        </p>
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="settings-save">
        <button type="submit" className="btn btn-primary">
          {status === 'saving' ? 'Saving...' : 'Save'}
        </button>
        <span role="status">{status === 'saved' ? 'Saved.' : ''}</span>
      </div>
    </form>
  );
};
