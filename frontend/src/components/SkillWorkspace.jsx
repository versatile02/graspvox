import { useMemo, useState } from 'react';
import {
  BookOpen,
  Mic,
  Terminal,
  CheckSquare,
  CheckCircle2,
  Circle,
  Lightbulb,
  Code2,
  ArrowUpDown,
  Filter,
} from 'lucide-react';
import { TopicCard } from './TopicCard.jsx';
import { CodeBlock } from './CodeBlock.jsx';
import { QuizEngine } from './QuizEngine.jsx';
import { inferCodeLanguage, renderFormattedText } from '../utils/formatText.jsx';

const TABS = [
  { id: 'understand', label: '1. Understand', icon: BookOpen },
  { id: 'speak', label: '2. Speak', icon: Mic },
  { id: 'practice', label: '3. Practice', icon: Terminal },
  { id: 'test', label: '4. Test', icon: CheckSquare },
];

const PRIORITY_RANK = {
  'Must-Know': 1,
  'High-Frequency': 2,
  'Frequently Asked': 2,
  'Tricky / Deep-Dive': 3,
  Tricky: 3,
};

export function SkillWorkspace({
  skill,
  quizHistory,
  languageMode,
  unmasteredOnly,
  mustKnowOnly,
  user,
  onRequireAuth,
  onToggleMastered,
  onTogglePracticeSolved,
  onSkillUpdated,
  onRecordQuizResult,
  onOpenTeacher,
  onNotify,
}) {
  const [activeTab, setActiveTab] = useState('understand');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [roundFilter, setRoundFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('chronological');

  const [openHints, setOpenHints] = useState({});
  const [openSolutions, setOpenSolutions] = useState({});

  const topics = skill.topics || [];
  const practiceList = skill.practice || [];
  const quizzes = skill.quizzes || [];

  const doneTopics = topics.filter((t) => t.mastered).length;
  const pct = topics.length ? Math.round((doneTopics / topics.length) * 100) : 0;

  const skillQuizAcc = quizHistory?.[skill.id]?.lastScorePct ?? null;
  const isWeakSkill = skillQuizAcc !== null && skillQuizAcc < 60;

  const effectivePriority = mustKnowOnly ? 'Must-Know' : priorityFilter;
  const effectiveStatus = unmasteredOnly ? 'Unmastered' : statusFilter;

  const filteredAndSortedTopics = useMemo(() => {
    const filtered = topics.filter((t) => {
      const p = t.priority || t.tag || 'Must-Know';
      const d = t.difficulty || 'Beginner';
      const r = t.roundType || 'Theory';

      if (effectivePriority !== 'All') {
        if (effectivePriority === 'High-Frequency') {
          if (p !== 'High-Frequency' && p !== 'Frequently Asked') return false;
        } else if (effectivePriority === 'Tricky / Deep-Dive') {
          if (p !== 'Tricky / Deep-Dive' && p !== 'Tricky') return false;
        } else if (p !== effectivePriority) {
          return false;
        }
      }

      if (difficultyFilter !== 'All' && d !== difficultyFilter) return false;
      if (roundFilter !== 'All' && r !== roundFilter) return false;

      if (effectiveStatus === 'Unmastered' && t.mastered) return false;
      if (effectiveStatus === 'Mastered' && !t.mastered) return false;
      if (effectiveStatus === 'Weak Areas') {
        const isWeakTopic = !t.mastered && (p === 'Must-Know' || isWeakSkill);
        if (!isWeakTopic) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'priority') {
        const rankA = PRIORITY_RANK[a.priority || a.tag] || 9;
        const rankB = PRIORITY_RANK[b.priority || b.tag] || 9;
        if (rankA !== rankB) return rankA - rankB;
      }
      return (a.orderIndex || 0) - (b.orderIndex || 0);
    });
  }, [
    topics,
    effectivePriority,
    difficultyFilter,
    roundFilter,
    effectiveStatus,
    sortBy,
    isWeakSkill,
  ]);

  const codeLang = inferCodeLanguage(skill.id);

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-bold text-[#141A16] dark:text-[#E6ECE8] tracking-tight">
                {skill.name}
              </h2>
              {skill.isCustom && (
                <span className="px-2 py-0.5 rounded-md text-[11px] font-medium border border-[#BBF7D0] dark:border-[#1E3A2B] bg-[#ECFDF5] dark:bg-[#112419] text-[#15803D] dark:text-[#34D399]">
                  Custom
                </span>
              )}
            </div>
            <p className="text-sm text-[#526056] dark:text-[#96A59B] mt-1 leading-[1.6]">
              {skill.description}
            </p>
          </div>

          <div className="text-left sm:text-right shrink-0">
            <span className="text-xl font-bold text-[#15803D] dark:text-[#34D399]">
              {pct}%
            </span>
            <p className="text-xs text-[#526056] dark:text-[#96A59B]">
              {doneTopics}/{topics.length} mastered • {practiceList.filter((p) => p.solved).length}/
              {practiceList.length} solved
            </p>
          </div>
        </div>

        <div className="mt-4 w-full h-1.5 rounded-full bg-[#F3F6F4] dark:bg-[#1B241F] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#15803D] dark:bg-[#34D399] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            const badge =
              tab.id === 'understand' || tab.id === 'speak'
                ? topics.length
                : tab.id === 'practice'
                  ? practiceList.length
                  : quizzes.length;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#15803D] border-[#15803D] text-white'
                    : 'bg-[#FAFBF9] dark:bg-[#0B0F0D] border-[#E4E9E5] dark:border-[#222C26] text-[#526056] dark:text-[#96A59B] hover:border-[#15803D] hover:text-[#15803D] dark:hover:text-[#34D399]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
                <span
                  className={`text-[11px] px-1.5 py-0.5 rounded ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-[#E4E9E5]/70 dark:bg-[#222C26] text-[#526056] dark:text-[#96A59B]'
                  }`}
                >
                  {badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Rich Filtering & Sorting Bar (Priority, Difficulty, Round Type, Status, Chronological vs Priority) */}
      {(activeTab === 'understand' || activeTab === 'speak') && (
        <div className="rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#526056] dark:text-[#96A59B] mr-1">
              <Filter className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399]" />
              Filter:
            </span>

            <select
              aria-label="Filter by Priority"
              value={effectivePriority}
              disabled={mustKnowOnly}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] disabled:opacity-60"
            >
              <option value="All">Priority: All</option>
              <option value="Must-Know">Must-Know Only</option>
              <option value="High-Frequency">High-Frequency</option>
              <option value="Tricky / Deep-Dive">Tricky / Deep-Dive</option>
            </select>

            <select
              aria-label="Filter by Difficulty"
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8]"
            >
              <option value="All">Difficulty: All</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            <select
              aria-label="Filter by Round Type"
              value={roundFilter}
              onChange={(e) => setRoundFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8]"
            >
              <option value="All">Round: All</option>
              <option value="Theory">Theory</option>
              <option value="Coding">Coding</option>
              <option value="System Design">System Design</option>
              <option value="Project Defense">Project Defense</option>
            </select>

            <select
              aria-label="Filter by Status"
              value={effectiveStatus}
              disabled={unmasteredOnly}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] disabled:opacity-60"
            >
              <option value="All">Status: All</option>
              <option value="Unmastered">Unmastered Only</option>
              <option value="Mastered">Mastered</option>
              <option value="Weak Areas">Weak Areas</option>
            </select>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#526056] dark:text-[#96A59B]" />
            <div className="grid grid-cols-2 p-0.5 rounded-lg bg-[#F3F6F4] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26]">
              <button
                type="button"
                onClick={() => setSortBy('chronological')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  sortBy === 'chronological'
                    ? 'bg-white dark:bg-[#131916] text-[#15803D] dark:text-[#34D399]'
                    : 'text-[#526056] dark:text-[#96A59B]'
                }`}
              >
                Chronological
              </button>
              <button
                type="button"
                onClick={() => setSortBy('priority')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  sortBy === 'priority'
                    ? 'bg-white dark:bg-[#131916] text-[#15803D] dark:text-[#34D399]'
                    : 'text-[#526056] dark:text-[#96A59B]'
                }`}
              >
                Must-Know First
              </button>
            </div>
          </div>
        </div>
      )}

      {(activeTab === 'understand' || activeTab === 'speak') && (
        <>
          {filteredAndSortedTopics.length === 0 ? (
            <div className="rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-8 text-center text-sm text-[#526056] dark:text-[#96A59B]">
              No topics match your active filters in this skill.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAndSortedTopics.map((topic) => (
                <TopicCard
                  key={topic.id}
                  topic={topic}
                  skillId={skill.id}
                  stage={activeTab}
                  languageMode={languageMode}
                  user={user}
                  onRequireAuth={onRequireAuth}
                  onToggleMastered={onToggleMastered}
                  onSkillUpdated={onSkillUpdated}
                  onOpenTeacher={onOpenTeacher}
                  onNotify={onNotify}
                />
              ))}
            </div>
          )}
        </>
      )}

      {activeTab === 'practice' && (
        <div className="space-y-4">
          {practiceList.length === 0 ? (
            <div className="rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-8 text-center text-sm text-[#526056] dark:text-[#96A59B]">
              No practice challenges added for this skill yet.
            </div>
          ) : (
            practiceList.map((p, idx) => {
              const hintOpen = Boolean(openHints[p.id]);
              const solOpen = Boolean(openSolutions[p.id]);
              const isHinglish = languageMode === 'hinglish';

              return (
                <div
                  key={p.id}
                  className={`rounded-lg border p-5 sm:p-6 space-y-4 bg-white dark:bg-[#131916] ${
                    p.solved
                      ? 'border-[#BBF7D0] dark:border-[#1E3A2B]'
                      : 'border-[#E4E9E5] dark:border-[#222C26]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#15803D] dark:text-[#34D399]">
                        Challenge {idx + 1} {p.difficulty ? `• ${p.difficulty}` : ''}
                      </span>
                      <h3 className="text-lg font-semibold text-[#141A16] dark:text-[#E6ECE8] mt-0.5">
                        {renderFormattedText(p.title)}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => onTogglePracticeSolved(skill.id, p.id)}
                      className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        p.solved
                          ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#15803D] dark:bg-[#112419] dark:border-[#1E3A2B] dark:text-[#34D399]'
                          : 'bg-[#15803D] border-[#15803D] text-white hover:bg-[#166534]'
                      }`}
                    >
                      {p.solved ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Solved</span>
                        </>
                      ) : (
                        <>
                          <Circle className="w-3.5 h-3.5" />
                          <span>Mark Solved</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-sm sm:text-[15px] leading-[1.65] text-[#141A16] dark:text-[#E6ECE8]">
                    {renderFormattedText(p.prompt)}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenHints((prev) => ({ ...prev, [p.id]: !prev[p.id] }))
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 text-[#B45309] dark:text-amber-400 cursor-pointer"
                    >
                      <Lightbulb className="w-3.5 h-3.5" />
                      <span>{hintOpen ? 'Hide Hint' : 'Show Approach Hint'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setOpenSolutions((prev) => ({ ...prev, [p.id]: !prev[p.id] }))
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] text-[#141A16] dark:text-[#E6ECE8] hover:border-[#15803D] transition-colors cursor-pointer"
                    >
                      <Code2 className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399]" />
                      <span>{solOpen ? 'Hide Solution' : 'Show Solution'}</span>
                    </button>
                  </div>

                  {hintOpen && (
                    <div className="rounded-lg p-3.5 bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-sm space-y-1.5">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#B45309] dark:text-amber-400">
                        Approach Hint {isHinglish && p.hintHinglish ? '(Hinglish)' : ''}
                      </span>
                      <p className="text-[#526056] dark:text-[#96A59B] leading-[1.65]">
                        {renderFormattedText(isHinglish && p.hintHinglish ? p.hintHinglish : p.hint)}
                      </p>
                    </div>
                  )}

                  {solOpen && <CodeBlock code={p.solution} language={codeLang} />}
                </div>
              );
            })
          )}
        </div>
      )}

      {activeTab === 'test' && (
        <QuizEngine
          skill={skill}
          languageMode={languageMode}
          user={user}
          onRequireAuth={onRequireAuth}
          onRecordQuizResult={onRecordQuizResult}
          onSkillUpdated={onSkillUpdated}
          onNotify={onNotify}
        />
      )}
    </div>
  );
}
