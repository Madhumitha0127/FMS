import { type ReactNode } from 'react';
import { cn } from '../../utils/helpers';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl bg-sky-100/80 before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-white/60 before:to-transparent',
        className
      )}
    />
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-sky-200 bg-brand-bg-surface/60 px-6 py-12 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-brand-primary shadow-sm">
        {icon}
      </div>
      <h4 className="text-base font-bold text-brand-navy">{title}</h4>
      <p className="mt-1.5 max-w-sm text-sm text-brand-subtext">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
