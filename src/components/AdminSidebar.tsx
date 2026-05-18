import { Link, useLocation } from 'react-router-dom';
import { BookOpen, LayoutDashboard, Trophy, LogOut } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useNavigate } from 'react-router-dom';

const navItems = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard, exact: true },
  { label: 'Courses', href: '/admin/courses', icon: BookOpen, exact: false },
  { label: 'Completions', href: '/admin/completions', icon: Trophy, exact: false },
];

export default function AdminSidebar() {
  const location = useLocation();
  const { user, clearAuth } = useAuthStore();
  const navigate = useNavigate();

  const isActive = (href: string, exact: boolean) =>
    exact ? location.pathname === href : location.pathname.startsWith(href);

  const handleLogout = () => {
    clearAuth();
    navigate('/login');
  };

  return (
    <aside className="w-56 shrink-0 flex flex-col bg-[#12122a] border-r border-[#2a2a4a] min-h-screen">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 h-16 border-b border-[#2a2a4a]">
        <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
          <BookOpen className="w-4 h-4 text-white" />
        </div>
        <span className="text-white font-bold text-lg tracking-tight">LMS</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest px-2 mb-3">
          Admin
        </p>
        {navItems.map((item) => {
          const active = isActive(item.href, item.exact);
          return (
            <Link
              key={item.href}
              to={item.href}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                active
                  ? 'bg-blue-600/20 text-blue-300 border border-blue-600/30'
                  : 'text-gray-400 hover:text-white hover:bg-[#1a1a3a]'
              }`}
            >
              <item.icon className={`w-4 h-4 ${active ? 'text-blue-400' : 'text-gray-500'}`} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User footer */}
      <div className="px-3 pb-4 border-t border-[#2a2a4a] pt-3">
        <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg mb-1">
          <div className="w-7 h-7 bg-indigo-600/30 border border-indigo-600/40 rounded-full flex items-center justify-center text-xs font-bold text-indigo-300">
            {user?.firstName?.[0] ?? 'A'}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-white truncate">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-[#1a1a3a] transition-all"
        >
          <LogOut className="w-4 h-4 text-gray-500" />
          Logout
        </button>
      </div>
    </aside>
  );
}
