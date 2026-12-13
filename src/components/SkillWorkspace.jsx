import { useState } from 'react';
import {
  BookOpen,
  Mic,
  Terminal,
  CheckSquare,
  Plus,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Circle,
  Lightbulb,
  Code2,
  Languages,
} from 'lucide-react';
import { TopicCard } from './TopicCard.jsx';
import { CodeBlock } from './CodeBlock.jsx';
import { QuizEngine } from './QuizEngine.jsx';
import { ModuleSkeleton } from './ModuleSkeleton.jsx';
import {
  generateSkillModule,
  translateTextToHinglish,
  MISSING_KEY_MESSAGE,
} from '../services/gemini.js';

const TABS = [
  { id: 'understand', label: '1. Understand', icon: BookOpen },
  { id: 'speak', label: '2. Speak', icon: Mic },
  { id: 'practice', label: '3. Practice', icon: Terminal },
  { id: 'test', label: '4. Test', icon: CheckSquare },
];

export function SkillWorkspace({
  skill,
  languageMode,
  unmasteredOnly,
  mustKnowOnly,
  onToggleMastered,
  onTogglePracticeSolved,
  onPopulateSkill,
  onCacheTopicHinglish,
  onCachePracticeHinglish,
  onRecordQuizResult,
  onAppendQuizzes,
  onCacheQuizHinglish,
  onOpenTeacher,
  onNotify,
}) {
  const [activeTab, setActiveTab] = useState('understand');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState('');

  const [openHints, setOpenHints] = useState({});
  const [openSolutions, setOpenSolutions] = useState({});
  const [translatingPracticeId, setTranslatingPracticeId] = useState(null);

  const topics = skill.topics || [];
  const practiceList = skill.practice || [];
  const quizzes = skill.quizzes || [];

  const doneTopics = topics.filter((t) => t.mastered).length;
  const pct = topics.length ? Math.round((doneTopics / topics.length) * 100) : 0;

  const filteredTopics = topics.filter((t) => {
    if (unmasteredOnly && t.mastered) return false;
    if (mustKnowOnly && t.tag !== 'Must-Know') return false;
    return true;
  });

  const handleGenerateModule = async () => {
    setGenerating(true);
    setGenError('');
    try {
      const data = await generateSkillModule(skill.name, skill.description);
      onPopulateSkill(skill.id, data);
    } catch (err) {
      setGenError(err.message);
      if (err.message === MISSING_KEY_MESSAGE && onNotify) {
        onNotify(MISSING_KEY_MESSAGE);
      }
    } finally {
      setGenerating(false);
    }
  };

  const handleTranslatePracticeHint = async (p) => {
    if (p.hintHinglish) return;
    setTranslatingPracticeId(p.id);
    try {
      const h = await translateTextToHinglish(p.hint);
      if (h) onCachePracticeHinglish(skill.id, p.id, h);
    } catch (err) {
      setGenError(err.message);
      if (err.message === MISSING_KEY_MESSAGE && onNotify) {
        onNotify(MISSING_KEY_MESSAGE);
      }
    } finally {
      setTranslatingPracticeId(null);
    }
  };

  if (topics.length === 0) {
    if (generating) {
      return <ModuleSkeleton label={`Generating 4-stage module for ${skill.name}...`} />;
    }

    return (
      <div className="rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-8 text-center space-y-4">
        <div className="w-11 h-11 mx-auto rounded-lg bg-[#ECFDF5] dark:bg-[#112419] border border-[#BBF7D0] dark:border-[#1E3A2B] text-[#15803D] dark:text-[#34D399] flex items-center justify-center">
          <BookOpen className="w-5 h-5" />
        </div>
        <div className="max-w-lg mx-auto space-y-1.5">
          <h2 className="text-xl font-semibold text-[#141A16] dark:text-[#E6ECE8]">
            {skill.name}
          </h2>
          <p className="text-sm text-[#526056] dark:text-[#96A59B] leading-[1.65]">
            {skill.description}
          </p>
          <p className="text-xs text-[#526056] dark:text-[#96A59B] pt-1">
            Generate a complete 4-stage module (Concepts with Hinglish, Spoken Scripts,
            Hands-On Practice, and Shuffled Quizzes) on demand.
          </p>
        </div>

        {genError && (
          <div className="max-w-md mx-auto rounded-lg p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-[#B45309] dark:text-amber-400 flex items-center justify-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{genError}</span>
          </div>
        )}

        <button
          type="button"
          disabled={generating}
          onClick={handleGenerateModule}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] disabled:opacity-50 text-white text-sm font-medium transition-colors cursor-pointer"
        >
          {generating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Generating Module...</span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" />
              <span>Generate {skill.name} Module</span>
            </>
          )}
        </button>
      </div>
    );
  }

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
              {doneTopics}/{topics.length} mastered • {practiceList.filter((p) => p.solved).length}/{practiceList.length} solved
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

      {(activeTab === 'understand' || activeTab === 'speak') && (
        <>
          {filteredTopics.length === 0 ? (
            <div className="rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-8 text-center text-sm text-[#526056] dark:text-[#96A59B]">
              No topics match your active filters in this skill.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTopics.map((topic) => (
                <TopicCard
                  key={topic.id}
                  topic={topic}
                  skillId={skill.id}
                  stage={activeTab}
                  languageMode={languageMode}
                  onToggleMastered={onToggleMastered}
                  onCacheTopicHinglish={onCacheTopicHinglish}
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
                        Challenge {idx + 1}
                      </span>
                      <h3 className="text-lg font-semibold text-[#141A16] dark:text-[#E6ECE8] mt-0.5">
                        {p.title}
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
                    {p.prompt}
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
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#B45309] dark:text-amber-400">
                          Approach Hint {isHinglish && p.hintHinglish ? '(Hinglish)' : ''}
                        </span>
                        {!p.hintHinglish && (
                          <button
                            type="button"
                            disabled={translatingPracticeId === p.id}
                            onClick={() => handleTranslatePracticeHint(p)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#15803D] dark:text-[#34D399] hover:underline cursor-pointer"
                          >
                            <Languages className="w-3.5 h-3.5" />
                            <span>
                              {translatingPracticeId === p.id
                                ? 'Translating...'
                                : 'Translate to Hinglish'}
                            </span>
                          </button>
                        )}
                      </div>
                      <p className="text-[#526056] dark:text-[#96A59B] leading-[1.65]">
                        {isHinglish && p.hintHinglish ? p.hintHinglish : p.hint}
                      </p>
                    </div>
                  )}

                  {solOpen && (
                    <CodeBlock
                      code={p.solution}
                      language={skill.id === 'sql-dbms' ? 'sql' : 'java'}
                    />
                  )}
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
          onRecordQuizResult={onRecordQuizResult}
          onAppendQuizzes={onAppendQuizzes}
          onCacheQuizHinglish={onCacheQuizHinglish}
          onNotify={onNotify}
        />
      )}
    </div>
  );
}
