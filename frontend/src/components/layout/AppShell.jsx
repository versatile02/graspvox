import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { PanelLeftOpen, ShieldAlert } from 'lucide-react';
import { Sidebar } from './Sidebar.jsx';
import { MobileBottomNav, MobileTopHeader } from './MobileNav.jsx';
import { AuthModal } from '../ui/AuthModal.jsx';
import { ToastBanner } from '../ui/ToastBanner.jsx';
import { AITeacherDrawer } from '../study/AITeacherDrawer.jsx';
import { useGraspvox } from '../../context/GraspvoxContext.jsx';

const SIDEBAR_PREF_KEY = 'graspvox_sidebar_mode';

export function AppShell() {
  const {
    user,
    languageMode,
    authModal,
    requireAuth,
    closeAuth,
    handleAuthenticated,
    liveTeacherTopic,
    liveTeacherSkill,
    setTeacherContext,
    toastMsg,
    setToastMsg,
  } = useGraspvox();

  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarMode, setSidebarMode] = useState(() => {
    try {
      const saved = localStorage.getItem(SIDEBAR_PREF_KEY);
      if (saved === 'expanded' || saved === 'rail' || saved === 'hidden') return saved;
    } catch {
      // Ignore storage error
    }
    return 'expanded';
  });

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_PREF_KEY, sidebarMode);
    } catch {
      // Ignore storage error
    }
  }, [sidebarMode]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex bg-[#FAFBF9] dark:bg-[#0B0F0D] text-[#141A16] dark:text-[#E6ECE8] overflow-x-hidden">
      <Sidebar
        sidebarMode={sidebarMode}
        onChangeSidebarMode={setSidebarMode}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <MobileTopHeader onOpenMenu={() => setMobileOpen(true)} />

        {/* Subtle Floating Show-Sidebar Button on Desktop when Hidden */}
        {sidebarMode === 'hidden' && (
          <div className="hidden md:flex items-center px-6 pt-4">
            <button
              type="button"
              onClick={() => setSidebarMode('expanded')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] text-[#526056] dark:text-[#96A59B] hover:border-[#15803D] hover:text-[#15803D] dark:hover:text-[#34D399] transition-colors cursor-pointer"
            >
              <PanelLeftOpen className="w-3.5 h-3.5" />
              <span>Show Navigation</span>
            </button>
          </div>
        )}

        {!user && (
          <div className="bg-[#F3F6F4] dark:bg-[#131916] border-b border-[#E2E8E4] dark:border-[#222C26] px-4 sm:px-8 py-2">
            <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-[#526056] dark:text-[#96A59B]">
              <span className="flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399] shrink-0" />
                <span>
                  Guest Preview Mode — Sign in to save progress, streaks & custom AI prep.
                </span>
              </span>
              <button
                type="button"
                onClick={() => requireAuth('')}
                className="font-semibold text-[#15803D] dark:text-[#34D399] hover:underline cursor-pointer"
              >
                Sign In / Register →
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-10 pb-24 md:pb-12 min-w-0">
          <Outlet />
        </main>
      </div>

      <MobileBottomNav />

      <ToastBanner message={toastMsg} onDismiss={() => setToastMsg('')} />

      <AuthModal
        open={authModal.open}
        reason={authModal.reason}
        onClose={closeAuth}
        onAuthenticated={handleAuthenticated}
      />

      {liveTeacherTopic && liveTeacherSkill && (
        <AITeacherDrawer
          topic={liveTeacherTopic}
          skillName={liveTeacherSkill.name}
          languageMode={languageMode}
          user={user}
          onRequireAuth={(reason) => {
            setTeacherContext(null);
            requireAuth(reason);
          }}
          onClose={() => setTeacherContext(null)}
        />
      )}
    </div>
  );
}
