import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../ui/LoadingSpinner';

export default function ProtectedRoute({ role }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) return <LoadingSpinner size="page" label="Loading…" />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (role && user?.role !== role) {
    const home = user?.role === 'COLLECTOR' ? '/collector' : '/dashboard';
    return <Navigate to={home} replace />;
  }

  return <Outlet />;
}
