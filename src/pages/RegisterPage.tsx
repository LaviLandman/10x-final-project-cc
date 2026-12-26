import React, { useRef, useState } from 'react';
import type { SignUpFields } from '../types';
import { api } from '../api/endpoints';
import { FormField } from '../components/FormField';
import { GoogleSignIn } from '../components/GoogleSignIn';
import { useSignInForm } from '../hooks/useSignInForm';
import { Link } from '../router/Link';
import { signInAddress } from '../router/nextAddress';
import { useRouter } from '../router/useRouter';

const EMPTY: SignUpFields = { displayName: '', username: '', email: '', password: '' };

/** /auth/register (specs/stage-3.md section 4.7). The server checks the fields and words every message. */
export const RegisterPage: React.FC = () => {
  const { path, search } = useRouter();
  const [fields, setFields] = useState(EMPTY);
  const passwordField = useRef<HTMLInputElement>(null);
  const { submit, submitGoogle, waiting, error } = useSignInForm(
    () => api.signUp(fields),
    () => {
      // Everything except the password stays (section 3, scenario 2).
      setFields((f) => ({ ...f, password: '' }));
      passwordField.current?.focus();
    },
  );

  const bind = (name: keyof SignUpFields) => ({
    name,
    value: fields[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const { value } = e.target;
      setFields((f) => ({ ...f, [name]: value }));
    },
  });

  return (
    <section className="card auth-card" aria-labelledby="auth-title">
      <h1 id="auth-title" className="auth-title">
        Create an account
      </h1>

      <form onSubmit={submit} className="auth-form" noValidate>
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
          ref={passwordField}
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
      <GoogleSignIn text="signup_with" onCredential={submitGoogle} />

      <p className="auth-switch">
        Already have an account? <Link to={signInAddress('login', path, search)} replace>Sign in</Link>
      </p>
    </section>
  );
};
