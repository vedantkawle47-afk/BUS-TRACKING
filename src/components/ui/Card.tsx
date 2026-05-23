import type { ReactNode } from 'react';
import { clsx } from 'clsx';

export function Card({
  children,
  className,
  glow,
}: {
  children: ReactNode;
  className?: string;
  glow?: boolean;
}) {
  return (
    <div
      className={clsx(
        'bg-white rounded-2xl border border-slate-200/80 shadow-sm',
        glow && 'ring-1 ring-primary/10 shadow-md shadow-primary/5',
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3 border-b border-slate-100">
      <div>
        <h3 className="text-sm font-bold text-slate-900 m-0">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5 m-0">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
