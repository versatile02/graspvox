import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  Home,
  Compass,
  Layers,
  Timer,
  LayoutDashboard,
  Menu,
  X,
} from 'lucide-react';
import { GraspvoxLogo } from '../ui/GraspvoxLogo.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/paths', label: 'Career Paths', icon: Compass, matchPrefix: ['/paths', '/skills'] },
  { to: '/custom-prep', label: 'Custom AI Prep', icon: Layers },
  { to: '/simulator', label: '30-Min Simulator', icon: Timer },
  { to: '/dashboard', label: 'My Dashboard', icon: LayoutDashboard },
];

export function Sidebar({
  sidebarMode, // 'expanded' | 'rail' | 'hidden'
  onChangeSidebarMode,
  mobileOpen,
  onCloseMobile,
}) {
  const location = useLocation();

  const isRail = sidebarMode === 'rail';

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
          {mobile ? (
            <>
              <Link
                to="/"
                onClick={onCloseMobile}
                className="flex items-center gap-2.5 min-w-0"
                title="Graspvox Home"
              >
                <GraspvoxLogo className="w-8 h-8 shrink-0" />
                <div className="min-w-0">
                  <span className="block font-bold text-sm tracking-tight text-[#141A16] dark:text-[#E6ECE8]">
                    Graspvox
                  </span>
                  <span className="block text-[10px] text-[#526056] dark:text-[#96A59B] leading-tight whitespace-nowrap">
                    Understand deeply. Speak clearly.
                  </span>
                </div>
              </Link>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#526056] dark:text-[#96A59B] hover:bg-white/70 dark:hover:bg-[#1B241F] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </>
          ) : rail ? (
            <button
              type="button"
              onClick={() => onChangeSidebarMode('expanded')}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="w-10 h-10 flex items-center justify-center rounded-lg text-[#526056] dark:text-[#96A59B] hover:bg-white/80 dark:hover:bg-[#1B241F] hover:text-[#141A16] dark:hover:text-[#E6ECE8] transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          ) : (
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => onChangeSidebarMode('rail')}
                title="Collapse sidebar to icons"
                aria-label="Collapse sidebar to icons"
                className="p-1.5 rounded-lg text-[#526056] dark:text-[#96A59B] hover:bg-white/80 dark:hover:bg-[#1B241F] hover:text-[#141A16] dark:hover:text-[#E6ECE8] transition-colors cursor-pointer shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>
              <Link
                to="/"
                className="flex items-center gap-2 min-w-0"
                title="Graspvox Home"
              >
                <GraspvoxLogo className="w-7 h-7 shrink-0" />
                <div className="min-w-0">
                  <span className="block font-bold text-sm tracking-tight text-[#141A16] dark:text-[#E6ECE8] truncate">
                    Graspvox
                  </span>
                  <span className="block text-[10px] text-[#526056] dark:text-[#96A59B] leading-tight whitespace-nowrap">
                    Understand deeply. Speak clearly.
                  </span>
                </div>
              </Link>
            </div>
          )}
        </div>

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

      </div>
    );
  };

  return (
    <>
      {/* Desktop Static Sidebar */}
      <aside
        className={`hidden md:block shrink-0 sticky top-0 h-screen transition-[width] duration-200 ${
          isRail ? 'w-[68px]' : 'w-60'
        }`}
      >
        {renderSidebarBody(false)}
      </aside>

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
