import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Share2, ShieldCheck, Star, Zap } from 'lucide-react';
import { PublicLayout } from '../layout/PublicLayout';
import { ToolItem, getToolsByCategory } from '../../data/tools';
import { getCategoryBySlug } from '../../data/categories';
import { ToolIcon } from '../../utils/iconMap';
import { Accordion } from '../common/Accordion';
import { useApp } from '../../context/AppContext';

interface ToolPageShellProps {
  tool: ToolItem;
  children: React.ReactNode;
}

export const ToolPageShell: React.FC<ToolPageShellProps> = ({ tool, children }) => {
  const category = getCategoryBySlug(tool.categorySlug);
  const related = getToolsByCategory(tool.categorySlug)
    .filter((t) => t.id !== tool.id)
    .slice(0, 4);
  const { isFavorite, toggleFavorite } = useApp();
  const favored = isFavorite(tool.id);
  const [shared, setShared] = useState(false);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShared(true);
      setTimeout(() => setShared(false), 1800);
    } catch {
      setShared(true);
      setTimeout(() => setShared(false), 1800);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-10">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Link to="/" className="hover:text-[#4F46E5]">
            Home
          </Link>
          <span>›</span>
          <Link to={`/category/${tool.categorySlug}`} className="hover:text-[#4F46E5]">
            {tool.categoryLabel}
          </Link>
          <span>›</span>
          <span className="font-medium text-slate-900 dark:text-white">{tool.name}</span>
        </nav>

        {/* Tool Header Bar matching Tool website(1).pdf */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-7 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                  category?.accentBg || 'bg-indigo-50'
                } ${category?.accentText || 'text-indigo-600'}`}
              >
                <ToolIcon name={tool.iconName} className="w-6 h-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                    {tool.name}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                    {tool.runtimeMode === 'client' ? '100% Client-Side' : 'Hybrid Ready'}
                  </span>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-3xl">
                  {tool.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => toggleFavorite(tool.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  favored
                    ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50'
                }`}
              >
                <Star className={`w-3.5 h-3.5 ${favored ? 'fill-amber-400 text-amber-500' : ''}`} />
                {favored ? 'Favorited' : 'Favorite'}
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                {shared ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
                {shared ? 'Link Copied' : 'Share'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Local Browser Execution
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-indigo-600" />
              No Watermarks Added
            </span>
            <span>{tool.specBadge}</span>
          </div>
        </div>

        {/* Dedicated Interactive Tool Workspace */}
        <div>{children}</div>

        {/* Advertisement Placement */}
        <div className="rounded-2xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 py-4 px-6 text-center">
          <p className="text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
            Advertisement
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Sponsored utilities help keep ToolNest 100% free for everyone.
          </p>
        </div>

        {/* 3 Simple Steps Section */}
        <section className="space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Streamlined Workflow
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              How to use {tool.name} in 3 simple steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {tool.steps.map((step, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6"
              >
                <div className="w-8 h-8 rounded-lg bg-[#4F46E5] text-white font-bold text-sm flex items-center justify-center mb-4">
                  {idx + 1}
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {step.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQs */}
        <section className="max-w-3xl mx-auto w-full">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Everything you need to know about {tool.name}.
            </p>
          </div>
          <Accordion items={tool.faqs} />
        </section>

        {/* Related Category Utilities */}
        {related.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Related {tool.categoryLabel}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Complementary utilities to streamline your workflow
                </p>
              </div>
              <Link
                to={`/category/${tool.categorySlug}`}
                className="text-xs font-semibold text-[#4F46E5] dark:text-indigo-400 hover:underline"
              >
                View all →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/tool/${rel.id}`}
                  className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${
                        category?.accentBg || 'bg-indigo-50'
                      } ${category?.accentText || 'text-indigo-600'}`}
                    >
                      <ToolIcon name={rel.iconName} className="w-4 h-4" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {rel.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                      {rel.description}
                    </p>
                  </div>
                  <span className="mt-4 text-xs font-semibold text-[#4F46E5] dark:text-indigo-400">
                    Open tool →
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </PublicLayout>
  );
};
