import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  CheckSquare,
  ExternalLink,
  Lightbulb,
  Square,
} from 'lucide-react';
import { EmptyState, ErrorState, PageLoadingSkeleton } from '@/components/StateFeedback';
import { StatusBadge } from '@/components/StatusBadge';
import { Card, Select, Textarea } from '@/components/ui/Primitives';
import { cn, computePrepReadiness } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';

export function PrepPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const applications = useAppStore((s) => s.applications);
  const toggleTopic = useAppStore((s) => s.togglePrepTopic);
  const toggleQuestion = useAppStore((s) => s.togglePrepQuestion);
  const updateScratchpad = useAppStore((s) => s.updatePrepScratchpad);
  const setQuickAddOpen = useAppStore((s) => s.setQuickAddOpen);
  const simulateLoading = useAppStore((s) => s.simulateLoading);
  const simulateError = useAppStore((s) => s.simulateError);
  const setSimulateError = useAppStore((s) => s.setSimulateError);

  const paramId = searchParams.get('app');
  const selectedApp =
    applications.find((a) => a.id === paramId) ??
    applications.find((a) => a.status === 'Interview' || a.status === 'OA') ??
    applications[0] ??
    null;

  const [questionFilter, setQuestionFilter] = useState<'All' | 'Technical' | 'Behavioral' | 'HR'>('All');

  if (simulateLoading) return <PageLoadingSkeleton variant="analytics" />;
  if (simulateError) {
    return (
      <ErrorState
        title="Could not load interview prep workspace"
        description="Simulated error state active. Click Retry to restore your checklists."
        onRetry={() => setSimulateError(false)}
      />
    );
  }

  if (!selectedApp) {
    return (
      <EmptyState
        title="No applications to prepare for yet"
        description="Add your first target role and PlaceTrack will generate a custom topic checklist and 10 practice questions."
        actionLabel="Quick Add Application"
        onAction={() => setQuickAddOpen(true)}
      />
    );
  }

  const { prep, match } = selectedApp;
  const readiness = computePrepReadiness(prep);
  const filteredQuestions =
    questionFilter === 'All'
      ? prep.questions
      : prep.questions.filter((q) => q.category === questionFilter);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-[var(--text)]">
            Interview Prep Workspace
          </h1>
          <p className="text-[13px] text-[var(--text-secondary)]">
            Generated from <span className="font-medium text-[var(--text)]">{selectedApp.company}</span>'s missing skills and role track.
          </p>
        </div>

        <Select
          aria-label="Select application for interview prep"
          value={selectedApp.id}
          onChange={(e) => setSearchParams({ app: e.target.value })}
          className="max-w-xs"
        >
          {applications.map((a) => (
            <option key={a.id} value={a.id}>
              {a.company} — {a.role} ({a.status})
            </option>
          ))}
        </Select>
      </div>

      {/* Readiness Summary */}
      <Card className="p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-sm font-semibold text-[var(--text)]">
              {selectedApp.company} · {selectedApp.role}
            </h2>
            <StatusBadge status={selectedApp.status} />
          </div>
          <div className="text-[13px] font-semibold tabular-nums text-indigo-600 dark:text-indigo-400">
            Prep Readiness: {readiness}%
          </div>
        </div>

        <div className="h-2 w-full rounded-full bg-[var(--surface-subtle)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all duration-200"
            style={{ width: `${readiness}%` }}
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap text-[12px] text-[var(--text-secondary)]">
          <span>Priority skill gaps targeted:</span>
          {match.missingSkills.length > 0 ? (
            match.missingSkills.map((skill) => (
              <span
                key={skill}
                className="rounded bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 px-2 py-0.5 font-medium"
              >
                {skill}
              </span>
            ))
          ) : (
            <span className="text-emerald-600 dark:text-emerald-400 font-medium">
              Core stack aligned — focus on system depth & STAR stories
            </span>
          )}
        </div>
      </Card>

      {/* Main Grid: Topic Checklist + Resources + Scratchpad */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-4 space-y-3 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[var(--text)]">Targeted Topic Checklist</h3>
            <span className="text-[12px] text-[var(--text-muted)] tabular-nums">
              {prep.topics.filter((t) => t.done).length}/{prep.topics.length} completed
            </span>
          </div>
          <div className="space-y-1">
            {prep.topics.map((topic) => (
              <button
                key={topic.id}
                type="button"
                onClick={() => toggleTopic(selectedApp.id, topic.id)}
                className="w-full flex items-start justify-between gap-3 rounded-[8px] px-2.5 py-2 text-left hover:bg-[var(--surface-subtle)] transition-colors min-h-[44px] sm:min-h-[36px]"
              >
                <span className="flex items-start gap-2.5">
                  {topic.done ? (
                    <CheckSquare className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                  ) : (
                    <Square className="h-4 w-4 text-[var(--text-muted)] shrink-0 mt-0.5" />
                  )}
                  <span
                    className={cn(
                      'text-[13px]',
                      topic.done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text)]'
                    )}
                  >
                    {topic.title}
                  </span>
                </span>
                <span className="text-[11px] rounded bg-[var(--surface-subtle)] px-2 py-0.5 text-[var(--text-secondary)] shrink-0">
                  {topic.category}
                </span>
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-4 space-y-3">
          <h3 className="text-sm font-semibold text-[var(--text)]">Curated Resources</h3>
          <div className="space-y-2">
            {prep.resources.map((res) => (
              <a
                key={res.id}
                href={res.url}
                target="_blank"
                rel="noreferrer"
                className="block rounded-[8px] border border-[var(--border)] p-3 hover:border-[var(--border-strong)] hover:bg-[var(--surface-subtle)]/50 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[13px] font-medium text-[var(--text)]">{res.title}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0 mt-0.5" />
                </div>
                <div className="mt-1 flex items-center gap-2 text-[11px] text-[var(--text-muted)] tabular-nums">
                  <span>{res.type}</span>
                  <span>·</span>
                  <span>{res.estimatedMinutes} min</span>
                </div>
              </a>
            ))}
          </div>
        </Card>
      </div>

      {/* 10 Practice Questions + Answer Scratchpad */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-4 space-y-3 lg:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text)]">
                10 Role-Tailored Practice Questions
              </h3>
              <p className="text-[12px] text-[var(--text-muted)] tabular-nums">
                {prep.questions.filter((q) => q.practiced).length}/10 practiced
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-[8px] border border-[var(--border)] p-0.5 self-start">
              {(['All', 'Technical', 'Behavioral', 'HR'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setQuestionFilter(cat)}
                  className={cn(
                    'rounded-[6px] px-2.5 py-1 text-[12px] font-medium transition-colors min-h-[36px] sm:min-h-[28px]',
                    questionFilter === cat
                      ? 'bg-[var(--accent-subtle)] text-[var(--accent)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[var(--border)]">
            {filteredQuestions.map((q) => (
              <div key={q.id} className="py-3 first:pt-1 last:pb-1 space-y-1.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="inline-block text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                      {q.category}
                    </span>
                    <p className="text-[13px] font-medium text-[var(--text)]">{q.question}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleQuestion(selectedApp.id, q.id)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-[8px] border px-2.5 py-1 text-[12px] font-medium shrink-0 transition-colors min-h-[36px]',
                      q.practiced
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)]'
                    )}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {q.practiced ? 'Practiced' : 'Mark done'}
                  </button>
                </div>
                <p className="text-[12px] text-[var(--text-secondary)] flex items-start gap-1.5">
                  <Lightbulb className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
                  <span>{q.tip}</span>
                </p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[var(--text)]">Answer Scratchpad</h3>
            <span className="text-[11px] text-[var(--text-muted)]">Autosaved</span>
          </div>
          <p className="text-[12px] text-[var(--text-secondary)]">
            Draft STAR outlines, edge-case reminders, and questions to ask your interviewer.
          </p>
          <Textarea
            aria-label="Interview answer scratchpad"
            rows={14}
            className="flex-1 min-h-[260px]"
            value={prep.scratchpad}
            onChange={(e) => updateScratchpad(selectedApp.id, e.target.value)}
          />
        </Card>
      </div>
    </div>
  );
}
