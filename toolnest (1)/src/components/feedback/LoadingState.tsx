import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  message?: string;
  progress?: number;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Processing locally in your browser...',
  progress,
}) => {
  return (
    <div className="bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-900/60 rounded-2xl p-6 text-center space-y-3">
      <Loader2 className="w-7 h-7 text-indigo-600 dark:text-indigo-400 animate-spin mx-auto" />
      <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
        {message}
      </p>
      {typeof progress === 'number' && (
        <div className="max-w-xs mx-auto">
          <div className="h-2 bg-indigo-100 dark:bg-indigo-950 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#4F46E5] transition-all duration-200"
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
          <span className="block text-xs text-indigo-600 dark:text-indigo-400 tabular-nums mt-1">
            {progress}%
          </span>
        </div>
      )}
    </div>
  );
};
