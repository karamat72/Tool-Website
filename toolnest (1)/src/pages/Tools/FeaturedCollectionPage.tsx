import React from 'react';
import { Link } from 'react-router-dom';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { TOOLS } from '../../data/tools';
import { ToolCard } from '../../components/cards/ToolCard';

interface FeaturedCollectionPageProps {
  mode: 'featured' | 'new' | 'popular';
}

export const FeaturedCollectionPage: React.FC<FeaturedCollectionPageProps> = ({ mode }) => {
  const config = {
    featured: {
      title: 'Featured Tools',
      subtitle: 'Curated high-impact browser utilities selected for speed and everyday utility.',
      tools: TOOLS.filter((t) => t.badge === 'Popular' || t.isPopularHomepage).slice(0, 16),
    },
    new: {
      title: 'New Tools',
      subtitle: 'Latest browser-native converters, formatters, and developer utilities.',
      tools: TOOLS.filter((t) => t.badge === 'New' || t.isNewHomepage),
    },
    popular: {
      title: 'Popular Tools',
      subtitle: 'Most frequently launched utilities across PDF, image, audio, crypto, and math.',
      tools: [...TOOLS].sort((a, b) => b.popularityScore - a.popularityScore).slice(0, 20),
    },
  }[mode];

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">
              <Link to="/" className="hover:text-[#4F46E5]">
                Home
              </Link>{' '}
              / <span className="text-slate-900 dark:text-white font-medium">{config.title}</span>
            </div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
              {config.title}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
              {config.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/featured"
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                mode === 'featured'
                  ? 'bg-[#4F46E5] text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              Featured
            </Link>
            <Link
              to="/popular-tools"
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                mode === 'popular'
                  ? 'bg-[#4F46E5] text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              Popular
            </Link>
            <Link
              to="/new-tools"
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                mode === 'new'
                  ? 'bg-[#4F46E5] text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              New
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {config.tools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} variant="directory" />
          ))}
        </div>
      </div>
    </PublicLayout>
  );
};
