import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  Home,
  Compass,
  Layers,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronsLeft,
  Languages,
  Sun,
  Moon,
  LogIn,
  Info,
  X,
} from 'lucide-react';
import { GraspvoxLogo } from '../ui/GraspvoxLogo.jsx';
import { useGraspvox } from '../../context/GraspvoxContext.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/paths', label: 'Career Paths', icon: Compass, matchPrefix: ['/paths', '/skills'] },
  { to: '/custom-prep', label: 'Custom AI Prep', icon: Layers },
  { to: '/dashboard', label: 'My Dashboard', icon: LayoutDashboard },
];

export function Sidebar({
  sidebarMode, // 'expanded' | 'rail' | 'hidden'
  onChangeSidebarMode,
  mobileOpen,
  onCloseMobile,
}) {
  const {
    user,
    languageMode,
    toggleLanguageMode,
    darkMode,
    setDarkMode,
    requireAuth,
  } = useGraspvox();
  const location = useLocation();

  const isRail = sidebarMode === 'rail';
  const isHidden = sidebarMode === 'hidden';

  const checkActive = (item) => {
    if (item.end) return location.pathname === '/';
    if (item.matchPrefix) {
      return item.matchPrefix.some((p) => location.pathname.startsWith(p));
    }
    return location.pathname.startsWith(item.to);
  };

  const renderSidebarBody = (mobile = false) => {
    const rail = !mobile && isRail;

    return (
      <div className="flex flex-col h-full bg-[#F3F6F4] dark:bg-[#131916] border-r border-[#E2E8E4] dark:border-[#222C26] select-none">
        {/* Header */}
        <div
          className={`flex items-center ${
            rail ? 'justify-center px-2 py-4' : 'justify-between px-4 py-4'
          } border-b border-[#E2E8E4] dark:border-[#222C26]`}
        >
          <Link
            to="/"
            onClick={() => mobile && onCloseMobile()}
            className="flex items-center gap-2.5 min-w-0 group"
            title="Graspvox Home"
          >
            <GraspvoxLogo className="w-8 h-8 shrink-0" />
            {!rail && (
              <div className="min-w-0">
                <span className="block font-bold text-sm tracking-tight text-[#141A16] dark:text-[#E6ECE8]">
                  Graspvox
                </span>
                <span className="block text-[10px] text-[#526056] dark:text-[#96A59B] truncate">
                  Understand deeply. Speak clearly.
                </span>
              </div>
            )}
          </Link>

          {mobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#526056] dark:text-[#96A59B] hover:bg-white/70 dark:hover:bg-[#1B241F] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : !rail ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onChangeSidebarMode('rail')}
                title="Collapse sidebar to icon rail"
                aria-label="Collapse sidebar to icon rail"
                className="p-1.5 rounded-lg text-[#526056] dark:text-[#96A59B] hover:bg-white/80 dark:hover:bg-[#1B241F] hover:text-[#141A16] dark:hover:text-[#E6ECE8] transition-colors cursor-pointer"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onChangeSidebarMode('hidden')}
                title="Hide sidebar completely"
                aria-label="Hide sidebar completely"
                className="p-1.5 rounded-lg text-[#526056] dark:text-[#96A59B] hover:bg-white/80 dark:hover:bg-[#1B241F] hover:text-[#141A16] dark:hover:text-[#E6ECE8] transition-colors cursor-pointer"
              >
                <ChevronsLeft className="w-4 h-4" />
              </button>
            </div>
          ) : null}
        </div>

        {/* Icon-Rail Expand / Hide Controls */}
        {!mobile && rail && (
          <div className="flex flex-col items-center gap-1 py-2 border-b border-[#E2E8E4] dark:border-[#222C26]">
            <button
              type="button"
              onClick={() => onChangeSidebarMode('expanded')}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="w-10 h-9 flex items-center justify-center rounded-lg text-[#526056] dark:text-[#96A59B] hover:bg-white/80 dark:hover:bg-[#1B241F] hover:text-[#15803D] dark:hover:text-[#34D399] transition-colors cursor-pointer"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeSidebarMode('hidden')}
              title="Hide sidebar completely"
              aria-label="Hide sidebar completely"
              className="w-10 h-8 flex items-center justify-center rounded-lg text-[#526056] dark:text-[#96A59B] hover:bg-white/80 dark:hover:bg-[#1B241F] transition-colors cursor-pointer"
            >
              <ChevronsLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Primary 4 Nav Links Only */}
        <nav className={`flex-1 py-4 ${rail ? 'px-2' : 'px-3'} space-y-1.5`}>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = checkActive(item);

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => mobile && onCloseMobile()}
                title={rail ? item.label : undefined}
                className={`flex items-center ${
                  rail ? 'justify-center px-0' : 'gap-3 px-3'
                } min-h-[44px] rounded-lg text-sm font-medium border transition-colors ${
                  active
                    ? 'bg-white dark:bg-[#1B241F] border-[#BBF7D0] dark:border-[#1E3A2B] text-[#15803D] dark:text-[#34D399]'
                    : 'border-transparent text-[#526056] dark:text-[#96A59B] hover:bg-white/70 dark:hover:bg-[#1B241F]/60 hover:text-[#141A16] dark:hover:text-[#E6ECE8]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!rail && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Compact Footer */}
        <div
          className={`border-t border-[#E2E8E4] dark:border-[#222C26] ${
            rail ? 'p-2 space-y-2' : 'p-3 space-y-2'
          }`}
        >
          <NavLink
            to="/contact"
            onClick={() => mobile && onCloseMobile()}
            title="About & Contact"
            className={({ isActive }) =>
              `flex items-center ${
                rail ? 'justify-center px-0' : 'gap-2.5 px-2.5'
              } min-h-[38px] rounded-lg text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-white dark:bg-[#1B241F] text-[#15803D] dark:text-[#34D399]'
                  : 'text-[#526056] dark:text-[#96A59B] hover:bg-white/60 dark:hover:bg-[#1B241F]/60 hover:text-[#141A16] dark:hover:text-[#E6ECE8]'
              }`
            }
          >
            <Info className="w-3.5 h-3.5 shrink-0" />
            {!rail && <span className="truncate">About & Contact</span>}
          </NavLink>

          <div className={`flex ${rail ? 'flex-col items-center gap-1.5' : 'items-center gap-2'}`}>
            <button
              type="button"
              onClick={toggleLanguageMode}
              title="Toggle EN / Romanized Hinglish"
              className={`min-h-[40px] flex items-center justify-center gap-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                rail ? 'w-11 px-0' : 'flex-1 px-2.5'
              } ${
                languageMode === 'hinglish'
                  ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#15803D] dark:bg-[#112419] dark:border-[#1E3A2B] dark:text-[#34D399]'
                  : 'bg-white dark:bg-[#0B0F0D] border-[#E4E9E5] dark:border-[#222C26] text-[#526056] dark:text-[#96A59B] hover:text-[#141A16] dark:hover:text-[#E6ECE8]'
              }`}
            >
              <Languages className="w-3.5 h-3.5 shrink-0" />
              {!rail && <span>{languageMode === 'hinglish' ? 'Hinglish' : 'EN'}</span>}
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className={`min-h-[40px] flex items-center justify-center rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#0B0F0D] text-[#526056] dark:text-[#96A59B] hover:text-[#141A16] dark:hover:text-[#E6ECE8] transition-colors cursor-pointer ${
                rail ? 'w-11' : 'w-10 shrink-0'
              }`}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          {user ? (
            <Link
              to="/dashboard"
              onClick={() => mobile && onCloseMobile()}
              title={user.name}
              className={`flex items-center ${
                rail ? 'justify-center px-0' : 'gap-2.5 px-2.5'
              } min-h-[44px] rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#0B0F0D] hover:border-[#15803D] transition-colors`}
            >
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-6 h-6 rounded-full object-cover shrink-0"
                />
              ) : (
                <span className="w-6 h-6 rounded-full bg-[#ECFDF5] dark:bg-[#112419] text-[#15803D] dark:text-[#34D399] text-xs font-semibold flex items-center justify-center shrink-0">
                  {user.name?.[0]?.toUpperCase() || 'U'}
                </span>
              )}
              {!rail && (
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-[#141A16] dark:text-[#E6ECE8] truncate">
                    {user.name}
                  </p>
                  <p className="text-[10px] text-[#526056] dark:text-[#96A59B] truncate">
                    View profile
                  </p>
                </div>
              )}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (mobile) onCloseMobile();
                requireAuth('');
              }}
              title="Sign in"
              className={`w-full min-h-[44px] flex items-center justify-center gap-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-medium transition-colors cursor-pointer ${
                rail ? 'px-0' : 'px-3'
              }`}
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" />
              {!rail && <span>Sign In</span>}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Static Sidebar */}
      {!isHidden && (
        <aside
          className={`hidden md:block shrink-0 sticky top-0 h-screen transition-[width] duration-200 ${
            isRail ? 'w-[68px]' : 'w-60'
          }`}
        >
          {renderSidebarBody(false)}
        </aside>
      )}

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-xl">
            {renderSidebarBody(true)}
          </aside>
        </div>
      )}
    </>
  );
}
