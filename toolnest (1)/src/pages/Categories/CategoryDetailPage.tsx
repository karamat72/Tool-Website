import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldCheck, Star, Zap } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { CATEGORIES, getCategoryBySlug } from '../../data/categories';
import { getToolsByCategory } from '../../data/tools';
import { ToolIcon } from '../../utils/iconMap';
import { Accordion } from '../../components/common/Accordion';
import { useApp } from '../../context/AppContext';

export const CategoryDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const category = getCategoryBySlug(slug || 'pdf-tools');
  const [activeFilter, setActiveFilter] = useState('All');
  const { isFavorite, toggleFavorite } = useApp();

  const categoryTools = useMemo(
    () => (category ? getToolsByCategory(category.slug) : []),
    [category]
  );

  const filteredTools = useMemo(() => {
    if (activeFilter === 'All') return categoryTools;
    return categoryTools.filter((t) => t.subCategory === activeFilter);
  }, [categoryTools, activeFilter]);

  if (!category) {
    return (
      <PublicLayout>
        <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Category Not Found
          </h1>
          <Link
            to="/categories"
            className="inline-flex px-4 py-2 rounded-xl bg-[#4F46E5] text-white text-sm font-medium"
          >
            Browse All Categories
          </Link>
        </div>
      </PublicLayout>
    );
  }

  const categoryFaqs = [
    {
      question: `Is there any limit on ${category.name} usage?`,
      answer: `No. Every utility inside ${category.name} runs free without daily limits or registration walls.`,
    },
    {
      question: `How does client-side processing work for ${category.name}?`,
      answer:
        'Your files and inputs are processed inside your local browser memory using native Web APIs, HTML5 Canvas, and WebAssembly pipelines.',
    },
    {
      question: 'Are processed outputs watermark-free?',
      answer: 'Yes. All downloads and exports are 100% clean with zero watermarks added.',
    },
    {
      question: 'Can I use these tools offline once loaded?',
      answer:
        'Client-side converters, calculators, and formatters continue operating directly in your browser tab without continuous network access.',
    },
  ];

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Link to="/" className="hover:text-[#4F46E5]">
            Home
          </Link>
          <span>›</span>
          <Link to="/categories" className="hover:text-[#4F46E5]">
            Categories
          </Link>
          <span>›</span>
          <span className="font-medium text-slate-900 dark:text-white">
            {category.name}
          </span>
        </div>

        {/* Category Hero Banner matching PDF Pages 2 & 57 */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${category.accentBg} ${category.accentText}`}
            >
              <ToolIcon name={category.iconName} className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                  {category.name}
                </h1>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold tabular-nums ${category.pillBg}`}
                >
                  {categoryTools.length} tools
                </span>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-2xl">
                {category.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Client State
              </div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                Offline Ready
              </div>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Execution
              </div>
              <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                Browser Native
              </div>
            </div>
          </div>
        </div>

        {/* Sub-Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {category.subFilters.map((filter) => {
              const count =
                filter === 'All'
                  ? categoryTools.length
                  : categoryTools.filter((t) => t.subCategory === filter).length;
              if (filter !== 'All' && count === 0) return null;
              const active = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#4F46E5] text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {filter} ({count})
                </button>
              );
            })}
          </div>
          <span className="text-xs text-slate-400">Zero Server Uploads</span>
        </div>

        {/* Main 3-Col Tools + Right Sidebar Layout (PDF Pages 2 & 57) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredTools.map((tool) => {
              const favored = isFavorite(tool.id);
              return (
                <div
                  key={tool.id}
                  className="group bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md transition-all"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3.5">
                      <Link
                        to={`/tool/${tool.id}`}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center ${category.accentBg} ${category.accentText}`}
                      >
                        <ToolIcon name={tool.iconName} className="w-5 h-5" />
                      </Link>
                      <div className="flex items-center gap-1.5">
                        {tool.badge && (
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                              tool.badge === 'New'
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                            }`}
                          >
                            {tool.badge}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleFavorite(tool.id)}
                          className="p-1.5 rounded-lg text-slate-300 hover:text-amber-500 cursor-pointer"
                          aria-label="Favorite"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              favored ? 'fill-amber-400 text-amber-500' : ''
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    <Link to={`/tool/${tool.id}`} className="block">
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white group-hover:text-[#4F46E5] transition-colors">
                        {tool.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed line-clamp-2">
                        {tool.description}
                      </p>
                    </Link>
                  </div>

                  <Link
                    to={`/tool/${tool.id}`}
                    className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs"
                  >
                    <span className="text-slate-500 dark:text-slate-400 font-medium">
                      {tool.specBadge}
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#4F46E5] transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              );
            })}
          </div>

          {/* Right Sidebar: Other Categories + Client-Side Info + Ad */}
          <aside className="lg:col-span-3 space-y-5">
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Other Categories
                </h3>
                <span className="text-xs text-slate-400">11 suites</span>
              </div>
              <div className="space-y-1">
                {CATEGORIES.filter((c) => c.slug !== category.slug).map((c) => (
                  <Link
                    key={c.id}
                    to={`/category/${c.slug}`}
                    onClick={() => setActiveFilter('All')}
                    className="flex items-center justify-between px-2.5 py-2 rounded-xl text-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <span className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
                      <ToolIcon name={c.iconName} className={`w-3.5 h-3.5 ${c.accentText}`} />
                      {c.name}
                    </span>
                    <span className="text-slate-400 tabular-nums">
                      {getToolsByCategory(c.slug).length}
                    </span>
                  </Link>
                ))}
              </div>
              <Link
                to="/tools"
                className="mt-4 w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
              >
                View Directory →
              </Link>
            </div>

            <div className="bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/50 rounded-2xl p-5 space-y-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                100% Client-Side Engine
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Documents and media stay inside your local browser sandbox instead of remote compute servers.
              </p>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  Zero cloud logs or data dumps
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  No arbitrary page or count limits
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  Clean exports with no watermarks
                </li>
              </ul>
            </div>

            <div className="rounded-2xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 p-5 text-center space-y-2">
              <p className="text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                Advertisement
              </p>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Sponsor {category.name}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Reach developers and creators working in this suite daily.
              </p>
              <Link
                to="/contact"
                className="inline-block mt-1 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                Partner With Us
              </Link>
            </div>
          </aside>
        </div>

        {/* Architecture & Capabilities Section (PDF Pages 3 & 58) */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1">
              Architecture &amp; Capabilities
            </p>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              About our free client-side {category.name.toLowerCase()}
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-4xl">
            {category.longDescription} There are no artificial throttles, no mandatory registrations, and no restrictive paywalls capping your daily tasks. You retain complete ownership and strict custody over your files at every phase.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
              <div className="text-xl font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                0 KB
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Data transmitted on local runs
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
              <div className="text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                100%
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Free forever, no paywall
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
              <div className="text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                Local
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Browser memory sandbox
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
              <div className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-1">
                <Zap className="w-5 h-5 text-emerald-500" />
                Instant
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Zero upload wait time
              </div>
            </div>
          </div>
        </section>

        {/* Category FAQs */}
        <section className="max-w-3xl mx-auto">
          <div className="text-center mb-6">
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
              Got Questions?
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              Frequently Asked Questions
            </h2>
          </div>
          <Accordion items={categoryFaqs} />
        </section>
      </div>
    </PublicLayout>
  );
};
