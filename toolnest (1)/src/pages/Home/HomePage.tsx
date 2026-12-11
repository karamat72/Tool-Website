import React, { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Infinity as InfinityIcon,
  MonitorSmartphone,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { SearchBar } from '../../components/common/SearchBar';
import { ToolCard } from '../../components/cards/ToolCard';
import { CategoryCard } from '../../components/cards/CategoryCard';
import { Accordion } from '../../components/common/Accordion';
import { CATEGORIES } from '../../data/categories';
import { getNewHomepageTools, getPopularHomepageTools } from '../../data/tools';
import { ToolIcon } from '../../utils/iconMap';
import { useApp } from '../../context/AppContext';

const HERO_SHORTCUTS = [
  { id: 'compress-pdf', label: 'Compress PDF', dotColor: 'bg-rose-500' },
  { id: 'background-remover', label: 'Remove Background', dotColor: 'bg-pink-500' },
  { id: 'mp4-to-mp3', label: 'MP4 to MP3', dotColor: 'bg-amber-500' },
  { id: 'merge-pdf', label: 'Merge PDF', dotColor: 'bg-rose-500' },
  { id: 'qr-code-generator', label: 'QR Code', dotColor: 'bg-indigo-500' },
  { id: 'image-resizer', label: 'Resize Image', dotColor: 'bg-purple-500' },
];

const HOME_FAQS = [
  {
    question: 'Are all tools really free?',
    answer:
      'Yes. Every single tool across all 11 categories on ToolNest is 100% free with no hidden paywalls, trial expirations, or artificial credit systems.',
  },
  {
    question: 'Do I need an account to use the tools?',
    answer:
      'No account is required to run any tool. Creating a free account is completely optional and lets you save favorite tools, keep a local history log, and sync preferences across devices.',
  },
  {
    question: 'Are my files uploaded to your servers?',
    answer:
      'Client-side tools process your documents, images, and text directly in your browser using native Web APIs, HTML5 Canvas, and WebAssembly. Your files stay on your device.',
  },
  {
    question: 'Is there a file size limit?',
    answer:
      'Browser-based tools have no artificial server caps and are limited only by your device RAM. Most workflows handle files up to 250 MB smoothly.',
  },
  {
    question: 'Do the tools work on mobile devices?',
    answer:
      'Yes. Every ToolNest interface is fully responsive and touch-friendly across smartphones, tablets, laptops, and high-DPI desktop monitors.',
  },
  {
    question: 'Do you add watermarks to exported files?',
    answer:
      'Never. Every exported PDF, image, audio track, or document is completely clean with zero ToolNest branding or watermarks.',
  },
];

export const HomePage: React.FC = () => {
  const popularTools = getPopularHomepageTools();
  const newTools = getNewHomepageTools();
  const carouselRef = useRef<HTMLDivElement>(null);
  const { loginWithGooglePreview } = useApp();
  const navigate = useNavigate();

  const scrollCarousel = (dir: 'left' | 'right') => {
    if (!carouselRef.current) return;
    const offset = dir === 'left' ? -320 : 320;
    carouselRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  return (
    <PublicLayout>
      {/* 1. Hero Section */}
      <section className="bg-white dark:bg-slate-950 border-b border-slate-200/70 dark:border-slate-800/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-12 pb-14 text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight [text-wrap:balance]">
            Every tool you need.{' '}
            <span className="text-[#4F46E5] dark:text-indigo-400">100% free.</span>
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
            Edit, convert and create with 100+ tools. Your files never leave your device.
          </p>

          <div className="mt-8 max-w-2xl mx-auto">
            <SearchBar
              size="hero"
              placeholder="Search 100+ tools..."
              enableKeyboardShortcut
            />
          </div>

          {/* Trust Indicators */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-5 sm:gap-7 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              No sign-up needed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#4F46E5] dark:text-indigo-400" />
              Files stay on your device
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Code2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              No watermarks
            </span>
          </div>

          {/* Quick Shortcut Pills */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
            {HERO_SHORTCUTS.map((item) => (
              <Link
                key={item.id}
                to={`/tool/${item.id}`}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-600 text-xs font-medium text-slate-700 dark:text-slate-200 shadow-2xs transition-all hover:-translate-y-0.5"
              >
                <span className={`w-2 h-2 rounded-full ${item.dotColor}`} />
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 py-12">
        {/* 2. Most Popular Tools */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                Most popular tools
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Selected by monthly browser utility execution
              </p>
            </div>
            <Link
              to="/tools"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#4F46E5] dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
            >
              View all tools
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {popularTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        </section>

        {/* 3. Advertisement Placeholder 1 */}
        <div className="rounded-2xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 py-5 px-6 text-center">
          <p className="text-[11px] font-semibold tracking-widest text-slate-400 uppercase">
            Advertisement
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Sponsor this placement · Reach 250k+ daily developers &amp; creators
          </p>
        </div>

        {/* 4. Browse by Category */}
        <section>
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Browse by category
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Explore 100+ utilities organized across 11 purpose-built suites
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CATEGORIES.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
        </section>

        {/* 5. New Tools */}
        <section>
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                New tools
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                Latest Release
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollCarousel('left')}
                className="w-8 h-8 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 cursor-pointer"
                aria-label="Scroll left"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel('right')}
                className="w-8 h-8 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 cursor-pointer"
                aria-label="Scroll right"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={carouselRef}
            className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth"
          >
            {newTools.map((tool) => (
              <Link
                key={tool.id}
                to={`/tool/${tool.id}`}
                className="min-w-[250px] max-w-[270px] flex-1 snap-start bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold tracking-wide uppercase">
                      NEW
                    </span>
                    <ToolIcon
                      name={tool.iconName}
                      className="w-4 h-4 text-slate-400"
                    />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {tool.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed line-clamp-3">
                    {tool.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] dark:text-indigo-400">
                  Try now
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* 6. Why Use ToolNest */}
        <section>
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Why use ToolNest
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5">
              Built to respect your privacy, your workflow speed, and your device resources.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
                <InfinityIcon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Free forever
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                No hidden paywalls, no artificial credit systems, and no arbitrary daily caps. Pure accessible utility.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                100% Private
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                Processed locally in your browser sandbox using WebAssembly &amp; Canvas. Files never touch a remote server.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6">
              <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 flex items-center justify-center mb-4">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Lightning Fast
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                Zero network upload delay or queuing latency. Work gets calculated right on your hardware instantly.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6">
              <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center mb-4">
                <MonitorSmartphone className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Works everywhere
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                Responsive on mobile, tablet, laptop, and high-DPI desktop displays without downloading extra applications.
              </p>
            </div>
          </div>
        </section>

        {/* 7. How It Works */}
        <section>
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              How it works
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5">
              Get your job done in seconds with zero complicated setups.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 text-center">
              <div className="w-10 h-10 rounded-full bg-[#4338CA] text-white font-bold text-sm flex items-center justify-center mx-auto mb-4 shadow-xs">
                1
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Choose a tool
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                Browse through our categorised directory or jump straight to any tool using the fast interactive search.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 text-center">
              <div className="w-10 h-10 rounded-full bg-[#4338CA] text-white font-bold text-sm flex items-center justify-center mx-auto mb-4 shadow-xs">
                2
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Add your file
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                Drag &amp; drop into your browser workspace. Computation kicks off locally using native Web APIs.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 text-center">
              <div className="w-10 h-10 rounded-full bg-[#4338CA] text-white font-bold text-sm flex items-center justify-center mx-auto mb-4 shadow-xs">
                3
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Download the result
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                Instant high-speed local export. No watermarks added, clean deliverables saved directly onto your device.
              </p>
            </div>
          </div>
        </section>

        {/* 8. Create a Free Account CTA */}
        <section className="rounded-3xl bg-gradient-to-r from-indigo-50 via-purple-50/80 to-teal-50 dark:from-indigo-950/60 dark:via-slate-900 dark:to-teal-950/50 border border-indigo-100/80 dark:border-indigo-900/50 p-6 sm:p-9 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#4F46E5] text-white text-xs font-semibold">
              <Sparkles className="w-3 h-3" />
              Enhance your workflow
            </span>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Create a free account
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Save favorite tools · See your local history · Synchronize custom settings across all your machines.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/signup"
              className="px-5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-semibold shadow-sm transition-colors"
            >
              Sign up free
            </Link>
            <button
              type="button"
              onClick={async () => {
                await loginWithGooglePreview();
                navigate('/account');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-800 dark:text-slate-100 text-sm font-semibold shadow-2xs transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </button>
          </div>
        </section>

        {/* 9. Frequently Asked Questions */}
        <section className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5">
              Everything you need to know about ToolNest&apos;s privacy &amp; browser engines
            </p>
          </div>

          <Accordion items={HOME_FAQS} />
        </section>

        {/* 10. Advertisement Placeholder 2 */}
        <div className="rounded-2xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 py-5 px-6 text-center">
          <p className="text-[11px] font-semibold tracking-widest text-slate-400 uppercase">
            Advertisement
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Join the ToolNest Partner Network · High engagement browser tools
          </p>
        </div>
      </div>
    </PublicLayout>
  );
};
