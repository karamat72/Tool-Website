import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, CheckCircle2, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ErrorState } from '../../components/feedback/ErrorState';

export const SignUpPage: React.FC = () => {
  const { registerUser, loginWithGooglePreview } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState('Alex Morgan');
  const [email, setEmail] = useState('alex.morgan@toolnest.dev');
  const [password, setPassword] = useState('ToolNest!2026');
  const [confirmPassword, setConfirmPassword] = useState('ToolNest!2026');
  const [showPass, setShowPass] = useState(false);
  const [agreed, setAgreed] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const strength = useMemo(() => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    const labels = ['Weak', 'Fair', 'Good', 'Strong', 'Strong'];
    return { score, label: labels[score] };
  }, [password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters with a number and symbol.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!agreed) {
      setError('Please accept the Terms of Service and Privacy Policy.');
      return;
    }

    setLoading(true);
    const res = await registerUser(name, email, password);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Registration failed.');
      return;
    }
    navigate('/verify-email');
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] dark:bg-[#0B0F19] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Dark Slate Panel (PDF Page 44 & 98) */}
        <div className="lg:col-span-5 bg-gradient-to-b from-[#0F172A] via-[#1E293B] to-[#0F172A] text-white p-8 sm:p-10 flex flex-col justify-between space-y-8">
          <div className="space-y-6">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center font-bold">
                TN
              </div>
              <div>
                <div className="text-base font-bold leading-none">ToolNest</div>
                <div className="text-[10px] text-slate-400 tracking-wider uppercase mt-0.5">
                  100+ Free Browser Utilities
                </div>
              </div>
            </Link>

            <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 text-xs font-medium">
              Zero friction, zero telemetry
            </span>

            <div>
              <h1 className="text-3xl font-extrabold leading-tight">
                Free tools, <span className="text-indigo-400">saved your way.</span>
              </h1>
              <p className="text-sm text-slate-300 mt-3 leading-relaxed">
                Streamline your workflow across 11 technical categories. Store favorite palettes, regex scripts, and converters cleanly.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {[
                {
                  title: 'Save your favorite tools',
                  desc: 'Instant 1-click access to your daily converters and formatters.',
                },
                {
                  title: 'See your recent activity',
                  desc: 'Review processed metadata and color swatches anytime.',
                },
                {
                  title: 'Keep your settings on every device',
                  desc: 'Sync editor preferences, indentation sizes, and theme modes.',
                },
                {
                  title: 'Always 100% free',
                  desc: 'No subscription walls, credit cards, or trial expirations.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-start gap-3"
                >
                  <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-white">{item.title}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between text-xs">
            <span className="text-slate-300">Trusted by developers worldwide</span>
            <span className="text-emerald-400 font-semibold">4.9 / 5</span>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-8 sm:p-10 lg:p-12">
          <div className="flex items-center justify-end mb-6">
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
            >
              Continue without an account
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="max-w-md mx-auto">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Create your free account
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Start saving your favorite tools and settings in seconds.
            </p>

            <button
              type="button"
              onClick={async () => {
                await loginWithGooglePreview();
                navigate('/account');
              }}
              className="mt-6 w-full inline-flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-100 transition-colors cursor-pointer"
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
              <span className="text-[11px] text-slate-400">or sign up with email</span>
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
                  Full name
                </label>
                <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 focus-within:border-indigo-500">
                  <User className="w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-transparent text-sm outline-none text-slate-900 dark:text-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Email address
                </label>
                <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 focus-within:border-indigo-500">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-transparent text-sm outline-none text-slate-900 dark:text-white"
                    required
                  />
                  {email.includes('@') && <Check className="w-4 h-4 text-emerald-500" />}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Password
                  </label>
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {strength.label}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 focus-within:border-indigo-500">
                  <Lock className="w-4 h-4 text-slate-400" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-transparent text-sm outline-none text-slate-900 dark:text-white"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((p) => !p)}
                    className="text-slate-400 cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-1.5 mt-2">
                  {[1, 2, 3, 4].map((bar) => (
                    <div
                      key={bar}
                      className={`h-1 rounded-full ${
                        strength.score >= bar ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  At least 8 characters, one number and symbol
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Confirm password
                </label>
                <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 focus-within:border-indigo-500">
                  <Lock className="w-4 h-4 text-slate-400" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-transparent text-sm outline-none text-slate-900 dark:text-white"
                    required
                  />
                  {confirmPassword && confirmPassword === password && (
                    <Check className="w-4 h-4 text-emerald-500" />
                  )}
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 rounded accent-[#4F46E5]"
                />
                <span>
                  I agree to the{' '}
                  <Link to="/terms" className="text-[#4F46E5] hover:underline">
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link to="/privacy" className="text-[#4F46E5] hover:underline">
                    Privacy Policy
                  </Link>
                  . ToolNest keeps zero tracking telemetry on tool payloads.
                </span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-60"
              >
                {loading ? 'Creating account...' : 'Create account →'}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-[#4F46E5] hover:underline">
                Log in →
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
