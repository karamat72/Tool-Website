import React from 'react';
import { Download, RotateCcw, Copy, Check } from 'lucide-react';
import { Button } from '../common/Button';

interface ResultPanelProps {
  title?: string;
  summary?: string;
  metrics?: { label: string; value: string }[];
  onDownload?: () => void;
  downloadLabel?: string;
  onCopy?: () => void;
  copied?: boolean;
  onReset?: () => void;
  children?: React.ReactNode;
}

export const ResultPanel: React.FC<ResultPanelProps> = ({
  title = 'Output Ready',
  summary,
  metrics,
  onDownload,
  downloadLabel = 'Download Result',
  onCopy,
  copied = false,
  onReset,
  children,
}) => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/60 rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            {title}
          </h3>
          {summary && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {summary}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onCopy && (
            <Button variant="outline" size="sm" onClick={onCopy}>
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
          )}
          {onDownload && (
            <Button variant="primary" size="sm" onClick={onDownload}>
              <Download className="w-3.5 h-3.5" />
              {downloadLabel}
            </Button>
          )}
          {onReset && (
            <Button variant="ghost" size="sm" onClick={onReset}>
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </Button>
          )}
        </div>
      </div>

      {metrics && metrics.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          {metrics.map((m, i) => (
            <div
              key={i}
              className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60"
            >
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {m.label}
              </div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {m.value}
              </div>
            </div>
          ))}
        </div>
      )}

      {children}
    </div>
  );
};
