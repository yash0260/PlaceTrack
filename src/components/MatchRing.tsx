import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MatchRingProps {
  score: number;
  reasons: [string, string, string];
  size?: 'sm' | 'md' | 'lg';
  compactReasons?: boolean;
  className?: string;
}

export function MatchRing({
  score,
  reasons,
  size = 'md',
  compactReasons = false,
  className,
}: MatchRingProps) {
  const dims = size === 'sm' ? 40 : size === 'lg' ? 76 : 52;
  const strokeWidth = size === 'sm' ? 4 : size === 'lg' ? 6 : 4.5;
  const radius = (dims - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(100, score));
  const offset = circumference - (progress / 100) * circumference;

  const strokeColor =
    score >= 80
      ? 'text-emerald-600 dark:text-emerald-400'
      : score >= 65
        ? 'text-indigo-600 dark:text-indigo-400'
        : 'text-amber-600 dark:text-amber-400';

  return (
    <div className={cn('flex items-start gap-3', className)}>
      <div
        className="relative shrink-0 flex items-center justify-center"
        style={{ width: dims, height: dims }}
        aria-label={`Resume match score ${score}%`}
      >
        <svg width={dims} height={dims} className="-rotate-90">
          <circle
            cx={dims / 2}
            cy={dims / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-zinc-200 dark:text-zinc-800"
          />
          <motion.circle
            cx={dims / 2}
            cy={dims / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className={strokeColor}
          />
        </svg>
        <span
          className={cn(
            'absolute font-semibold tabular-nums text-[var(--text)]',
            size === 'sm' ? 'text-[11px]' : size === 'lg' ? 'text-base' : 'text-xs'
          )}
        >
          {score}%
        </span>
      </div>

      <ul className={cn('space-y-1 min-w-0 flex-1', compactReasons ? 'text-[11px]' : 'text-[12px]')}>
        {reasons.slice(0, 3).map((reason, idx) => (
          <li key={idx} className="flex items-start gap-1.5 text-[var(--text-secondary)] leading-snug">
            <CheckCircle2
              className="h-3.5 w-3.5 shrink-0 mt-0.5 text-indigo-600 dark:text-indigo-400"
              aria-hidden="true"
            />
            <span className={compactReasons ? 'line-clamp-1' : ''}>{reason}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
