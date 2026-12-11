import React from 'react';
import { Link } from 'react-router-dom';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { CATEGORIES } from '../../data/categories';
import { CategoryCard } from '../../components/cards/CategoryCard';
import { TOOLS } from '../../data/tools';

export const CategoriesOverviewPage: React.FC = () => {
  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">
              <Link to="/" className="hover:text-[#4F46E5]">
                Home
              </Link>{' '}
              / <span className="text-slate-900 dark:text-white font-medium">Categories</span>
            </div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
              Browse by Category
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
              Explore {TOOLS.length} browser-native utilities organized across 11 purpose-built suites.
            </p>
          </div>
          <Link
            to="/tools"
            className="text-sm font-semibold text-[#4F46E5] dark:text-indigo-400 hover:underline"
          >
            View full directory →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CATEGORIES.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </div>
    </PublicLayout>
  );
};
