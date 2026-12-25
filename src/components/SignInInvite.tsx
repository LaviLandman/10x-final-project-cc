import React from 'react';
import { Link } from '../router/Link';
import { signInAddress } from '../router/nextAddress';
import { useRouter } from '../router/useRouter';

/** What a visitor sees in place of the post composer and the comment box (specs/stage-3.md section 3). */
export const SignInInvite: React.FC<{ to: string }> = ({ to }) => {
  const { path, search } = useRouter();
  return (
    <p className="card sign-in-invite">
      <Link to={signInAddress('login', path, search)}>Sign in</Link> or{' '}
      <Link to={signInAddress('register', path, search)}>create an account</Link> {to}.
    </p>
  );
};
