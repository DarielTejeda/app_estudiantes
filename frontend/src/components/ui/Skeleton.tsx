import React from 'react';
import { clsx } from 'clsx';

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'card' | 'row';
}

export const Skeleton: React.FC<SkeletonProps> = ({ className, variant = 'text' }) => {
  if (variant === 'card') {
    return (
      <div className="bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4 animate-pulse">
        <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded w-2/3"></div>
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-4/5"></div>
        <div className="flex justify-between pt-2">
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/4"></div>
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/4"></div>
        </div>
      </div>
    );
  }

  if (variant === 'row') {
    return (
      <div className="flex items-center justify-between p-4 bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 rounded-lg animate-pulse space-x-4">
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3"></div>
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/4"></div>
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/6"></div>
      </div>
    );
  }

  return (
    <div className={clsx('bg-slate-200 dark:bg-slate-800 rounded animate-pulse h-4 w-full', className)} />
  );
};
