import React, { useState } from 'react';
import { asApiError } from '../api/client';
import { api } from '../api/endpoints';
import { FormField } from '../components/FormField';
import { useApp } from '../context/AppContext';
import { Link } from '../router/Link';
import { safeNext, signInAddress } from '../router/nextAddress';
import { useRouter } from '../router/useRouter';

/** /auth/login (specs/stage-3.md section 4.7). The server checks the fields and words every message. */
export const LoginPage: React.FC = () => {
  const { path, search, navigate } = useRouter();
  const { signIn, sessionEnded } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (waiting) return;
    setWaiting(true);
    setError(null);
    try {
      signIn(await api.signIn(email, password));
      navigate(safeNext(new URLSearchParams(search).get('next'), window.location.origin), true);
    } catch (err) {
      setError(asApiError(err).message);
      setPassword('');
      setWaiting(false);
    }
  };

  return (
    <section className="card auth-card" aria-labelledby="auth-title">
      <h1 id="auth-title" className="auth-title">
        Sign in
      </h1>
      {sessionEnded && !error && (
        <p className="auth-notice" role="alert">
          Your session has ended. Please sign in again.
        </p>
      )}

      <form onSubmit={handleSubmit} className="auth-form" noValidate>
        <FormField label="Email" type="email" name="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <FormField label="Password" type="password" name="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" disabled={waiting} className="btn btn-primary">
          {waiting ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <p className="auth-switch">
        New to DevPulse? <Link to={signInAddress('register', path, search)}>Create an account</Link>
      </p>
    </section>
  );
};
