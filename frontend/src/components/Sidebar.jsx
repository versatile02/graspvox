import {
  LayoutDashboard,
  Timer,
  X,
  Plus,
  Compass,
  Layers,
  BookOpen,
} from 'lucide-react';
import { GraspvoxLogo } from './GraspvoxLogo.jsx';

export function Sidebar({
  db,
  activeView,
  onSelectView,
  onChangeMode,
  onSelectPath,
  onOpenCustomSkillModal,
  mobileOpen,
  onCloseMobile,
}) {
  const { careerPaths, skills, progress } = db;
  const activePath =
    careerPaths.find((p) => p.id === progress.activePathId) || careerPaths[0];

  const pathSkills = (activePath?.skillIds || [])
    .map((id) => skills.find((s) => s.id === id))
    .filter(Boolean);

  const customSkills = skills.filter((s) => s.isCustom);

  const allTopics = skills.flatMap((s) => s.topics || []);
  const masteredCount = allTopics.filter((t) => t.mastered).length;
  const overallPct = allTopics.length
    ? Math.round((masteredCount / allTopics.length) * 100)
    : 0;

  const displayedSkills =
    progress.activeMode === 'custom' ? customSkills : pathSkills;

  const navContent = (
    <div className="flex flex-col h-full bg-[#F3F6F4] dark:bg-[#131916] border-r border-[#E2E8E4] dark:border-[#222C26] w-72">
      {/* Brand Header */}
      <div className="px-5 py-4 border-b border-[#E2E8E4] dark:border-[#222C26] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <GraspvoxLogo className="w-8 h-8 shrink-0" />
          <div>
            <h1 className="font-bold text-sm tracking-tight text-[#141A16] dark:text-[#E6ECE8] leading-none">
              Graspvox
            </h1>
            <p className="text-[11px] text-[#526056] dark:text-[#96A59B] mt-1">
              Understand deeply. Speak clearly.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-[#526056] hover:bg-[#E4E9E5] dark:hover:bg-[#1B241F] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="px-4 py-3.5 border-b border-[#E2E8E4] dark:border-[#222C26] space-y-2.5">
        <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#E4E9E5]/60 dark:bg-[#0B0F0D] border border-[#E2E8E4] dark:border-[#222C26]">
          <button
            type="button"
            onClick={() => onChangeMode('path')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              progress.activeMode === 'path'
                ? 'bg-white dark:bg-[#131916] text-[#15803D] dark:text-[#34D399] border border-[#E4E9E5] dark:border-[#222C26]'
                : 'text-[#526056] dark:text-[#96A59B]'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Career Path</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeMode('custom')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              progress.activeMode === 'custom'
                ? 'bg-white dark:bg-[#131916] text-[#15803D] dark:text-[#34D399] border border-[#E4E9E5] dark:border-[#222C26]'
                : 'text-[#526056] dark:text-[#96A59B]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Custom ({customSkills.length})</span>
          </button>
        </div>

        {progress.activeMode === 'path' && (
          <select
            value={activePath.id}
            onChange={(e) => onSelectPath(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D]"
          >
            {careerPaths.map((p) => (
              <option key={p.id} value={p.id}>
                Track: {p.name}
              </option>
            ))}
          </select>
        )}

        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-[#526056] dark:text-[#96A59B]">
            Overall Readiness
          </span>
          <span className="font-semibold text-[#15803D] dark:text-[#34D399]">
            {overallPct}% ({masteredCount}/{allTopics.length})
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-[#E4E9E5] dark:bg-[#222C26] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#15803D] dark:bg-[#34D399] transition-all duration-300"
            style={{ width: `${overallPct}%` }}
          />
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        <button
          type="button"
          onClick={() => {
            onSelectView('dashboard');
            onCloseMobile();
          }}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
            activeView === 'dashboard'
              ? 'bg-[#15803D] text-white'
              : 'text-[#526056] dark:text-[#96A59B] hover:bg-[#E4E9E5]/70 dark:hover:bg-[#1B241F] hover:text-[#141A16]'
          }`}
        >
          <LayoutDashboard className="w-4 h-4 shrink-0" />
          <span>Tracker Dashboard</span>
        </button>

        <div className="pt-3 pb-1 px-3 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#526056]/80 dark:text-[#96A59B]/70">
            {progress.activeMode === 'custom' ? 'Custom Skills' : 'Path Roadmap'}
          </span>
          <button
            type="button"
            onClick={() => {
              onOpenCustomSkillModal();
              onCloseMobile();
            }}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#15803D] dark:text-[#34D399] hover:underline cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>Add Skill</span>
          </button>
        </div>

        {displayedSkills.length === 0 ? (
          <div className="mx-2 p-3 rounded-lg border border-dashed border-[#E2E8E4] dark:border-[#222C26] bg-white/70 dark:bg-[#0B0F0D]/50 text-center space-y-2">
            <p className="text-xs text-[#526056] dark:text-[#96A59B]">
              No custom skills generated yet.
            </p>
            <button
              type="button"
              onClick={() => {
                onOpenCustomSkillModal();
                onCloseMobile();
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-medium cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Prep Any Skill</span>
            </button>
          </div>
        ) : (
          displayedSkills.map((skill, idx) => {
            const topics = skill.topics || [];
            const done = topics.filter((t) => t.mastered).length;
            const total = topics.length;
            const pct = total ? Math.round((done / total) * 100) : 0;
            const active = activeView === skill.id;

            return (
              <button
                key={skill.id}
                type="button"
                onClick={() => {
                  onSelectView(skill.id);
                  onCloseMobile();
                }}
                className={`w-full text-left px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#ECFDF5] dark:bg-[#112419] text-[#15803D] dark:text-[#34D399] border border-[#BBF7D0] dark:border-[#1E3A2B]'
                    : 'text-[#526056] dark:text-[#96A59B] hover:bg-[#E4E9E5]/70 dark:hover:bg-[#1B241F] hover:text-[#141A16] border border-transparent'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm font-medium truncate">
                    {progress.activeMode === 'path' ? (
                      <span
                        className={`w-5 h-5 rounded text-[10px] font-semibold flex items-center justify-center shrink-0 ${
                          active
                            ? 'bg-[#15803D] text-white'
                            : 'bg-[#E4E9E5] dark:bg-[#222C26] text-[#526056] dark:text-[#96A59B]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                    ) : (
                      <BookOpen className="w-4 h-4 shrink-0" />
                    )}
                    <span className="truncate">{skill.name}</span>
                  </span>
                  <span
                    className={`text-[11px] font-mono shrink-0 ${
                      total === 0
                        ? 'text-[#B45309] dark:text-amber-400'
                        : active
                          ? 'text-[#15803D] dark:text-[#34D399]'
                          : 'text-[#526056] dark:text-[#96A59B]'
                    }`}
                  >
                    {total === 0 ? 'Gen' : `${done}/${total}`}
                  </span>
                </div>
                {total > 0 && (
                  <div className="mt-1.5 w-full h-1 rounded-full overflow-hidden bg-[#E4E9E5] dark:bg-[#222C26]">
                    <div
                      className="h-full rounded-full bg-[#15803D] dark:bg-[#34D399] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                )}
              </button>
            );
          })
        )}

        {progress.activeMode === 'path' && customSkills.length > 0 && (
          <>
            <div className="pt-3 pb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#526056]/80 dark:text-[#96A59B]/70">
              Your Custom Skills
            </div>
            {customSkills.map((skill) => {
              const active = activeView === skill.id;
              const done = skill.topics.filter((t) => t.mastered).length;
              return (
                <button
                  key={skill.id}
                  type="button"
                  onClick={() => {
                    onSelectView(skill.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#ECFDF5] dark:bg-[#112419] text-[#15803D] dark:text-[#34D399] border border-[#BBF7D0] dark:border-[#1E3A2B]'
                      : 'text-[#526056] dark:text-[#96A59B] hover:bg-[#E4E9E5]/70 dark:hover:bg-[#1B241F]'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Layers className="w-3.5 h-3.5 shrink-0 text-[#15803D] dark:text-[#34D399]" />
                    <span className="truncate">{skill.name}</span>
                  </span>
                  <span className="text-[11px] font-mono">
                    {done}/{skill.topics.length}
                  </span>
                </button>
              );
            })}
          </>
        )}

        <div className="pt-3 pb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#526056]/80 dark:text-[#96A59B]/70">
          Live Practice
        </div>

        <button
          type="button"
          onClick={() => {
            onSelectView('simulator');
            onCloseMobile();
          }}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium border transition-colors cursor-pointer ${
            activeView === 'simulator'
              ? 'bg-[#15803D] border-[#15803D] text-white'
              : 'bg-white dark:bg-[#0B0F0D] border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] hover:border-[#15803D]'
          }`}
        >
          <span className="flex items-center gap-2">
            <Timer className="w-4 h-4 shrink-0" />
            <span>30-Min Simulator</span>
          </span>
          <span
            className={`text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded ${
              activeView === 'simulator'
                ? 'bg-white/20 text-white'
                : 'bg-[#ECFDF5] dark:bg-[#112419] text-[#15803D] dark:text-[#34D399]'
            }`}
          >
            Mock
          </span>
        </button>
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0 h-screen sticky top-0">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{navContent}</div>
        </div>
      )}
    </>
  );
}
