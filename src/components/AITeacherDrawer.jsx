import { useState } from 'react';
import {
  X,
  MessageSquare,
  Send,
  Loader2,
  Languages,
  Lightbulb,
  Scissors,
  BookOpen,
  AlertCircle,
} from 'lucide-react';
import { askAITeacher, MISSING_KEY_MESSAGE } from '../services/gemini.js';

const QUICK_ACTIONS = [
  { id: 'beginner', label: 'Beginner Explanation', icon: BookOpen },
  { id: 'hinglish', label: 'Explain in Hinglish', icon: Languages },
  { id: 'analogy', label: 'Real-World Analogy', icon: Lightbulb },
  { id: 'shorten', label: 'Shorten Script', icon: Scissors },
];

function renderFormattedText(text) {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-[#141A16] dark:text-[#E6ECE8]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded bg-[#E4E9E5]/70 dark:bg-[#222C26] text-[#15803D] dark:text-[#34D399] font-mono text-[12px]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={i} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export function AITeacherDrawer({ topic, languageMode, onClose, onNotify }) {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!topic) return null;

  const runPrompt = async (mode, customText = '') => {
    const userLabel =
      mode === 'custom'
        ? customText
        : QUICK_ACTIONS.find((a) => a.id === mode)?.label || mode;

    setMessages((prev) => [...prev, { role: 'user', text: userLabel }]);
    setLoading(true);
    setError('');
    try {
      const reply = await askAITeacher({
        topic,
        mode,
        customQuestion: customText,
        languageMode,
      });
      setMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
    } catch (err) {
      setError(err.message);
      if (err.message === MISSING_KEY_MESSAGE && onNotify) {
        onNotify(MISSING_KEY_MESSAGE);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
      <div className="w-full max-w-md h-full bg-white dark:bg-[#131916] border-l border-[#E4E9E5] dark:border-[#222C26] flex flex-col">
        <div className="px-5 py-4 border-b border-[#E4E9E5] dark:border-[#222C26] flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-[#15803D] dark:text-[#34D399] text-xs font-semibold uppercase tracking-wider">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>AI Teacher • {languageMode === 'hinglish' ? 'Hinglish' : 'English'}</span>
            </div>
            <h3 className="font-semibold text-[#141A16] dark:text-[#E6ECE8] text-sm mt-1">
              {topic.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#526056] dark:text-[#96A59B] hover:bg-[#F3F6F4] dark:hover:bg-[#1B241F] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 border-b border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#526056] dark:text-[#96A59B]">
            Quick Coaching Prompts
          </p>
          <div className="grid grid-cols-2 gap-2">
            {QUICK_ACTIONS.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.id}
                  type="button"
                  disabled={loading}
                  onClick={() => runPrompt(action.id)}
                  className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] text-[#141A16] dark:text-[#E6ECE8] hover:border-[#15803D] hover:text-[#15803D] dark:hover:text-[#34D399] text-left transition-colors cursor-pointer"
                >
                  <Icon className="w-3.5 h-3.5 shrink-0 text-[#15803D] dark:text-[#34D399]" />
                  <span className="truncate">{action.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 && (
            <div className="text-center py-10 px-4 text-xs text-[#526056] dark:text-[#96A59B] space-y-1">
              <MessageSquare className="w-7 h-7 mx-auto text-[#526056]/50 mb-2" />
              <p className="font-medium text-[#141A16] dark:text-[#E6ECE8]">
                Ask anything about this topic
              </p>
              <p>Tap a quick prompt above or type your own follow-up question.</p>
            </div>
          )}

          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`rounded-lg p-3.5 text-sm leading-[1.65] whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'ml-8 bg-[#15803D] text-white font-medium'
                  : 'mr-4 bg-[#FAFBF9] dark:bg-[#0B0F0D] text-[#141A16] dark:text-[#E6ECE8] border border-[#E4E9E5] dark:border-[#222C26]'
              }`}
            >
              {m.role === 'assistant' ? renderFormattedText(m.text) : m.text}
            </div>
          ))}

          {loading && (
            <div className="mr-4 rounded-lg p-3.5 bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-xs text-[#526056] dark:text-[#96A59B] flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#15803D] dark:text-[#34D399]" />
              <span>Thinking...</span>
            </div>
          )}

          {error && (
            <div className="rounded-lg p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-[#B45309] dark:text-amber-400 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!question.trim() || loading) return;
            const q = question.trim();
            setQuestion('');
            runPrompt('custom', q);
          }}
          className="p-3.5 border-t border-[#E4E9E5] dark:border-[#222C26] flex items-center gap-2"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={
              languageMode === 'hinglish'
                ? 'Apna doubt poocho (Hinglish)...'
                : 'Ask a custom follow-up question...'
            }
            className="flex-1 px-3.5 py-2 rounded-lg text-sm bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] placeholder:text-[#526056]/60 focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D]"
          />
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="p-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] disabled:opacity-50 text-white transition-colors cursor-pointer"
            aria-label="Send question"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
