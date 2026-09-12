import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from './ui/Loader';

/**
 * Wraps admin-only routes. This is a client-side convenience redirect —
 * the real enforcement happens in Firestore security rules, so even if
 * someone bypasses this component the database will still reject writes
 * from anyone who is not the authenticated owner.
 */
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader label="Checking your session..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/owner-login" state={{ from: location }} replace />;
  }

  return children;
}