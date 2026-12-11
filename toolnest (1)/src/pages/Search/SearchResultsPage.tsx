import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search, ShieldCheck, Star, X, Zap } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { TOOLS } from '../../data/tools';
import { CATEGORIES, getCategoryBySlug } from '../../data/categories';
import { ToolIcon } from '../../utils/iconMap';
import { useApp } from '../../context/AppContext';

export const SearchResultsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const { isFavorite, toggleFavorite } = useApp();

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return TOOLS;
    return TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.categoryLabel.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  }, [query]);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    matches.forEach((t) => {
      map[t.categorySlug] = (map[t.categorySlug] || 0) + 1;
    });
    return map;
  }, [matches]);

  const displayed = useMemo(() => {
    if (categoryFilter === 'all') return matches;
    return matches.filter((t) => t.categorySlug === categoryFilter);
  }, [matches, categoryFilter]);

  const grouped = useMemo(() => {
    return CATEGORIES.map((cat) => ({
      category: cat,
      tools: displayed.filter((t) => t.categorySlug === cat.slug),
    })).filter((g) => g.tools.length > 0);
  }, [displayed]);

  const handleQueryUpdate = (val: string) => {
    setQuery(val);
    if (val.trim()) {
      setSearchParams({ q: val });
    } else {
      setSearchParams({});
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Breadcrumb & Active Result Pill */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Link to="/tools" className="hover:text-[#4F46E5]">
              Catalog
            </Link>
            <span>/</span>
            <span className="font-medium text-slate-900 dark:text-white">
              Search Results
            </span>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#4F46E5] text-white text-xs font-semibold tabular-nums">
            Active Results ({displayed.length})
          </span>
        </div>

        {/* Instant Search Hero Box matching PDF Page 5 & 60 */}
        <div className="rounded-3xl bg-gradient-to-r from-indigo-50/80 via-white to-purple-50/60 dark:from-indigo-950/40 dark:via-slate-900 dark:to-slate-900 border border-indigo-100 dark:border-slate-800 p-5 sm:p-7 space-y-4">
          <p className="text-[11px] font-semibold tracking-wider text-indigo-600 dark:text-indigo-400 uppercase">
            Instant Client-Side Search
          </p>
          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white dark:bg-slate-950 border border-indigo-200 dark:border-slate-700 shadow-xs">
            <Search className="w-5 h-5 text-slate-400 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => handleQueryUpdate(e.target.value)}
              placeholder="Search tools, formats, or utilities..."
              className="w-full bg-transparent text-base font-medium outline-none text-slate-900 dark:text-white"
            />
            {query && (
              <button
                type="button"
                onClick={() => handleQueryUpdate('')}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span>
              <strong className="text-slate-900 dark:text-white tabular-nums">
                {matches.length} results
              </strong>{' '}
              {query.trim() ? `for "${query.trim()}"` : 'across all categories'}
            </span>
            <span>100% In-Browser Index</span>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              categoryFilter === 'all'
                ? 'bg-[#4F46E5] text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            All Results ({matches.length})
          </button>
          {CATEGORIES.filter((c) => categoryCounts[c.slug] > 0).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.slug)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === cat.slug
                  ? 'bg-[#4F46E5] text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {cat.name} ({categoryCounts[cat.slug]})
            </button>
          ))}
        </div>

        {/* Trust Mini Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-3.5 flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0" />
            <div>
              <div className="text-xs font-semibold text-slate-900 dark:text-white">Client-Side</div>
              <div className="text-[11px] text-slate-500">Zero upload latency</div>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-3.5 flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <div className="text-xs font-semibold text-slate-900 dark:text-white">100% Private</div>
              <div className="text-[11px] text-slate-500">Never leaves memory</div>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-3.5 flex items-center gap-3">
            <Zap className="w-5 h-5 text-amber-500 shrink-0" />
            <div>
              <div className="text-xs font-semibold text-slate-900 dark:text-white">Instant Launch</div>
              <div className="text-[11px] text-slate-500">No registration needed</div>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-3.5 flex items-center gap-3">
            <Zap className="w-5 h-5 text-violet-600 shrink-0" />
            <div>
              <div className="text-xs font-semibold text-slate-900 dark:text-white">Browser Native</div>
              <div className="text-[11px] text-slate-500">Canvas &amp; Web APIs</div>
            </div>
          </div>
        </div>

        {/* Grouped Search Results */}
        {grouped.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              No tools matched &ldquo;{query}&rdquo;
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Try searching for keywords like &ldquo;PDF&rdquo;, &ldquo;Image&rdquo;, &ldquo;JSON&rdquo;, &ldquo;MP3&rdquo;, or &ldquo;Calculator&rdquo;.
            </p>
            <Link
              to="/tools"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4F46E5] text-white text-sm font-medium"
            >
              Browse All Tools
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {grouped.map(({ category, tools }) => {
              const cat = getCategoryBySlug(category.slug);
              return (
                <section key={category.id} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center ${category.accentBg} ${category.accentText}`}
                      >
                        <ToolIcon name={category.iconName} className="w-4 h-4" />
                      </div>
                      <h2 className="text-base font-bold text-slate-900 dark:text-white">
                        {category.name}
                      </h2>
                      <span className="text-xs text-slate-500 tabular-nums">
                        {tools.length} matches
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {tools.map((tool) => {
                      const favored = isFavorite(tool.id);
                      return (
                        <div
                          key={tool.id}
                          className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between hover:border-indigo-300 dark:hover:border-indigo-700 transition-all"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-3">
                              <span
                                className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg ${
                                  cat?.pillBg || 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                <ToolIcon name={tool.iconName} className="w-3.5 h-3.5" />
                                {tool.subCategory}
                              </span>
                              <button
                                type="button"
                                onClick={() => toggleFavorite(tool.id)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-amber-500 cursor-pointer"
                                aria-label="Favorite tool"
                              >
                                <Star
                                  className={`w-4 h-4 ${
                                    favored ? 'fill-amber-400 text-amber-500' : ''
                                  }`}
                                />
                              </button>
                            </div>
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">
                              {tool.name}
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                              {tool.description}
                            </p>
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {tool.tags.slice(0, 3).map((tag) => (
                                <span
                                  key={tag}
                                  className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[11px] text-slate-600 dark:text-slate-300"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <span className="text-[11px] text-slate-500">
                              {tool.specBadge}
                            </span>
                            <Link
                              to={`/tool/${tool.id}`}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold transition-colors"
                            >
                              Launch Tool
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </PublicLayout>
  );
};
