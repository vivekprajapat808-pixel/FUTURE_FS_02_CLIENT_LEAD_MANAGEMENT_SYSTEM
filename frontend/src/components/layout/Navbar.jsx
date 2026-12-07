import { Menu, Sun, Moon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useLocation } from 'react-router-dom';

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/leads': 'Lead Management',
  '/analytics': 'Analytics',
  '/profile': 'Profile',
};

export default function Navbar({ onMenuClick }) {
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const title = PAGE_TITLES[location.pathname] || 'CRM';

  return (
    <header className="h-16 bg-lavender-950 border-b border-lavender-800 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-10">
      <div className="flex items-center gap-4">
        <button onClick={onMenuClick} className="lg:hidden p-2 rounded-lg hover:bg-lavender-300/20 text-lavender-200 transition-colors">
          <Menu size={20} />
        </button>
        <div>
          <h1 className="text-lg font-semibold text-lavender-50">{title}</h1>
          <p className="text-xs text-lavender-300 hidden sm:block">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-lavender-300/20 text-lavender-200 transition-colors" title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <div className="hidden sm:flex items-center gap-2.5 pl-2.5 pr-3 py-1 rounded-full bg-lavender-800/50 border border-lavender-700/70">
          <div className="w-7 h-7 bg-gradient-to-br from-lavender-500 to-rose-500 rounded-full flex items-center justify-center text-white font-semibold text-xs shadow-sm">
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <span className="text-sm font-medium text-lavender-100 hidden md:block">{user?.name}</span>
        </div>
      </div>
    </header>
  );
}
