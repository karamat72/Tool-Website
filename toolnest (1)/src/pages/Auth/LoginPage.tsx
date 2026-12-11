import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { ToolNestLogo } from '../../components/layout/Navbar';
import { useApp } from '../../context/AppContext';
import { ErrorState } from '../../components/feedback/ErrorState';

export const LoginPage: React.FC = () => {
  const { loginDemoOrApi, loginWithGooglePreview } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('developer@toolnest.io');
  const [password, setPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    const res = await loginDemoOrApi(email, password);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Invalid credentials.');
      return;
    }
    navigate('/account');
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] dark:bg-[#0B0F19] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Gradient Panel (PDF Page 43 & 97) */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#4F46E5] via-[#4338CA] to-[#312E81] text-white p-8 sm:p-10 flex flex-col justify-between space-y-8">
          <div className="space-y-8">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-white text-[#4338CA] flex items-center justify-center font-bold">
                TN
              </div>
              <span className="text-lg font-bold tracking-tight">ToolNest</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-white/15 text-indigo-100">
                Workspace
              </span>
            </Link>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-200 mb-2">
                Sync &amp; Accelerate
              </p>
              <h1 className="text-3xl font-extrabold leading-tight">
                Free tools, saved your way.
              </h1>
              <p className="text-sm text-indigo-100/90 mt-3 leading-relaxed">
                One persistent workspace for 100+ web utilities. Organize your favorite converters, dev tools, and workflows without losing speed.
              </p>
            </div>

            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold">Synced custom presets</p>
                  <p className="text-[11px] text-indigo-100/80 mt-0.5">
                    Never re-enter regex patterns, formatting rules, or base URLs.
                  </p>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold">History &amp; scratchpad recovery</p>
                  <p className="text-[11px] text-indigo-100/80 mt-0.5">
                    Local-first activity logs synced cleanly to your workspace.
                  </p>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold">Zero-telemetry privacy standard</p>
                  <p className="text-[11px] text-indigo-100/80 mt-0.5">
                    Client-side processing by default with zero tracking on payloads.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950/30 border border-white/10 text-xs text-indigo-100 flex items-center justify-between">
            <span>All 115+ utilities included free</span>
            <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-8 sm:p-10 lg:p-12 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-8">
              <Link to="/" className="lg:hidden inline-flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <ToolNestLogo className="w-7 h-7" />
                ToolNest
              </Link>
              <Link
                to="/"
                className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                Continue as guest
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="max-w-md mx-auto">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                Welcome back
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Log in to access your favorited tools, custom workspace presets, and history.
              </p>

              <button
                type="button"
                onClick={async () => {
                  await loginWithGooglePreview();
                  navigate('/account');
                }}
                className="mt-6 w-full inline-flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-100 transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Continue with Google
              </button>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  or continue with email
                </span>
                <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
              </div>

              {error && (
                <div className="mb-4">
                  <ErrorState message={error} />
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Email address
                  </label>
                  <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 focus-within:border-indigo-500">
                    <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-transparent text-sm outline-none text-slate-900 dark:text-white"
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Password
                    </label>
                    <Link
                      to="/forgot-password"
                      className="text-xs font-semibold text-[#4F46E5] dark:text-indigo-400 hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 focus-within:border-indigo-500">
                    <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-transparent text-sm outline-none text-slate-900 dark:text-white"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="text-slate-400 hover:text-slate-600 cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <label className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded accent-[#4F46E5]"
                    />
                    Remember me for 30 days
                  </label>
                  <span className="text-slate-400 font-mono">TLS 1.3 · 256-bit</span>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-60"
                >
                  {loading ? 'Signing in...' : 'Log in to ToolNest'}
                </button>
              </form>

              <div className="mt-6 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-center text-xs text-slate-600 dark:text-slate-400">
                New here?{' '}
                <Link
                  to="/signup"
                  className="font-semibold text-[#4F46E5] dark:text-indigo-400 hover:underline"
                >
                  Create a free account
                </Link>
                <span className="mx-2 text-slate-300">·</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                  100% Free Forever
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
