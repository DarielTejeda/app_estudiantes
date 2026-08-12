import React from 'react';
import { clsx } from 'clsx';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'flat' | 'bordered' | 'elevated';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'bordered',
  padding = 'md',
  className,
  ...props
}) => {
  const baseStyles = 'bg-white dark:bg-navy-900 rounded-xl transition-all duration-200';

  const variants = {
    flat: 'bg-slate-100 dark:bg-navy-800',
    bordered: 'border border-slate-200 dark:border-slate-800 shadow-sm',
    elevated: 'border border-slate-100 dark:border-slate-800 shadow-md hover:shadow-lg',
  };

  const paddings = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  return (
    <div className={clsx(baseStyles, variants[variant], paddings[padding], className)} {...props}>
      {children}
    </div>
  );
};
