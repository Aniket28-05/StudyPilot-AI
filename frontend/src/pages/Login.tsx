import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { auth } from '../mockFirebase';
import { Mail, Lock, User as UserIcon, AlertCircle, ArrowRight, Sparkles } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (auth.getCurrentUser()) {
      navigate('/dashboard');
    }
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isSignUp) {
        await auth.signUp(email, password, name);
      } else {
        await auth.signIn(email, password);
      }
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An error occurred during authentication.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      await auth.signIn('alex.mercer@university.edu', 'password123');
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to sign in with demo account.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-aurora-backdrop min-h-screen flex flex-col justify-between p-4 sm:p-6">
      {/* Liquid Aurora Background Layers */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="login-aurora-layer login-aurora-wave-sage -top-[28%] -left-[18%] w-[125vw] sm:w-[82vw] h-[72vh]" />
        <div className="login-aurora-layer login-aurora-wave-forest top-[12%] -right-[22%] w-[115vw] sm:w-[74vw] h-[68vh]" />
        <div className="login-aurora-layer login-aurora-wave-cream -bottom-[26%] -left-[12%] w-[125vw] sm:w-[86vw] h-[74vh]" />
        <div className="login-aurora-layer login-aurora-wave-terracotta -bottom-[18%] right-[4%] w-[95vw] sm:w-[58vw] h-[54vh]" />
      </div>

      {/* Top Header Bar */}
      <header className="relative z-10 max-w-7xl w-full mx-auto flex items-center justify-between py-2">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32]"
        >
          <img src="/logo.png" alt="StudyPilot" className="w-8 h-8 object-contain" />
          <span className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-base tracking-tight text-[#233D32]">
            Study<span className="text-[#A35733]">Pilot</span>
          </span>
        </Link>

        <Link
          to="/"
          className="text-sm text-[#5B625A] hover:text-[#233D32] font-semibold px-2 py-1.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32]"
        >
          &larr; Back to Home
        </Link>
      </header>

      {/* Main Authentication Card */}
      <main className="relative z-10 w-full max-w-md mx-auto my-auto editorial-card p-6 sm:p-8 bg-white animate-fade-in">
        <div className="text-center space-y-2 mb-6">
          <img src="/logo.png" alt="StudyPilot" className="w-11 h-11 object-contain mx-auto mb-3" />
          <h1 className="text-2xl font-bold font-['Plus_Jakarta_Sans',sans-serif] text-[#252A27]">
            {isSignUp ? 'Create Scholar Account' : 'Welcome Back, Scholar'}
          </h1>
          <p className="text-sm text-[#5B625A]">
            {isSignUp
              ? 'Join StudyPilot to track academic plans, focus blocks, and chat with AI.'
              : 'Sign in to access your active courses, Pomodoro stations, and syllabi.'}
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="p-3.5 bg-[#FAF1EC] border border-[#F0D5C7] text-[#A35733] rounded-xl flex items-start gap-2.5 text-sm mb-5 animate-fade-in"
          >
            <AlertCircle className="h-4 w-4 text-[#A35733] shrink-0 mt-0.5" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <div className="space-y-1.5">
              <label
                htmlFor="auth-name"
                className="text-xs font-semibold text-[#5B625A] block"
              >
                Full Name
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-[#5B625A] pointer-events-none">
                  <UserIcon className="h-4 w-4" />
                </span>
                <input
                  id="auth-name"
                  type="text"
                  required
                  placeholder="e.g. Alex Mercer"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="editorial-input pl-10 min-h-[44px]"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="auth-email"
              className="text-xs font-semibold text-[#5B625A] block"
            >
              University or Personal Email
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-[#5B625A] pointer-events-none">
                <Mail className="h-4 w-4" />
              </span>
              <input
                id="auth-email"
                type="email"
                required
                placeholder="student@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="editorial-input pl-10 min-h-[44px]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="auth-password"
              className="text-xs font-semibold text-[#5B625A] block"
            >
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-[#5B625A] pointer-events-none">
                <Lock className="h-4 w-4" />
              </span>
              <input
                id="auth-password"
                type="password"
                required
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="editorial-input pl-10 min-h-[44px]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="editorial-btn-primary w-full min-h-[44px] mt-2"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                <span>Authenticating...</span>
              </>
            ) : (
              <>
                <span>{isSignUp ? 'Create Scholar Account' : 'Sign In to Workspace'}</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[var(--theme-border)]"></div>
          </div>
          <div className="relative flex justify-center text-xs font-semibold uppercase tracking-wider">
            <span className="bg-white px-3 text-[#5B625A]">Instant Demonstration</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDemoLogin}
          disabled={loading}
          className="editorial-btn-secondary w-full min-h-[44px]"
        >
          <Sparkles className="h-4 w-4 text-[#A35733]" />
          <span>Launch Demo Student Workspace</span>
        </button>

        <div className="text-center pt-5 mt-5 border-t border-[var(--theme-border)]">
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError(null);
            }}
            className="text-sm text-[#233D32] hover:underline font-semibold py-1 px-2 rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#233D32]"
          >
            {isSignUp ? 'Already registered? Sign in here' : "Don't have an account yet? Register free"}
          </button>
        </div>
      </main>

      <footer className="relative z-10 text-center text-xs text-[#5B625A] py-2">
        StudyPilot AI &middot; Educational Productivity Platform
      </footer>
    </div>
  );
}
