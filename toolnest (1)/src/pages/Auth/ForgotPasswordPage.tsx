import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, KeyRound, Mail, Send } from 'lucide-react';
import { authService } from '../../services/authService';
import { API_BASE_URL } from '../../config/api';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('alex.morgan@example.com');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) return;
    setLoading(true);
    if (API_BASE_URL) {
      await authService.requestPasswordReset(email).catch(() => {});
    }
    setLoading(false);
    setSent(true);
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] dark:bg-[#0B0F19] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 bg-gradient-to-br from-[#4F46E5] to-[#312E81] text-white p-8 sm:p-10 flex flex-col justify-between space-y-8">
          <div className="space-y-6">
            <Link to="/" className="inline-flex items-center gap-2.5 font-bold text-lg">
              <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center">
                TN
              </div>
              <span>ToolNest</span>
            </Link>

            <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-xs font-medium">
              Passkey &amp; Credential Recovery
            </span>

            <div>
              <h1 className="text-3xl font-extrabold leading-tight">
                One credential, uninterrupted access to 100+ utilities.
              </h1>
              <p className="text-sm text-indigo-100/85 mt-3 leading-relaxed">
                Recover your workspace credentials seamlessly. Automated encryption links expire within 15 minutes for security.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/10 border border-white/10 text-xs space-y-1">
            <p className="font-semibold text-white">
              &ldquo;Instant recovery saved our engineering team hours during a workstation migration.&rdquo;
            </p>
            <p className="text-indigo-200">DevOps Lead · Hyperflow Studio</p>
          </div>
        </div>

        <div className="lg:col-span-7 p-8 sm:p-10 lg:p-12 flex flex-col justify-between">
          <div>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white mb-10"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to log in
            </Link>

            <div className="max-w-md mx-auto">
              <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-[#4F46E5] dark:text-indigo-400 flex items-center justify-center mb-5">
                <KeyRound className="w-5 h-5" />
              </div>

              {!sent ? (
                <>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                    Reset your password
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
                    Enter your verified email and we&apos;ll send you a secure password reset link to regain access.
                  </p>

                  <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Email address
                      </label>
                      <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                        <Mail className="w-4 h-4 text-slate-400" />
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full bg-transparent text-sm outline-none text-slate-900 dark:text-white"
                          required
                        />
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1.5">
                        We&apos;ll dispatch a zero-knowledge recovery token.
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-semibold cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      {loading ? 'Sending...' : 'Send reset link'}
                    </button>
                  </form>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-sm">
                    <CheckCircle2 className="w-5 h-5" />
                    Recovery Link Dispatched
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                    Check your inbox
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    If an account exists for <strong>{email}</strong>, a password reset link has been queued.
                  </p>
                  <div className="pt-2 flex flex-wrap gap-3">
                    <Link
                      to="/reset-password"
                      className="px-4 py-2.5 rounded-xl bg-[#4F46E5] text-white text-sm font-semibold"
                    >
                      Open Reset Form →
                    </Link>
                    <button
                      type="button"
                      onClick={() => setSent(false)}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium cursor-pointer"
                    >
                      Try another email
                    </button>
                  </div>
                </div>
              )}

              <div className="mt-8 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                <p className="font-semibold text-slate-800 dark:text-slate-200">
                  Lost access to your corporate domain?
                </p>
                <p className="mt-1">
                  Contact your workspace administrator or reach out via our{' '}
                  <Link to="/contact" className="text-[#4F46E5] hover:underline font-medium">
                    Support Desk
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
