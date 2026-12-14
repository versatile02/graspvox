import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar.jsx';
import { MobileBottomNav, MobileTopHeader } from './MobileNav.jsx';
import UserMenuBar from './UserMenuBar.jsx';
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
      if (saved === 'expanded' || saved === 'rail') return saved;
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
    <div className="min-h-screen flex bg-[#FAFBF9] dark:bg-[#0B0F0D] text-[#141A16] dark:text-[#E6ECE8] overflow-x-clip">
      <Sidebar
        sidebarMode={sidebarMode}
        onChangeSidebarMode={setSidebarMode}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <MobileTopHeader onOpenMenu={() => setMobileOpen(true)} />

        {/* Desktop Top-Right Utility Bar */}
        <div className="hidden md:flex items-center justify-end px-8 pt-4">
          <UserMenuBar />
        </div>

        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8 pb-24 md:pb-12 min-w-0">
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
