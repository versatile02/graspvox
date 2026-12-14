import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  Compass,
  Layers,
  Timer,
  LayoutDashboard,
  Menu,
  Sun,
  Moon,
} from 'lucide-react';
import { GraspvoxLogo } from '../ui/GraspvoxLogo.jsx';
import { useGraspvox } from '../../context/GraspvoxContext.jsx';

const BOTTOM_NAV = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/paths', label: 'Paths', icon: Compass, matchPrefix: ['/paths', '/skills'] },
  { to: '/custom-prep', label: 'AI Prep', icon: Layers },
  { to: '/simulator', label: 'Mock', icon: Timer },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
];

export function MobileTopHeader({ onOpenMenu }) {
  const { darkMode, setDarkMode } = useGraspvox();

  return (
    <header className="md:hidden sticky top-0 z-30 h-14 px-3 bg-white/95 dark:bg-[#131916]/95 backdrop-blur-xs border-b border-[#E4E9E5] dark:border-[#222C26] flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open menu"
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#526056] dark:text-[#96A59B] hover:bg-[#F3F6F4] dark:hover:bg-[#1B241F] cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link to="/" className="flex items-center gap-2 min-w-0">
          <GraspvoxLogo className="w-7 h-7 shrink-0" />
          <span className="font-bold text-sm tracking-tight text-[#141A16] dark:text-[#E6ECE8] truncate">
            Graspvox
          </span>
        </Link>
      </div>

      <button
        type="button"
        onClick={() => setDarkMode((d) => !d)}
        aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] text-[#526056] dark:text-[#96A59B] cursor-pointer shrink-0"
      >
        {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>
    </header>
  );
}

export function MobileBottomNav() {
  const location = useLocation();

  const checkActive = (item) => {
    if (item.end) return location.pathname === '/';
    if (item.matchPrefix) {
      return item.matchPrefix.some((p) => location.pathname.startsWith(p));
    }
    return location.pathname.startsWith(item.to);
  };

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#131916]/95 backdrop-blur-xs border-t border-[#E4E9E5] dark:border-[#222C26] grid grid-cols-5 px-1 py-1"
    >
      {BOTTOM_NAV.map((item) => {
        const Icon = item.icon;
        const active = checkActive(item);

        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-lg text-[11px] font-medium transition-colors ${
              active
                ? 'text-[#15803D] dark:text-[#34D399]'
                : 'text-[#526056] dark:text-[#96A59B]'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
