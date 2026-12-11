import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CategoryMeta } from '../../data/categories';
import { getToolsByCategory } from '../../data/tools';
import { ToolIcon } from '../../utils/iconMap';

interface CategoryCardProps {
  category: CategoryMeta;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({ category }) => {
  const count = getToolsByCategory(category.slug).length;

  return (
    <Link
      to={`/category/${category.slug}`}
      className="group bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between transition-all duration-150 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md"
    >
      <div>
        <div className="flex items-center justify-between gap-3 mb-4">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center ${category.accentBg} ${category.accentText}`}
          >
            <ToolIcon name={category.iconName} className="w-5 h-5" />
          </div>
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 tabular-nums">
            {count} tools
          </span>
        </div>

        <h3 className="text-base font-semibold text-slate-900 dark:text-white group-hover:text-[#4F46E5] dark:group-hover:text-indigo-400 transition-colors">
          {category.name}
        </h3>

        <ul className="mt-2.5 space-y-1 text-xs text-slate-500 dark:text-slate-400">
          {category.previewTools.map((item) => (
            <li key={item} className="truncate">
              • {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800/70 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 group-hover:text-[#4F46E5] dark:group-hover:text-indigo-400">
        Browse Suite
        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
      </div>
    </Link>
  );
};
