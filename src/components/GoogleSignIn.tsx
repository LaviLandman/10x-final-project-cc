import React, { useEffect, useRef, useState } from 'react';
import { GOOGLE_CLIENT_ID, setCredentialHandler, showGoogleButton } from '../api/googleScript';

interface GoogleSignInProps {
  text: 'signin_with' | 'signup_with';
  onCredential: (credential: string) => void;
}

/** Google's button below the form, or nothing when no Client ID is set (specs/stage-3.md section 4.7). */
export const GoogleSignIn: React.FC<GoogleSignInProps> = ({ text, onCredential }) => {
  const parent = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setCredentialHandler(onCredential);
    return () => setCredentialHandler(() => undefined);
  }, [onCredential]);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !parent.current) return;
    let current = true;
    showGoogleButton(parent.current, text, () => current).catch(() => {
      if (current) setFailed(true);
    });
    return () => {
      current = false;
    };
  }, [text]);

  if (!GOOGLE_CLIENT_ID) return null;
  return (
    <div className="google-sign-in">
      <p className="auth-or">or</p>
      <div ref={parent} className="google-button" />
      {failed && (
        <p className="form-hint" role="status">
          Google sign-in is not available right now.
        </p>
      )}
    </div>
  );
};
