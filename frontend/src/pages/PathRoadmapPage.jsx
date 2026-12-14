import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, ChevronRight, CheckCircle2, Plus } from 'lucide-react';
import { useGraspvox } from '../context/GraspvoxContext.jsx';
import { ConfirmRemoveTrackModal } from '../components/ui/ConfirmRemoveTrackModal.jsx';

export function PathRoadmapPage() {
  const { pathId } = useParams();
  const { db, togglePathEnrollment } = useGraspvox();
  const [confirmRemoveOpen, setConfirmRemoveOpen] = useState(false);
  const { careerPaths, skills, progress } = db;

  const path = careerPaths.find((p) => p.id === pathId);

  if (!path) {
    return (
      <div className="max-w-3xl mx-auto rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-8 text-center space-y-4">
        <h1 className="text-xl font-semibold text-[#141A16] dark:text-[#E6ECE8]">
          Career path not found
        </h1>
        <Link
          to="/paths"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-medium"
        >
          Back to Career Paths
        </Link>
      </div>
    );
  }

  const activeIds = Array.isArray(progress.activePathIds) ? progress.activePathIds : [];
  const isActive = activeIds.includes(path.id);

  const skillMap = new Map(skills.map((s) => [s.id, s]));
  const orderedSkills = (path.skillIds || [])
    .map((id) => skillMap.get(id))
    .filter(Boolean);

  const totalTopics = orderedSkills.reduce((sum, s) => sum + (s.topics || []).length, 0);
  const masteredTopics = orderedSkills.reduce(
    (sum, s) => sum + (s.topics || []).filter((t) => t.mastered).length,
    0
  );
  const pathPct = totalTopics ? Math.round((masteredTopics / totalTopics) * 100) : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#526056] dark:text-[#96A59B]">
        <Link to="/paths" className="hover:text-[#15803D] dark:hover:text-[#34D399] transition-colors">
          Career Paths
        </Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <span className="font-medium text-[#141A16] dark:text-[#E6ECE8] truncate">
          {path.name}
        </span>
      </nav>

      {/* Path Overview Card */}
      <section className="rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141A16] dark:text-[#E6ECE8]">
              {path.name}
            </h1>
            <p className="text-sm sm:text-base text-[#526056] dark:text-[#96A59B] leading-[1.65]">
              {path.description}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (isActive) {
                setConfirmRemoveOpen(true);
              } else {
                togglePathEnrollment(path.id);
              }
            }}
            className={`shrink-0 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              isActive
                ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#15803D] dark:bg-[#112419] dark:border-[#1E3A2B] dark:text-[#34D399]'
                : 'bg-[#15803D] border-[#15803D] text-white hover:bg-[#166534]'
            }`}
          >
            {isActive ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Active Track</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Start This Track</span>
              </>
            )}
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#526056] dark:text-[#96A59B]">
              Roadmap Progress • {orderedSkills.length} Skills ({masteredTopics}/{totalTopics} topics)
            </span>
            <span className="font-semibold text-[#15803D] dark:text-[#34D399]">{pathPct}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#F3F6F4] dark:bg-[#1B241F] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#15803D] dark:bg-[#34D399] transition-all duration-300"
              style={{ width: `${pathPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Chronological Step-by-Step Roadmap */}
      <section className="space-y-3.5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#526056] dark:text-[#96A59B]">
          Chronological Skill Roadmap
        </h2>

        <div className="space-y-3">
          {orderedSkills.map((skill, idx) => {
            const topics = skill.topics || [];
            const practice = skill.practice || [];
            const done = topics.filter((t) => t.mastered).length;
            const solved = practice.filter((p) => p.solved).length;
            const pct = topics.length ? Math.round((done / topics.length) * 100) : 0;
            const qStat = progress.quizHistory?.[skill.id];
            const avgQuiz =
              qStat && Number.isFinite(qStat.lastScorePct)
                ? Math.round(qStat.lastScorePct)
                : qStat?.totalQuestions > 0
                  ? Math.round((qStat.totalScore / qStat.totalQuestions) * 100)
                  : null;

            const actionLabel = done === 0 ? 'Start' : pct === 100 ? 'Review' : 'Continue';

            return (
              <Link
                key={skill.id}
                to={`/skills/${skill.id}?path=${path.id}`}
                className={`block rounded-xl border p-5 sm:p-6 bg-white dark:bg-[#131916] hover:border-[#15803D] transition-colors group ${
                  pct === 100
                    ? 'border-[#BBF7D0] dark:border-[#1E3A2B]'
                    : 'border-[#E4E9E5] dark:border-[#222C26]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-lg border flex items-center justify-center text-sm font-mono font-semibold shrink-0 ${
                        pct === 100
                          ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#15803D] dark:bg-[#112419] dark:border-[#1E3A2B] dark:text-[#34D399]'
                          : 'bg-[#FAFBF9] border-[#E4E9E5] text-[#526056] dark:bg-[#0B0F0D] dark:border-[#222C26] dark:text-[#96A59B]'
                      }`}
                    >
                      {pct === 100 ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        String(idx + 1).padStart(2, '0')
                      )}
                    </div>

                    <div className="min-w-0 space-y-1">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#15803D] dark:text-[#34D399]">
                        Step {idx + 1} of {orderedSkills.length}
                      </span>
                      <h3 className="text-base sm:text-lg font-semibold text-[#141A16] dark:text-[#E6ECE8] group-hover:text-[#15803D] dark:group-hover:text-[#34D399] transition-colors">
                        {skill.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#526056] dark:text-[#96A59B] leading-[1.6] line-clamp-2">
                        {skill.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E4E9E5] dark:border-[#222C26]">
                    <div className="text-left sm:text-right text-xs text-[#526056] dark:text-[#96A59B] space-y-0.5">
                      <div>
                        <strong className="text-[#141A16] dark:text-[#E6ECE8]">
                          {done}/{topics.length}
                        </strong>{' '}
                        topics • {solved}/{practice.length} practice
                      </div>
                      {avgQuiz !== null && (
                        <div>
                          Quiz:{' '}
                          <strong
                            className={
                              avgQuiz >= 60
                                ? 'text-[#15803D] dark:text-[#34D399]'
                                : 'text-[#BE123C] dark:text-rose-400'
                            }
                          >
                            {avgQuiz}%
                          </strong>
                        </div>
                      )}
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] dark:text-[#34D399] group-hover:translate-x-0.5 transition-transform">
                      <span>{actionLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>

                <div className="mt-4 w-full h-1.5 rounded-full bg-[#F3F6F4] dark:bg-[#1B241F] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#15803D] dark:bg-[#34D399] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <ConfirmRemoveTrackModal
        path={confirmRemoveOpen ? path : null}
        onCancel={() => setConfirmRemoveOpen(false)}
        onConfirm={() => {
          togglePathEnrollment(path.id);
          setConfirmRemoveOpen(false);
        }}
      />
    </div>
  );
}
