import { Link, NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, BarChart3, User, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import arvLogo from '../../assets/arv-logo.webp';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/leads', icon: Users, label: 'Leads' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/profile', icon: User, label: 'Profile' },
];

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={onClose} />}

      <aside className={`fixed top-0 left-0 h-full w-64 bg-gradient-to-b from-lavender-950 via-lavender-950 to-lavender-900 border-r border-lavender-800/80 z-30 transform transition-transform duration-300 flex flex-col
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:z-auto`}>

        {/* Logo */}
        <div className="relative h-16 flex items-center justify-center px-6 border-b border-lavender-800">
          <Link
            to="/dashboard"
            onClick={onClose}
            className="flex items-center justify-center cursor-pointer"
            title="Go to Dashboard"
          >
            <img
              src={arvLogo}
              alt="ARV Multimedia"
              className="h-14 w-auto object-contain"
            />
          </Link>
          <button onClick={onClose} className="lg:hidden absolute right-4 text-lavender-200 hover:text-white">
            <X size={20} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                ${isActive
                  ? 'bg-gradient-to-r from-lavender-600 to-rose-600/90 text-white shadow-lg shadow-rose-500/20 border-l-4 border-rose-400'
                  : 'text-lavender-300 hover:text-lavender-50 hover:bg-lavender-300/20 hover:translate-x-0.5'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User info */}
        <div className="px-4 py-4 border-t border-lavender-800">
          <div className="flex items-center gap-3 p-2 rounded-lg bg-lavender-800/50 hover:bg-lavender-300/15 transition-colors">
            <div className="w-8 h-8 bg-gradient-to-br from-lavender-500 to-rose-500 rounded-full flex items-center justify-center text-white font-medium text-sm flex-shrink-0">
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-lavender-50 text-sm font-medium truncate">{user?.name}</p>
              <p className="text-lavender-300 text-xs truncate capitalize">{user?.role}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
