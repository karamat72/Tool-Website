import React from 'react';
import { SlidersHorizontal } from 'lucide-react';

interface ToolSettingsProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export const ToolSettings: React.FC<ToolSettingsProps> = ({
  title = 'Configuration',
  children,
  className = '',
}) => {
  return (
    <div
      className={`bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-4 ${className}`}
    >
      <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <SlidersHorizontal className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          {title}
        </h3>
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
};
