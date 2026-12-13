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
import { askAITeacher } from '../services/api.js';
import { renderFormattedText } from '../utils/formatText.jsx';

const QUICK_ACTIONS = [
  { id: 'beginner', label: 'Beginner Explanation', icon: BookOpen, prompt: 'Explain this topic like I am a complete beginner with zero prior context.' },
  { id: 'hinglish', label: 'Explain in Hinglish', icon: Languages, prompt: 'Explain this concept simply in natural conversational Romanized Hinglish.' },
  { id: 'analogy', label: 'Real-World Analogy', icon: Lightbulb, prompt: 'Give me one memorable real-world analogy I can explain in an interview.' },
  { id: 'shorten', label: 'Shorten Script', icon: Scissors, prompt: 'Compress the spoken interview script into a tight 30-second punchy answer.' },
];

export function AITeacherDrawer({ topic, skillName, languageMode, user, onRequireAuth, onClose }) {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!topic) return null;

  const runPrompt = async (mode, customText = '') => {
    if (!user) {
      onRequireAuth('Sign in to ask the AI Teacher follow-up questions.');
      return;
    }

    const action = QUICK_ACTIONS.find((a) => a.id === mode);
    const userLabel = mode === 'custom' ? customText : action?.label || mode;
    const promptText = mode === 'custom' ? customText : action?.prompt || customText;

    setMessages((prev) => [...prev, { role: 'user', text: userLabel }]);
    setLoading(true);
    setError('');
    try {
      const res = await askAITeacher({
        skillName: skillName || 'Interview Topic',
        topicTitle: topic.title,
        concept: topic.concept,
        spokenScript: topic.spokenScript,
        userMessage: promptText,
        languageMode: mode === 'hinglish' ? 'hinglish' : languageMode,
        history: messages,
      });
      setMessages((prev) => [...prev, { role: 'assistant', text: res.reply }]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
      <div className="w-full max-w-md h-full bg-white dark:bg-[#131916] border-l border-[#E4E9E5] dark:border-[#222C26] flex flex-col">
        <div className="px-5 py-4 border-b border-[#E4E9E5] dark:border-[#222C26] flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#15803D] dark:text-[#34D399]">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>AI Teacher • {languageMode === 'hinglish' ? 'Hinglish' : 'English'}</span>
            </div>
            <h3 className="text-sm font-semibold text-[#141A16] dark:text-[#E6ECE8] mt-1">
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

        <div className="p-4 border-b border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D]">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#526056] dark:text-[#96A59B] mb-2">
            Quick Coaching Prompts
          </p>
          <div className="grid grid-cols-2 gap-2">
            {QUICK_ACTIONS.map((act) => {
              const Icon = act.icon;
              return (
                <button
                  key={act.id}
                  type="button"
                  disabled={loading}
                  onClick={() => runPrompt(act.id)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-white dark:bg-[#131916] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] hover:border-[#15803D] transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Icon className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399] shrink-0" />
                  <span className="truncate">{act.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 && (
            <div className="rounded-lg border border-dashed border-[#E4E9E5] dark:border-[#222C26] p-5 text-center space-y-1.5">
              <p className="text-sm font-medium text-[#141A16] dark:text-[#E6ECE8]">
                Stuck on "{topic.title}"?
              </p>
              <p className="text-xs text-[#526056] dark:text-[#96A59B] leading-[1.6]">
                Click a quick coaching button above or ask any doubt in English or Hinglish.
              </p>
            </div>
          )}

          {messages.map((m, i) => (
            <div
              key={i}
              className={`rounded-lg px-4 py-3 text-xs sm:text-sm leading-[1.65] whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'ml-8 bg-[#15803D] text-white'
                  : 'mr-4 bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8]'
              }`}
            >
              {m.role === 'assistant' ? renderFormattedText(m.text) : m.text}
            </div>
          ))}

          {loading && (
            <div className="mr-8 rounded-lg p-3 bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] flex items-center gap-2 text-xs text-[#526056] dark:text-[#96A59B]">
              <Loader2 className="w-4 h-4 animate-spin text-[#15803D] dark:text-[#34D399]" />
              <span>Coach is thinking...</span>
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
            disabled={loading}
            placeholder="Ask a custom follow-up question..."
            className="flex-1 px-3.5 py-2 rounded-lg text-sm bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] placeholder:text-[#526056]/60 focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D]"
          />
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="p-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] disabled:opacity-40 text-white cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
