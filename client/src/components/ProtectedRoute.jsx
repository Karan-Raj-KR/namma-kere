import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Cat } from './Illustrations';
import { PageLoader } from './ui';

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader label="Checking your account…" />;

  if (!user) {
    const next = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/login?next=${next}`} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <section className="forbidden container">
        <Cat pose="peek" eyes />
        <h1>Kari says this page is for another role.</h1>
        <p>
          You are signed in as a {user.role}. Your dashboard has everything your role can
          do.
        </p>
        <a className="btn btn--dark" href="/dashboard">
          Go to my dashboard
        </a>
      </section>
    );
  }

  return children;
}
