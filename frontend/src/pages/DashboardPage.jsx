import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Flame,
} from 'lucide-react';
import { useGraspvox } from '../context/GraspvoxContext.jsx';
import {
  calculateStreak,
  getLast7DaysActivity,
} from '../utils/storage.js';
import { renderFormattedText } from '../utils/formatText.jsx';

export function DashboardPage() {
  const { db, user } = useGraspvox();
  const { careerPaths, skills, progress } = db;

  const activeIds = Array.isArray(progress.activePathIds) ? progress.activePathIds : [];
  const activePaths = careerPaths.filter((p) => activeIds.includes(p.id));
  const [selectedBreakdownId, setSelectedBreakdownId] = useState(null);

  const focusedPath =
    activePaths.find((p) => p.id === selectedBreakdownId) || activePaths[0] || null;

  const allPopulatedTopics = skills.flatMap((s) => s.topics || []);
  const overallMastered = allPopulatedTopics.filter((t) => t.mastered).length;
  const overallPct = allPopulatedTopics.length
    ? Math.round((overallMastered / allPopulatedTopics.length) * 100)
    : 0;

  const skillMap = new Map(skills.map((s) => [s.id, s]));

  // Aggregate progress across all active parallel tracks
  const activeSkillIdSet = new Set(activePaths.flatMap((p) => p.skillIds || []));
  const activeTrackTopics = [...activeSkillIdSet]
    .map((id) => skillMap.get(id))
    .filter(Boolean)
    .flatMap((s) => s.topics || []);
  const activeTrackMastered = activeTrackTopics.filter((t) => t.mastered).length;
  const activeTracksPct = activeTrackTopics.length
    ? Math.round((activeTrackMastered / activeTrackTopics.length) * 100)
    : 0;

  const focusedSkills = focusedPath
    ? (focusedPath.skillIds || []).map((id) => skillMap.get(id)).filter(Boolean)
    : [];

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

  const missedQuestions = Array.isArray(progress.missedQuestions)
    ? progress.missedQuestions
    : [];

  const weakSkills = skills.filter((s) => {
    const q = progress.quizHistory?.[s.id];
    if (!q || q.lastScorePct === undefined) return false;
    const hasMasteredTopics = (s.topics || []).some((t) => t.mastered);
    return q.lastScorePct < 60 || (hasMasteredTopics && q.lastScorePct < 70);
  });

  const hasWeakAreas = weakSkills.length > 0 || missedQuestions.length > 0;
  const primaryWeakSkillId =
    missedQuestions[0]?.skillId || weakSkills[0]?.id || null;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Clean Timeless Greeting */}
      <header className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141A16] dark:text-[#E6ECE8]">
          Hi, {user?.name || 'there'}
        </h1>
        <p className="text-sm text-[#526056] dark:text-[#96A59B]">
          {activePaths.length === 0
            ? 'Pick a career path to start building structured interview readiness.'
            : activePaths.length === 1
              ? `Tracking your readiness, streak, and quiz focus areas for ${activePaths[0].name}.`
              : `Tracking ${activePaths.length} active career tracks in parallel.`}
        </p>
      </header>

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
            <span>
              {activePaths.length <= 1
                ? 'ACTIVE TRACK'
                : `${activePaths.length} ACTIVE TRACKS`}
            </span>
            <Compass className="w-4 h-4 text-[#15803D] dark:text-[#34D399]" />
          </div>
          {activePaths.length === 0 ? (
            <div className="mt-2 space-y-2">
              <p className="text-sm font-semibold text-[#141A16] dark:text-[#E6ECE8]">
                None selected
              </p>
              <Link
                to="/paths"
                className="inline-block text-xs font-medium text-[#15803D] dark:text-[#34D399] hover:underline"
              >
                Choose a track →
              </Link>
            </div>
          ) : (
            <>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-[#141A16] dark:text-[#E6ECE8]">
                  {activeTracksPct}%
                </span>
                <span className="text-xs text-[#526056] dark:text-[#96A59B] truncate">
                  {activePaths.length === 1
                    ? activePaths[0].name
                    : `${activeTrackMastered}/${activeTrackTopics.length} topics`}
                </span>
              </div>
              <div className="mt-3 w-full h-1.5 rounded-full bg-[#F3F6F4] dark:bg-[#1B241F] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#15803D] dark:bg-[#34D399] transition-all duration-300"
                  style={{ width: `${activeTracksPct}%` }}
                />
              </div>
            </>
          )}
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

      {/* Logical Weak Areas Detector */}
      <section
        className={`rounded-xl border bg-white dark:bg-[#131916] p-5 sm:p-6 space-y-4 ${
          hasWeakAreas
            ? 'border-rose-200 dark:border-rose-900'
            : 'border-[#E4E9E5] dark:border-[#222C26]'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
                hasWeakAreas
                  ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900 text-[#BE123C] dark:text-rose-400'
                  : 'bg-[#ECFDF5] dark:bg-[#112419] border-[#BBF7D0] dark:border-[#1E3A2B] text-[#15803D] dark:text-[#34D399]'
              }`}
            >
              {hasWeakAreas ? (
                <AlertTriangle className="w-4 h-4" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#141A16] dark:text-[#E6ECE8]">
                Weak Areas Detector
              </h2>
              <p className="text-xs text-[#526056] dark:text-[#96A59B] mt-0.5">
                {hasWeakAreas
                  ? `${missedQuestions.length} missed quiz question(s) • ${weakSkills.length} skill(s) needing review`
                  : 'No weak areas flagged yet. Take skill quizzes to identify topics that need extra practice.'}
              </p>
            </div>
          </div>

          {primaryWeakSkillId && (
            <Link
              to={`/skills/${primaryWeakSkillId}?tab=test`}
              className="min-h-[42px] shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-medium transition-colors"
            >
              <span>Retest Weak Skill</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        {weakSkills.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {weakSkills.map((s) => {
              const scorePct = progress.quizHistory[s.id].lastScorePct;
              const masteredInSkill = (s.topics || []).some((t) => t.mastered);
              return (
                <Link
                  key={s.id}
                  to={`/skills/${s.id}?tab=test`}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-[#BE123C] dark:text-rose-400"
                >
                  {s.name}: {scorePct}% quiz
                  {masteredInSkill && scorePct >= 60 ? ' (marked mastered — review)' : ''}
                </Link>
              );
            })}
          </div>
        )}

        {missedQuestions.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {missedQuestions.slice(0, 6).map((m) => (
              <Link
                key={`${m.skillId}-${m.quizId}`}
                to={`/skills/${m.skillId}?tab=test`}
                className="flex items-center justify-between gap-2 text-left rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] px-3.5 py-3 hover:border-[#15803D] transition-colors"
              >
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#BE123C] dark:text-rose-400">
                    {m.skillName} • Missed in Quiz
                  </span>
                  <p className="text-xs sm:text-sm font-medium text-[#141A16] dark:text-[#E6ECE8] line-clamp-2 mt-0.5">
                    {renderFormattedText(m.question)}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 shrink-0 text-[#526056]" />
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Active Track(s) Skill Breakdown */}
      {activePaths.length === 0 ? (
        <section className="rounded-xl border border-dashed border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-8 text-center space-y-3">
          <h2 className="text-base font-semibold text-[#141A16] dark:text-[#E6ECE8]">
            No active career tracks yet
          </h2>
          <p className="text-xs sm:text-sm text-[#526056] dark:text-[#96A59B] max-w-md mx-auto leading-[1.6]">
            Select one or more tracks on Career Paths — or start mastering topics or taking a quiz
            to activate a track automatically.
          </p>
          <div className="pt-1">
            <Link
              to="/paths"
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs sm:text-sm font-medium transition-colors"
            >
              <span>Browse Career Paths</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      ) : (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-[#141A16] dark:text-[#E6ECE8]">
                {focusedPath.name} — Skill Breakdown
              </h2>
            </div>

            <Link
              to={`/paths/${focusedPath.id}`}
              className="text-xs font-medium text-[#15803D] dark:text-[#34D399] hover:underline shrink-0"
            >
              Open Full Roadmap →
            </Link>
          </div>

          {activePaths.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {activePaths.map((p) => {
                const selected = p.id === focusedPath.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedBreakdownId(p.id)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#15803D] dark:bg-[#112419] dark:border-[#1E3A2B] dark:text-[#34D399]'
                        : 'bg-white dark:bg-[#131916] border-[#E4E9E5] dark:border-[#222C26] text-[#526056] dark:text-[#96A59B] hover:border-[#15803D]'
                    }`}
                  >
                    {p.name}
                  </button>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {focusedSkills.map((skill) => {
              const topics = skill.topics || [];
              const practice = skill.practice || [];
              const doneTopics = topics.filter((t) => t.mastered).length;
              const solvedPractice = practice.filter((p) => p.solved).length;
              const pct = topics.length ? Math.round((doneTopics / topics.length) * 100) : 0;
              const qStat = progress.quizHistory?.[skill.id];
              const avgQuiz =
                qStat && Number.isFinite(qStat.lastScorePct)
                  ? Math.round(qStat.lastScorePct)
                  : qStat?.totalQuestions > 0
                    ? Math.round((qStat.totalScore / qStat.totalQuestions) * 100)
                    : null;

              return (
                <Link
                  key={skill.id}
                  to={`/skills/${skill.id}?path=${focusedPath.id}`}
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
      )}
    </div>
  );
}
