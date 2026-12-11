import React from 'react';
import { PublicLayout } from '../../components/layout/PublicLayout';

interface LegalPageProps {
  doc: 'privacy' | 'terms';
}

export const LegalPage: React.FC<LegalPageProps> = ({ doc }) => {
  const isPrivacy = doc === 'privacy';

  return (
    <PublicLayout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-8 sm:p-10 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              ToolNest Documentation
            </p>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mt-1">
              {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
            </h1>
            <p className="text-xs text-slate-400 mt-1">Effective Date: January 1, 2026</p>
          </div>

          {isPrivacy ? (
            <div className="space-y-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <section className="space-y-1.5">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  1. Local-First Processing
                </h2>
                <p>
                  ToolNest client-side utilities process documents, images, text, cryptographic hashes, and calculations directly inside your browser sandbox. Payloads never leave your device for local operations.
                </p>
              </section>
              <section className="space-y-1.5">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  2. Optional Account Data
                </h2>
                <p>
                  When you choose to create an optional ToolNest account, we store only your display name, email address, starred tool IDs, and workflow preferences so you can sync favorites across devices.
                </p>
              </section>
              <section className="space-y-1.5">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  3. Zero Behavioral Telemetry
                </h2>
                <p>
                  We do not embed third-party ad trackers, behavioral fingerprinting scripts, or payload logging into tool workspaces.
                </p>
              </section>
            </div>
          ) : (
            <div className="space-y-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <section className="space-y-1.5">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  1. Permitted Use
                </h2>
                <p>
                  ToolNest utilities are provided free of charge for personal, educational, and commercial workflows. You retain full ownership and copyright over all files you process or generate.
                </p>
              </section>
              <section className="space-y-1.5">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  2. Warranty Disclaimer
                </h2>
                <p>
                  All calculations, conversions, and document transformations are provided &ldquo;as is&rdquo;. Always verify critical financial, cryptographic, and legal outputs before production or filing use.
                </p>
              </section>
              <section className="space-y-1.5">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  3. Account Termination
                </h2>
                <p>
                  You may export or delete your optional account preferences and local history at any time from Account Settings.
                </p>
              </section>
            </div>
          )}
        </div>
      </div>
    </PublicLayout>
  );
};
