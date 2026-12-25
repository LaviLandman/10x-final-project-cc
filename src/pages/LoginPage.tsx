import React, { useRef, useState } from 'react';
import { api } from '../api/endpoints';
import { FormField } from '../components/FormField';
import { GoogleSignIn } from '../components/GoogleSignIn';
import { useApp } from '../context/AppContext';
import { useSignInForm } from '../hooks/useSignInForm';
import { Link } from '../router/Link';
import { signInAddress } from '../router/nextAddress';
import { useRouter } from '../router/useRouter';

/** /auth/login (specs/stage-3.md section 4.7). The server checks the fields and words every message. */
export const LoginPage: React.FC = () => {
  const { path, search } = useRouter();
  const { sessionEnded } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const passwordField = useRef<HTMLInputElement>(null);
  const { submit, submitGoogle, waiting, error } = useSignInForm(
    () => api.signIn(email, password),
    () => {
      setPassword('');
      passwordField.current?.focus();
    },
  );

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

      <form onSubmit={submit} className="auth-form" noValidate>
        <FormField label="Email" type="email" name="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <FormField ref={passwordField} label="Password" type="password" name="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" disabled={waiting} className="btn btn-primary">
          {waiting ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
      <GoogleSignIn text="signin_with" onCredential={submitGoogle} />

      <p className="auth-switch">
        New to DevPulse? <Link to={signInAddress('register', path, search)} replace>Create an account</Link>
      </p>
    </section>
  );
};
