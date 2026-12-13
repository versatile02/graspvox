import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Download,
  Flame,
  LogIn,
  LogOut,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  Timer,
  Upload,
} from 'lucide-react';
import { useGraspvox } from '../context/GraspvoxContext.jsx';
import {
  calculateStreak,
  getLast7DaysActivity,
  getTodayKey,
  validateImportedDatabase,
} from '../utils/storage.js';
import { renderFormattedText } from '../utils/formatText.jsx';

export function DashboardPage() {
  const {
    db,
    user,
    darkMode,
    setDarkMode,
    requireAuth,
    handleLogout,
    importDatabase,
    resetDatabase,
  } = useGraspvox();

  const [dataStatus, setDataStatus] = useState(null);

  const { careerPaths, skills, progress } = db;
  const activePath =
    careerPaths.find((p) => p.id === progress.activePathId) || careerPaths[0];
  const pathSkillIds = activePath?.skillIds || [];

  const allPopulatedTopics = skills.flatMap((s) => s.topics || []);
  const overallMastered = allPopulatedTopics.filter((t) => t.mastered).length;
  const overallPct = allPopulatedTopics.length
    ? Math.round((overallMastered / allPopulatedTopics.length) * 100)
    : 0;

  const skillMap = new Map(skills.map((s) => [s.id, s]));
  const pathSkills = pathSkillIds.map((id) => skillMap.get(id)).filter(Boolean);
  const pathTopics = pathSkills.flatMap((s) => s.topics || []);
  const pathMastered = pathTopics.filter((t) => t.mastered).length;
  const activePathPct = pathTopics.length
    ? Math.round((pathMastered / pathTopics.length) * 100)
    : 0;

  const last7Days = getLast7DaysActivity(progress.activityLog);
  const todayStats = last7Days[last7Days.length - 1] || {
    topicsMastered: 0,
    practiceSolved: 0,
    quizzesCompleted: 0,
  };
  const streak = Math.max(
    calculateStreak(progress.activityLog),
    progress.streak?.count || 0
  );
  const maxDayActions = Math.max(1, ...last7Days.map((d) => d.totalActions));

  const topicsGoal = progress.dailyTarget?.topicsGoal ?? 3;
  const quizzesGoal = progress.dailyTarget?.quizzesGoal ?? 1;

  const weakSkills = skills.filter((s) => {
    const q = progress.quizHistory?.[s.id];
    return q && q.lastScorePct !== undefined && q.lastScorePct < 60;
  });

  const weakMustKnowTopics = skills.flatMap((s) =>
    (s.topics || [])
      .filter((t) => !t.mastered && (t.priority || t.tag) === 'Must-Know')
      .map((t) => ({ ...t, skillId: s.id, skillName: s.name }))
  );

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(db, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `graspvox-backup-${getTodayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setDataStatus({ type: 'ok', msg: 'Graspvox JSON backup exported.' });
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = validateImportedDatabase(JSON.parse(text));
      importDatabase(parsed);
      setDataStatus({ type: 'ok', msg: 'Backup JSON imported and applied.' });
    } catch (err) {
      setDataStatus({ type: 'err', msg: `Import failed: ${err.message}` });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* User Profile Card */}
      <section className="rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-6">
        {user ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-14 h-14 rounded-full object-cover border border-[#E4E9E5] dark:border-[#222C26] shrink-0"
                />
              ) : (
                <div className="w-14 h-14 rounded-full bg-[#ECFDF5] dark:bg-[#112419] border border-[#BBF7D0] dark:border-[#1E3A2B] flex items-center justify-center text-lg font-bold text-[#15803D] dark:text-[#34D399] shrink-0">
                  {user.name?.[0]?.toUpperCase() || 'U'}
                </div>
              )}

              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-bold text-[#141A16] dark:text-[#E6ECE8] truncate">
                    {user.name}
                  </h1>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#ECFDF5] dark:bg-[#112419] text-[#15803D] dark:text-[#34D399] border border-[#BBF7D0] dark:border-[#1E3A2B]">
                    <ShieldCheck className="w-3 h-3" />
                    {user.authProvider === 'GOOGLE' ? 'Google Account' : 'Email Account'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#526056] dark:text-[#96A59B] truncate">
                  {user.email}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link
                to="/simulator"
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-medium transition-colors"
              >
                <Timer className="w-3.5 h-3.5" />
                <span>30-Min Simulator</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] text-xs font-medium text-[#526056] dark:text-[#96A59B] hover:border-rose-300 hover:text-[#BE123C] dark:hover:text-rose-400 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-xl font-bold text-[#141A16] dark:text-[#E6ECE8]">
                My Progress Dashboard
              </h1>
              <p className="text-xs sm:text-sm text-[#526056] dark:text-[#96A59B]">
                You are browsing in Guest Preview Mode. Sign in to sync progress, streaks, and
                custom AI prep across devices.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => requireAuth('')}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-medium transition-colors cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In / Register</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Readiness & Streak Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white dark:bg-[#131916] border border-[#E4E9E5] dark:border-[#222C26] p-5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#526056] dark:text-[#96A59B]">
            <span>OVERALL READINESS</span>
            <Award className="w-4 h-4 text-[#15803D] dark:text-[#34D399]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#141A16] dark:text-[#E6ECE8]">
              {overallPct}%
            </span>
            <span className="text-xs text-[#526056] dark:text-[#96A59B]">
              {overallMastered}/{allPopulatedTopics.length} topics
            </span>
          </div>
          <div className="mt-3 w-full h-1.5 rounded-full bg-[#F3F6F4] dark:bg-[#1B241F] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#15803D] dark:bg-[#34D399] transition-all duration-300"
              style={{ width: `${overallPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#131916] border border-[#E4E9E5] dark:border-[#222C26] p-5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#526056] dark:text-[#96A59B]">
            <span>ACTIVE TRACK ({activePath?.name?.toUpperCase()})</span>
            <Compass className="w-4 h-4 text-[#15803D] dark:text-[#34D399]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#141A16] dark:text-[#E6ECE8]">
              {activePathPct}%
            </span>
            <span className="text-xs text-[#526056] dark:text-[#96A59B]">
              {pathMastered}/{pathTopics.length} topics
            </span>
          </div>
          <div className="mt-3 w-full h-1.5 rounded-full bg-[#F3F6F4] dark:bg-[#1B241F] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#15803D] dark:bg-[#34D399] transition-all duration-300"
              style={{ width: `${activePathPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#131916] border border-[#E4E9E5] dark:border-[#222C26] p-5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#526056] dark:text-[#96A59B]">
            <span>DAILY STREAK</span>
            <Flame className="w-4 h-4 text-[#B45309] dark:text-amber-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#141A16] dark:text-[#E6ECE8]">
              {streak} {streak === 1 ? 'Day' : 'Days'}
            </span>
            <span className="text-xs text-[#526056] dark:text-[#96A59B]">consecutive</span>
          </div>
          <p className="mt-2.5 text-[11px] text-[#526056] dark:text-[#96A59B]">
            Today: {todayStats.topicsMastered}/{topicsGoal} topics • {todayStats.quizzesCompleted}/
            {quizzesGoal} quiz
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#131916] border border-[#E4E9E5] dark:border-[#222C26] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#526056] dark:text-[#96A59B]">
            <span>7-DAY ACTIVITY</span>
            <CheckCircle2 className="w-4 h-4 text-[#15803D] dark:text-[#34D399]" />
          </div>
          <div className="mt-2 flex items-end justify-between gap-1.5 h-11">
            {last7Days.map((day) => {
              const barH = Math.max(
                14,
                Math.round((day.totalActions / maxDayActions) * 100)
              );
              return (
                <div
                  key={day.key}
                  className="flex-1 flex flex-col items-center gap-1"
                  title={`${day.key}: ${day.topicsMastered} mastered, ${day.practiceSolved} practice, ${day.quizzesCompleted} quizzes`}
                >
                  <div className="w-full h-7 flex items-end justify-center">
                    <div
                      className={`w-full max-w-[14px] rounded-sm transition-all ${
                        day.totalActions > 0
                          ? 'bg-[#15803D] dark:bg-[#34D399]'
                          : 'bg-[#E4E9E5] dark:bg-[#222C26]'
                      }`}
                      style={{ height: `${barH}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-[#526056] dark:text-[#96A59B]">
                    {day.label[0]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Weak Areas Detector */}
      {(weakSkills.length > 0 || weakMustKnowTopics.length > 0) && (
        <section className="rounded-xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#131916] p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 flex items-center justify-center text-[#BE123C] dark:text-rose-400 shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#141A16] dark:text-[#E6ECE8]">
                  Weak Areas Detector
                </h2>
                <p className="text-xs text-[#526056] dark:text-[#96A59B] mt-0.5">
                  {weakSkills.length > 0
                    ? `${weakSkills.length} skill(s) below 60% quiz accuracy • `
                    : ''}
                  {weakMustKnowTopics.length} Must-Know topics still unmastered
                </p>
              </div>
            </div>

            {weakMustKnowTopics[0] && (
              <Link
                to={`/skills/${weakMustKnowTopics[0].skillId}#${weakMustKnowTopics[0].id}`}
                className="min-h-[42px] shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-medium transition-colors"
              >
                <span>Review Weak Topic</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          {weakSkills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {weakSkills.map((s) => (
                <Link
                  key={s.id}
                  to={`/skills/${s.id}`}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-[#BE123C] dark:text-rose-400"
                >
                  {s.name}: {progress.quizHistory[s.id].lastScorePct}% quiz score
                </Link>
              ))}
            </div>
          )}

          {weakMustKnowTopics.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {weakMustKnowTopics.slice(0, 4).map((t) => (
                <Link
                  key={t.id}
                  to={`/skills/${t.skillId}#${t.id}`}
                  className="flex items-center justify-between gap-2 text-left rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] px-3.5 py-2.5 hover:border-[#15803D] transition-colors"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#BE123C] dark:text-rose-400">
                      {t.skillName} • Must-Know
                    </span>
                    <p className="text-xs sm:text-sm font-medium text-[#141A16] dark:text-[#E6ECE8] truncate">
                      {renderFormattedText(t.title)}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 shrink-0 text-[#526056]" />
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Active Track Skill Breakdown */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#141A16] dark:text-[#E6ECE8]">
            {activePath?.name} — Skill Breakdown
          </h2>
          <Link
            to={`/paths/${activePath?.id}`}
            className="text-xs font-medium text-[#15803D] dark:text-[#34D399] hover:underline"
          >
            Open Full Roadmap →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {pathSkills.map((skill) => {
            const topics = skill.topics || [];
            const practice = skill.practice || [];
            const doneTopics = topics.filter((t) => t.mastered).length;
            const solvedPractice = practice.filter((p) => p.solved).length;
            const pct = topics.length ? Math.round((doneTopics / topics.length) * 100) : 0;
            const qStat = progress.quizHistory?.[skill.id];
            const avgQuiz = qStat?.attempts
              ? Math.round((qStat.totalScore / qStat.totalQuestions) * 100)
              : null;

            return (
              <Link
                key={skill.id}
                to={`/skills/${skill.id}?path=${activePath.id}`}
                className="rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-5 hover:border-[#15803D] transition-colors group flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-sm text-[#141A16] dark:text-[#E6ECE8] group-hover:text-[#15803D] dark:group-hover:text-[#34D399] transition-colors truncate">
                    {skill.name}
                  </h3>
                  <ArrowRight className="w-4 h-4 text-[#526056] group-hover:text-[#15803D] shrink-0" />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-[#526056] dark:text-[#96A59B]">
                    <span>
                      {doneTopics}/{topics.length} topics • {solvedPractice}/{practice.length} practice
                    </span>
                    <span className="font-semibold text-[#15803D] dark:text-[#34D399]">
                      {pct}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#F3F6F4] dark:bg-[#1B241F] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#15803D] dark:bg-[#34D399]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-[#526056] dark:text-[#96A59B]">
                    Quiz Accuracy:{' '}
                    <strong
                      className={
                        avgQuiz === null
                          ? 'text-[#526056]/60'
                          : avgQuiz >= 60
                            ? 'text-[#15803D] dark:text-[#34D399]'
                            : 'text-[#BE123C] dark:text-rose-400'
                      }
                    >
                      {avgQuiz === null ? 'Not attempted' : `${avgQuiz}%`}
                    </strong>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Settings & Data Backup */}
      <section className="rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#141A16] dark:text-[#E6ECE8]">
              Preferences & Data Backup
            </h2>
            <p className="text-xs text-[#526056] dark:text-[#96A59B] mt-0.5">
              Export or restore your local JSON snapshot anytime, or switch theme preference.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setDarkMode((d) => !d)}
            className="min-h-[42px] inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] text-xs font-medium text-[#141A16] dark:text-[#E6ECE8] hover:border-[#15803D] transition-colors cursor-pointer self-start sm:self-auto"
          >
            {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleExport}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-medium transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>

          <label className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] text-xs font-medium text-[#141A16] dark:text-[#E6ECE8] hover:border-[#15803D] transition-colors cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Import JSON</span>
            <input
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  'Reset local skills, custom modules, and progress to starter defaults?'
                )
              ) {
                resetDatabase();
                setDataStatus({ type: 'ok', msg: 'Local database reset to defaults.' });
              }
            }}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 text-xs font-medium text-[#BE123C] dark:text-rose-400 hover:bg-rose-100 cursor-pointer sm:ml-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
        </div>

        {dataStatus && (
          <p
            className={`text-xs ${
              dataStatus.type === 'ok'
                ? 'text-[#15803D] dark:text-[#34D399]'
                : 'text-[#BE123C] dark:text-rose-400'
            }`}
          >
            {dataStatus.msg}
          </p>
        )}
      </section>
    </div>
  );
}
