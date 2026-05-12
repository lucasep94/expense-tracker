'use client';

import { useReducer } from 'react';
import { Eye, EyeOff, Loader2 } from 'lucide-react';

interface AuthFormProps {
  onSignIn: (email: string, password: string) => Promise<{ error?: { message: string } | null }>;
  onSignUp: (email: string, password: string) => Promise<{ error?: { message: string } | null }>;
}

interface AuthFormState {
  isLogin: boolean;
  email: string;
  password: string;
  showPassword: boolean;
  loading: boolean;
  error: string | null;
  success: string | null;
}

type AuthFormAction =
  | { type: 'SET_MODE'; isLogin: boolean }
  | { type: 'SET_EMAIL'; email: string }
  | { type: 'SET_PASSWORD'; password: string }
  | { type: 'TOGGLE_PASSWORD_VISIBILITY' }
  | { type: 'SUBMIT_START' }
  | { type: 'SUBMIT_DONE' }
  | { type: 'SUBMIT_ERROR'; message: string }
  | { type: 'SUBMIT_SUCCESS' };

function authFormReducer(state: AuthFormState, action: AuthFormAction): AuthFormState {
  switch (action.type) {
    case 'SET_MODE':
      return { ...state, isLogin: action.isLogin, error: null, success: null };
    case 'SET_EMAIL':
      return { ...state, email: action.email };
    case 'SET_PASSWORD':
      return { ...state, password: action.password };
    case 'TOGGLE_PASSWORD_VISIBILITY':
      return { ...state, showPassword: !state.showPassword };
    case 'SUBMIT_START':
      return { ...state, loading: true, error: null, success: null };
    case 'SUBMIT_DONE':
      return { ...state, loading: false };
    case 'SUBMIT_ERROR':
      return { ...state, loading: false, error: action.message };
    case 'SUBMIT_SUCCESS':
      return { ...state, loading: false, success: 'Check your email to confirm your account!' };
  }
}

const initialState: AuthFormState = {
  isLogin: true,
  email: '',
  password: '',
  showPassword: false,
  loading: false,
  error: null,
  success: null,
};

export function AuthForm({ onSignIn, onSignUp }: AuthFormProps) {
  const [state, dispatch] = useReducer(authFormReducer, initialState);
  const { isLogin, email, password, showPassword, loading, error, success } = state;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    dispatch({ type: 'SUBMIT_START' });

    const result = isLogin
      ? await onSignIn(email, password)
      : await onSignUp(email, password);

    if (result.error) {
      dispatch({ type: 'SUBMIT_ERROR', message: result.error.message });
    } else if (!isLogin) {
      dispatch({ type: 'SUBMIT_SUCCESS' });
    } else {
      dispatch({ type: 'SUBMIT_DONE' }); // sign-in succeeded; parent will unmount this form
    }
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#f5f5f5] dark:bg-[#0a0a0a] font-sans">
      {/* Header bar */}
      <header className="flex items-center px-5 shrink-0 h-14 bg-[#0a0a0a] dark:bg-white/5 border-b border-transparent dark:border-white/8">
        <h1 className="text-white text-[18px] font-semibold tracking-tight">
          Expense Tracker
        </h1>
      </header>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-5 py-10">
        <div className="w-full max-w-[390px]">
          {/* Title */}
          <div className="mb-6">
            <p className="text-[11px] tracking-widest uppercase text-black/30 dark:text-white/30 mb-2 font-medium">
              {isLogin ? 'Welcome back' : 'Create account'}
            </p>
            <h2 className="text-[#0a0a0a] dark:text-white text-[32px] font-semibold tracking-tight leading-none">
              {isLogin ? 'Sign in' : 'Sign up'}
            </h2>
          </div>

          {/* Form card */}
          <div className="rounded-2xl bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/8 overflow-hidden">
            <form onSubmit={handleSubmit}>
              {/* Email field */}
              <div className="px-5 pt-5 pb-4 border-b border-black/8 dark:border-white/8">
                <label htmlFor="auth-email" className="text-[11px] tracking-widest uppercase text-black/30 dark:text-white/30 block mb-2 font-medium">
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => dispatch({ type: 'SET_EMAIL', email: e.target.value })}
                  placeholder="your@email.com"
                  className="w-full text-[#0a0a0a] dark:text-white text-[14px] placeholder:text-black/30 dark:placeholder:text-white/30 bg-transparent outline-none"
                  required
                />
              </div>

              {/* Password field */}
              <div className="px-5 pt-4 pb-5 relative">
                <label htmlFor="auth-password" className="text-[11px] tracking-widest uppercase text-black/30 dark:text-white/30 block mb-2 font-medium">
                  Password
                </label>
                <div className="flex items-center">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => dispatch({ type: 'SET_PASSWORD', password: e.target.value })}
                    placeholder="••••••••"
                    className="flex-1 text-[#0a0a0a] dark:text-white text-[14px] placeholder:text-black/30 dark:placeholder:text-white/30 bg-transparent outline-none"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'TOGGLE_PASSWORD_VISIBILITY' })}
                    className="text-black/40 dark:text-white/40 hover:text-[#0a0a0a] dark:hover:text-white transition-colors ml-3 shrink-0"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="mx-5 mb-4 px-3 py-2.5 rounded-xl bg-red-500/10 dark:bg-red-400/10 border border-red-500/20 dark:border-red-400/20 text-red-600 dark:text-red-400 text-[12px]">
                  {error}
                </div>
              )}

              {/* Success */}
              {success && (
                <div className="mx-5 mb-4 px-3 py-2.5 rounded-xl bg-emerald-500/10 dark:bg-emerald-400/10 border border-emerald-500/20 dark:border-emerald-400/20 text-emerald-600 dark:text-emerald-400 text-[12px]">
                  {success}
                </div>
              )}

              {/* Submit button */}
              <div className="px-5 pb-5">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-full bg-[#0a0a0a] text-white dark:bg-white dark:text-[#0a0a0a] text-[12px] font-semibold tracking-widest uppercase py-3.5 flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.99] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {loading && <Loader2 className="size-4 animate-spin" />}
                  {isLogin ? 'Sign in' : 'Create account'}
                </button>
              </div>
            </form>
          </div>

          {/* Toggle */}
          <p className="mt-4 text-black/40 dark:text-white/40 text-[12px] text-center">
            {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button
              onClick={() => dispatch({ type: 'SET_MODE', isLogin: !isLogin })}
              className="text-[#0a0a0a] dark:text-white font-semibold hover:underline transition-all"
            >
              {isLogin ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
