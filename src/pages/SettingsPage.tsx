import React from 'react';
import { BackToFeedLink } from '../components/BackToFeedLink';
import { useApp, useCurrentUser } from '../context/AppContext';

/** /settings (specs/stage-3.md section 4.7): for now, who is signed in and Sign out. */
export const SettingsPage: React.FC = () => {
  const { signOut } = useApp();
  const me = useCurrentUser();

  return (
    <div className="settings-page">
      <BackToFeedLink />
      <section className="card settings-card" aria-labelledby="settings-title">
        <h1 id="settings-title" className="auth-title">
          Settings
        </h1>
        <p className="settings-account">
          Signed in as <strong>@{me.username}</strong>
          {me.email && <span className="settings-email">{me.email}</span>}
        </p>
        <button type="button" onClick={signOut} className="btn btn-secondary">
          Sign out
        </button>
      </section>
    </div>
  );
};
