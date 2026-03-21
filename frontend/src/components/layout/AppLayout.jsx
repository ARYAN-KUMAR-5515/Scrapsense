import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import { useAuth } from '../../context/AuthContext';

export default function AppLayout() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-6">
        {user && (
          <div className="mb-4 p-3 bg-white rounded-lg shadow-sm border">
            <p className="text-sm text-gray-600">Welcome, <span className="font-medium">{user.fullName || user.email}</span></p>
          </div>
        )}
        <Outlet />
      </main>
    </div>
  );
}
