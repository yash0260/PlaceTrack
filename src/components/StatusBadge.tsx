import type { ApplicationSource, ApplicationStatus } from '@/types';
import { cn, SOURCE_STYLES, STATUS_STYLES } from '@/lib/utils';

export function StatusBadge({
  status,
  className,
}: {
  status: ApplicationStatus;
  className?: string;
}) {
  const style = STATUS_STYLES[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px] font-medium leading-5 whitespace-nowrap',
        style.badge,
        className
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', style.dot)} aria-hidden="true" />
      {status}
    </span>
  );
}

export function SourceBadge({
  source,
  className,
}: {
  source: ApplicationSource;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium whitespace-nowrap',
        SOURCE_STYLES[source],
        className
      )}
    >
      {source}
    </span>
  );
}
