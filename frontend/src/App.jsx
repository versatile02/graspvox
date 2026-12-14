import { useEffect } from 'react';
import { BrowserRouter, Link, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { Lock, LogIn } from 'lucide-react';
import { GraspvoxProvider, useGraspvox } from './context/GraspvoxContext.jsx';
import { AppShell } from './components/layout/AppShell.jsx';
import { ModuleSkeleton } from './components/ui/ModuleSkeleton.jsx';
import { GraspvoxLogo } from './components/ui/GraspvoxLogo.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { MyLearningPage } from './pages/MyLearningPage.jsx';
import { PathsPage } from './pages/PathsPage.jsx';
import { PathRoadmapPage } from './pages/PathRoadmapPage.jsx';
import { SkillStudyPage } from './pages/SkillStudyPage.jsx';
import { CustomPrepPage } from './pages/CustomPrepPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { SimulatorPage } from './pages/SimulatorPage.jsx';
import { ContactPage } from './pages/ContactPage.jsx';
import { ProfilePage } from './pages/ProfilePage.jsx';

function RequireAuthRoute() {
  const { user, authChecking, requireAuth } = useGraspvox();

  useEffect(() => {
    if (!authChecking && !user) {
      requireAuth('Sign in (free) to explore Career Paths, track quiz readiness, and use AI prep.');
    }
  }, [authChecking, user, requireAuth]);

  if (authChecking) {
    return (
      <div className="max-w-3xl mx-auto">
        <ModuleSkeleton label="Restoring your Graspvox session..." />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto my-8 rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-7 text-center space-y-5">
        <div className="w-12 h-12 mx-auto rounded-xl bg-[#ECFDF5] dark:bg-[#112419] border border-[#BBF7D0] dark:border-[#1E3A2B] flex items-center justify-center text-[#15803D] dark:text-[#34D399]">
          <GraspvoxLogo className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#15803D] dark:text-[#34D399]">
            <Lock className="w-3.5 h-3.5" />
            <span>Sign In Required</span>
          </div>
          <h1 className="text-xl font-bold text-[#141A16] dark:text-[#E6ECE8]">
            Sign in to start preparing
          </h1>
          <p className="text-sm text-[#526056] dark:text-[#96A59B] leading-[1.65]">
            Sign in with Email or Google to unlock all 5 Career Paths, save topic mastery, and
            track your quiz readiness.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 pt-1">
          <button
            type="button"
            onClick={() =>
              requireAuth(
                'Sign in (free) to explore Career Paths, track quiz readiness, and use AI prep.'
              )
            }
            className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In / Continue with Google</span>
          </button>

          <Link
            to="/"
            className="min-h-[40px] inline-flex items-center justify-center text-xs font-medium text-[#526056] dark:text-[#96A59B] hover:text-[#141A16] dark:hover:text-[#E6ECE8]"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return <Outlet />;
}

export function App() {
  return (
    <BrowserRouter>
      <GraspvoxProvider>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/contact" element={<ContactPage />} />

            <Route element={<RequireAuthRoute />}>
              <Route path="/my-learning" element={<MyLearningPage />} />
              <Route path="/paths" element={<PathsPage />} />
              <Route path="/paths/:pathId" element={<PathRoadmapPage />} />
              <Route path="/skills/:skillSlug" element={<SkillStudyPage />} />
              <Route path="/custom-prep" element={<CustomPrepPage />} />
              <Route path="/simulator" element={<SimulatorPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </GraspvoxProvider>
    </BrowserRouter>
  );
}

export default App;
