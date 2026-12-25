import React, { useState } from 'react';
import type { SignUpFields } from '../types';
import { asApiError } from '../api/client';
import { api } from '../api/endpoints';
import { FormField } from '../components/FormField';
import { useApp } from '../context/AppContext';
import { Link } from '../router/Link';
import { safeNext, signInAddress } from '../router/nextAddress';
import { useRouter } from '../router/useRouter';

const EMPTY: SignUpFields = { displayName: '', username: '', email: '', password: '' };

/** /auth/register (specs/stage-3.md section 4.7). The server checks the fields and words every message. */
export const RegisterPage: React.FC = () => {
  const { path, search, navigate } = useRouter();
  const { signIn } = useApp();
  const [fields, setFields] = useState(EMPTY);
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const bind = (name: keyof SignUpFields) => ({
    name,
    value: fields[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const { value } = e.target;
      setFields((f) => ({ ...f, [name]: value }));
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (waiting) return;
    setWaiting(true);
    setError(null);
    try {
      signIn(await api.signUp(fields));
      navigate(safeNext(new URLSearchParams(search).get('next'), window.location.origin), true);
    } catch (err) {
      // What was typed stays, so one wrong field does not mean typing all of them again.
      setError(asApiError(err).message);
      setWaiting(false);
    }
  };

  return (
    <section className="card auth-card" aria-labelledby="auth-title">
      <h1 id="auth-title" className="auth-title">
        Create an account
      </h1>

      <form onSubmit={handleSubmit} className="auth-form" noValidate>
        <FormField label="Name" type="text" autoComplete="name" {...bind('displayName')} />
        <FormField
          label="Username"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          hint="3 to 32 letters (a-z), digits or underscores. It cannot be changed later."
          {...bind('username')}
        />
        <FormField label="Email" type="email" autoComplete="email" hint="Only you see it." {...bind('email')} />
        <FormField
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters. 15 or more is safer."
          {...bind('password')}
        />

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" disabled={waiting} className="btn btn-primary">
          {waiting ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to={signInAddress('login', path, search)}>Sign in</Link>
      </p>
    </section>
  );
};
