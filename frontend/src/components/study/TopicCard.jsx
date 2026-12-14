import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronUp,
  Mic,
  Lightbulb,
  Code2,
  HelpCircle,
  Play,
  Square,
  RotateCcw,
  Languages,
  MessageSquare,
  Loader2,
} from 'lucide-react';
import { CodeBlock } from '../ui/CodeBlock.jsx';
import { translateTopicHinglish } from '../../services/api.js';
import { inferCodeLanguage, renderFormattedText } from '../../utils/formatText.jsx';

const TAG_STYLES = {
  'Must-Know':
    'bg-rose-50 text-[#BE123C] border-rose-200 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-900',
  'High-Frequency':
    'bg-amber-50 text-[#B45309] border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900',
  'Frequently Asked':
    'bg-amber-50 text-[#B45309] border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900',
  'Tricky / Deep-Dive':
    'bg-[#F3F6F4] text-[#526056] border-[#E4E9E5] dark:bg-[#1B241F] dark:text-[#96A59B] dark:border-[#222C26]',
  Tricky:
    'bg-[#F3F6F4] text-[#526056] border-[#E4E9E5] dark:bg-[#1B241F] dark:text-[#96A59B] dark:border-[#222C26]',
};

export function TopicCard({
  topic,
  skillId,
  moduleLabel,
  stage = 'all',
  user,
  onRequireAuth,
  onToggleMastered,
  onSkillUpdated,
  onOpenTeacher,
  onTopicEngage,
  onNotify,
}) {
  const [localLang, setLocalLang] = useState('en');
  const [openFollowUps, setOpenFollowUps] = useState(false);
  const [showHinglishMeaning, setShowHinglishMeaning] = useState(false);
  const [rehearsing, setRehearsing] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [translating, setTranslating] = useState(false);
  const [translateErr, setTranslateErr] = useState('');

  useEffect(() => {
    setLocalLang('en');
    setShowHinglishMeaning(false);
    setTranslateErr('');
  }, [topic.id]);

  useEffect(() => {
    if (!rehearsing) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [rehearsing]);

  const handleSelectLanguage = async (target) => {
    setTranslateErr('');
    if (target === 'en') {
      setLocalLang('en');
      return;
    }

    // Already cached in PostgreSQL -> instant switch at $0 cost
    if (topic.conceptHinglish) {
      setLocalLang('hinglish');
      setShowHinglishMeaning(true);
      return;
    }

    if (!user) {
      onRequireAuth?.('Sign in to translate uncached topics into Hinglish and cache them.');
      return;
    }

    onTopicEngage?.(topic);
    setTranslating(true);
    try {
      const updatedSkill = await translateTopicHinglish({
        skillSlug: skillId,
        topicId: topic.id,
      });
      onSkillUpdated?.(updatedSkill);
      if (updatedSkill.cachedHit && onNotify) {
        onNotify('Loaded Hinglish translation from PostgreSQL cache.');
      }
      setLocalLang('hinglish');
      setShowHinglishMeaning(true);
    } catch (err) {
      setTranslateErr(err.message);
    } finally {
      setTranslating(false);
    }
  };

  const priorityLabel = topic.priority || topic.tag || 'Must-Know';
  const tagClass =
    TAG_STYLES[priorityLabel] ||
    'bg-[#F3F6F4] text-[#526056] border-[#E4E9E5] dark:bg-[#1B241F] dark:text-[#96A59B] dark:border-[#222C26]';

  const isHinglish = localLang === 'hinglish' && Boolean(topic.conceptHinglish);
  const showUnderstand = stage === 'understand' || stage === 'all';
  const showSpeak = stage === 'speak' || stage === 'all';
  const codeText = topic.codeSnippet || topic.code || '';
  const codeLang = topic.codeLanguage || inferCodeLanguage(skillId, codeText);

  const renderLangToggle = () => (
    <div
      className="inline-flex items-center p-0.5 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D]"
      role="group"
      aria-label="Topic explanation language"
    >
      <button
        type="button"
        disabled={translating}
        onClick={() => handleSelectLanguage('en')}
        className={`min-h-[32px] px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
          !isHinglish
            ? 'bg-white dark:bg-[#131916] text-[#141A16] dark:text-[#E6ECE8] shadow-2xs'
            : 'text-[#526056] dark:text-[#96A59B] hover:text-[#141A16] dark:hover:text-[#E6ECE8]'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        disabled={translating}
        onClick={() => handleSelectLanguage('hinglish')}
        className={`min-h-[32px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer disabled:opacity-60 ${
          isHinglish
            ? 'bg-[#ECFDF5] dark:bg-[#112419] text-[#15803D] dark:text-[#34D399]'
            : 'text-[#526056] dark:text-[#96A59B] hover:text-[#15803D] dark:hover:text-[#34D399]'
        }`}
      >
        {translating ? (
          <Loader2 className="w-3 h-3 animate-spin" />
        ) : (
          <Languages className="w-3 h-3" />
        )}
        <span>{translating ? 'Translating...' : 'Hinglish'}</span>
      </button>
    </div>
  );

  return (
    <article
      id={topic.id}
      className={`rounded-xl border transition-colors p-5 sm:p-7 bg-white dark:bg-[#131916] ${
        topic.mastered
          ? 'border-[#BBF7D0] dark:border-[#1E3A2B]'
          : 'border-[#E4E9E5] dark:border-[#222C26]'
      }`}
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#E4E9E5] dark:border-[#222C26]">
        <div className="space-y-2.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {topic.orderIndex && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-mono font-medium bg-[#F3F6F4] dark:bg-[#1B241F] text-[#526056] dark:text-[#96A59B] border border-[#E4E9E5] dark:border-[#222C26]">
                Step {topic.orderIndex}
              </span>
            )}
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${tagClass}`}
            >
              {priorityLabel}
            </span>
            {topic.difficulty && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-[#FAFBF9] dark:bg-[#0B0F0D] text-[#526056] dark:text-[#96A59B] border border-[#E4E9E5] dark:border-[#222C26]">
                {topic.difficulty}
              </span>
            )}
            {topic.roundType && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-[#FAFBF9] dark:bg-[#0B0F0D] text-[#15803D] dark:text-[#34D399] border border-[#E4E9E5] dark:border-[#222C26]">
                {topic.roundType}
              </span>
            )}
            {moduleLabel && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-[#F3F6F4] dark:bg-[#1B241F] text-[#526056] dark:text-[#96A59B]">
                {moduleLabel}
              </span>
            )}
          </div>

          <h3 className="text-lg sm:text-xl font-semibold text-[#141A16] dark:text-[#E6ECE8] tracking-tight leading-snug">
            {renderFormattedText(topic.title)}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpenTeacher && (
            <button
              type="button"
              onClick={() => {
                onTopicEngage?.(topic);
                onOpenTeacher(topic);
              }}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#0B0F0D] text-[#141A16] dark:text-[#E6ECE8] hover:border-[#15803D] hover:text-[#15803D] dark:hover:text-[#34D399] transition-colors cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Ask AI Teacher</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              onTopicEngage?.(topic);
              onToggleMastered(skillId, topic.id);
            }}
            className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              topic.mastered
                ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#15803D] dark:bg-[#112419] dark:border-[#1E3A2B] dark:text-[#34D399]'
                : 'bg-[#15803D] border-[#15803D] text-white hover:bg-[#166534] dark:bg-[#166534] dark:border-[#166534] dark:hover:bg-[#15803D]'
            }`}
          >
            {topic.mastered ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Mastered</span>
              </>
            ) : (
              <>
                <Circle className="w-3.5 h-3.5" />
                <span>Mark as Mastered</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* STAGE 1: UNDERSTAND */}
      {showUnderstand && (
        <>
          <div className="mt-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#526056] dark:text-[#96A59B]">
                <Lightbulb className="w-3.5 h-3.5 text-[#B45309] dark:text-amber-400" />
                Concept Explanation
              </h4>

              {renderLangToggle()}
            </div>

            <p className="text-[15px] leading-[1.7] text-[#141A16] dark:text-[#E6ECE8]">
              {renderFormattedText(isHinglish ? topic.conceptHinglish : topic.concept)}
            </p>

            {translateErr && (
              <p className="text-xs text-[#B45309] dark:text-amber-400">{translateErr}</p>
            )}
          </div>

          {codeText && (
            <div className="mt-6 space-y-2.5">
              <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#526056] dark:text-[#96A59B]">
                <Code2 className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399]" />
                Code / Architecture Snippet
              </h4>
              <CodeBlock code={codeText} language={codeLang} />
            </div>
          )}
        </>
      )}

      {/* STAGE 2: SPEAK */}
      {showSpeak && (
        <>
          <div className="mt-5 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] border-l-4 border-l-[#15803D] dark:border-l-[#34D399] bg-[#FAFBF9] dark:bg-[#0B0F0D] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#15803D] dark:text-[#34D399]">
                <Mic className="w-3.5 h-3.5" />
                Say This in the Interview (English • 45–60s)
              </h4>

              <div className="flex items-center gap-2 text-xs">
                <span
                  className={`font-mono px-2.5 py-1 rounded border ${
                    seconds > 60
                      ? 'bg-rose-50 border-rose-200 text-[#BE123C] dark:bg-rose-950/30 dark:border-rose-900 dark:text-rose-400'
                      : 'bg-white border-[#E4E9E5] text-[#526056] dark:bg-[#131916] dark:border-[#222C26] dark:text-[#96A59B]'
                  }`}
                >
                  {seconds}s / 60s
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onTopicEngage?.(topic);
                    setRehearsing((r) => !r);
                  }}
                  className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#15803D] hover:bg-[#166534] text-white text-xs font-medium transition-colors cursor-pointer"
                >
                  {rehearsing ? (
                    <>
                      <Square className="w-3 h-3" /> Pause
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3" /> Rehearse
                    </>
                  )}
                </button>
                {seconds > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setRehearsing(false);
                      setSeconds(0);
                    }}
                    className="p-2 rounded text-[#526056] dark:text-[#96A59B] hover:bg-[#E4E9E5] dark:hover:bg-[#222C26] cursor-pointer"
                    title="Reset timer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <p className="text-[15px] leading-[1.7] text-[#141A16] dark:text-[#E6ECE8] font-medium">
              “{renderFormattedText(topic.spokenScript)}”
            </p>

            <div className="pt-2.5 border-t border-[#E4E9E5] dark:border-[#222C26] space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {topic.spokenScriptHinglish ? (
                  <button
                    type="button"
                    onClick={() => setShowHinglishMeaning((v) => !v)}
                    className="min-h-[36px] inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D] dark:text-[#34D399] hover:underline cursor-pointer"
                  >
                    <Languages className="w-3.5 h-3.5" />
                    <span>
                      {showHinglishMeaning
                        ? 'Hide Hinglish meaning'
                        : 'Samajhne ke liye (Hinglish meaning)'}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={translating}
                    onClick={() => handleSelectLanguage('hinglish')}
                    className="min-h-[36px] inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D] dark:text-[#34D399] hover:underline cursor-pointer disabled:opacity-60"
                  >
                    {translating ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Languages className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {translating ? 'Translating...' : 'Samajhne ke liye (Hinglish meaning)'}
                    </span>
                  </button>
                )}

                {stage === 'speak' && topic.spokenScriptHinglish && renderLangToggle()}
              </div>

              {showHinglishMeaning && topic.spokenScriptHinglish && (
                <p className="text-xs sm:text-sm leading-[1.65] text-[#526056] dark:text-[#96A59B] bg-white dark:bg-[#131916] rounded-lg p-3 border border-[#E4E9E5] dark:border-[#222C26]">
                  {renderFormattedText(topic.spokenScriptHinglish)}
                </p>
              )}

              {translateErr && stage === 'speak' && (
                <p className="text-xs text-[#B45309] dark:text-amber-400">{translateErr}</p>
              )}
            </div>
          </div>

          {topic.crossQuestions?.length > 0 && (
            <div className="mt-4 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenFollowUps((o) => !o)}
                className="w-full min-h-[44px] flex items-center justify-between px-4 py-3 bg-[#FAFBF9] dark:bg-[#0B0F0D] hover:bg-[#F3F6F4] dark:hover:bg-[#1B241F] text-left transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#526056] dark:text-[#96A59B]">
                  <HelpCircle className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399]" />
                  Cross-Questions & Traps ({topic.crossQuestions.length})
                </span>
                {openFollowUps ? (
                  <ChevronUp className="w-4 h-4 text-[#526056]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#526056]" />
                )}
              </button>

              {openFollowUps && (
                <div className="divide-y divide-[#E4E9E5] dark:divide-[#222C26] bg-white dark:bg-[#131916]">
                  {topic.crossQuestions.map((item, idx) => (
                    <div key={idx} className="p-4 space-y-1.5">
                      <p className="text-sm font-semibold text-[#141A16] dark:text-[#E6ECE8]">
                        Q: {renderFormattedText(item.q)}
                      </p>
                      <p className="text-sm leading-[1.65] text-[#526056] dark:text-[#96A59B]">
                        <span className="font-semibold text-[#15803D] dark:text-[#34D399]">
                          Answer:{' '}
                        </span>
                        {renderFormattedText(
                          isHinglish && item.aHinglish ? item.aHinglish : item.a
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </article>
  );
}
