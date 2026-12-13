import { useState } from 'react';
import { CheckCircle2, Circle, Lightbulb, Code2 } from 'lucide-react';
import { CodeBlock } from '../ui/CodeBlock.jsx';
import { inferCodeLanguage, renderFormattedText } from '../../utils/formatText.jsx';

export function PracticePanel({
  skill,
  languageMode,
  onTogglePracticeSolved,
}) {
  const [openHints, setOpenHints] = useState({});
  const [openSolutions, setOpenSolutions] = useState({});
  const practiceList = skill.practice || [];
  const isHinglish = languageMode === 'hinglish';

  if (practiceList.length === 0) {
    return (
      <div className="rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-8 text-center text-sm text-[#526056] dark:text-[#96A59B]">
        No practice challenges added for this skill yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {practiceList.map((p, idx) => {
        const hintOpen = Boolean(openHints[p.id]);
        const solOpen = Boolean(openSolutions[p.id]);
        const codeLang = inferCodeLanguage(skill.id, p.solution);

        return (
          <div
            key={p.id}
            className={`rounded-xl border p-5 sm:p-6 space-y-4 bg-white dark:bg-[#131916] ${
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
                <h3 className="text-lg font-semibold text-[#141A16] dark:text-[#E6ECE8] mt-1">
                  {renderFormattedText(p.title)}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => onTogglePracticeSolved(skill.id, p.id)}
                className={`shrink-0 min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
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

            <p className="text-[15px] leading-[1.7] text-[#141A16] dark:text-[#E6ECE8]">
              {renderFormattedText(p.prompt)}
            </p>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  setOpenHints((prev) => ({ ...prev, [p.id]: !prev[p.id] }))
                }
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 text-[#B45309] dark:text-amber-400 cursor-pointer"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>{hintOpen ? 'Hide Hint' : 'Show Approach Hint'}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setOpenSolutions((prev) => ({ ...prev, [p.id]: !prev[p.id] }))
                }
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] text-[#141A16] dark:text-[#E6ECE8] hover:border-[#15803D] transition-colors cursor-pointer"
              >
                <Code2 className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399]" />
                <span>{solOpen ? 'Hide Solution' : 'Show Solution'}</span>
              </button>
            </div>

            {hintOpen && (
              <div className="rounded-lg p-4 bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-sm space-y-1.5">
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
      })}
    </div>
  );
}
