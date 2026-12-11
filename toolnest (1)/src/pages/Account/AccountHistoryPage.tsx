import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, RotateCcw, Search, ShieldCheck, Trash2 } from 'lucide-react';
import { AccountShell } from '../../components/layout/AccountShell';
import { useApp } from '../../context/AppContext';
import { getToolById } from '../../data/tools';
import { getCategoryBySlug } from '../../data/categories';
import { ToolIcon } from '../../utils/iconMap';

export const AccountHistoryPage: React.FC = () => {
  const {
    history,
    saveHistoryEnabled,
    setSaveHistoryEnabled,
    clearHistory,
  } = useApp();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');

  const filtered = useMemo(() => {
    return history.filter((item) => {
      const matchesSearch =
        !search.trim() ||
        item.toolName.toLowerCase().includes(search.toLowerCase()) ||
        item.summary.toLowerCase().includes(search.toLowerCase());
      const matchesCat = catFilter === 'all' || item.category === catFilter;
      return matchesSearch && matchesCat;
    });
  }, [history, search, catFilter]);

  const weeklyBars = [
    { day: 'Mon', val: 35 },
    { day: 'Tue', val: 52 },
    { day: 'Wed', val: 92 },
    { day: 'Thu', val: 48 },
    { day: 'Fri', val: 68 },
    { day: 'Sat', val: 28 },
    { day: 'Sun', val: 38 },
  ];

  const categories = Array.from(new Set(history.map((h) => h.category)));

  return (
    <AccountShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Activity Log · Zero Telemetry
            </p>
            <div className="flex items-center gap-3 mt-1">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                History
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                {history.length} executions logged
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Only tool names and timestamps are kept locally. Processed files are never stored or uploaded.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={saveHistoryEnabled}
                onChange={(e) => setSaveHistoryEnabled(e.target.checked)}
                className="accent-[#4F46E5]"
              />
              Save my history
            </label>
            <button
              type="button"
              onClick={clearHistory}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-semibold hover:bg-rose-100 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear all history
            </button>
          </div>
        </div>

        {/* Weekly Usage Rhythm & Security Status */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Activity Breakdown
                </p>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Weekly Usage Rhythm
                </h2>
              </div>
              <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                Local Processing
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2 items-end h-28 pt-2">
              {weeklyBars.map((b) => (
                <div key={b.day} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <div
                    className={`w-full rounded-t-lg transition-all ${
                      b.day === 'Wed'
                        ? 'bg-[#4F46E5]'
                        : 'bg-indigo-100 dark:bg-indigo-950/70'
                    }`}
                    style={{ height: `${b.val}%` }}
                  />
                  <span className="text-[11px] text-slate-400">{b.day}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Privacy Status
              </p>
              <div className="flex items-center gap-2 mt-1.5 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                <ShieldCheck className="w-4 h-4" />
                Client Isolated
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                No document hashes, clipboard captures, or file payloads leave your local session memory.
              </p>
            </div>
            <div className="pt-3 mt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400">
              Auto-prune cycle: 30 days inactivity
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex-1 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search history by tool name, category, or parameter..."
              className="w-full bg-transparent text-sm outline-none text-slate-900 dark:text-white"
            />
          </div>

          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-200"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCatFilter('all');
            }}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        {/* History List */}
        {filtered.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-2">
            <Clock className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-base font-semibold text-slate-900 dark:text-white">
              No history entries yet
            </p>
            <p className="text-xs text-slate-500">
              Run any utility across ToolNest to see your recent activity here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((entry) => {
              const tool = getToolById(entry.toolId);
              const cat = tool ? getCategoryBySlug(tool.categorySlug) : undefined;
              return (
                <div
                  key={entry.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl px-5 py-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        cat?.accentBg || 'bg-indigo-50'
                      } ${cat?.accentText || 'text-indigo-600'}`}
                    >
                      <ToolIcon name={tool?.iconName || 'FileText'} className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">
                          {entry.toolName}
                        </span>
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded-md ${
                            cat?.pillBg || 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {entry.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {new Date(entry.timestamp).toLocaleString()} · {entry.summary}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={`/tool/${entry.toolId}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-[#4F46E5] hover:text-white text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Open again
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AccountShell>
  );
};
