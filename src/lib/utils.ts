import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { ApplicationStatus, ApplicationSource } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const STATUS_ORDER: ApplicationStatus[] = [
  'Wishlist',
  'Applied',
  'OA',
  'Interview',
  'Offer',
  'Rejected',
];

export const STATUS_STYLES: Record<
  ApplicationStatus,
  { badge: string; dot: string; border: string; ring: string }
> = {
  Wishlist: {
    badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800/90 dark:text-slate-300',
    dot: 'bg-slate-500',
    border: 'border-slate-200 dark:border-slate-700',
    ring: '#64748b',
  },
  Applied: {
    badge: 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300',
    dot: 'bg-blue-500',
    border: 'border-blue-200 dark:border-blue-900',
    ring: '#3b82f6',
  },
  OA: {
    badge: 'bg-amber-50 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300',
    dot: 'bg-amber-500',
    border: 'border-amber-200 dark:border-amber-900',
    ring: '#f59e0b',
  },
  Interview: {
    badge: 'bg-violet-50 text-violet-700 dark:bg-violet-950/70 dark:text-violet-300',
    dot: 'bg-violet-500',
    border: 'border-violet-200 dark:border-violet-900',
    ring: '#8b5cf6',
  },
  Offer: {
    badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300',
    dot: 'bg-emerald-500',
    border: 'border-emerald-200 dark:border-emerald-900',
    ring: '#10b981',
  },
  Rejected: {
    badge: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800/90 dark:text-zinc-400',
    dot: 'bg-zinc-400',
    border: 'border-zinc-200 dark:border-zinc-700',
    ring: '#71717a',
  },
};

export const SOURCE_STYLES: Record<ApplicationSource, string> = {
  Campus: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
  'Off-campus': 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
  Referral: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
};

export function uid(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
}

// Reference "today" uses actual system clock so deadlines/dates stay relative and fresh
export function daysFromNow(isoDate?: string): number | null {
  if (!isoDate) return null;
  const target = new Date(isoDate);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  const startOfNow = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfTarget = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
  return Math.round((startOfTarget - startOfNow) / (1000 * 60 * 60 * 24));
}

export function formatShortDate(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatRelativeDue(iso?: string): string {
  const diff = daysFromNow(iso);
  if (diff === null) return 'No date';
  if (diff < 0) return `${Math.abs(diff)}d overdue`;
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff <= 7) return `In ${diff}d`;
  return formatShortDate(iso);
}

export function computePrepReadiness(prep: {
  topics: { done: boolean }[];
  questions: { practiced: boolean }[];
}): number {
  const total = prep.topics.length + prep.questions.length;
  if (total === 0) return 0;
  const completed =
    prep.topics.filter((t) => t.done).length +
    prep.questions.filter((q) => q.practiced).length;
  return Math.round((completed / total) * 100);
}
