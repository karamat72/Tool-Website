import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, LayoutGrid, List, Search, ShieldCheck, Zap } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { CATEGORIES } from '../../data/categories';
import { TOOLS } from '../../data/tools';
import { ToolCard } from '../../components/cards/ToolCard';
import { Dropdown } from '../../components/common/Dropdown';
import { ToolIcon } from '../../utils/iconMap';

export const AllToolsPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('popular');
  const [denseView, setDenseView] = useState(false);

  const filteredTools = useMemo(() => {
    let list = [...TOOLS];
    if (activeCategory !== 'all') {
      list = list.filter((t) => t.categorySlug === activeCategory);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.includes(q))
      );
    }
    if (sortBy === 'popular') {
      list.sort((a, b) => b.popularityScore - a.popularityScore);
    } else if (sortBy === 'name') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'new') {
      list.sort((a, b) => (b.badge === 'New' ? 1 : 0) - (a.badge === 'New' ? 1 : 0));
    }
    return list;
  }, [activeCategory, search, sortBy]);

  const groupedByCategory = useMemo(() => {
    const groups: { category: (typeof CATEGORIES)[0]; tools: typeof TOOLS }[] = [];
    CATEGORIES.forEach((cat) => {
      const catTools = filteredTools.filter((t) => t.categorySlug === cat.slug);
      if (catTools.length > 0) {
        groups.push({ category: cat, tools: catTools });
      }
    });
    return groups;
  }, [filteredTools]);

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* Header Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-2">
              <span>100% Client-Side Engine</span>
              <span aria-hidden="true">·</span>
              <span>Zero Data Ingestion</span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                All Tools
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold tabular-nums">
                {TOOLS.length} free tools
              </span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-2xl">
              Fast, local, and completely free browser utilities with zero cloud uploads. Your data never leaves this machine.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-2.5">
              <Zap className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                  Processing
                </div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  Instant Local
                </div>
              </div>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                  Privacy
                </div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  Isolated Sandbox
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Search + Sort + Dense View Toolbar */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 space-y-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            <div className="flex-1 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by tool name, input format, or keyword (e.g. compress, pdf, jwt, qr code)..."
                className="w-full bg-transparent text-sm outline-none text-slate-900 dark:text-white placeholder:text-slate-400"
              />
            </div>

            <div className="flex items-center gap-2.5">
              <Dropdown
                value={sortBy}
                onChange={setSortBy}
                options={[
                  { value: 'popular', label: 'Sort by: Most Popular' },
                  { value: 'name', label: 'Sort by: A to Z' },
                  { value: 'new', label: 'Sort by: Newest' },
                ]}
              />
              <button
                type="button"
                onClick={() => setDenseView((p) => !p)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  denseView
                    ? 'bg-[#4F46E5] border-[#4F46E5] text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50'
                }`}
              >
                {denseView ? <List className="w-4 h-4" /> : <LayoutGrid className="w-4 h-4" />}
                {denseView ? 'Card View' : 'Dense View'}
              </button>
            </div>
          </div>

          {/* Category Filter Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeCategory === 'all'
                  ? 'bg-[#4F46E5] text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              All ({TOOLS.length})
            </button>
            {CATEGORIES.map((cat) => {
              const count = TOOLS.filter((t) => t.categorySlug === cat.slug).length;
              const active = activeCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.slug)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#4F46E5] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Grouped Tool Sections */}
        {groupedByCategory.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center">
            <p className="text-base font-semibold text-slate-900 dark:text-white">
              No matching tools found
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Try clearing your filter or searching for another format.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setActiveCategory('all');
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-[#4F46E5] text-white text-sm font-medium cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {groupedByCategory.map(({ category, tools }) => (
              <section key={category.id} className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${category.accentBg} ${category.accentText}`}
                    >
                      <ToolIcon name={category.iconName} className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                          {category.name}
                        </h2>
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 tabular-nums">
                          {tools.length} tools
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {category.description}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={`/category/${category.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
                  >
                    See all {tools.length} tools
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {denseView ? (
                  <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
                    {tools.map((tool) => (
                      <Link
                        key={tool.id}
                        to={`/tool/${tool.id}`}
                        className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <ToolIcon
                            name={tool.iconName}
                            className={`w-4 h-4 shrink-0 ${category.accentText}`}
                          />
                          <div className="min-w-0">
                            <span className="text-sm font-semibold text-slate-900 dark:text-white">
                              {tool.name}
                            </span>
                            <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400 ml-3">
                              {tool.description}
                            </span>
                          </div>
                        </div>
                        <span className="text-xs font-semibold text-[#4F46E5] dark:text-indigo-400 inline-flex items-center gap-1 shrink-0">
                          Run <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {tools.map((tool) => (
                      <ToolCard key={tool.id} tool={tool} variant="directory" />
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>
        )}

        {/* Bottom Suggest a Tool CTA matching PDF Page 1 & 56 */}
        <section className="rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div>
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1">
              Open Utility Architecture
            </p>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Missing a specific calculation or converter?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-xl">
              We build and maintain local client-side utilities requested by the community. Request a new converter or formatting tool anytime.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/contact?topic=suggest"
              className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50"
            >
              Suggest a Tool
            </Link>
            <Link
              to="/about"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-semibold"
            >
              Architecture Specs
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
};
