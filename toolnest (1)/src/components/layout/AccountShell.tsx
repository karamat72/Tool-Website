import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Grid2x2,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Settings,
  Star,
  Sun,
  X,
} from 'lucide-react';
import { ToolNestLogo } from '../layout/Navbar';
import { CATEGORIES } from '../../data/categories';
import { getToolsByCategory } from '../../data/tools';
import { ToolIcon } from '../../utils/iconMap';
import { SearchBar } from '../common/SearchBar';
import { useApp } from '../../context/AppContext';
import { PREVIEW_USER } from '../../data/mockUserPreview';

export const AccountShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { theme, toggleTheme, user, logoutUser } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const activeUser = user || PREVIEW_USER;

  const coreLinks = [
    { to: '/account', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/account/favorites', label: 'Favorites', icon: Star, end: false },
    { to: '/account/history', label: 'History', icon: History, end: false },
    { to: '/tools', label: 'All Tools', icon: Grid2x2, end: false },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full justify-between p-4">
      <div className="space-y-6">
        <Link to="/" className="flex items-center gap-2.5 px-2">
          <ToolNestLogo />
          <div>
            <div className="text-base font-bold text-slate-900 dark:text-white leading-none">
              ToolNest
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mt-0.5">
              Account Portal
            </div>
          </div>
        </Link>

        <div>
          <p className="px-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Core Navigation
          </p>
          <nav className="space-y-1">
            {coreLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#4F46E5] text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div>
          <p className="px-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Categories
          </p>
          <div className="space-y-0.5 max-h-[300px] overflow-y-auto pr-1">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                onClick={() => setSidebarOpen(false)}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <span className="flex items-center gap-2 truncate">
                  <ToolIcon name={cat.iconName} className={`w-3.5 h-3.5 shrink-0 ${cat.accentText}`} />
                  <span className="truncate">{cat.name}</span>
                </span>
                <span className="text-[11px] text-slate-400 tabular-nums">
                  {getToolsByCategory(cat.slug).length}
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-slate-100 dark:bg-slate-800/70 p-3 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            Advertisement
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Sponsor placement
          </p>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-1">
        <NavLink
          to="/account/settings"
          onClick={() => setSidebarOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
              isActive
                ? 'bg-[#4F46E5] text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`
          }
        >
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </NavLink>
        <button
          type="button"
          onClick={() => {
            logoutUser();
            navigate('/');
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Log out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F9FB] dark:bg-[#0B0F19] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white dark:bg-slate-950 border-r border-slate-200/80 dark:border-slate-800 sticky top-0 h-screen overflow-y-auto">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-slate-950/50"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-72 h-full bg-white dark:bg-slate-950 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end p-2">
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-2 rounded-lg text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 flex-1 max-w-xl">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="w-full">
              <SearchBar size="compact" placeholder="Search 100+ tools... (Press /)" enableKeyboardShortcut />
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <Link
              to="/account/settings"
              className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <img
                src={activeUser.avatarUrl || '/src/assets/images/user_avatar_alex_1796913661527.jpg'}
                alt={activeUser.name}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover"
              />
              <div className="hidden sm:block text-left">
                <div className="text-xs font-semibold text-slate-900 dark:text-white leading-tight">
                  {activeUser.name}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                  {activeUser.tier}
                </div>
              </div>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
