import { useEffect, useMemo, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Eye,
  CheckCircle2,
  RefreshCw,
  SkipForward,
  Timer,
  Mic,
  Award,
  HelpCircle,
} from 'lucide-react';
import { CodeBlock } from './CodeBlock.jsx';
import { fisherYatesShuffle } from '../utils/shuffle.js';
import { inferCodeLanguage, renderFormattedText } from '../utils/formatText.jsx';

function formatTime(totalSec) {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function SimulatorMode({ skills, languageMode, onMarkMastered }) {
  const populatedSkills = useMemo(
    () => skills.filter((s) => (s.topics || []).length > 0),
    [skills]
  );

  const [selectedSkills, setSelectedSkills] = useState(() =>
    populatedSkills.map((s) => s.id)
  );
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [questionLimit, setQuestionLimit] = useState(10);

  const [sessionActive, setSessionActive] = useState(false);
  const [sessionFinished, setSessionFinished] = useState(false);
  const [deck, setDeck] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const [interviewLeftSec, setInterviewLeftSec] = useState(30 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [questionSec, setQuestionSec] = useState(0);
  const [results, setResults] = useState({ nailed: 0, practice: 0, skipped: 0 });

  useEffect(() => {
    setSelectedSkills((prev) => {
      const validIds = new Set(populatedSkills.map((s) => s.id));
      const kept = prev.filter((id) => validIds.has(id));
      const added = populatedSkills
        .filter((s) => !prev.includes(s.id))
        .map((s) => s.id);
      return [...kept, ...added];
    });
  }, [populatedSkills]);

  const eligiblePool = useMemo(() => {
    return populatedSkills
      .filter((s) => selectedSkills.includes(s.id))
      .flatMap((s) =>
        s.topics
          .filter((t) => {
            if (difficultyFilter === 'must-know' && t.tag !== 'Must-Know') return false;
            if (difficultyFilter === 'unmastered' && t.mastered) return false;
            return true;
          })
          .map((t) => ({ ...t, skillId: s.id, skillName: s.name }))
      );
  }, [populatedSkills, selectedSkills, difficultyFilter]);

  useEffect(() => {
    if (!sessionActive || sessionFinished || !timerRunning) return;
    const id = setInterval(() => {
      setInterviewLeftSec((prev) => (prev > 0 ? prev - 1 : 0));
      setQuestionSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [sessionActive, sessionFinished, timerRunning]);

  const toggleSkill = (id) => {
    setSelectedSkills((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const startSession = () => {
    if (eligiblePool.length === 0) return;
    const shuffled = fisherYatesShuffle(eligiblePool).slice(
      0,
      questionLimit === 'all' ? eligiblePool.length : questionLimit
    );
    setDeck(shuffled);
    setCurrentIndex(0);
    setRevealed(false);
    setInterviewLeftSec(30 * 60);
    setQuestionSec(0);
    setTimerRunning(true);
    setResults({ nailed: 0, practice: 0, skipped: 0 });
    setSessionFinished(false);
    setSessionActive(true);
  };

  const advanceCard = (outcome) => {
    const current = deck[currentIndex];
    if (outcome === 'nailed' && current) {
      onMarkMastered(current.skillId, current.id, true);
    }
    setResults((r) => ({ ...r, [outcome]: r[outcome] + 1 }));

    if (currentIndex + 1 >= deck.length) {
      setTimerRunning(false);
      setSessionFinished(true);
    } else {
      setCurrentIndex((i) => i + 1);
      setRevealed(false);
      setQuestionSec(0);
    }
  };

  if (!sessionActive) {
    return (
      <div className="rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-6 space-y-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium border border-[#BBF7D0] dark:border-[#1E3A2B] bg-[#ECFDF5] dark:bg-[#112419] text-[#15803D] dark:text-[#34D399]">
            <Timer className="w-3.5 h-3.5" />
            30-Minute Mock Interview Simulator
          </span>
          <h2 className="mt-3 text-2xl font-bold text-[#141A16] dark:text-[#E6ECE8] tracking-tight">
            Practice Speaking Under Time Pressure
          </h2>
          <p className="mt-1.5 text-sm leading-[1.65] text-[#526056] dark:text-[#96A59B]">
            Shuffles questions across all populated modules—including any custom skills.
            Speak out loud for 45–60s before revealing the ideal answer script.
          </p>
        </div>

        <div className="space-y-2.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#526056] dark:text-[#96A59B]">
            1. Select Skills to Include
          </label>
          <div className="flex flex-wrap gap-2">
            {populatedSkills.map((s) => {
              const active = selectedSkills.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => toggleSkill(s.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#15803D] border-[#15803D] text-white'
                      : 'bg-[#FAFBF9] dark:bg-[#0B0F0D] border-[#E4E9E5] dark:border-[#222C26] text-[#526056] dark:text-[#96A59B] hover:border-[#15803D]'
                  }`}
                >
                  {s.name} ({s.topics.length})
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#526056] dark:text-[#96A59B]">
              2. Question Filter
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: 'All Topics' },
                { id: 'must-know', label: 'Must-Know Only' },
                { id: 'unmastered', label: 'Unmastered Only' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDifficultyFilter(opt.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    difficultyFilter === opt.id
                      ? 'bg-[#15803D] border-[#15803D] text-white'
                      : 'bg-[#FAFBF9] dark:bg-[#0B0F0D] border-[#E4E9E5] dark:border-[#222C26] text-[#526056] dark:text-[#96A59B]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#526056] dark:text-[#96A59B]">
              3. Session Length
            </label>
            <div className="flex flex-wrap gap-2">
              {[5, 10, 15, 'all'].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setQuestionLimit(cnt)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    questionLimit === cnt
                      ? 'bg-[#15803D] border-[#15803D] text-white'
                      : 'bg-[#FAFBF9] dark:bg-[#0B0F0D] border-[#E4E9E5] dark:border-[#222C26] text-[#526056] dark:text-[#96A59B]'
                  }`}
                >
                  {cnt === 'all' ? `All (${eligiblePool.length})` : `${cnt} Questions`}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E9E5] dark:border-[#222C26]">
          <p className="text-sm text-[#526056] dark:text-[#96A59B]">
            Matching pool:{' '}
            <strong className="text-[#141A16] dark:text-[#E6ECE8]">
              {eligiblePool.length}
            </strong>{' '}
            questions ready
          </p>
          <button
            type="button"
            disabled={eligiblePool.length === 0}
            onClick={startSession}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] disabled:opacity-40 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>Start 30-Min Simulation</span>
          </button>
        </div>
      </div>
    );
  }

  if (sessionFinished) {
    const answered = results.nailed + results.practice;
    const scorePct = answered ? Math.round((results.nailed / answered) * 100) : 0;

    return (
      <div className="rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-6 sm:p-8 text-center space-y-6">
        <div className="w-12 h-12 mx-auto rounded-lg bg-[#ECFDF5] dark:bg-[#112419] border border-[#BBF7D0] dark:border-[#1E3A2B] text-[#15803D] dark:text-[#34D399] flex items-center justify-center">
          <Award className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[#141A16] dark:text-[#E6ECE8]">
            Simulation Complete
          </h2>
          <p className="mt-1 text-sm text-[#526056] dark:text-[#96A59B]">
            Time remaining on 30:00 clock: {formatTime(interviewLeftSec)}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
          <div className="rounded-lg bg-[#ECFDF5] dark:bg-[#112419] border border-[#BBF7D0] dark:border-[#1E3A2B] p-3">
            <div className="text-2xl font-bold text-[#15803D] dark:text-[#34D399]">
              {results.nailed}
            </div>
            <div className="text-xs text-[#526056] dark:text-[#96A59B]">Nailed It</div>
          </div>
          <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 p-3">
            <div className="text-2xl font-bold text-[#B45309] dark:text-amber-400">
              {results.practice}
            </div>
            <div className="text-xs text-[#526056] dark:text-[#96A59B]">Needs Practice</div>
          </div>
          <div className="rounded-lg bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] p-3">
            <div className="text-2xl font-bold text-[#526056] dark:text-[#96A59B]">
              {results.skipped}
            </div>
            <div className="text-xs text-[#526056] dark:text-[#96A59B]">Skipped</div>
          </div>
        </div>

        <p className="text-sm text-[#526056] dark:text-[#96A59B]">
          Confidence Score: <strong>{scorePct}%</strong> ({results.nailed} topics marked Mastered).
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={startSession}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Run Another Set</span>
          </button>
          <button
            type="button"
            onClick={() => setSessionActive(false)}
            className="px-4 py-2 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] text-sm font-medium text-[#141A16] dark:text-[#E6ECE8] hover:border-[#15803D] cursor-pointer"
          >
            Change Settings
          </button>
        </div>
      </div>
    );
  }

  const current = deck[currentIndex];
  const isHinglish = languageMode === 'hinglish';

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#ECFDF5] dark:bg-[#112419] text-[#15803D] dark:text-[#34D399]">
            Question {currentIndex + 1} / {deck.length}
          </span>
          <span className="text-xs text-[#526056] dark:text-[#96A59B]">
            {current.skillName} • {current.tag}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`font-mono text-xs px-2.5 py-1 rounded-md border ${
              questionSec > 60
                ? 'bg-rose-50 border-rose-200 text-[#BE123C] dark:bg-rose-950/30 dark:border-rose-900 dark:text-rose-400'
                : 'bg-[#FAFBF9] dark:bg-[#0B0F0D] border-[#E4E9E5] dark:border-[#222C26] text-[#526056] dark:text-[#96A59B]'
            }`}
          >
            Speak: {questionSec}s / 60s
          </span>

          <span className="font-mono text-sm font-semibold px-3 py-1 rounded-md bg-[#141A16] text-white dark:bg-[#0B0F0D] dark:border dark:border-[#222C26]">
            {formatTime(interviewLeftSec)}
          </span>

          <button
            type="button"
            onClick={() => setTimerRunning((r) => !r)}
            className="p-1.5 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] text-[#526056] dark:text-[#96A59B] hover:border-[#15803D] cursor-pointer"
          >
            {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setSessionActive(false)}
            className="p-1.5 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] text-[#526056] dark:text-[#96A59B] hover:border-[#15803D] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-6 space-y-5">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#15803D] dark:text-[#34D399] flex items-center gap-1.5">
            <Mic className="w-3.5 h-3.5" />
            Interviewer Asks — Answer Out Loud Now
          </p>
          <h3 className="text-xl font-semibold text-[#141A16] dark:text-[#E6ECE8]">
            {renderFormattedText(current.title)}
          </h3>
        </div>

        {!revealed ? (
          <div className="py-8 flex flex-col items-center justify-center text-center gap-4 border border-dashed border-[#E4E9E5] dark:border-[#222C26] rounded-lg bg-[#FAFBF9] dark:bg-[#0B0F0D] px-4">
            <p className="text-sm text-[#526056] dark:text-[#96A59B] max-w-md leading-[1.65]">
              Take 45–60 seconds to explain the concept cleanly in English before revealing.
            </p>
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>Reveal Ideal Spoken Script</span>
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="rounded-lg border border-[#E4E9E5] dark:border-[#222C26] border-l-4 border-l-[#15803D] dark:border-l-[#34D399] bg-[#FAFBF9] dark:bg-[#0B0F0D] p-4 space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#15803D] dark:text-[#34D399]">
                Ideal Spoken Script (English)
              </h4>
              <p className="text-[15px] leading-[1.65] text-[#141A16] dark:text-[#E6ECE8] font-medium">
                “{renderFormattedText(current.spokenScript)}”
              </p>
              {isHinglish && current.spokenScriptHinglish && (
                <p className="text-xs text-[#526056] dark:text-[#96A59B] pt-2 border-t border-[#E4E9E5] dark:border-[#222C26] leading-[1.65]">
                  <strong>Hinglish Samajh:</strong> {renderFormattedText(current.spokenScriptHinglish)}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#526056] dark:text-[#96A59B]">
                Key Intuition {isHinglish && current.conceptHinglish ? '(Hinglish)' : ''}
              </h4>
              <p className="text-sm leading-[1.65] text-[#526056] dark:text-[#96A59B]">
                {renderFormattedText(
                  isHinglish && current.conceptHinglish
                    ? current.conceptHinglish
                    : current.concept
                )}
              </p>
            </div>

            {current.codeSnippet && (
              <CodeBlock
                code={current.codeSnippet}
                language={
                  current.codeLanguage ||
                  inferCodeLanguage(current.skillId, current.codeSnippet)
                }
              />
            )}

            {current.crossQuestions?.length > 0 && (
              <div className="rounded-lg border border-[#E4E9E5] dark:border-[#222C26] p-4 space-y-2.5 bg-[#FAFBF9] dark:bg-[#0B0F0D]">
                <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#15803D] dark:text-[#34D399]">
                  <HelpCircle className="w-3.5 h-3.5" />
                  Likely Follow-Up Questions
                </h4>
                {current.crossQuestions.map((f, idx) => (
                  <div key={idx} className="text-sm space-y-0.5">
                    <p className="font-semibold text-[#141A16] dark:text-[#E6ECE8]">
                      Q: {renderFormattedText(f.q)}
                    </p>
                    <p className="text-[#526056] dark:text-[#96A59B] leading-[1.65]">
                      A: {renderFormattedText(isHinglish && f.aHinglish ? f.aHinglish : f.a)}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-[#E4E9E5] dark:border-[#222C26] flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#526056] dark:text-[#96A59B]">
                How did your spoken answer go?
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => advanceCard('skipped')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] text-xs font-medium text-[#526056] dark:text-[#96A59B] hover:border-[#15803D] cursor-pointer"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  Skip
                </button>
                <button
                  type="button"
                  onClick={() => advanceCard('practice')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-[#B45309] dark:text-amber-400 text-xs font-medium cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Needs Practice
                </button>
                <button
                  type="button"
                  onClick={() => advanceCard('nailed')}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-medium transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Nailed It (Mark Mastered)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
