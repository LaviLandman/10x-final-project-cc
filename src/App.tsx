import React from 'react';
import { AppProvider } from './context/AppContext';
import { Router } from './router/Router';
import { useRouter, matchPath } from './router/useRouter';
import { Link } from './router/Link';
import { Navbar } from './components/Navbar';
import { FeedPage } from './pages/FeedPage';
import { PostDetailPage } from './pages/PostDetailPage';
import './index.css';
import './styles/base.css';
import './styles/Feed.css';
import './styles/PostDetail.css';

/**
 * Temporary placeholder for screens that are built on their own feature branch.
 * Each feature branch replaces one placeholder with the real screen.
 */
const ScreenPlaceholder: React.FC<{ title: string; route: string }> = ({ title, route }) => (
  <div className="card empty-state-card">
    <h2 className="empty-state-title">{title}</h2>
    <p className="empty-state-description">
      The <code>{route}</code> screen is not built yet.
    </p>
  </div>
);

const AppRoutes: React.FC = () => {
  const { path } = useRouter();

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
    return <ScreenPlaceholder title="Profile" route="/profile/:username" />;
  }

  // 404 Not Found
  return (
    <div className="card empty-state-card">
      <div className="empty-state-icon" aria-hidden="true">🔍</div>
      <h2 className="empty-state-title">Page Not Found</h2>
      <p className="empty-state-description">
        The route <code>{path}</code> does not exist on DevPulse.
      </p>
      <Link to="/" className="btn btn-primary">
        Return to Feed
      </Link>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <Router>
        <div className="app-container">
          <Navbar />
          <main className="main-content">
            <AppRoutes />
          </main>
        </div>
      </Router>
    </AppProvider>
  );
};

export default App;
