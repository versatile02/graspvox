import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Info, LogIn, LogOut, Moon, Sun, User } from 'lucide-react';
import { useGraspvox } from '../../context/GraspvoxContext';

function getInitials(name) {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function UserMenuBar({ compact = false }) {
  const { user, darkMode, setDarkMode, requireAuth, handleLogout } = useGraspvox();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    const onPointerDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const onSignOut = () => {
    setMenuOpen(false);
    handleLogout();
    navigate('/');
  };

  return (
    <div className="flex items-center gap-2 shrink-0" ref={menuRef}>
      {/* Theme Toggle */}
      <button
        type="button"
        onClick={() => setDarkMode((d) => !d)}
        title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        className="w-10 h-10 rounded-full border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] hover:bg-[#F3F6F4] dark:hover:bg-[#1B231E] flex items-center justify-center text-[#526056] dark:text-[#96A59B] transition-colors cursor-pointer"
      >
        {darkMode ? (
          <Sun className="w-4 h-4 text-[#34D399]" />
        ) : (
          <Moon className="w-4 h-4" />
        )}
      </button>

      {/* Profile Circle or Sign In */}
      {user ? (
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label="Open account menu"
            className="w-10 h-10 rounded-full border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] hover:border-[#15803D] dark:hover:border-[#34D399] p-0.5 flex items-center justify-center transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#15803D]/30 dark:focus:ring-[#34D399]/30"
          >
            {user.avatarUrl || user.pictureUrl ? (
              <img
                src={user.avatarUrl || user.pictureUrl}
                alt={user.name || 'User avatar'}
                className="w-full h-full rounded-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="w-full h-full rounded-full bg-[#ECFDF5] dark:bg-[#064E3B]/60 text-[#15803D] dark:text-[#34D399] flex items-center justify-center text-xs font-semibold">
                {getInitials(user.name)}
              </span>
            )}
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-60 rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] shadow-lg shadow-black/5 dark:shadow-black/30 overflow-hidden z-50"
            >
              {/* Header */}
              <div className="px-4 py-3.5 bg-[#FAFBF9] dark:bg-[#0B0F0D] border-b border-[#E4E9E5] dark:border-[#222C26] flex items-center gap-3">
                {user.avatarUrl || user.pictureUrl ? (
                  <img
                    src={user.avatarUrl || user.pictureUrl}
                    alt={user.name || 'User avatar'}
                    className="w-10 h-10 rounded-full object-cover shrink-0 border border-[#E4E9E5] dark:border-[#222C26]"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-[#ECFDF5] dark:bg-[#064E3B]/60 text-[#15803D] dark:text-[#34D399] flex items-center justify-center text-sm font-semibold shrink-0">
                    {getInitials(user.name)}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#141A16] dark:text-[#E6ECE8] truncate">
                    {user.name}
                  </p>
                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#15803D] dark:text-[#34D399] hover:underline mt-0.5"
                  >
                    <User className="w-3 h-3" />
                    <span>View Profile</span>
                  </Link>
                </div>
              </div>

              {/* Menu Links */}
              <div className="p-1.5 space-y-0.5">
                <Link
                  to="/contact"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="min-h-[40px] flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-[#141A16] dark:text-[#E6ECE8] hover:bg-[#F3F6F4] dark:hover:bg-[#1B231E] transition-colors"
                >
                  <Info className="w-4 h-4 text-[#526056] dark:text-[#96A59B]" />
                  <span>About & Contact</span>
                </Link>

                <button
                  type="button"
                  role="menuitem"
                  onClick={onSignOut}
                  className="w-full min-h-[40px] flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-[#BE123C] dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer text-left"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex items-center gap-1.5">
          <Link
            to="/contact"
            title="About & Contact"
            aria-label="About & Contact"
            className="w-10 h-10 rounded-full border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] hover:bg-[#F3F6F4] dark:hover:bg-[#1B231E] flex items-center justify-center text-[#526056] dark:text-[#96A59B] transition-colors"
          >
            <Info className="w-4 h-4" />
          </Link>
          <button
            type="button"
            onClick={() =>
              requireAuth('Sign in to track your progress and access personalized interview prep.')
            }
            className={`min-h-[40px] rounded-full bg-[#15803D] hover:bg-[#166534] text-white font-medium text-xs transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
              compact ? 'px-3' : 'px-3.5'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
        </div>
      )}
    </div>
  );
}
