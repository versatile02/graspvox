import { useEffect, useRef, useState } from 'react';
import { X, LogIn, UserPlus, AlertCircle, Loader2, ShieldCheck } from 'lucide-react';
import { GraspvoxLogo } from './GraspvoxLogo.jsx';
import { googleSignIn, loginUser, registerUser } from '../../services/api.js';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

export function AuthModal({ open, reason, onClose, onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const googleBtnRef = useRef(null);

  const hasGoogleClient =
    Boolean(GOOGLE_CLIENT_ID) && !GOOGLE_CLIENT_ID.includes('your_google_client_id');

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
        const btnWidth = Math.min(340, Math.max(240, window.innerWidth - 72));
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          theme: 'outline',
          size: 'large',
          width: btnWidth,
          text: 'continue_with',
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E4E9E5] dark:border-[#222C26] flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <GraspvoxLogo className="w-7 h-7 shrink-0" />
            <div className="min-w-0">
              <h2
                id="auth-modal-title"
                className="font-semibold text-sm text-[#141A16] dark:text-[#E6ECE8] truncate"
              >
                {mode === 'login' ? 'Sign in to Graspvox' : 'Create your Graspvox account'}
              </h2>
              <p className="text-[11px] text-[#526056] dark:text-[#96A59B] truncate">
                Sync progress, quiz readiness & custom skills across devices
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#526056] dark:text-[#96A59B] hover:bg-[#F3F6F4] dark:hover:bg-[#1B241F] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {reason && (
            <div className="rounded-lg p-3 bg-[#ECFDF5] dark:bg-[#112419] border border-[#BBF7D0] dark:border-[#1E3A2B] text-xs text-[#15803D] dark:text-[#34D399] flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{reason}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#F3F6F4] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`min-h-[40px] rounded-md text-xs font-medium transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-white dark:bg-[#131916] text-[#15803D] dark:text-[#34D399] border border-[#E4E9E5] dark:border-[#222C26]'
                  : 'text-[#526056] dark:text-[#96A59B]'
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
              className={`min-h-[40px] rounded-md text-xs font-medium transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-white dark:bg-[#131916] text-[#15803D] dark:text-[#34D399] border border-[#E4E9E5] dark:border-[#222C26]'
                  : 'text-[#526056] dark:text-[#96A59B]'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-[#526056] dark:text-[#96A59B] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Arham Uddin"
                  className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#526056] dark:text-[#96A59B] mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#526056] dark:text-[#96A59B] mb-1">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D]"
              />
            </div>

            {error && (
              <div className="rounded-lg p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-xs text-[#BE123C] dark:text-rose-400 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] disabled:opacity-50 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Please wait...</span>
                </>
              ) : mode === 'login' ? (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Create Account</span>
                </>
              )}
            </button>
          </form>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-[#E4E9E5] dark:border-[#222C26]" />
            <span className="mx-3 text-[11px] uppercase tracking-wider text-[#526056] dark:text-[#96A59B]">
              or
            </span>
            <div className="flex-grow border-t border-[#E4E9E5] dark:border-[#222C26]" />
          </div>

          {hasGoogleClient ? (
            <div className="flex justify-center overflow-hidden">
              <div ref={googleBtnRef} />
            </div>
          ) : (
            <div className="rounded-lg p-2.5 bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[11px] text-[#526056] dark:text-[#96A59B] text-center">
              Google Sign-In activates once <code className="font-mono">VITE_GOOGLE_CLIENT_ID</code> &{' '}
              <code className="font-mono">GOOGLE_CLIENT_ID</code> are set. Email/password works now!
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[40px] text-center text-xs text-[#526056] dark:text-[#96A59B] hover:text-[#141A16] dark:hover:text-[#E6ECE8] cursor-pointer"
          >
            Continue browsing in Guest Preview Mode
          </button>
        </div>
      </div>
    </div>
  );
}
