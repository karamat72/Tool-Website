import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  FileUp,
  Layers,
  ShieldCheck,
  Star,
  TrendingUp,
} from 'lucide-react';
import { AccountShell } from '../../components/layout/AccountShell';
import { useApp } from '../../context/AppContext';
import { PREVIEW_FAVORITE_IDS, PREVIEW_USER } from '../../data/mockUserPreview';
import { TOOLS, getToolById } from '../../data/tools';
import { CATEGORIES, getCategoryBySlug } from '../../data/categories';
import { ToolIcon } from '../../utils/iconMap';

export const AccountDashboardPage: React.FC = () => {
  const { user, favorites, history } = useApp();
  const activeUser = user || PREVIEW_USER;
  const favIds = favorites.length > 0 ? favorites : PREVIEW_FAVORITE_IDS;
  const favTools = favIds
    .map((id) => getToolById(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const recommended = TOOLS.filter((t) =>
    ['svg-optimizer', 'diff-checker', 'webp-converter', 'emi-calculator'].includes(t.id)
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [suggestedRoute, setSuggestedRoute] = useState<{ file: string; toolId: string; label: string } | null>(null);
  const navigate = useNavigate();

  const handleSmartDrop = (file: File | undefined) => {
    if (!file) return;
    const name = file.name.toLowerCase();
    if (name.endsWith('.pdf')) {
      setSuggestedRoute({ file: file.name, toolId: 'compress-pdf', label: 'Compress PDF' });
    } else if (/\.(png|jpg|jpeg|webp|gif)$/.test(name)) {
      setSuggestedRoute({ file: file.name, toolId: 'image-resizer', label: 'Image Resizer' });
    } else if (/\.(mp4|mov|webm|mp3|wav)$/.test(name)) {
      setSuggestedRoute({ file: file.name, toolId: 'mp4-to-mp3', label: 'MP4 to MP3' });
    } else if (/\.(zip|tar|gz|rar)$/.test(name)) {
      setSuggestedRoute({ file: file.name, toolId: 'zip-extractor', label: 'ZIP Extractor' });
    } else {
      setSuggestedRoute({ file: file.name, toolId: 'file-hash-verifier', label: 'File Hash Verifier' });
    }
  };

  return (
    <AccountShell>
      <div className="space-y-8">
        {/* Top Greeting */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Workspace Active · Local Processing
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
              Good morning, {activeUser.name.split(' ')[0]}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Here is what is happening with your tools today.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/account/history"
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50"
            >
              Activity Log
            </Link>
            <Link
              to="/tools"
              className="px-3.5 py-2 rounded-xl bg-[#4F46E5] text-white text-xs font-semibold hover:bg-[#4338CA]"
            >
              Explore Directory
            </Link>
          </div>
        </div>

        {/* 3 KPI Summary Cards (PDF Page 49 & 103) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Tools Used This Month
              </p>
              <div className="flex items-baseline gap-2 mt-1.5">
                <span className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {Math.max(28, history.length)}
                </span>
                <span className="text-xs text-slate-400">tools</span>
              </div>
              <span className="inline-block mt-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                +14% vs last month
              </span>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Favorite Tools
              </p>
              <div className="flex items-baseline gap-2 mt-1.5">
                <span className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {favTools.length}
                </span>
                <span className="text-xs text-slate-400">starred</span>
              </div>
              <Link
                to="/account/favorites"
                className="inline-block mt-2 text-xs font-semibold text-[#4F46E5] hover:underline"
              >
                Jump to star deck →
              </Link>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-500 flex items-center justify-center">
              <Star className="w-5 h-5 fill-amber-400" />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Files Processed
              </p>
              <div className="flex items-baseline gap-2 mt-1.5">
                <span className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                  142
                </span>
                <span className="text-xs text-slate-400">files</span>
              </div>
              <span className="inline-block mt-2 text-xs text-slate-500">
                Processed locally · 0 B sent to cloud
              </span>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Main 2-Column Workspace */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left 8 Cols: Your Favorites + Continue where you left off */}
          <div className="xl:col-span-8 space-y-8">
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Your favorites
                  </h2>
                  <span className="text-xs text-slate-400 tabular-nums">({favTools.length})</span>
                </div>
                <Link
                  to="/account/favorites"
                  className="text-xs font-semibold text-[#4F46E5] hover:underline"
                >
                  Manage all →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
                {favTools.slice(0, 8).map((tool) => {
                  const cat = getCategoryBySlug(tool.categorySlug);
                  return (
                    <Link
                      key={tool.id}
                      to={`/tool/${tool.id}`}
                      className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                              cat?.accentBg || 'bg-indigo-50'
                            } ${cat?.accentText || 'text-indigo-600'}`}
                          >
                            <ToolIcon name={tool.iconName} className="w-4 h-4" />
                          </div>
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                        </div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          {tool.categoryLabel}
                        </p>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 truncate">
                          {tool.name}
                        </h3>
                      </div>
                      <span className="mt-3 text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                        {tool.specBadge}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>

            {/* Continue where you left off */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-500" />
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Continue where you left off
                  </h2>
                </div>
                <Link
                  to="/account/history"
                  className="text-xs font-semibold text-[#4F46E5] hover:underline"
                >
                  View full history
                </Link>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800">
                {history.slice(0, 5).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 px-5 py-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {item.toolName}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {item.summary}
                      </p>
                    </div>
                    <Link
                      to={`/tool/${item.toolId}`}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-[#4F46E5] hover:text-white text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors shrink-0"
                    >
                      Open →
                    </Link>
                  </div>
                ))}
              </div>
            </section>

            {/* Recommended for you */}
            <section className="space-y-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Recommended for you
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
                {recommended.map((tool) => {
                  const cat = getCategoryBySlug(tool.categorySlug);
                  return (
                    <Link
                      key={tool.id}
                      to={`/tool/${tool.id}`}
                      className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 hover:border-indigo-300 transition-all"
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${
                          cat?.accentBg || 'bg-indigo-50'
                        } ${cat?.accentText || 'text-indigo-600'}`}
                      >
                        <ToolIcon name={tool.iconName} className="w-4 h-4" />
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {tool.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                        {tool.description}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </section>

            {/* Explore All Categories Mini Grid (PDF Page 50 & 104) */}
            <section className="space-y-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Explore all categories
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {CATEGORIES.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.slug}`}
                    className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 hover:border-indigo-300 transition-all"
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2.5 ${cat.accentBg} ${cat.accentText}`}
                    >
                      <ToolIcon name={cat.iconName} className="w-4 h-4" />
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {cat.name}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {TOOLS.filter((t) => t.categorySlug === cat.slug).length} tools
                    </div>
                  </Link>
                ))}
                <Link
                  to="/tools"
                  className="bg-[#4F46E5] hover:bg-[#4338CA] text-white rounded-2xl p-4 flex flex-col justify-between transition-colors"
                >
                  <ArrowRight className="w-5 h-5" />
                  <div>
                    <div className="text-xs font-bold">Directory</div>
                    <div className="text-[11px] text-indigo-100">View all 11 suites →</div>
                  </div>
                </Link>
              </div>
            </section>
          </div>

          {/* Right 4 Cols: Universal File Drop + Client-Side Privacy */}
          <div className="xl:col-span-4 space-y-5">
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Universal File Drop
                </h3>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                  Auto-Detect
                </span>
              </div>

              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleSmartDrop(e.dataTransfer.files?.[0]);
                }}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-indigo-400 rounded-2xl p-6 text-center cursor-pointer transition-colors"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={(e) => handleSmartDrop(e.target.files?.[0])}
                />
                <FileUp className="w-7 h-7 text-indigo-600 mx-auto mb-2" />
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Drop any PDF, Image, Audio or ZIP
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  ToolNest will suggest the exact tool automatically.
                </p>
              </div>

              {suggestedRoute && (
                <div className="p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-900 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {suggestedRoute.file}
                    </p>
                    <p className="text-[11px] text-indigo-700 dark:text-indigo-300">
                      Suggested: {suggestedRoute.label}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/tool/${suggestedRoute.toolId}`)}
                    className="px-3 py-1.5 rounded-lg bg-[#4F46E5] text-white text-xs font-semibold shrink-0 cursor-pointer"
                  >
                    Open →
                  </button>
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-xs">
                <ShieldCheck className="w-4 h-4" />
                100% Client-Side Privacy
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Your files never touch remote servers. Cryptographic hashing, image resizing, and PDF edits execute inside your browser sandbox.
              </p>
            </div>
          </div>
        </div>
      </div>
    </AccountShell>
  );
};
