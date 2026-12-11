import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Globe, Lock, ShieldCheck, Zap } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { TOOLS } from '../../data/tools';
import { CATEGORIES } from '../../data/categories';

export const AboutPage: React.FC = () => {
  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <div className="text-center space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            Privacy-First Browser Utilities
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Built for speed, privacy, and zero friction.
          </h1>
          <p className="text-base text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
            ToolNest brings {TOOLS.length}+ everyday document, image, audio, developer, cryptographic, and financial tools into one unified, zero-telemetry workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Client-Side Custody
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Your documents, images, and code run directly inside your browser via HTML5 Canvas, WebCrypto, JSZip, and PDF-Lib.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Instant Execution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              No waiting in upload queues or paywall gates. Open any tool and transform files in milliseconds.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 flex items-center justify-center">
              <Globe className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {CATEGORIES.length} Complete Suites
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              From PDFs and image studios to Web3 ABI decoders and loan calculators—organized cleanly for daily workflows.
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-8 space-y-5">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Core Engineering Principles
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-600 dark:text-slate-300">
            {[
              '100% free access across all utilities without hidden credits.',
              'Zero watermarks on exported PDFs, images, and videos.',
              'Dedicated per-tool interfaces tailored to each task.',
              'Optional workspace account for cross-device favorites.',
              'Full keyboard accessibility and responsive mobile support.',
              'Transparent API service layer ready for hybrid server jobs.',
            ].map((point) => (
              <div key={point} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{point}</span>
              </div>
            ))}
          </div>
          <div className="pt-4 flex flex-wrap gap-3">
            <Link
              to="/tools"
              className="px-5 py-2.5 rounded-xl bg-[#4F46E5] text-white text-sm font-semibold"
            >
              Browse All Tools
            </Link>
            <Link
              to="/contact"
              className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold"
            >
              Suggest a Tool
            </Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};
