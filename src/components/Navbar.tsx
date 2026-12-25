import React from 'react';
import { Link } from '../router/Link';
import { isSignInPage, signInAddress } from '../router/nextAddress';
import { useRouter } from '../router/useRouter';
import { useApp } from '../context/AppContext';
import { Avatar } from './Avatar';
import { SparklesIcon } from './Icons';

export const Navbar: React.FC = () => {
  const { me, isSignedIn } = useApp();
  const { path, search } = useRouter();

  return (
    <header className={`navbar-container ${isSignedIn ? '' : 'navbar-visitor'}`.trim()}>
      <div className="navbar-inner">
        {/* Brand Logo */}
        <Link to="/" className="brand-logo" aria-label="DevPulse Home">
          <div className="brand-icon-wrapper">
            <SparklesIcon size={20} className="brand-icon" />
          </div>
          <div className="brand-text">
            <span className="brand-name">DevPulse</span>
            <span className="brand-tagline">AI &amp; Builders</span>
          </div>
        </Link>

        {/* Navigation Items */}
        <nav className="navbar-nav">
          <Link to="/" className="nav-link" activeClassName="nav-link-active">
            Feed
          </Link>

          {/* Quick Profile Pill: a placeholder of the same size until GET /api/me answers; none for a visitor */}
          {isSignedIn && (me.status === 'ready' && me.data ? (
            <Link
              to={`/profile/${me.data.username}`}
              className="nav-profile-pill"
              activeClassName="nav-profile-active"
              aria-label={`View your profile (@${me.data.username})`}
            >
              <Avatar user={me.data} size="sm" decorative loading="eager" />
              <span className="nav-profile-name">@{me.data.username}</span>
            </Link>
          ) : (
            <span className="nav-profile-pill skeleton-pill" aria-hidden="true">
              <span className="skeleton skeleton-circle avatar-sm" />
              <span className="skeleton skeleton-line nav-profile-name skeleton-pill-name" />
            </span>
          ))}

          {!isSignedIn && (
            <>
              <Link to={signInAddress('login', path, search)} replace={isSignInPage(path)} className="nav-link" activeClassName="nav-link-active">
                Sign in
              </Link>
              <Link to={signInAddress('register', path, search)} replace={isSignInPage(path)} className="nav-link" activeClassName="nav-link-active">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};
