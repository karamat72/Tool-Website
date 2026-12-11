import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, Code2, Laptop, Rss, ShieldCheck } from 'lucide-react';
import { ToolNestLogo } from './Navbar';
import { useApp } from '../../context/AppContext';

export const Footer: React.FC = () => {
  const { openCookieModal } = useApp();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-white dark:bg-slate-950 border-t border-slate-200/80 dark:border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10">
          {/* Brand Column (spans 2 on lg) */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5 text-lg font-bold text-slate-900 dark:text-white">
              <ToolNestLogo />
              <span>ToolNest</span>
            </Link>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs">
              Free tools. Private by design. Run client-side without servers recording or transmitting your payload data.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-50/80 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900/60 text-xs font-medium text-indigo-700 dark:text-indigo-300">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Client-side processing · Zero data storage</span>
            </div>
          </div>

          {/* Document & Media */}
          <div>
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-3.5">
              Document &amp; Media
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              <li>
                <Link to="/category/pdf-tools" className="hover:text-[#4F46E5] dark:hover:text-indigo-400 transition-colors">
                  PDF &amp; Document Tools
                </Link>
              </li>
              <li>
                <Link to="/tool/image-cropper" className="hover:text-[#4F46E5] dark:hover:text-indigo-400 transition-colors">
                  Image Editor &amp; Cropper
                </Link>
              </li>
              <li>
                <Link to="/tool/background-remover" className="hover:text-[#4F46E5] dark:hover:text-indigo-400 transition-colors">
                  Background Removal
                </Link>
              </li>
              <li>
                <Link to="/category/audio-video" className="hover:text-[#4F46E5] dark:hover:text-indigo-400 transition-colors">
                  Audio &amp; Video Suite
                </Link>
              </li>
              <li>
                <Link to="/tool/markdown-editor" className="hover:text-[#4F46E5] dark:hover:text-indigo-400 transition-colors">
                  Rich Text Markdown
                </Link>
              </li>
            </ul>
          </div>

          {/* Utility & Web3 */}
          <div>
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-3.5">
              Utility &amp; Web3
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              <li>
                <Link to="/category/file-tools" className="hover:text-[#4F46E5] dark:hover:text-indigo-400 transition-colors">
                  File Extractors &amp; Zip
                </Link>
              </li>
              <li>
                <Link to="/category/blockchain-crypto" className="hover:text-[#4F46E5] dark:hover:text-indigo-400 transition-colors">
                  Blockchain &amp; Crypto
                </Link>
              </li>
              <li>
                <Link to="/category/calculators" className="hover:text-[#4F46E5] dark:hover:text-indigo-400 transition-colors">
                  Financial Calculators
                </Link>
              </li>
              <li>
                <Link to="/category/creator-tools" className="hover:text-[#4F46E5] dark:hover:text-indigo-400 transition-colors">
                  Creator Brand Assets
                </Link>
              </li>
              <li>
                <Link to="/category/business-tools" className="hover:text-[#4F46E5] dark:hover:text-indigo-400 transition-colors">
                  Business Estimators
                </Link>
              </li>
            </ul>
          </div>

          {/* Dev & Utilities */}
          <div>
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-3.5">
              Dev &amp; Utilities
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              <li>
                <Link to="/tool/json-formatter" className="hover:text-[#4F46E5] dark:hover:text-indigo-400 transition-colors">
                  JSON Parser &amp; Diff
                </Link>
              </li>
              <li>
                <Link to="/tool/base64-codec" className="hover:text-[#4F46E5] dark:hover:text-indigo-400 transition-colors">
                  Base64 &amp; Hash Suite
                </Link>
              </li>
              <li>
                <Link to="/tool/regex-tester" className="hover:text-[#4F46E5] dark:hover:text-indigo-400 transition-colors">
                  Regex Debugger
                </Link>
              </li>
              <li>
                <Link to="/tool/color-palette-generator" className="hover:text-[#4F46E5] dark:hover:text-indigo-400 transition-colors">
                  Color Token Generator
                </Link>
              </li>
              <li>
                <Link to="/tool/subnet-calculator" className="hover:text-[#4F46E5] dark:hover:text-indigo-400 transition-colors">
                  Subnet Calculator
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-3.5">
              Company
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              <li>
                <Link to="/about" className="hover:text-[#4F46E5] dark:hover:text-indigo-400 transition-colors">
                  About ToolNest
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#4F46E5] dark:hover:text-indigo-400 transition-colors">
                  Contact &amp; Requests
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-[#4F46E5] dark:hover:text-indigo-400 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-[#4F46E5] dark:hover:text-indigo-400 transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openCookieModal}
                  className="hover:text-[#4F46E5] dark:hover:text-indigo-400 transition-colors cursor-pointer"
                >
                  Cookie Settings
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Utility Strip */}
        <div className="mt-10 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span>© 2026 ToolNest. All tools free forever.</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              Zero Telemetry
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/tools"
              className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="All Browser Tools"
              aria-label="All Browser Tools"
            >
              <Laptop className="w-4 h-4" />
            </Link>
            <Link
              to="/category/developer-text"
              className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Developer Utilities"
              aria-label="Developer Utilities"
            >
              <Code2 className="w-4 h-4" />
            </Link>
            <Link
              to="/new-tools"
              className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Latest Releases"
              aria-label="Latest Releases"
            >
              <Rss className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={scrollToTop}
              className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-[#4F46E5] hover:text-white transition-colors cursor-pointer"
              aria-label="Scroll to top"
              title="Back to top"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
