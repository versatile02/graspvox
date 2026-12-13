import {
  ArrowRight,
  Award,
  CheckCircle2,
  Timer,
  AlertTriangle,
  Flame,
  Plus,
  Compass,
  Layers,
} from 'lucide-react';
import {
  calculateStreak,
  getLast7DaysActivity,
  getTodayKey,
} from '../utils/storage.js';
import { GraspvoxLogo } from './GraspvoxLogo.jsx';
import { renderFormattedText } from '../utils/formatText.jsx';

export function DashboardOverview({
  db,
  onSelectSkill,
  onSelectPath,
  onChangeMode,
  onOpenCustomSkillModal,
  onStartSimulator,
  onReviewWeakTopic,
}) {
  const { careerPaths, skills, progress } = db;
  const activePath =
    careerPaths.find((p) => p.id === progress.activePathId) || careerPaths[0];

  const allPopulatedTopics = skills.flatMap((s) => s.topics || []);
  const overallMastered = allPopulatedTopics.filter((t) => t.mastered).length;
  const overallPct = allPopulatedTopics.length
    ? Math.round((overallMastered / allPopulatedTopics.length) * 100)
    : 0;

  const pathSkills = (activePath?.skillIds || [])
    .map((id) => skills.find((s) => s.id === id))
    .filter(Boolean);
  const pathTopics = pathSkills.flatMap((s) => s.topics || []);
  const pathMastered = pathTopics.filter((t) => t.mastered).length;
  const pathPopulatedCount = pathSkills.filter((s) => s.topics.length > 0).length;
  const activePathPct = pathTopics.length
    ? Math.round((pathMastered / pathTopics.length) * 100)
    : 0;

  const streak = Math.max(
    calculateStreak(progress.activityLog),
    progress.streak?.count || 0
  );
  const last7Days = getLast7DaysActivity(progress.activityLog);
  const todayStats = progress.activityLog?.[getTodayKey()] || {
    topicsMastered: 0,
    practiceSolved: 0,
    quizzesCompleted: 0,
  };
  const maxDayActions = Math.max(3, ...last7Days.map((d) => d.totalActions));

  const weakSkills = skills.filter((s) => {
    const qHist = progress.quizHistory?.[s.id];
    return qHist && qHist.lastScorePct < 60;
  });

  const weakMustKnowTopics = skills.flatMap((s) =>
    (s.topics || [])
      .filter((t) => t.tag === 'Must-Know' && !t.mastered)
      .map((t) => ({ ...t, skillId: s.id, skillName: s.name }))
  );

  const trackedSkills =
    progress.activeMode === 'custom'
      ? skills.filter((s) => s.isCustom)
      : [...pathSkills, ...skills.filter((s) => s.isCustom)];

  return (
    <div className="space-y-6">
      {/* Product Header & Readiness Summary */}
      <section className="rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <GraspvoxLogo className="w-10 h-10 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-bold text-[#141A16] dark:text-[#E6ECE8] tracking-tight">
                  Graspvox
                </h2>
                <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-[#ECFDF5] dark:bg-[#112419] border border-[#BBF7D0] dark:border-[#1E3A2B] text-[#15803D] dark:text-[#34D399]">
                  4-Stage Loop
                </span>
              </div>
              <p className="text-sm text-[#526056] dark:text-[#96A59B] leading-[1.6]">
                <span>Grasp the concept. </span>
                <span className="graspvox-rotator font-medium text-[#15803D] dark:text-[#34D399]">
                  <span className="graspvox-phrase graspvox-phrase-1">Speak with clarity.</span>
                  <span className="graspvox-phrase graspvox-phrase-2">Defend your code.</span>
                  <span className="graspvox-phrase graspvox-phrase-3">Ace the interview.</span>
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenCustomSkillModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#0B0F0D] hover:border-[#15803D] text-[#141A16] dark:text-[#E6ECE8] text-sm font-medium transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#15803D] dark:text-[#34D399]" />
              <span>Prep Any Skill</span>
            </button>
            <button
              type="button"
              onClick={onStartSimulator}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              <Timer className="w-4 h-4" />
              <span>30-Min Simulator</span>
            </button>
          </div>
        </div>

        {/* Career Paths Selector */}
        <div className="space-y-2.5 pt-4 border-t border-[#E4E9E5] dark:border-[#222C26]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#526056] dark:text-[#96A59B] flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399]" />
              Career Track Roadmap
            </span>
            {progress.activeMode === 'custom' && (
              <button
                type="button"
                onClick={() => onChangeMode('path')}
                className="text-xs font-medium text-[#15803D] dark:text-[#34D399] hover:underline cursor-pointer"
              >
                Switch back to Career Paths
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {careerPaths.map((path) => {
              const selected =
                progress.activeMode === 'path' && activePath.id === path.id;
              return (
                <button
                  key={path.id}
                  type="button"
                  onClick={() => {
                    onChangeMode('path');
                    onSelectPath(path.id);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#15803D] border-[#15803D] text-white'
                      : 'bg-[#FAFBF9] dark:bg-[#0B0F0D] border-[#E4E9E5] dark:border-[#222C26] text-[#526056] dark:text-[#96A59B] hover:border-[#15803D] hover:text-[#141A16]'
                  }`}
                >
                  {path.name}
                </button>
              );
            })}
          </div>
          {progress.activeMode === 'path' && (
            <p className="text-xs text-[#526056] dark:text-[#96A59B]">
              Roadmap:{' '}
              <strong className="text-[#141A16] dark:text-[#E6ECE8]">
                {activePath.tagline}
              </strong>
            </p>
          )}
        </div>

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="rounded-lg bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] p-4">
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
            <div className="mt-2.5 w-full h-1.5 rounded-full bg-[#E4E9E5] dark:bg-[#222C26] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#15803D] dark:bg-[#34D399] transition-all duration-300"
                style={{ width: `${overallPct}%` }}
              />
            </div>
          </div>

          <div className="rounded-lg bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] p-4">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#526056] dark:text-[#96A59B]">
              <span>ACTIVE PATH COMPLETION</span>
              <Compass className="w-4 h-4 text-[#15803D] dark:text-[#34D399]" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-[#141A16] dark:text-[#E6ECE8]">
                {activePathPct}%
              </span>
              <span className="text-xs text-[#526056] dark:text-[#96A59B]">
                {pathPopulatedCount}/{pathSkills.length} active
              </span>
            </div>
            <div className="mt-2.5 w-full h-1.5 rounded-full bg-[#E4E9E5] dark:bg-[#222C26] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#15803D] dark:bg-[#34D399] transition-all duration-300"
                style={{ width: `${activePathPct}%` }}
              />
            </div>
          </div>

          <div className="rounded-lg bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] p-4">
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
            <p className="mt-2 text-[11px] text-[#526056] dark:text-[#96A59B]">
              Today: {todayStats.topicsMastered}/{progress.dailyTarget.topicsGoal} topics •{' '}
              {todayStats.quizzesCompleted}/{progress.dailyTarget.quizzesGoal} quiz
            </p>
          </div>

          <div className="rounded-lg bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] p-4 flex flex-col justify-between">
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
                    <span className="text-[9px] font-medium text-[#526056] dark:text-[#96A59B]">
                      {day.label[0]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Weak Areas Detector */}
      {(weakSkills.length > 0 || weakMustKnowTopics.length > 0) && (
        <section className="rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50/60 dark:bg-amber-950/20 p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#B45309] dark:text-amber-400 shrink-0" />
              <div>
                <h3 className="font-semibold text-[#141A16] dark:text-[#E6ECE8] text-sm sm:text-base">
                  Weak Areas Detector
                </h3>
                <p className="text-xs text-[#526056] dark:text-[#96A59B]">
                  Skills below 60% quiz accuracy and unmastered Must-Know topics.
                </p>
              </div>
            </div>

            {weakMustKnowTopics[0] && (
              <button
                type="button"
                onClick={() =>
                  onReviewWeakTopic(
                    weakMustKnowTopics[0].skillId,
                    weakMustKnowTopics[0].id
                  )
                }
                className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-medium transition-colors cursor-pointer"
              >
                <span>Review Weak Topics</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {weakSkills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {weakSkills.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onSelectSkill(s.id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-[#BE123C] dark:text-rose-400 cursor-pointer"
                >
                  {s.name}: {progress.quizHistory[s.id].lastScorePct}% quiz score
                </button>
              ))}
            </div>
          )}

          {weakMustKnowTopics.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {weakMustKnowTopics.slice(0, 4).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onReviewWeakTopic(t.skillId, t.id)}
                  className="flex items-center justify-between gap-2 text-left rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] px-3.5 py-2.5 hover:border-[#15803D] transition-colors cursor-pointer"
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
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Skill-by-Skill Breakdown */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-[#141A16] dark:text-[#E6ECE8]">
            Skill-by-Skill Breakdown
          </h3>
          <span className="text-xs text-[#526056] dark:text-[#96A59B]">
            Select any skill to open Understand / Speak / Practice / Test
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {trackedSkills.map((skill) => {
            const topics = skill.topics || [];
            const practice = skill.practice || [];
            const doneTopics = topics.filter((t) => t.mastered).length;
            const solvedPractice = practice.filter((p) => p.solved).length;
            const pct = topics.length
              ? Math.round((doneTopics / topics.length) * 100)
              : 0;
            const qStat = progress.quizHistory?.[skill.id];
            const avgQuiz = qStat?.attempts
              ? Math.round((qStat.totalScore / qStat.totalQuestions) * 100)
              : null;

            return (
              <button
                key={skill.id}
                type="button"
                onClick={() => onSelectSkill(skill.id)}
                className="text-left rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-5 hover:border-[#15803D] transition-colors group cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-semibold text-[#141A16] dark:text-[#E6ECE8] group-hover:text-[#15803D] dark:group-hover:text-[#34D399] transition-colors flex items-center gap-1.5">
                      {skill.isCustom && (
                        <Layers className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399] shrink-0" />
                      )}
                      <span>{skill.name}</span>
                    </h4>
                    <ArrowRight className="w-4 h-4 text-[#526056] group-hover:text-[#15803D] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </div>
                  <p className="mt-1 text-xs text-[#526056] dark:text-[#96A59B] line-clamp-2 leading-[1.6]">
                    {skill.description}
                  </p>
                </div>

                {topics.length === 0 ? (
                  <div className="mt-4 pt-3 border-t border-[#E4E9E5] dark:border-[#222C26] flex items-center justify-between text-xs">
                    <span className="text-[#B45309] dark:text-amber-400 font-medium">
                      Click to generate with AI
                    </span>
                    <Plus className="w-3.5 h-3.5 text-[#B45309]" />
                  </div>
                ) : (
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#526056] dark:text-[#96A59B] font-medium">
                        {doneTopics}/{topics.length} topics • {solvedPractice}/{practice.length} practice
                      </span>
                      <span className="font-semibold text-[#15803D] dark:text-[#34D399]">
                        {pct}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#F3F6F4] dark:bg-[#1B241F] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#15803D] dark:bg-[#34D399] transition-all duration-300"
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
                )}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
