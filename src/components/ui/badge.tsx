import * as React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'secondary' | 'outline' | 'success' | 'warning' | 'destructive' | 'editorial';
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  const variants = {
    default: 'bg-neutral-900 text-white border-transparent',
    secondary: 'bg-stone-100 text-stone-800 border-stone-200',
    outline: 'border-stone-300 text-stone-700 bg-transparent',
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
    warning: 'bg-amber-50 text-amber-800 border-amber-200/80',
    destructive: 'bg-rose-50 text-rose-800 border-rose-200/80',
    editorial: 'bg-stone-900/90 text-stone-100 tracking-wider uppercase text-[10px] font-semibold border-stone-800',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border transition-colors',
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
