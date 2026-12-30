import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Router } from './router/Router';
import { useRouter, matchPath } from './router/useRouter';
import { Link } from './router/Link';
import { Redirect } from './router/Redirect';
import { safeNext, signInAddress } from './router/nextAddress';
import { Navbar } from './components/Navbar';
import { FeedPage } from './pages/FeedPage';
import { PostDetailPage } from './pages/PostDetailPage';
import { ProfilePage } from './pages/ProfilePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { SettingsPage } from './pages/SettingsPage';
import { LoadError } from './components/LoadError';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PageSkeleton } from './components/Skeletons';
import './index.css';
import './styles/base.css';
import './styles/Feed.css';
import './styles/PostDetail.css';
import './styles/Profile.css';
import './styles/Auth.css';

const AppRoutes: React.FC = () => {
  const { path, search } = useRouter();
  const { me, retryMe, isSignedIn } = useApp();
  const onLogin = matchPath('/auth/login', path).matched;
  const onRegister = matchPath('/auth/register', path).matched;
  const onSettings = matchPath('/settings', path).matched;

  // Routes: Sign in and Sign up. They do not wait for GET /api/me; someone signed in goes on to `next`.
  if (onLogin || onRegister) {
    if (isSignedIn) {
      return <Redirect to={safeNext(new URLSearchParams(search).get('next'), window.location.origin)} />;
    }
    return onLogin ? <LoginPage /> : <RegisterPage />;
  }
  if (onSettings && !isSignedIn) {
    return <Redirect to={signInAddress('login', path, search)} />;
  }

  // The screens need to know who is signed in (own posts, the composer), so they wait for GET /api/me.
  // A visitor waits for nothing.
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
    // The key: every post starts with a fresh screen, so a late answer for one post never reaches another.
    return <PostDetailPage key={postMatch.params.id} postId={postMatch.params.id} />;
  }

  // Route: User Profile (/profile/:username)
  const profileMatch = matchPath('/profile/:username', path);
  if (profileMatch.matched && profileMatch.params.username) {
    return <ProfilePage username={profileMatch.params.username} />;
  }

  // Route: Settings
  if (onSettings) {
    return <SettingsPage />;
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
  const { sessionCount } = useApp();
  // The key: nothing that one user loaded stays on the screen for the next one.
  return (
    <ErrorBoundary key={sessionCount} resetKey={`${navigation}:${path}`}>
      <AppRoutes />
    </ErrorBoundary>
  );
};

export const App: React.FC = () => {
  return (
    <Router>
      <AppProvider>
        <div className="app-container">
          <Navbar />
          <main className="main-content">
            <GuardedRoutes />
          </main>
        </div>
      </AppProvider>
    </Router>
  );
};

export default App;
