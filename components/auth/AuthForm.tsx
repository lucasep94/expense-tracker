'use client';

import { useState } from 'react';
import { Eye, EyeOff, Loader2 } from 'lucide-react';

interface AuthFormProps {
  onSignIn: (email: string, password: string) => Promise<{ error?: { message: string } | null }>;
  onSignUp: (email: string, password: string) => Promise<{ error?: { message: string } | null }>;
}

const SERIF: React.CSSProperties = {
  fontFamily: 'var(--font-instrument-serif)',
  fontStyle: 'italic',
};

export function AuthForm({ onSignIn, onSignUp }: AuthFormProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    const result = isLogin
      ? await onSignIn(email, password)
      : await onSignUp(email, password);

    setLoading(false);

    if (result.error) {
      setError(result.error.message);
    } else if (!isLogin) {
      setSuccess('Check your email to confirm your account!');
    }
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#F5F5F5]" style={{ fontFamily: 'var(--font-inter), Inter, sans-serif' }}>
      {/* Black header bar */}
      <header className="bg-black flex items-center px-5 shrink-0" style={{ height: 56 }}>
        <h1 style={SERIF} className="text-white text-[22px] leading-none">
          Expense Tracker
        </h1>
      </header>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-5 py-10">
        <div className="w-full max-w-[390px]">
          {/* Title */}
          <div className="mb-6">
            <p className="text-[#AAAAAA] text-[9px] font-medium tracking-[1.5px] mb-2">
              {isLogin ? 'WELCOME BACK' : 'CREATE ACCOUNT'}
            </p>
            <h2 style={SERIF} className="text-black text-[32px] leading-none">
              {isLogin ? 'Sign in' : 'Sign up'}
            </h2>
          </div>

          {/* Form card */}
          <div className="bg-white">
            <form onSubmit={handleSubmit}>
              {/* Email field */}
              <div className="px-5 pt-5 pb-4 border-b border-[#F0F0F0]">
                <label className="text-[#AAAAAA] text-[9px] font-medium tracking-[1px] block mb-2">
                  EMAIL
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full text-[#111111] text-[14px] placeholder:text-[#CCCCCC] bg-transparent outline-none"
                  required
                />
              </div>

              {/* Password field */}
              <div className="px-5 pt-4 pb-5 relative">
                <label className="text-[#AAAAAA] text-[9px] font-medium tracking-[1px] block mb-2">
                  PASSWORD
                </label>
                <div className="flex items-center">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="flex-1 text-[#111111] text-[14px] placeholder:text-[#CCCCCC] bg-transparent outline-none"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[#AAAAAA] hover:text-[#111111] transition-colors ml-3 shrink-0"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="mx-5 mb-4 px-4 py-3 bg-red-50 border-l-2 border-red-400 text-red-600 text-[12px]">
                  {error}
                </div>
              )}

              {/* Success */}
              {success && (
                <div className="mx-5 mb-4 px-4 py-3 bg-[#F5F5F5] border-l-2 border-black text-[#111111] text-[12px]">
                  {success}
                </div>
              )}

              {/* Submit button */}
              <div className="px-5 pb-5">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-black text-white text-[12px] font-semibold py-4 flex items-center justify-center gap-2 hover:bg-[#222222] active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isLogin ? 'SIGN IN' : 'CREATE ACCOUNT'}
                </button>
              </div>
            </form>
          </div>

          {/* Toggle */}
          <p className="mt-4 text-[#AAAAAA] text-[11px] text-center">
            {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setError(null);
                setSuccess(null);
              }}
              className="text-[#111111] font-semibold hover:underline transition-all"
            >
              {isLogin ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
