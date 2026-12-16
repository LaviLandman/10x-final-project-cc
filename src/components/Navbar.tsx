import React from 'react';
import { Link } from '../router/Link';
import { useApp } from '../context/AppContext';
import { Avatar } from './Avatar';
import { SparklesIcon, RefreshIcon } from './Icons';

export const Navbar: React.FC = () => {
  const { currentUser, resetToDefaultMockData } = useApp();

  return (
    <header className="navbar-container">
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

          <button
            onClick={resetToDefaultMockData}
            className="nav-action-btn"
            title="Reset to default mock data"
            aria-label="Reset mock data"
          >
            <RefreshIcon size={14} />
            <span className="nav-btn-text">Reset</span>
          </button>

          {/* Quick Profile Pill */}
          <Link
            to={`/profile/${currentUser.username}`}
            className="nav-profile-pill"
            activeClassName="nav-profile-active"
            aria-label={`View your profile (@${currentUser.username})`}
          >
            <Avatar user={currentUser} size="sm" decorative loading="eager" />
            <span className="nav-profile-name">@{currentUser.username}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
};
