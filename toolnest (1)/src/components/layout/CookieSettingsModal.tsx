import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { useApp } from '../../context/AppContext';

export const CookieSettingsModal: React.FC = () => {
  const { cookieModalOpen, closeCookieModal } = useApp();
  const [preferencesCookie, setPreferencesCookie] = useState(true);
  const [localHistoryCookie, setLocalHistoryCookie] = useState(true);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = () => {
    localStorage.setItem(
      'toolnest_cookie_consent',
      JSON.stringify({
        essential: true,
        preferences: preferencesCookie,
        localHistory: localHistoryCookie,
      })
    );
    setSavedNotice(true);
    setTimeout(() => {
      setSavedNotice(false);
      closeCookieModal();
    }, 600);
  };

  return (
    <Modal open={cookieModalOpen} onClose={closeCookieModal} title="Cookie & Local Storage Settings">
      <div className="p-6 space-y-4">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          ToolNest runs zero third-party advertising trackers or behavioral analytics. Manage what local browser storage preferences are retained on your device.
        </p>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Essential Session Storage
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Required for navigation, theme state, and security tokens.
              </p>
            </div>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              Always Active
            </span>
          </div>

          <label className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Workspace Preferences
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Remembers dark mode, default export quality, and starred tools.
              </p>
            </div>
            <input
              type="checkbox"
              checked={preferencesCookie}
              onChange={(e) => setPreferencesCookie(e.target.checked)}
              className="w-4 h-4 accent-[#4F46E5]"
            />
          </label>

          <label className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Local Tool History
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Stores recent tool names and timestamps locally (never files).
              </p>
            </div>
            <input
              type="checkbox"
              checked={localHistoryCookie}
              onChange={(e) => setLocalHistoryCookie(e.target.checked)}
              className="w-4 h-4 accent-[#4F46E5]"
            />
          </label>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button variant="outline" onClick={closeCookieModal}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave}>
            {savedNotice ? 'Saved!' : 'Save Preferences'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
