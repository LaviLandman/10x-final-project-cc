import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Router } from './router/Router';
import { useRouter, matchPath } from './router/useRouter';
import { Link } from './router/Link';
import { Navbar } from './components/Navbar';
import { FeedPage } from './pages/FeedPage';
import { PostDetailPage } from './pages/PostDetailPage';
import { ProfilePage } from './pages/ProfilePage';
import { LoadError } from './components/LoadError';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PageSkeleton } from './components/Skeletons';
import './index.css';
import './styles/base.css';
import './styles/Feed.css';
import './styles/PostDetail.css';
import './styles/Profile.css';

const AppRoutes: React.FC = () => {
  const { path } = useRouter();
  const { me, retryMe } = useApp();

  // The screens need the current user (own posts, the composer), so they wait for GET /api/me.
  if (me.status === 'loading') {
    return <PageSkeleton />;
  }
  if (me.status === 'error') {
    return <LoadError headingLevel={1} onRetry={retryMe} />;
  }

  // Route: Feed
  if (path === '/') {
    return <FeedPage />;
  }

  // Route: Post Detail (/posts/:id)
  const postMatch = matchPath('/posts/:id', path);
  if (postMatch.matched && postMatch.params.id) {
    return <PostDetailPage postId={postMatch.params.id} />;
  }

  // Route: User Profile (/profile/:username)
  const profileMatch = matchPath('/profile/:username', path);
  if (profileMatch.matched && profileMatch.params.username) {
    return <ProfilePage username={profileMatch.params.username} />;
  }

  // 404 Not Found
  return (
    <div className="card empty-state-card">
      <div className="empty-state-icon" aria-hidden="true">🔍</div>
      <h1 className="empty-state-title">Page Not Found</h1>
      <p className="empty-state-description">
        The route <code>{path}</code> does not exist on DevPulse.
      </p>
      <Link to="/" className="btn btn-primary">
        Return to Feed
      </Link>
    </div>
  );
};

// A screen that fails while rendering shows the error with Try again; the navigation bar stays.
// Any navigation clears the error, also a link to the screen already shown.
const GuardedRoutes: React.FC = () => {
  const { path, navigation } = useRouter();
  return (
    <ErrorBoundary resetKey={`${navigation}:${path}`}>
      <AppRoutes />
    </ErrorBoundary>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <Router>
        <div className="app-container">
          <Navbar />
          <main className="main-content">
            <GuardedRoutes />
          </main>
        </div>
      </Router>
    </AppProvider>
  );
};

export default App;
