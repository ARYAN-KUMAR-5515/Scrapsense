import { Link } from 'react-router-dom';
import { Home, SearchX } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NotFoundPage() {
  const { isAuthenticated, isCollector } = useAuth();
  const home = !isAuthenticated ? '/login' : isCollector ? '/collector' : '/dashboard';

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="text-center space-y-4">
        <SearchX size={48} className="text-gray-300 mx-auto" />
        <h1 className="text-2xl font-bold text-gray-800">404 — Page Not Found</h1>
        <p className="text-gray-500 max-w-xs mx-auto">The page you're looking for doesn't exist or has been moved.</p>
        <Link to={home} className="btn-primary inline-flex">
          <Home size={15} /> Go Home
        </Link>
      </div>
    </div>
  );
}
