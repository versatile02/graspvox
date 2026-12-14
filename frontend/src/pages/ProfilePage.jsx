import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  LogOut,
  Mail,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useGraspvox } from '../context/GraspvoxContext.jsx';
import { calculateStreak } from '../utils/storage.js';

export function ProfilePage() {
  const { db, user, handleLogout } = useGraspvox();
  const navigate = useNavigate();

  if (!user) return null;

  const activeIds = Array.isArray(db.progress.activePathIds)
    ? db.progress.activePathIds
    : [];
  const activePaths = db.careerPaths.filter((p) => activeIds.includes(p.id));

  const allTopics = db.skills.flatMap((s) => s.topics || []);
  const masteredCount = allTopics.filter((t) => t.mastered).length;
  const readinessPct = allTopics.length
    ? Math.round((masteredCount / allTopics.length) * 100)
    : 0;

  const streak = Math.max(
    calculateStreak(db.progress.activityLog),
    db.progress.streak?.count || 0
  );
  const quizAttempts = Object.values(db.progress.quizHistory || {}).reduce(
    (sum, item) => sum + (item?.attempts || 0),
    0
  );

  const onSignOut = () => {
    handleLogout();
    navigate('/', { replace: true });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <header className="space-y-1">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#15803D] dark:text-[#34D399]">
          Account
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141A16] dark:text-[#E6ECE8]">
          Your Profile
        </h1>
      </header>

      {/* Identity Card */}
      <section className="rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-6 border-b border-[#E4E9E5] dark:border-[#222C26]">
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="w-16 h-16 rounded-full object-cover border border-[#E4E9E5] dark:border-[#222C26] shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-[#ECFDF5] dark:bg-[#112419] border border-[#BBF7D0] dark:border-[#1E3A2B] flex items-center justify-center text-xl font-bold text-[#15803D] dark:text-[#34D399] shrink-0">
              {user.name?.[0]?.toUpperCase() || 'U'}
            </div>
          )}

          <div className="min-w-0 space-y-1.5">
            <h2 className="text-xl font-semibold text-[#141A16] dark:text-[#E6ECE8] truncate">
              {user.name}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium bg-[#ECFDF5] dark:bg-[#112419] text-[#15803D] dark:text-[#34D399] border border-[#BBF7D0] dark:border-[#1E3A2B]">
                <ShieldCheck className="w-3.5 h-3.5" />
                {user.authProvider === 'GOOGLE' ? 'Google Sign-In' : 'Email & Password'}
              </span>
            </div>
          </div>
        </div>

        {/* Account Details Grid */}
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] p-3.5 space-y-1">
            <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#526056] dark:text-[#96A59B]">
              <UserIcon className="w-3.5 h-3.5" />
              <span>Full Name</span>
            </dt>
            <dd className="font-medium text-[#141A16] dark:text-[#E6ECE8] truncate">
              {user.name}
            </dd>
          </div>

          <div className="rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] p-3.5 space-y-1">
            <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#526056] dark:text-[#96A59B]">
              <Mail className="w-3.5 h-3.5" />
              <span>Email Address</span>
            </dt>
            <dd className="font-medium text-[#141A16] dark:text-[#E6ECE8] truncate">
              {user.email}
            </dd>
          </div>

          <div className="sm:col-span-2 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] p-3.5 flex items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#526056] dark:text-[#96A59B]">
                <Compass className="w-3.5 h-3.5" />
                <span>Active Career Tracks</span>
              </dt>
              <dd className="font-medium text-[#141A16] dark:text-[#E6ECE8] truncate">
                {activePaths.length > 0
                  ? activePaths.map((p) => p.name).join(' · ')
                  : 'None selected yet'}
              </dd>
            </div>
            <Link
              to="/paths"
              className="text-xs font-medium text-[#15803D] dark:text-[#34D399] hover:underline shrink-0"
            >
              Manage tracks →
            </Link>
          </div>
        </dl>
      </section>

      {/* Compact Prep Snapshot */}
      <section className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-4 text-center">
          <p className="text-xl font-bold text-[#15803D] dark:text-[#34D399]">{readinessPct}%</p>
          <p className="text-[11px] text-[#526056] dark:text-[#96A59B] mt-0.5">Readiness</p>
        </div>
        <div className="rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-4 text-center">
          <p className="text-xl font-bold text-[#141A16] dark:text-[#E6ECE8]">{streak}</p>
          <p className="text-[11px] text-[#526056] dark:text-[#96A59B] mt-0.5">Day Streak</p>
        </div>
        <div className="rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-4 text-center">
          <p className="text-xl font-bold text-[#141A16] dark:text-[#E6ECE8]">{quizAttempts}</p>
          <p className="text-[11px] text-[#526056] dark:text-[#96A59B] mt-0.5">Quizzes Taken</p>
        </div>
      </section>

      {/* Account Actions */}
      <section className="rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Link
          to="/dashboard"
          className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] text-xs font-medium text-[#141A16] dark:text-[#E6ECE8] hover:border-[#15803D] transition-colors"
        >
          <span>Open Progress Dashboard</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>

        <button
          type="button"
          onClick={onSignOut}
          className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 text-xs font-medium text-[#BE123C] dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </section>
    </div>
  );
}
