import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, CheckCircle2, Plus, X } from 'lucide-react';
import { useGraspvox } from '../context/GraspvoxContext.jsx';

export function PathsPage() {
  const { db, togglePathEnrollment } = useGraspvox();
  const [confirmRemovePath, setConfirmRemovePath] = useState(null);

  useEffect(() => {
    if (!confirmRemovePath) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setConfirmRemovePath(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [confirmRemovePath]);
  const { careerPaths, skills, progress } = db;
  const skillMap = new Map(skills.map((s) => [s.id, s]));
  const activeIds = Array.isArray(progress.activePathIds) ? progress.activePathIds : [];

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#15803D] dark:text-[#34D399]">
          <Compass className="w-4 h-4" />
          <span>Structured Learning Tracks</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141A16] dark:text-[#E6ECE8]">
          Career Paths
        </h1>
        <p className="text-sm sm:text-base text-[#526056] dark:text-[#96A59B] max-w-2xl leading-[1.65]">
          Explore any roadmap freely, or start one or more tracks in parallel to track their
          progress on your dashboard.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {careerPaths.map((path) => {
          const pathSkills = (path.skillIds || [])
            .map((id) => skillMap.get(id))
            .filter(Boolean);
          const totalTopics = pathSkills.reduce(
            (sum, s) => sum + (s.topics || []).length,
            0
          );
          const masteredTopics = pathSkills.reduce(
            (sum, s) => sum + (s.topics || []).filter((t) => t.mastered).length,
            0
          );
          const pct = totalTopics ? Math.round((masteredTopics / totalTopics) * 100) : 0;
          const isActive = activeIds.includes(path.id);

          return (
            <div
              key={path.id}
              className={`rounded-xl border p-6 bg-white dark:bg-[#131916] hover:border-[#15803D] transition-colors flex flex-col justify-between gap-5 ${
                isActive
                  ? 'border-[#BBF7D0] dark:border-[#1E3A2B]'
                  : 'border-[#E4E9E5] dark:border-[#222C26]'
              }`}
            >
              <Link to={`/paths/${path.id}`} className="space-y-2.5 group block">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#526056] dark:text-[#96A59B]">
                    {pathSkills.length} Skills • {totalTopics} Topics
                  </span>
                  {isActive && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#ECFDF5] dark:bg-[#112419] text-[#15803D] dark:text-[#34D399] border border-[#BBF7D0] dark:border-[#1E3A2B]">
                      <CheckCircle2 className="w-3 h-3" />
                      Active Track
                    </span>
                  )}
                </div>

                <h2 className="text-xl font-semibold text-[#141A16] dark:text-[#E6ECE8] group-hover:text-[#15803D] dark:group-hover:text-[#34D399] transition-colors">
                  {path.name}
                </h2>

                <p className="text-sm text-[#526056] dark:text-[#96A59B] leading-[1.65]">
                  {path.description}
                </p>
              </Link>

              <div className="space-y-3 pt-2 border-t border-[#E4E9E5] dark:border-[#222C26]">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#526056] dark:text-[#96A59B]">
                      {masteredTopics}/{totalTopics} topics mastered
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
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (isActive) {
                        setConfirmRemovePath(path);
                      } else {
                        togglePathEnrollment(path.id);
                      }
                    }}
                    className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#15803D] dark:bg-[#112419] dark:border-[#1E3A2B] dark:text-[#34D399]'
                        : 'bg-[#FAFBF9] dark:bg-[#0B0F0D] border-[#E4E9E5] dark:border-[#222C26] text-[#526056] dark:text-[#96A59B] hover:border-[#15803D] hover:text-[#15803D] dark:hover:text-[#34D399]'
                    }`}
                  >
                    {isActive ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Active</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Start Track</span>
                      </>
                    )}
                  </button>

                  <Link
                    to={`/paths/${path.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] dark:text-[#34D399] hover:underline"
                  >
                    <span>Open Roadmap</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Confirm Remove Active Track Modal */}
      {confirmRemovePath && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs"
          onClick={() => setConfirmRemovePath(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="remove-track-title"
        >
          <div
            className="w-full max-w-md rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h2
                  id="remove-track-title"
                  className="text-base font-semibold text-[#141A16] dark:text-[#E6ECE8]"
                >
                  Remove {confirmRemovePath.name}?
                </h2>
                <p className="text-sm text-[#526056] dark:text-[#96A59B] leading-relaxed">
                  Are you sure you want to remove this track from your active tracks? Your mastered
                  topics and quiz progress will still be saved.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConfirmRemovePath(null)}
                aria-label="Close dialog"
                className="p-1.5 rounded-lg text-[#526056] dark:text-[#96A59B] hover:bg-[#F3F6F4] dark:hover:bg-[#1B241F] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmRemovePath(null)}
                className="min-h-[40px] px-4 py-2 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] text-xs font-medium text-[#141A16] dark:text-[#E6ECE8] hover:border-[#15803D] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  togglePathEnrollment(confirmRemovePath.id);
                  setConfirmRemovePath(null);
                }}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-[#BE123C] hover:bg-rose-700 text-white text-xs font-medium transition-colors cursor-pointer"
              >
                Remove Track
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
