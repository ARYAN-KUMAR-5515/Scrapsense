import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, Cpu, LayoutDashboard, PlusCircle, Settings } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, isCollector, signOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleSignOut = async () => {
    await signOut();
    toast.success('Signed out.');
    navigate('/login');
  };

  const navLinks = isCollector
    ? [{ to: '/collector', label: 'Dashboard', icon: LayoutDashboard },
       { to: '/collector/setup', label: 'My Profile', icon: Settings }]
    : [{ to: '/dashboard', label: 'My Requests', icon: LayoutDashboard },
       { to: '/requests/new', label: 'New Request', icon: PlusCircle }];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link to={isCollector ? '/collector' : '/dashboard'} className="flex items-center gap-2 font-semibold text-gray-900">
          <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center">
            <Cpu size={15} className="text-white" />
          </div>
          <span className="text-sm">ScrapSense <span className="text-brand-600">AI</span></span>
        </Link>

        {/* Nav links */}
        <nav className="hidden sm:flex items-center gap-1">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors
                ${pathname === to
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}
            >
              <Icon size={13} />
              {label}
            </Link>
          ))}
        </nav>

        {/* User + sign out */}
        <div className="flex items-center gap-3">
          <span className="hidden sm:block text-xs text-gray-500 truncate max-w-32">
            {user?.fullName || user?.email}
          </span>
          <span className={`badge text-xs ${isCollector ? 'bg-blue-100 text-blue-700' : 'bg-brand-100 text-brand-700'}`}>
            {user?.role}
          </span>
          <button onClick={handleSignOut} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
            <LogOut size={15} />
          </button>
        </div>
      </div>

      {/* Mobile bottom nav */}
      <div className="sm:hidden flex border-t border-gray-100">
        {navLinks.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className={`flex-1 flex flex-col items-center py-2 text-xs font-medium transition-colors
              ${pathname === to ? 'text-brand-600' : 'text-gray-500'}`}
          >
            <Icon size={16} />
            {label}
          </Link>
        ))}
      </div>
    </header>
  );
}
