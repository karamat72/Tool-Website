import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Star, History, Zap, ArrowRight, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const AuthRequiredModal: React.FC = () => {
  const { authModalOpen, closeAuthModal, allowGuestFavorites } = useApp();
  const navigate = useNavigate();

  if (!authModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs"
      onClick={closeAuthModal}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-7 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-medium">
            Authentication Required
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-slate-400 border border-slate-200 dark:border-slate-700 rounded px-1.5 py-0.5">
              Esc
            </span>
            <button
              type="button"
              onClick={closeAuthModal}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-start gap-3.5 mb-3">
          <div className="w-11 h-11 rounded-2xl bg-[#4F46E5] text-white flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              Log in to save favorites
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Instant sync for your workflow
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
          It&apos;s completely free and takes 10 seconds. Star your go-to tools, see your recent file activity, and keep your preferences synced across all devices.
        </p>

        <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-4 space-y-3 mb-6">
          <div className="flex items-start gap-3">
            <Star className="w-4 h-4 text-amber-500 fill-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                Favorite unlimited tools
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Instant 1-click access right from your workspace deck
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <History className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                Local tool history &amp; jobs
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Resume parameter setups and review recent client-side runs
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Zap className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                100% free forever
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                No credit card, no telemetry trackers, no usage quotas
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 mb-4">
          <button
            type="button"
            onClick={() => {
              closeAuthModal();
              navigate('/signup');
            }}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Sign up free
          </button>
          <button
            type="button"
            onClick={() => {
              closeAuthModal();
              navigate('/login');
            }}
            className="py-2.5 px-5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-800 dark:text-slate-200 text-sm font-semibold transition-colors cursor-pointer"
          >
            Log in
          </button>
        </div>

        <button
          type="button"
          onClick={allowGuestFavorites}
          className="w-full py-2 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white inline-flex items-center justify-center gap-1 cursor-pointer"
        >
          Not now, continue exploring as guest
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-center gap-3 text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            Client-side encrypted
          </span>
          <span>·</span>
          <span>No spam guaranteed</span>
        </div>
      </div>
    </div>
  );
};
