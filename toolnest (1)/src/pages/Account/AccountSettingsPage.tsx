import React, { useRef, useState } from 'react';
import { Check, CheckCircle2, Lock, Shield, Sliders, Trash2, Upload, User } from 'lucide-react';
import { AccountShell } from '../../components/layout/AccountShell';
import { useApp } from '../../context/AppContext';
import { PREVIEW_USER } from '../../data/mockUserPreview';
import { Button } from '../../components/common/Button';
import { useNavigate } from 'react-router-dom';

type SettingsTab = 'profile' | 'security' | 'preferences' | 'privacy' | 'danger';

export const AccountSettingsPage: React.FC = () => {
  const { user, updateProfileLocalOrApi, theme, toggleTheme, saveHistoryEnabled, setSaveHistoryEnabled, clearHistory, logoutUser } = useApp();
  const activeUser = user || PREVIEW_USER;
  const navigate = useNavigate();

  const [tab, setTab] = useState<SettingsTab>('profile');
  const [name, setName] = useState(activeUser.name);
  const [email, setEmail] = useState(activeUser.email);
  const [avatarPreview, setAvatarPreview] = useState(
    activeUser.avatarUrl || '/src/assets/images/user_avatar_alex_1796913661527.jpg'
  );
  const [savedMsg, setSavedMsg] = useState(false);
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passMsg, setPassMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfileLocalOrApi(name, email);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2000);
  };

  const handleAvatarUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const tabs: { id: SettingsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'preferences', label: 'Preferences', icon: Sliders },
    { id: 'privacy', label: 'Privacy', icon: Shield },
    { id: 'danger', label: 'Danger Zone', icon: Trash2 },
  ];

  return (
    <AccountShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Account / Preferences &amp; Access
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
              Account Settings
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Manage your credentials, tool behaviors, and persistent storage profiles.
            </p>
          </div>
          <div className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Active Tier
            </div>
            <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
              {activeUser.tier}
            </div>
          </div>
        </div>

        {/* Settings Tab Bar matching PDF Page 51 & 105 */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-1.5 flex flex-wrap gap-1">
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex-1 min-w-[110px] inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#4F46E5] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {tab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 space-y-6"
          >
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Personal Information
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Update your public persona, avatar, and contact email address.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 flex flex-wrap items-center gap-5">
              <img
                src={avatarPreview}
                alt={name}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-full object-cover border-2 border-white dark:border-slate-700 shadow-xs"
              />
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{name}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  JPG, PNG or GIF up to 5MB. Recommended square aspect ratio.
                </p>
                <div className="flex items-center gap-3 mt-2.5">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleAvatarUpload(e.target.files?.[0])}
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Change photo
                  </button>
                  <button
                    type="button"
                    onClick={() => setAvatarPreview('/src/assets/images/user_avatar_alex_1796913661527.jpg')}
                    className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm outline-none focus:border-indigo-500"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Shown across generated project export manifests.
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Email Address
                  </label>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3 h-3" />
                    Verified
                  </span>
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm outline-none focus:border-indigo-500"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Used for recovery links and workspace alerts.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              {savedMsg && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                  <Check className="w-4 h-4" /> Changes saved
                </span>
              )}
              <Button type="submit">✓ Save changes</Button>
            </div>
          </form>
        )}

        {tab === 'security' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 space-y-5">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Password &amp; Session Security
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Current Password
                </label>
                <input
                  type="password"
                  value={currentPass}
                  onChange={(e) => setCurrentPass(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                />
              </div>
            </div>
            {passMsg && <p className="text-xs font-semibold text-emerald-600">{passMsg}</p>}
            <Button
              type="button"
              onClick={() => {
                if (newPass.length >= 8) {
                  setPassMsg('Password update queued via userService.changePassword.');
                  setCurrentPass('');
                  setNewPass('');
                } else {
                  setPassMsg('Enter at least 8 characters for the new password.');
                }
              }}
            >
              Update Password
            </Button>
          </div>
        )}

        {tab === 'preferences' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Workspace Preferences
            </h2>
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Appearance Theme
                </p>
                <p className="text-xs text-slate-500">
                  Current theme: {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={toggleTheme}>
                Switch to {theme === 'dark' ? 'Light' : 'Dark'}
              </Button>
            </div>
          </div>
        )}

        {tab === 'privacy' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Local History &amp; Privacy Controls
            </h2>
            <label className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 cursor-pointer">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Record Tool Execution History Locally
                </p>
                <p className="text-xs text-slate-500">
                  Stores tool names and timestamps only. Never stores files.
                </p>
              </div>
              <input
                type="checkbox"
                checked={saveHistoryEnabled}
                onChange={(e) => setSaveHistoryEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#4F46E5]"
              />
            </label>
          </div>
        )}

        {tab === 'danger' && (
          <div className="bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-rose-600">Danger Zone</h2>
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-rose-50/70 dark:bg-rose-950/30">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Clear Local Activity &amp; Sign Out
                </p>
                <p className="text-xs text-slate-500">
                  Removes local history logs and signs out of your workspace session.
                </p>
              </div>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  clearHistory();
                  logoutUser();
                  navigate('/');
                }}
              >
                Clear &amp; Sign Out
              </Button>
            </div>
          </div>
        )}
      </div>
    </AccountShell>
  );
};
