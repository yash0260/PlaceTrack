import React from 'react';
import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';
import { Button, Card, Skeleton } from '@/components/ui/Primitives';

export function PageLoadingSkeleton({ variant = 'cards' }: { variant?: 'cards' | 'table' | 'analytics' }) {
  if (variant === 'table') {
    return (
      <div className="space-y-3" aria-busy="true" aria-label="Loading applications">
        <div className="flex items-center justify-between">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-9 w-32" />
        </div>
        <Card className="p-4 space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-5 w-16 ml-auto" />
            </div>
          ))}
        </Card>
      </div>
    );
  }

  if (variant === 'analytics') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4" aria-busy="true" aria-label="Loading analytics">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="p-5 space-y-3">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-72" />
            <Skeleton className="h-56 w-full" />
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading view">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="p-4 space-y-2">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-7 w-16" />
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i} className="p-4 space-y-3">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-8 w-24" />
          </Card>
        ))}
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <Card className="p-8 text-center flex flex-col items-center justify-center gap-3 border-dashed">
      <div className="h-10 w-10 rounded-full bg-[var(--surface-subtle)] flex items-center justify-center text-[var(--text-muted)]">
        {icon ?? <Inbox className="h-5 w-5" />}
      </div>
      <div className="max-w-sm space-y-1">
        <h3 className="text-sm font-semibold text-[var(--text)]">{title}</h3>
        <p className="text-[13px] text-[var(--text-secondary)]">{description}</p>
      </div>
      {actionLabel && onAction && (
        <Button variant="primary" size="sm" onClick={onAction} className="mt-1">
          {actionLabel}
        </Button>
      )}
    </Card>
  );
}

export function ErrorState({
  title = 'Could not load workspace data',
  description = 'Something interrupted the request. Your local applications remain safely saved.',
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry: () => void;
}) {
  return (
    <Card className="p-8 text-center flex flex-col items-center justify-center gap-3">
      <div className="h-10 w-10 rounded-full bg-amber-50 dark:bg-amber-950/50 flex items-center justify-center text-amber-600 dark:text-amber-400">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <div className="max-w-md space-y-1">
        <h3 className="text-sm font-semibold text-[var(--text)]">{title}</h3>
        <p className="text-[13px] text-[var(--text-secondary)]">{description}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry}>
        <RefreshCw className="h-3.5 w-3.5" />
        Retry
      </Button>
    </Card>
  );
}
