import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Eye,
  HelpCircle,
  Mic,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  SkipForward,
  Timer,
} from 'lucide-react';
import { useGraspvox } from '../context/GraspvoxContext.jsx';
import { CodeBlock } from '../components/ui/CodeBlock.jsx';
import { fisherYatesShuffle } from '../utils/shuffle.js';
import { inferCodeLanguage, renderFormattedText } from '../utils/formatText.jsx';

function formatTime(totalSec) {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function SimulatorPage() {
  const { db, languageMode, toggleMastered } = useGraspvox();

  const populatedSkills = useMemo(
    () => db.skills.filter((s) => (s.topics || []).length > 0),
    [db.skills]
  );

  const [selectedSkills, setSelectedSkills] = useState(() =>
    populatedSkills.slice(0, 5).map((s) => s.id)
  );
  const [questionCount, setQuestionCount] = useState(10);
  const [started, setStarted] = useState(false);
  const [deck, setDeck] = useState([]);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [selfGrades, setSelfGrades] = useState({});
  const [remainingSeconds, setRemainingSeconds] = useState(30 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!started || !running) return;
    const id = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [started, running]);

  const toggleSkill = (id) => {
    setSelectedSkills((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const startSession = () => {
    const activeIds =
      selectedSkills.length > 0 ? selectedSkills : populatedSkills.map((s) => s.id);
    const pool = populatedSkills
      .filter((s) => activeIds.includes(s.id))
      .flatMap((s) =>
        (s.topics || []).map((t) => ({
          ...t,
          skillId: s.id,
          skillName: s.name,
        }))
      );

    const shuffled = fisherYatesShuffle(pool).slice(0, Math.min(questionCount, pool.length));
    setDeck(shuffled);
    setIndex(0);
    setRevealed(false);
    setSelfGrades({});
    setRemainingSeconds(30 * 60);
    setRunning(true);
    setStarted(true);
  };

  if (!started) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          to="/paths"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D] dark:text-[#34D399] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Career Paths</span>
        </Link>

        <div className="rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-6 sm:p-7 space-y-6">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#ECFDF5] dark:bg-[#112419] border border-[#BBF7D0] dark:border-[#1E3A2B] flex items-center justify-center text-[#15803D] dark:text-[#34D399] shrink-0">
              <Timer className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#141A16] dark:text-[#E6ECE8]">
                30-Min Interview Simulator
              </h1>
              <p className="text-sm text-[#526056] dark:text-[#96A59B] mt-1 leading-[1.6]">
                Rehearse randomized interview prompts under a 30-minute timer. Speak your answer out
                loud before revealing the script and self-grading.
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#526056] dark:text-[#96A59B]">
              1. Skills Included
            </label>
            <div className="flex flex-wrap gap-2">
              {populatedSkills.map((s) => {
                const active = selectedSkills.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleSkill(s.id)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#15803D] dark:bg-[#112419] dark:border-[#1E3A2B] dark:text-[#34D399]'
                        : 'bg-[#FAFBF9] dark:bg-[#0B0F0D] border-[#E4E9E5] dark:border-[#222C26] text-[#526056] dark:text-[#96A59B]'
                    }`}
                  >
                    {s.name} ({s.topics.length})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#526056] dark:text-[#96A59B]">
              2. Prompt Count
            </label>
            <div className="flex flex-wrap gap-2">
              {[5, 10, 15, 20].map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setQuestionCount(count)}
                  className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    questionCount === count
                      ? 'bg-[#15803D] border-[#15803D] text-white'
                      : 'bg-[#FAFBF9] dark:bg-[#0B0F0D] border-[#E4E9E5] dark:border-[#222C26] text-[#526056] dark:text-[#96A59B]'
                  }`}
                >
                  {count} Questions
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={populatedSkills.length === 0}
            onClick={startSession}
            className="min-h-[48px] inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>Start Mock Interview</span>
          </button>
        </div>
      </div>
    );
  }

  const finished = index >= deck.length;
  const current = deck[index];
  const nailedCount = Object.values(selfGrades).filter((v) => v === 'nailed').length;
  const isHinglish = languageMode === 'hinglish';

  if (finished) {
    const pct = deck.length ? Math.round((nailedCount / deck.length) * 100) : 0;
    return (
      <div className="max-w-2xl mx-auto rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-8 text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-lg bg-[#ECFDF5] dark:bg-[#112419] border border-[#BBF7D0] dark:border-[#1E3A2B] flex items-center justify-center text-[#15803D] dark:text-[#34D399]">
          <Award className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-bold text-[#141A16] dark:text-[#E6ECE8]">
          Mock Session Complete
        </h2>
        <p className="text-sm text-[#526056] dark:text-[#96A59B]">
          You nailed <strong className="text-[#141A16] dark:text-[#E6ECE8]">{nailedCount}</strong>{' '}
          of <strong className="text-[#141A16] dark:text-[#E6ECE8]">{deck.length}</strong> prompts ({pct}%) with{' '}
          {formatTime(remainingSeconds)} remaining.
        </p>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={startSession}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-medium cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Run New Shuffled Round</span>
          </button>
          <button
            type="button"
            onClick={() => setStarted(false)}
            className="min-h-[44px] px-4 py-2 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] text-sm font-medium text-[#141A16] dark:text-[#E6ECE8] cursor-pointer"
          >
            Change Settings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-medium">
          <span className="text-[#141A16] dark:text-[#E6ECE8]">
            Question {index + 1} / {deck.length}
          </span>
          <span className="px-2 py-0.5 rounded bg-[#ECFDF5] dark:bg-[#112419] text-[#15803D] dark:text-[#34D399] text-xs">
            {current.skillName}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`font-mono text-xs sm:text-sm font-semibold px-3 py-1 rounded border ${
              remainingSeconds < 300
                ? 'bg-rose-50 border-rose-200 text-[#BE123C] dark:bg-rose-950/30 dark:border-rose-900 dark:text-rose-400'
                : 'bg-[#FAFBF9] border-[#E4E9E5] text-[#141A16] dark:bg-[#0B0F0D] dark:border-[#222C26] dark:text-[#E6ECE8]'
            }`}
          >
            {formatTime(remainingSeconds)}
          </span>
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-[#E4E9E5] dark:border-[#222C26] text-[#526056] dark:text-[#96A59B] cursor-pointer"
            title={running ? 'Pause timer' : 'Resume timer'}
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setStarted(false)}
            className="min-h-[40px] inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] text-xs font-medium text-[#526056] dark:text-[#96A59B] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Exit</span>
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-6 space-y-5">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#15803D] dark:text-[#34D399] mb-1.5">
            <Mic className="w-3.5 h-3.5" />
            Interviewer Asks — Answer Out Loud Now
          </p>
          <h2 className="text-xl font-semibold text-[#141A16] dark:text-[#E6ECE8]">
            {renderFormattedText(current.title)}
          </h2>
        </div>

        {!revealed ? (
          <div className="py-10 flex flex-col items-center justify-center text-center gap-4 border border-dashed border-[#E4E9E5] dark:border-[#222C26] rounded-lg bg-[#FAFBF9] dark:bg-[#0B0F0D] px-4">
            <p className="text-sm text-[#526056] dark:text-[#96A59B] max-w-md leading-[1.65]">
              Take 45–60 seconds to explain the concept cleanly in English before revealing.
            </p>
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>Reveal Ideal Spoken Script</span>
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="rounded-lg border border-[#E4E9E5] dark:border-[#222C26] border-l-4 border-l-[#15803D] dark:border-l-[#34D399] bg-[#FAFBF9] dark:bg-[#0B0F0D] p-4 space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#15803D] dark:text-[#34D399]">
                Ideal Spoken Script (English)
              </h3>
              <p className="text-[15px] leading-[1.7] text-[#141A16] dark:text-[#E6ECE8] font-medium">
                “{renderFormattedText(current.spokenScript)}”
              </p>
              {isHinglish && current.spokenScriptHinglish && (
                <p className="text-xs text-[#526056] dark:text-[#96A59B] pt-2 border-t border-[#E4E9E5] dark:border-[#222C26] leading-[1.65]">
                  <strong>Hinglish Samajh:</strong> {renderFormattedText(current.spokenScriptHinglish)}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#526056] dark:text-[#96A59B]">
                Key Intuition {isHinglish && current.conceptHinglish ? '(Hinglish)' : ''}
              </h3>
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
                <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#15803D] dark:text-[#34D399]">
                  <HelpCircle className="w-3.5 h-3.5" />
                  Likely Follow-Up Questions
                </h3>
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
                  onClick={() => {
                    setSelfGrades((g) => ({ ...g, [current.id]: 'review' }));
                    setRevealed(false);
                    setIndex((i) => i + 1);
                  }}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 text-[#B45309] dark:text-amber-400 cursor-pointer"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  <span>Needs Review</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelfGrades((g) => ({ ...g, [current.id]: 'nailed' }));
                    toggleMastered(current.skillId, current.id, true);
                    setRevealed(false);
                    setIndex((i) => i + 1);
                  }}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#15803D] hover:bg-[#166534] text-white cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Nailed It & Mastered</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
