import React, { useEffect, useRef, useState } from 'react';
import { Search, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { TOOLS } from '../../data/tools';
import { ToolIcon } from '../../utils/iconMap';
import { getCategoryBySlug } from '../../data/categories';

interface SearchBarProps {
  placeholder?: string;
  size?: 'compact' | 'hero';
  initialQuery?: string;
  onQueryChange?: (q: string) => void;
  enableKeyboardShortcut?: boolean;
  className?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  placeholder = 'Search 100+ tools...',
  size = 'compact',
  initialQuery = '',
  onQueryChange,
  enableKeyboardShortcut = false,
  className = '',
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [focused, setFocused] = useState(false);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    if (!enableKeyboardShortcut) return;
    const handleKey = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [enableKeyboardShortcut]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const suggestions = query.trim()
    ? TOOLS.filter(
        (t) =>
          t.name.toLowerCase().includes(query.toLowerCase()) ||
          t.categoryLabel.toLowerCase().includes(query.toLowerCase()) ||
          t.tags.some((tag) => tag.toLowerCase().includes(query.toLowerCase()))
      ).slice(0, 6)
    : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFocused(false);
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    } else {
      navigate('/tools');
    }
  };

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <form onSubmit={handleSubmit}>
        <div
          className={`flex items-center bg-white dark:bg-slate-900 border transition-all ${
            focused
              ? 'border-indigo-500 ring-3 ring-indigo-500/10'
              : 'border-slate-200 dark:border-slate-700'
          } ${
            size === 'hero'
              ? 'rounded-2xl px-4 py-3.5 shadow-sm'
              : 'rounded-xl px-3 py-1.5'
          }`}
        >
          <Search
            className={`text-slate-400 shrink-0 ${
              size === 'hero' ? 'w-5 h-5 mr-3' : 'w-4 h-4 mr-2'
            }`}
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onFocus={() => setFocused(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              onQueryChange?.(e.target.value);
            }}
            placeholder={placeholder}
            className={`w-full bg-transparent outline-none text-slate-900 dark:text-slate-100 placeholder:text-slate-400 ${
              size === 'hero' ? 'text-base' : 'text-sm'
            }`}
          />
          <span className="ml-2 px-2 py-0.5 text-xs font-mono text-slate-400 bg-slate-100 dark:bg-slate-800 rounded-md shrink-0">
            /
          </span>
        </div>
      </form>

      {focused && suggestions.length > 0 && (
        <div className="absolute left-0 right-0 mt-2 z-50 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl overflow-hidden">
          <div className="px-3 py-2 text-xs font-medium text-slate-400 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span>Matching Tools</span>
            <button
              type="button"
              onClick={handleSubmit}
              className="text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              See all results
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {suggestions.map((tool) => {
              const cat = getCategoryBySlug(tool.categorySlug);
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => {
                    setFocused(false);
                    navigate(`/tool/${tool.id}`);
                  }}
                  className="w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        cat?.accentBg || 'bg-indigo-50'
                      } ${cat?.accentText || 'text-indigo-600'}`}
                    >
                      <ToolIcon name={tool.iconName} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
                        {tool.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {tool.categoryLabel} · {tool.specBadge}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
