import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
  X,
} from 'lucide-react';
import { GraspvoxLogo } from './GraspvoxLogo.jsx';
import { googleSignIn, loginUser, registerUser } from '../../services/api.js';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

export function AuthModal({ open, reason, onClose, onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const googleBtnRef = useRef(null);

  const hasGoogleClient =
    Boolean(GOOGLE_CLIENT_ID) && !GOOGLE_CLIENT_ID.includes('your_google_client_id');

  useEffect(() => {
    if (!open) return;
    setError('');
    setShowPassword(false);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !hasGoogleClient) return;
    let cancelled = false;

    const tryInitGoogle = () => {
      if (cancelled || !window.google?.accounts?.id || !googleBtnRef.current) return false;
      try {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async (resp) => {
            if (!resp?.credential) return;
            setLoading(true);
            setError('');
            try {
              const auth = await googleSignIn(resp.credential);
              onAuthenticated(auth);
              onClose();
            } catch (err) {
              setError(err.message);
            } finally {
              setLoading(false);
            }
          },
        });
        googleBtnRef.current.innerHTML = '';
        const btnWidth = Math.min(360, Math.max(240, window.innerWidth - 88));
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          theme: 'outline',
          size: 'large',
          width: btnWidth,
          text: 'continue_with',
          shape: 'rectangular',
        });
        return true;
      } catch {
        return false;
      }
    };

    if (!tryInitGoogle()) {
      const id = setInterval(() => {
        if (tryInitGoogle()) clearInterval(id);
      }, 300);
      return () => {
        cancelled = true;
        clearInterval(id);
      };
    }

    return () => {
      cancelled = true;
    };
  }, [open, hasGoogleClient, onAuthenticated, onClose]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const auth =
        mode === 'register'
          ? await registerUser({ name, email, password })
          : await loginUser({ email, password });
      onAuthenticated(auth);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isGenericPrompt = !reason || /^sign in/i.test(reason.trim());
  const subtitle = isGenericPrompt
    ? 'Ace your technical interviews with structured paths, spoken scripts, and hands-on practice.'
    : reason;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] max-h-[92vh] overflow-y-auto rounded-2xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] shadow-2xl shadow-black/10 dark:shadow-black/50 p-6 sm:p-7 space-y-6"
      >
        {/* Top Brand + Close */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <GraspvoxLogo className="w-8 h-8 shrink-0" />
            <span className="font-bold text-base tracking-tight text-[#141A16] dark:text-[#E6ECE8]">
              Graspvox
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="w-9 h-9 -mr-1 -mt-1 flex items-center justify-center rounded-lg text-[#526056] dark:text-[#96A59B] hover:bg-[#F3F6F4] dark:hover:bg-[#1B241F] hover:text-[#141A16] dark:hover:text-[#E6ECE8] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Hero Heading */}
        <div className="space-y-1.5">
          <h2
            id="auth-modal-title"
            className="text-2xl font-bold tracking-tight text-[#141A16] dark:text-[#E6ECE8]"
          >
            {mode === 'login' ? (
              <>
                Sign in to{' '}
                <span className="text-[#15803D] dark:text-[#34D399]">Graspvox</span>
              </>
            ) : (
              <>
                Create your{' '}
                <span className="text-[#15803D] dark:text-[#34D399]">Graspvox</span>{' '}
                account
              </>
            )}
          </h2>
          <p className="text-sm text-[#526056] dark:text-[#96A59B] leading-relaxed">
            {subtitle}
          </p>
        </div>

        {/* Google Sign-In First (Primary Social Option) */}
        {hasGoogleClient && (
          <div className="space-y-4">
            <div className="flex justify-center overflow-hidden rounded-lg">
              <div ref={googleBtnRef} />
            </div>

            <div className="relative flex items-center">
              <div className="flex-grow border-t border-[#E4E9E5] dark:border-[#222C26]" />
              <span className="mx-3 text-xs font-medium text-[#526056] dark:text-[#96A59B]">
                or
              </span>
              <div className="flex-grow border-t border-[#E4E9E5] dark:border-[#222C26]" />
            </div>
          </div>
        )}

        {/* Mode Switcher + Email Form */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F3F6F4] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`min-h-[38px] rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-white dark:bg-[#131916] text-[#15803D] dark:text-[#34D399] shadow-xs border border-[#E4E9E5] dark:border-[#222C26]'
                  : 'text-[#526056] dark:text-[#96A59B] hover:text-[#141A16] dark:hover:text-[#E6ECE8]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`min-h-[38px] rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                mode === 'register'
                  ? 'bg-white dark:bg-[#131916] text-[#15803D] dark:text-[#34D399] shadow-xs border border-[#E4E9E5] dark:border-[#222C26]'
                  : 'text-[#526056] dark:text-[#96A59B] hover:text-[#141A16] dark:hover:text-[#E6ECE8]'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <div className="space-y-1.5">
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-medium text-[#141A16] dark:text-[#E6ECE8]"
                >
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#526056] dark:text-[#96A59B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-name"
                    type="text"
                    required
                    minLength={2}
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Arham Uddin"
                    className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl text-sm bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] placeholder:text-[#526056]/60 dark:placeholder:text-[#96A59B]/50 focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D] transition-colors"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium text-[#141A16] dark:text-[#E6ECE8]"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#526056] dark:text-[#96A59B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl text-sm bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] placeholder:text-[#526056]/60 dark:placeholder:text-[#96A59B]/50 focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D] transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium text-[#141A16] dark:text-[#E6ECE8]"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#526056] dark:text-[#96A59B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full min-h-[44px] pl-10 pr-11 py-2.5 rounded-xl text-sm bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] placeholder:text-[#526056]/60 dark:placeholder:text-[#96A59B]/50 focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="w-9 h-9 flex items-center justify-center rounded-lg text-[#526056] dark:text-[#96A59B] hover:text-[#141A16] dark:hover:text-[#E6ECE8] absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-xs text-[#BE123C] dark:text-rose-400 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer mt-1"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Please wait...</span>
                </>
              ) : mode === 'login' ? (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
