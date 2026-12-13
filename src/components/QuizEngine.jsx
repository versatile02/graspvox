import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  RefreshCw,
  Plus,
  Loader2,
  Languages,
  Trophy,
  AlertCircle,
} from 'lucide-react';
import { fisherYatesShuffle } from '../utils/shuffle.js';
import {
  generateSkillQuizzes,
  translateTextToHinglish,
  MISSING_KEY_MESSAGE,
} from '../services/gemini.js';

export function QuizEngine({
  skill,
  languageMode,
  onRecordQuizResult,
  onAppendQuizzes,
  onCacheQuizHinglish,
  onNotify,
}) {
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const [difficulty, setDifficulty] = useState('Medium');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState('');
  const [translatingId, setTranslatingId] = useState(null);

  const shuffledQuizzes = useMemo(() => {
    const qs = fisherYatesShuffle(skill.quizzes || []);
    return qs.map((q) => ({
      ...q,
      shuffledOptions: fisherYatesShuffle(q.options || []),
    }));
  }, [skill.id, skill.quizzes, shuffleSeed]);

  const answeredCount = Object.keys(answers).length;
  const totalCount = shuffledQuizzes.length;

  const scoreCount = useMemo(() => {
    return shuffledQuizzes.reduce(
      (acc, q) => (answers[q.id] === q.correctAnswer ? acc + 1 : acc),
      0
    );
  }, [shuffledQuizzes, answers]);

  const handleSelectOption = (quizId, opt) => {
    if (answers[quizId] !== undefined) return;
    const nextAnswers = { ...answers, [quizId]: opt };
    setAnswers(nextAnswers);

    if (Object.keys(nextAnswers).length === totalCount && totalCount > 0) {
      const finalScore = shuffledQuizzes.reduce(
        (acc, q) => (nextAnswers[q.id] === q.correctAnswer ? acc + 1 : acc),
        0
      );
      setSubmitted(true);
      onRecordQuizResult(skill.id, finalScore, totalCount);
    }
  };

  const handleRetry = () => {
    setAnswers({});
    setSubmitted(false);
    setShuffleSeed((s) => s + 1);
  };

  const handleGenerateAIQuiz = async () => {
    setGenerating(true);
    setGenError('');
    try {
      const topicTitles = (skill.topics || []).map((t) => t.title);
      const fresh = await generateSkillQuizzes(skill.name, topicTitles, difficulty, 5);
      if (fresh.length === 0) throw new Error('No valid questions returned. Retry.');
      onAppendQuizzes(skill.id, fresh);
      setAnswers({});
      setSubmitted(false);
      setShuffleSeed((s) => s + 1);
    } catch (err) {
      setGenError(err.message);
      if (err.message === MISSING_KEY_MESSAGE && onNotify) {
        onNotify(MISSING_KEY_MESSAGE);
      }
    } finally {
      setGenerating(false);
    }
  };

  const handleTranslateExplanation = async (quiz) => {
    if (quiz.explanationHinglish) return;
    setTranslatingId(quiz.id);
    try {
      const hinglish = await translateTextToHinglish(quiz.explanation);
      if (hinglish) onCacheQuizHinglish(skill.id, quiz.id, hinglish);
    } catch (err) {
      setGenError(err.message);
      if (err.message === MISSING_KEY_MESSAGE && onNotify) {
        onNotify(MISSING_KEY_MESSAGE);
      }
    } finally {
      setTranslatingId(null);
    }
  };

  const pct = totalCount ? Math.round((scoreCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold text-[#141A16] dark:text-[#E6ECE8] text-sm sm:text-base">
            Shuffled Assessment ({totalCount} Questions)
          </h3>
          <p className="text-xs text-[#526056] dark:text-[#96A59B] mt-0.5">
            Question order and options are Fisher-Yates shuffled on every attempt.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            disabled={generating}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D]"
          >
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Interview-Level">Interview-Level</option>
          </select>

          <button
            type="button"
            disabled={generating}
            onClick={handleGenerateAIQuiz}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#166534] disabled:opacity-50 text-white text-xs font-medium transition-colors cursor-pointer"
          >
            {generating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Plus className="w-3.5 h-3.5" />
            )}
            <span>{generating ? 'Generating...' : 'Generate AI Quiz'}</span>
          </button>

          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#0B0F0D] text-xs font-medium text-[#141A16] dark:text-[#E6ECE8] hover:border-[#15803D] transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Shuffled</span>
          </button>
        </div>
      </div>

      {genError && (
        <div className="rounded-lg p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-[#B45309] dark:text-amber-400 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{genError}</span>
        </div>
      )}

      {submitted && (
        <div
          className={`rounded-lg border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            pct >= 60
              ? 'bg-[#ECFDF5] dark:bg-[#112419] border-[#BBF7D0] dark:border-[#1E3A2B]'
              : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                pct >= 60
                  ? 'bg-white/80 text-[#15803D] dark:bg-[#1B241F] dark:text-[#34D399]'
                  : 'bg-amber-100 text-[#B45309] dark:bg-amber-900/50 dark:text-amber-400'
              }`}
            >
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-[#141A16] dark:text-[#E6ECE8] text-base">
                Score: {scoreCount} / {totalCount} ({pct}%)
              </h4>
              <p className="text-xs text-[#526056] dark:text-[#96A59B]">
                {pct >= 80
                  ? 'Strong accuracy — interview ready.'
                  : pct >= 60
                    ? 'Passing score — review missed explanations below.'
                    : 'Flagged for review (< 60%) on Dashboard — revisit Understand & Speak tabs.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-medium transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Shuffled</span>
          </button>
        </div>
      )}

      {totalCount === 0 ? (
        <div className="rounded-lg border border-dashed border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-8 text-center text-sm text-[#526056] dark:text-[#96A59B]">
          No quiz questions yet for {skill.name}. Click “Generate AI Quiz” above.
        </div>
      ) : (
        <div className="space-y-4">
          {shuffledQuizzes.map((q, idx) => {
            const selected = answers[q.id];
            const isAnswered = selected !== undefined;
            const isCorrect = selected === q.correctAnswer;
            const showHinglish = languageMode === 'hinglish';

            return (
              <div
                key={q.id}
                className="rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-5 space-y-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-[#141A16] dark:text-[#E6ECE8] text-[15px] leading-[1.6]">
                    <span className="text-[#15803D] dark:text-[#34D399] mr-2">
                      Q{idx + 1}.
                    </span>
                    {q.question}
                  </p>
                  {isAnswered && (
                    <span className="shrink-0">
                      {isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-[#15803D] dark:text-[#34D399]" />
                      ) : (
                        <XCircle className="w-5 h-5 text-[#BE123C] dark:text-rose-400" />
                      )}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {q.shuffledOptions.map((opt, optIdx) => {
                    const letter = String.fromCharCode(65 + optIdx);
                    const pickedThis = selected === opt;
                    const rightOpt = opt === q.correctAnswer;

                    let btnStyle =
                      'border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] text-[#141A16] dark:text-[#E6ECE8] hover:border-[#15803D]';
                    if (isAnswered) {
                      if (rightOpt) {
                        btnStyle =
                          'border-[#BBF7D0] dark:border-[#1E3A2B] bg-[#ECFDF5] dark:bg-[#112419] text-[#15803D] dark:text-[#34D399] font-medium';
                      } else if (pickedThis && !rightOpt) {
                        btnStyle =
                          'border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 text-[#BE123C] dark:text-rose-400';
                      } else {
                        btnStyle =
                          'border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] text-[#526056]/60 dark:text-[#96A59B]/60';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleSelectOption(q.id, opt)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-sm flex items-center gap-3 transition-colors ${
                          isAnswered ? 'cursor-default' : 'cursor-pointer'
                        } ${btnStyle}`}
                      >
                        <span className="w-6 h-6 shrink-0 rounded bg-white dark:bg-[#131916] border border-[#E4E9E5] dark:border-[#222C26] flex items-center justify-center text-xs font-semibold text-[#526056] dark:text-[#96A59B]">
                          {letter}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div className="rounded-lg bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] p-3.5 space-y-1.5 text-xs sm:text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#141A16] dark:text-[#E6ECE8]">
                        Explanation {showHinglish && q.explanationHinglish ? '(Hinglish)' : ''}
                      </span>
                      {!q.explanationHinglish && (
                        <button
                          type="button"
                          disabled={translatingId === q.id}
                          onClick={() => handleTranslateExplanation(q)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#15803D] dark:text-[#34D399] hover:underline cursor-pointer"
                        >
                          <Languages className="w-3.5 h-3.5" />
                          <span>
                            {translatingId === q.id ? 'Translating...' : 'Translate to Hinglish'}
                          </span>
                        </button>
                      )}
                    </div>
                    <p className="text-[#526056] dark:text-[#96A59B] leading-[1.65]">
                      {showHinglish && q.explanationHinglish
                        ? q.explanationHinglish
                        : q.explanation}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {!submitted && totalCount > 0 && (
        <div className="text-xs text-[#526056] dark:text-[#96A59B] text-right">
          Progress: {answeredCount} / {totalCount} answered
        </div>
      )}
    </div>
  );
}
