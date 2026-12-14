import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookMarked,
  CheckCircle2,
  Compass,
  Layers,
  PlayCircle,
  Plus,
} from 'lucide-react';
import { useGraspvox } from '../context/GraspvoxContext.jsx';
import { ConfirmRemoveTrackModal } from '../components/ui/ConfirmRemoveTrackModal.jsx';

export function MyLearningPage() {
  const { db, togglePathEnrollment, removeCustomSkillFromLearning, setToastMsg } = useGraspvox();
  const { careerPaths, skills, progress } = db;
  const [confirmRemovePath, setConfirmRemovePath] = useState(null);
  const [confirmRemoveSkill, setConfirmRemoveSkill] = useState(null);

  const skillMap = new Map(skills.map((s) => [s.id, s]));
  const activeIds = Array.isArray(progress.activePathIds) ? progress.activePathIds : [];
  const activePaths = careerPaths.filter((p) => activeIds.includes(p.id));
  const hiddenCustomIds = Array.isArray(progress.hiddenCustomSkillIds)
    ? progress.hiddenCustomSkillIds
    : [];
  const customSkills = skills.filter((s) => s.isCustom && !hiddenCustomIds.includes(s.id));

  const lastVisited = progress?.lastVisited;
  const resumeSkill = lastVisited?.skillSlug ? skillMap.get(lastVisited.skillSlug) : null;
  const resumeTopic =
    resumeSkill && lastVisited?.topicId
      ? (resumeSkill.topics || []).find((t) => t.id === lastVisited.topicId)
      : resumeSkill?.topics?.[0] || null;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#15803D] dark:text-[#34D399]">
            <BookMarked className="w-4 h-4" />
            <span>Personal Study Shelf</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141A16] dark:text-[#E6ECE8]">
            My Learning
          </h1>
          <p className="text-sm sm:text-base text-[#526056] dark:text-[#96A59B] max-w-2xl leading-[1.65]">
            Pick up your active career tracks and custom AI skill modules right where you left off.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            to="/paths"
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] text-xs font-medium text-[#141A16] dark:text-[#E6ECE8] hover:border-[#15803D] transition-colors"
          >
            <Compass className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399]" />
            <span>Browse Paths</span>
          </Link>
          <Link
            to="/custom-prep"
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-medium transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Custom AI Skill</span>
          </Link>
        </div>
      </header>

      {/* Continue Where You Left Off */}
      {resumeSkill && (
        <section>
          <Link
            to={`/skills/${resumeSkill.id}`}
            className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#BBF7D0] dark:border-[#1E3A2B] bg-[#ECFDF5]/60 dark:bg-[#112419]/60 p-5 hover:border-[#15803D] transition-colors"
          >
            <div className="flex items-start sm:items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-[#15803D] dark:bg-[#34D399] text-white dark:text-[#0B0F0D] flex items-center justify-center shrink-0">
                <PlayCircle className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#15803D] dark:text-[#34D399]">
                  Continue Learning
                </p>
                <p className="text-sm sm:text-base font-semibold text-[#141A16] dark:text-[#E6ECE8] truncate mt-0.5">
                  {resumeSkill.name}
                  {resumeTopic ? ` — ${resumeTopic.title.replace(/[`*]/g, '')}` : ''}
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] dark:text-[#34D399] shrink-0">
              <span>Resume</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </Link>
        </section>
      )}

      {/* Active Career Tracks */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base sm:text-lg font-semibold text-[#141A16] dark:text-[#E6ECE8]">
            Active Career Tracks ({activePaths.length})
          </h2>
          {activePaths.length > 0 && (
            <Link
              to="/paths"
              className="text-xs font-medium text-[#15803D] dark:text-[#34D399] hover:underline"
            >
              Add another track →
            </Link>
          )}
        </div>

        {activePaths.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-8 text-center space-y-4">
            <div className="w-11 h-11 mx-auto rounded-xl bg-[#ECFDF5] dark:bg-[#112419] border border-[#BBF7D0] dark:border-[#1E3A2B] flex items-center justify-center text-[#15803D] dark:text-[#34D399]">
              <Compass className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-[#141A16] dark:text-[#E6ECE8]">
                No active career tracks yet
              </h3>
              <p className="text-xs sm:text-sm text-[#526056] dark:text-[#96A59B] max-w-md mx-auto">
                Choose one or more structured roadmaps from Career Paths to organize your daily
                interview preparation.
              </p>
            </div>
            <Link
              to="/paths"
              className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-medium transition-colors"
            >
              <span>Explore Career Paths</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activePaths.map((path) => {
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

              const nextSkill =
                pathSkills.find((s) => (s.topics || []).some((t) => !t.mastered)) ||
                pathSkills[0] ||
                null;

              return (
                <div
                  key={path.id}
                  className="rounded-xl border border-[#BBF7D0] dark:border-[#1E3A2B] bg-white dark:bg-[#131916] p-5 flex flex-col justify-between gap-4 hover:border-[#15803D] transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#526056] dark:text-[#96A59B]">
                        {pathSkills.length} Skills • {totalTopics} Topics
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#ECFDF5] dark:bg-[#112419] text-[#15803D] dark:text-[#34D399] border border-[#BBF7D0] dark:border-[#1E3A2B]">
                        <CheckCircle2 className="w-3 h-3" />
                        Active
                      </span>
                    </div>

                    <Link to={`/paths/${path.id}`} className="block group">
                      <h3 className="text-lg font-semibold text-[#141A16] dark:text-[#E6ECE8] group-hover:text-[#15803D] dark:group-hover:text-[#34D399] transition-colors">
                        {path.name}
                      </h3>
                    </Link>

                    {nextSkill && (
                      <p className="text-xs text-[#526056] dark:text-[#96A59B] truncate">
                        Up next:{' '}
                        <Link
                          to={`/skills/${nextSkill.id}?path=${path.id}`}
                          className="font-medium text-[#141A16] dark:text-[#E6ECE8] hover:text-[#15803D] dark:hover:text-[#34D399] hover:underline"
                        >
                          {nextSkill.name}
                        </Link>
                      </p>
                    )}
                  </div>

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
                        onClick={() => setConfirmRemovePath(path)}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium text-[#526056] dark:text-[#96A59B] hover:text-[#BE123C] dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                      >
                        Stop Track
                      </button>

                      <Link
                        to={`/paths/${path.id}`}
                        className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-medium transition-colors"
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
        )}
      </section>

      {/* Custom Skill Modules */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base sm:text-lg font-semibold text-[#141A16] dark:text-[#E6ECE8]">
            Custom Skill Modules ({customSkills.length})
          </h2>
          <Link
            to="/custom-prep"
            className="text-xs font-medium text-[#15803D] dark:text-[#34D399] hover:underline"
          >
            + Generate new skill
          </Link>
        </div>

        {customSkills.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-7 text-center space-y-3">
            <div className="w-10 h-10 mx-auto rounded-xl bg-[#F3F6F4] dark:bg-[#1B241F] flex items-center justify-center text-[#526056] dark:text-[#96A59B]">
              <Layers className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-[#141A16] dark:text-[#E6ECE8]">
                No custom skill modules yet
              </h3>
              <p className="text-xs sm:text-sm text-[#526056] dark:text-[#96A59B] max-w-md mx-auto">
                Generate tailored 4-stage interview modules for niche topics like Docker, Kafka,
                Redis, or GraphQL.
              </p>
            </div>
            <Link
              to="/custom-prep"
              className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] hover:border-[#15803D] text-xs font-medium text-[#141A16] dark:text-[#E6ECE8] transition-colors"
            >
              <Plus className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399]" />
              <span>Create Custom Skill</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {customSkills.map((skill) => {
              const topics = skill.topics || [];
              const mastered = topics.filter((t) => t.mastered).length;
              const pct = topics.length ? Math.round((mastered / topics.length) * 100) : 0;
              const qStat = progress.quizHistory?.[skill.id];

              return (
                <div
                  key={skill.id}
                  className="rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-5 flex flex-col justify-between gap-4 hover:border-[#15803D] transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-[#F3F6F4] dark:bg-[#1B241F] text-[#526056] dark:text-[#96A59B]">
                        Custom Module
                      </span>
                      {qStat && (
                        <span className="text-[11px] font-semibold text-[#15803D] dark:text-[#34D399]">
                          Quiz {qStat.lastScorePct}%
                        </span>
                      )}
                    </div>

                    <Link to={`/skills/${skill.id}`} className="block group">
                      <h3 className="text-base font-semibold text-[#141A16] dark:text-[#E6ECE8] group-hover:text-[#15803D] dark:group-hover:text-[#34D399] transition-colors">
                        {skill.name}
                      </h3>
                    </Link>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-[#E4E9E5] dark:border-[#222C26]">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#526056] dark:text-[#96A59B]">
                          {mastered}/{topics.length} mastered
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
                        onClick={() => setConfirmRemoveSkill(skill)}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium text-[#526056] dark:text-[#96A59B] hover:text-[#BE123C] dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                      >
                        Remove
                      </button>

                      <Link
                        to={`/skills/${skill.id}`}
                        className="min-h-[38px] inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] dark:text-[#34D399] hover:underline"
                      >
                        <span>Study Module</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmRemoveTrackModal
        path={confirmRemovePath}
        onCancel={() => setConfirmRemovePath(null)}
        onConfirm={() => {
          togglePathEnrollment(confirmRemovePath.id);
          setConfirmRemovePath(null);
        }}
      />

      <ConfirmRemoveTrackModal
        path={confirmRemoveSkill}
        title={confirmRemoveSkill ? `Remove ${confirmRemoveSkill.name}?` : ''}
        description="This removes the module from your My Learning shelf while keeping your saved progress and the shared cache intact. You can bring it back anytime from Custom AI Prep."
        confirmLabel="Remove Module"
        onCancel={() => setConfirmRemoveSkill(null)}
        onConfirm={() => {
          const name = confirmRemoveSkill.name;
          removeCustomSkillFromLearning(confirmRemoveSkill.id);
          setConfirmRemoveSkill(null);
          setToastMsg(`Removed "${name}" from My Learning.`);
        }}
      />
    </div>
  );
}
