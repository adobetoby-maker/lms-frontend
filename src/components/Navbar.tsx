import { Link, useNavigate } from 'react-router-dom';
import { LogOut, BookOpen, LayoutDashboard } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export default function Navbar() {
  const { user, clearAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    clearAuth();
    navigate('/login');
  };

  const initials =
    user ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() : '?';

  return (
    <nav className="bg-[#12122a] border-b border-[#2a2a4a] sticky top-0 z-50 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <Link
            to="/dashboard"
            className="flex items-center gap-2.5 text-white font-bold text-lg hover:opacity-80 transition-opacity"
          >
            <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
              <BookOpen className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="tracking-tight">LMS</span>
          </Link>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {user?.isAdmin && (
              <Link
                to="/admin"
                className="flex items-center gap-1.5 text-gray-300 hover:text-white text-xs font-medium transition-colors px-3 py-1.5 rounded-md hover:bg-[#2a2a4a] border border-transparent hover:border-[#3a3a5a]"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                Admin
              </Link>
            )}

            {/* Avatar + name */}
            {user && (
              <div className="flex items-center gap-2 px-2">
                <div className="w-7 h-7 bg-indigo-600/30 border border-indigo-600/40 rounded-full flex items-center justify-center text-xs font-bold text-indigo-300">
                  {initials}
                </div>
                <span className="text-gray-400 text-xs hidden sm:block">
                  {user.firstName} {user.lastName}
                </span>
              </div>
            )}

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-gray-500 hover:text-white text-xs transition-colors px-2 py-1.5 rounded-md hover:bg-[#2a2a4a]"
              title="Logout"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
