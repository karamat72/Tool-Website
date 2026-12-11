import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutGrid, List, Plus, Search, Star, Trash2, Zap } from 'lucide-react';
import { AccountShell } from '../../components/layout/AccountShell';
import { useApp } from '../../context/AppContext';
import { PREVIEW_FAVORITE_IDS } from '../../data/mockUserPreview';
import { TOOLS, getToolById } from '../../data/tools';
import { getCategoryBySlug } from '../../data/categories';
import { ToolIcon } from '../../utils/iconMap';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';

export const AccountFavoritesPage: React.FC = () => {
  const { favorites, toggleFavorite, workflowPresets, createWorkflowPreset, deleteWorkflowPreset } = useApp();
  const activeFavIds = favorites.length > 0 ? favorites : PREVIEW_FAVORITE_IDS;

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [presetModalOpen, setPresetModalOpen] = useState(false);
  const [presetName, setPresetName] = useState('');
  const [selectedPresetTools, setSelectedPresetTools] = useState<string[]>([]);

  const favTools = useMemo(() => {
    return activeFavIds
      .map((id) => getToolById(id))
      .filter((t): t is NonNullable<typeof t> => Boolean(t))
      .filter((t) => {
        const matchesSearch =
          !search.trim() ||
          t.name.toLowerCase().includes(search.toLowerCase()) ||
          t.description.toLowerCase().includes(search.toLowerCase());
        const matchesCat = catFilter === 'all' || t.categorySlug === catFilter;
        return matchesSearch && matchesCat;
      });
  }, [activeFavIds, search, catFilter]);

  const handleSavePreset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!presetName.trim() || selectedPresetTools.length === 0) return;
    createWorkflowPreset(presetName.trim(), selectedPresetTools);
    setPresetName('');
    setSelectedPresetTools([]);
    setPresetModalOpen(false);
  };

  return (
    <AccountShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Quick Access · Sync Enabled
            </p>
            <div className="flex items-center gap-3 mt-1">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                Favorite tools
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold tabular-nums">
                {favTools.length} tools saved
              </span>
            </div>
          </div>

          <Link
            to="/tools"
            className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50"
          >
            + Browse More Tools
          </Link>
        </div>

        {/* Search & Filter Row */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex-1 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search within favorites..."
              className="w-full bg-transparent text-sm outline-none text-slate-900 dark:text-white"
            />
          </div>

          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-200"
          >
            <option value="all">All Categories</option>
            {Array.from(new Set(favTools.map((t) => t.categorySlug))).map((slug) => (
              <option key={slug} value={slug}>
                {getCategoryBySlug(slug)?.name || slug}
              </option>
            ))}
          </select>

          <div className="flex items-center p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg cursor-pointer ${
                viewMode === 'grid' ? 'bg-[#4F46E5] text-white' : 'text-slate-400'
              }`}
              aria-label="Grid view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg cursor-pointer ${
                viewMode === 'list' ? 'bg-[#4F46E5] text-white' : 'text-slate-400'
              }`}
              aria-label="List view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase text-slate-400">
                Avg Processing
              </div>
              <div className="text-xl font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                Instant
              </div>
            </div>
            <span className="text-xs font-medium text-emerald-600">Local Engine</span>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase text-slate-400">
                Total Workflows
              </div>
              <div className="text-xl font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {workflowPresets.length} presets
              </div>
            </div>
            <Zap className="w-5 h-5 text-indigo-600" />
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase text-slate-400">
                Offline Ready
              </div>
              <div className="text-xl font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {favTools.length} of {favTools.length} tools
              </div>
            </div>
            <span className="text-xs font-medium text-indigo-600">Browser cached</span>
          </div>
        </div>

        {/* Favorites Grid or List */}
        {favTools.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3">
            <Star className="w-8 h-8 text-amber-400 mx-auto" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              No favorites match your filter
            </h2>
            <p className="text-sm text-slate-500">
              Star any tool across ToolNest to pin it here for 1-click access.
            </p>
            <Link
              to="/tools"
              className="inline-flex px-4 py-2 rounded-xl bg-[#4F46E5] text-white text-sm font-semibold"
            >
              Browse Tools
            </Link>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {favTools.map((tool) => {
              const cat = getCategoryBySlug(tool.categorySlug);
              return (
                <div
                  key={tool.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3.5">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                            cat?.accentBg || 'bg-indigo-50'
                          } ${cat?.accentText || 'text-indigo-600'}`}
                        >
                          <ToolIcon name={tool.iconName} className="w-4 h-4" />
                        </div>
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                            cat?.pillBg || 'bg-slate-100'
                          }`}
                        >
                          {tool.categoryLabel}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(tool.id)}
                        className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        title="Unstar tool"
                      >
                        <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                      </button>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {tool.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2">
                      {tool.description}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">{tool.specBadge}</span>
                    <Link
                      to={`/tool/${tool.id}`}
                      className="px-3.5 py-1.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold"
                    >
                      Launch →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800">
            {favTools.map((tool) => (
              <div
                key={tool.id}
                className="flex items-center justify-between gap-4 px-5 py-3.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <ToolIcon name={tool.iconName} className="w-4 h-4 text-indigo-600 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {tool.name}
                    </div>
                    <div className="text-xs text-slate-500 truncate">{tool.description}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleFavorite(tool.id)}
                    className="p-2 text-amber-500 cursor-pointer"
                  >
                    <Star className="w-4 h-4 fill-amber-400" />
                  </button>
                  <Link
                    to={`/tool/${tool.id}`}
                    className="px-3.5 py-1.5 rounded-xl bg-[#4F46E5] text-white text-xs font-semibold"
                  >
                    Launch →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Organize by Workflows Banner (PDF Page 52 & 106) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Organize by workflows
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Group your favorite utilities into reusable multi-step pipelines for 1-click navigation.
              </p>
            </div>
            <Button size="sm" onClick={() => setPresetModalOpen(true)}>
              <Plus className="w-4 h-4" />
              Create Preset
            </Button>
          </div>

          {workflowPresets.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              {workflowPresets.map((wf) => (
                <div
                  key={wf.id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {wf.name}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {wf.toolIds.map((tid) => {
                        const t = getToolById(tid);
                        return t ? (
                          <Link
                            key={tid}
                            to={`/tool/${tid}`}
                            className="text-[11px] px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-indigo-600 dark:text-indigo-400 hover:underline"
                          >
                            {t.name}
                          </Link>
                        ) : null;
                      })}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteWorkflowPreset(wf.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                    aria-label="Delete workflow"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal
        open={presetModalOpen}
        onClose={() => setPresetModalOpen(false)}
        title="Create Workflow Preset"
      >
        <form onSubmit={handleSavePreset} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Workflow Name
            </label>
            <input
              type="text"
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              placeholder="e.g. Monthly Invoice & PDF Pack"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Select Tools ({selectedPresetTools.length} chosen)
            </label>
            <div className="max-h-48 overflow-y-auto space-y-1 border border-slate-200 dark:border-slate-700 rounded-xl p-2">
              {TOOLS.slice(0, 24).map((tool) => {
                const checked = selectedPresetTools.includes(tool.id);
                return (
                  <label
                    key={tool.id}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-xs cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setSelectedPresetTools((prev) =>
                          checked ? prev.filter((id) => id !== tool.id) : [...prev, tool.id]
                        )
                      }
                      className="accent-[#4F46E5]"
                    />
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {tool.name}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => setPresetModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Preset</Button>
          </div>
        </form>
      </Modal>
    </AccountShell>
  );
};
