import React from 'react';
import { CheckCircle2 } from 'lucide-react';

interface SuccessStateProps {
  title?: string;
  message: string;
}

export const SuccessState: React.FC<SuccessStateProps> = ({
  title = 'Completed',
  message,
}) => {
  return (
    <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-emerald-800 dark:text-emerald-200">
      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-0.5">{message}</p>
      </div>
    </div>
  );
};
