import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, MailCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const VerifyEmailPage: React.FC = () => {
  const { user } = useApp();
  const navigate = useNavigate();
  const [digits, setDigits] = useState<string[]>(['8', '4', '2', '6', '', '']);
  const [verified, setVerified] = useState(false);
  const [resent, setResent] = useState(false);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (idx: number, val: string) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    if (clean && idx < 5) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = Array.from({ length: 6 }, (_, i) => pasted[i] || '');
    setDigits(next);
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (digits.join('').length < 6) return;
    setVerified(true);
    setTimeout(() => navigate('/account'), 900);
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] dark:bg-[#0B0F19] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 bg-gradient-to-br from-[#4F46E5] to-[#312E81] text-white p-8 sm:p-10 flex flex-col justify-between space-y-6">
          <div className="space-y-6">
            <Link to="/" className="inline-flex items-center gap-2.5 font-bold text-lg">
              <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center">
                TN
              </div>
              <span>ToolNest</span>
            </Link>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-200 mb-2">
                Instant Security Clearance
              </p>
              <h1 className="text-3xl font-extrabold leading-tight">
                Zero latency. <span className="text-cyan-300">Complete privacy.</span>
              </h1>
              <p className="text-sm text-indigo-100/85 mt-3 leading-relaxed">
                Your verification guarantees isolated browser sandboxing and persistent access across devices.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-white/10">
              <div className="font-semibold">Client-Side Only</div>
              <div className="text-indigo-200 mt-0.5">Zero remote logging</div>
            </div>
            <div className="p-3 rounded-xl bg-white/10">
              <div className="font-semibold">Scoped Tokens</div>
              <div className="text-indigo-200 mt-0.5">6-digit verification</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-between">
          <Link
            to="/signup"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to sign up
          </Link>

          <div className="max-w-md mx-auto w-full text-center my-10">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-[#4F46E5] flex items-center justify-center mx-auto mb-4">
              {verified ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-500" />
              ) : (
                <MailCheck className="w-6 h-6" />
              )}
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              {verified ? 'Email Verified!' : 'Verify your email'}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
              We sent a 6-digit confirmation code to{' '}
              <strong className="text-slate-900 dark:text-white">
                {user?.email || 'alex.morgan@example.com'}
              </strong>
            </p>

            <form onSubmit={handleVerify} className="mt-7 space-y-5">
              <div className="flex items-center justify-center gap-2 sm:gap-3" onPaste={handlePaste}>
                {digits.map((digit, i) => (
                  <React.Fragment key={i}>
                    {i === 3 && <span className="text-slate-400 font-bold">-</span>}
                    <input
                      ref={(el) => {
                        inputsRef.current[i] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleChange(i, e.target.value)}
                      className="w-11 h-13 text-center text-lg font-bold font-mono rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-[#4F46E5] outline-none text-slate-900 dark:text-white"
                    />
                  </React.Fragment>
                ))}
              </div>

              <p className="text-xs text-slate-400">
                Paste anywhere to auto-distribute digits
              </p>

              <button
                type="submit"
                disabled={digits.join('').length < 6}
                className="w-full py-3 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
              >
                Verify &amp; continue →
              </button>
            </form>

            <div className="mt-6 text-xs text-slate-500 space-y-1.5">
              <p>
                Didn&apos;t receive the email?{' '}
                <button
                  type="button"
                  onClick={() => setResent(true)}
                  className="font-semibold text-[#4F46E5] hover:underline cursor-pointer"
                >
                  {resent ? 'Code resent!' : 'Resend code'}
                </button>
              </p>
              <Link to="/signup" className="block text-slate-400 hover:text-slate-700">
                Change email address
              </Link>
            </div>
          </div>

          <div className="text-center text-xs text-slate-400">
            Secured by ToolNest Auth Guard
          </div>
        </div>
      </div>
    </div>
  );
};
