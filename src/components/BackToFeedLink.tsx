import React from 'react';
import { Link } from '../router/Link';
import { ArrowLeftIcon } from './Icons';

/** "Back to Feed" link shown at the top of the Post and Profile screens. */
export const BackToFeedLink: React.FC = () => (
  <div className="back-nav-bar">
    <Link to="/" className="back-btn">
      <ArrowLeftIcon size={16} />
      <span>Back to Feed</span>
    </Link>
  </div>
);
