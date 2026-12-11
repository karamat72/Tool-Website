import React from 'react';
import { Link } from 'react-router-dom';
import { Star, ArrowRight } from 'lucide-react';
import { ToolItem } from '../../data/tools';
import { getCategoryBySlug } from '../../data/categories';
import { ToolIcon } from '../../utils/iconMap';
import { useApp } from '../../context/AppContext';

interface ToolCardProps {
  tool: ToolItem;
  variant?: 'default' | 'compact' | 'directory';
}

export const ToolCard: React.FC<ToolCardProps> = ({ tool, variant = 'default' }) => {
  const { isFavorite, toggleFavorite } = useApp();
  const favored = isFavorite(tool.id);
  const category = getCategoryBySlug(tool.categorySlug);

  return (
    <div className="group relative bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between transition-all duration-150 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <Link
            to={`/tool/${tool.id}`}
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
              category?.accentBg || 'bg-indigo-50'
            } ${category?.accentText || 'text-indigo-600'}`}
          >
            <ToolIcon name={tool.iconName} className="w-5 h-5" />
          </Link>

          <div className="flex items-center gap-2">
            {tool.badge && variant === 'directory' && (
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                  tool.badge === 'New'
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300'
                }`}
              >
                {tool.badge}
              </span>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleFavorite(tool.id);
              }}
              aria-label={favored ? `Remove ${tool.name} from favorites` : `Save ${tool.name} to favorites`}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                favored
                  ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/40'
                  : 'text-slate-300 dark:text-slate-600 hover:text-amber-500 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Star className={`w-4 h-4 ${favored ? 'fill-amber-400' : ''}`} />
            </button>
          </div>
        </div>

        <Link to={`/tool/${tool.id}`} className="block">
          <h3 className="text-[15px] font-semibold text-slate-900 dark:text-white group-hover:text-[#4F46E5] dark:group-hover:text-indigo-400 transition-colors">
            {tool.name}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed line-clamp-2">
            {tool.description}
          </p>
        </Link>
      </div>

      <Link
        to={`/tool/${tool.id}`}
        className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800/70 flex items-center justify-between gap-2"
      >
        <span
          className={`text-[11px] font-medium px-2.5 py-0.5 rounded-md ${
            category?.pillBg || 'bg-slate-100 text-slate-700'
          }`}
        >
          {variant === 'directory' ? tool.specBadge : tool.categoryLabel}
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 group-hover:text-[#4F46E5] dark:group-hover:text-indigo-400 transition-colors">
          {variant === 'directory' ? 'Run' : ''}
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </Link>
    </div>
  );
};
