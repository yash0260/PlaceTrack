import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  BookOpen,
  CalendarClock,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Sparkles,
  X,
} from 'lucide-react';
import { EmptyState, ErrorState, PageLoadingSkeleton } from '@/components/StateFeedback';
import { StatusBadge } from '@/components/StatusBadge';
import { Button, Card } from '@/components/ui/Primitives';
import { cn, computePrepReadiness, daysFromNow, formatRelativeDue, formatShortDate } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardPage() {
  const navigate = useNavigate();
  const applications = useAppStore((s) => s.applications);
  const reminders = useAppStore((s) => s.reminders);
  const profile = useAppStore((s) => s.profile);
  const completeReminder = useAppStore((s) => s.completeReminder);
  const setSelectedApplicationId = useAppStore((s) => s.setSelectedApplicationId);
  const setQuickAddOpen = useAppStore((s) => s.setQuickAddOpen);
  const dismissActivationChecklist = useAppStore((s) => s.dismissActivationChecklist);
  const simulateLoading = useAppStore((s) => s.simulateLoading);
  const simulateError = useAppStore((s) => s.simulateError);
  const setSimulateError = useAppStore((s) => s.setSimulateError);

  const metrics = useMemo(() => {
    const active = applications.filter(
      (a) => a.status === 'Applied' || a.status === 'OA' || a.status === 'Interview'
    ).length;
    const interviews = applications.filter(
      (a) => a.status === 'Interview' || a.status === 'Offer'
    ).length;
    const submitted = applications.filter((a) => a.status !== 'Wishlist');
    const responded = submitted.filter(
      (a) => a.status === 'OA' || a.status === 'Interview' || a.status === 'Offer' || a.status === 'Rejected'
    );
    const responseRate = submitted.length > 0 ? Math.round((responded.length / submitted.length) * 100) : 0;
    return { active, interviews, responseRate };
  }, [applications]);

  const urgentDeadlines = useMemo(() => {
    return applications
      .filter((a) => {
        if (a.status === 'Rejected' || a.status === 'Offer') return false;
        const diff = daysFromNow(a.deadline);
        return diff !== null && diff >= 0 && diff <= 3;
      })
      .sort((a, b) => (daysFromNow(a.deadline) ?? 99) - (daysFromNow(b.deadline) ?? 99));
  }, [applications]);

  const prioritizedActions = useMemo(() => {
    const items: Array<{
      id: string;
      kind: 'Follow-up' | 'Deadline' | 'Prep';
      title: string;
      subtitle: string;
      dueLabel: string;
      appId: string;
      reminderId?: string;
      ctaLabel: string;
      route?: string;
    }> = [];

    const pendingFollowUps = reminders
      .filter((r) => r.status === 'pending' && (daysFromNow(r.dueAt) ?? 99) <= 1)
      .slice(0, 2);

    for (const r of pendingFollowUps) {
      items.push({
        id: r.id,
        kind: r.type === 'deadline' ? 'Deadline' : 'Follow-up',
        title: `${r.company} — ${r.title}`,
        subtitle: r.description,
        dueLabel: formatRelativeDue(r.dueAt),
        appId: r.applicationId,
        reminderId: r.id,
        ctaLabel: 'Done',
      });
    }

    for (const app of urgentDeadlines) {
      if (items.length >= 3) break;
      if (items.some((x) => x.appId === app.id)) continue;
      items.push({
        id: `dl_${app.id}`,
        kind: 'Deadline',
        title: `${app.company} — ${app.role}`,
        subtitle: app.nextStep,
        dueLabel: formatRelativeDue(app.deadline),
        appId: app.id,
        ctaLabel: 'Open',
      });
    }

    const prepCandidate = applications.find(
      (a) =>
        (a.status === 'Interview' || a.status === 'OA') &&
        computePrepReadiness(a.prep) < 85 &&
        !items.some((x) => x.appId === a.id)
    );
    if (prepCandidate && items.length < 3) {
      items.push({
        id: `prep_${prepCandidate.id}`,
        kind: 'Prep',
        title: `Prep ${prepCandidate.company} (${computePrepReadiness(prepCandidate.prep)}% ready)`,
        subtitle: `Gap target: ${prepCandidate.match.missingSkills.slice(0, 2).join(', ') || 'Role depth'}`,
        dueLabel: prepCandidate.deadline ? formatRelativeDue(prepCandidate.deadline) : 'This week',
        appId: prepCandidate.id,
        ctaLabel: 'Start Prep',
        route: `/prep?app=${prepCandidate.id}`,
      });
    }

    return items.slice(0, 3);
  }, [reminders, urgentDeadlines, applications]);

  const recentActivity = useMemo(() => {
    return applications
      .flatMap((app) =>
        app.timeline.map((evt) => ({
          ...evt,
          company: app.company,
          appId: app.id,
          status: app.status,
        }))
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 6);
  }, [applications]);

  const activationSteps = [
    {
      key: 'roleChosen',
      label: 'Set your target roles',
      done: profile.activation.roleChosen,
      action: () => navigate('/onboarding'),
    },
    {
      key: 'resumeUploaded',
      label: 'Upload base resume',
      done: profile.activation.resumeUploaded,
      action: () => navigate('/match'),
    },
    {
      key: 'firstAppAdded',
      label: 'Add your first application',
      done: profile.activation.firstAppAdded,
      action: () => setQuickAddOpen(true),
    },
    {
      key: 'firstMatchViewed',
      label: 'Inspect your first AI match score',
      done: profile.activation.firstMatchViewed,
      action: () => navigate('/match'),
    },
  ];
  const completedActivation = activationSteps.filter((s) => s.done).length;
  const showActivation = !profile.activation.dismissed && completedActivation < activationSteps.length;

  if (simulateLoading) return <PageLoadingSkeleton variant="cards" />;
  if (simulateError) {
    return (
      <ErrorState
        title="Could not load Today overview"
        description="Simulated error state active. Click Retry to restore your workspace."
        onRetry={() => setSimulateError(false)}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--text)]">
            {getGreeting()}, {profile.name.split(' ')[0]}
          </h1>
          <p className="text-[13px] text-[var(--text-secondary)]">
            Know where you stand, what to fix, and what to do today.
          </p>
        </div>
        <div className="flex items-center gap-2 text-[12px] text-[var(--text-secondary)]">
          <span>Weekly goal:</span>
          <span className="font-semibold tabular-nums text-[var(--text)]">
            {Math.min(profile.weeklyGoal, applications.filter((a) => (daysFromNow(a.appliedAt) ?? -99) >= -7).length)}/{profile.weeklyGoal} applied
          </span>
        </div>
      </div>

      {/* Activation Checklist */}
      {showActivation && (
        <Card className="p-4 border-indigo-200 dark:border-indigo-900/70 bg-indigo-50/40 dark:bg-indigo-950/20">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <h2 className="text-sm font-semibold text-[var(--text)]">
                  Activation Checklist ({completedActivation}/{activationSteps.length})
                </h2>
              </div>
              <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                Complete these 4 quick steps to unlock tailored match scores and automated reminders.
              </p>
            </div>
            <button
              type="button"
              onClick={dismissActivationChecklist}
              aria-label="Dismiss activation checklist"
              className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {activationSteps.map((step) => (
              <button
                key={step.key}
                type="button"
                onClick={step.action}
                className={cn(
                  'flex items-center gap-2 rounded-[8px] border px-3 py-2 text-left text-[12px] font-medium transition-colors min-h-[44px] sm:min-h-[38px]',
                  step.done
                    ? 'border-emerald-200 bg-[var(--surface)] text-[var(--text-muted)] dark:border-emerald-900/60'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--accent)]'
                )}
              >
                {step.done ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                  <Circle className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                )}
                <span className={step.done ? 'line-through' : ''}>{step.label}</span>
              </button>
            ))}
          </div>
        </Card>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="p-4">
          <div className="text-[12px] font-medium text-[var(--text-secondary)]">Active Applications</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-semibold tabular-nums text-[var(--text)]">
              {metrics.active}
            </span>
            <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
              {applications.length} total
            </span>
          </div>
        </Card>

        <Card className="p-4">
          <div className="text-[12px] font-medium text-[var(--text-secondary)]">Interviews & Offers</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-semibold tabular-nums text-[var(--text)]">
              {metrics.interviews}
            </span>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium tabular-nums">
              {applications.filter((a) => a.status === 'Offer').length} offers
            </span>
          </div>
        </Card>

        <Card className="p-4">
          <div className="text-[12px] font-medium text-[var(--text-secondary)]">Response Rate</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-semibold tabular-nums text-[var(--text)]">
              {metrics.responseRate}%
            </span>
            <span className="text-[11px] text-[var(--text-muted)]">Applied → Reply</span>
          </div>
        </Card>

        <Card className="p-4">
          <div className="text-[12px] font-medium text-[var(--text-secondary)]">Prep Streak</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-semibold tabular-nums text-[var(--text)] inline-flex items-center gap-1.5">
              {profile.streakDays}d
              <Flame className="h-4 w-4 text-amber-500" />
            </span>
            <span className="text-[11px] text-[var(--text-muted)]">Consistent</span>
          </div>
        </Card>
      </div>

      {/* 3 Prioritized Actions + Upcoming Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-5 lg:col-span-2 space-y-3.5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text)]">
                3 Prioritized Actions for Today
              </h2>
              <p className="text-[12px] text-[var(--text-secondary)]">
                Ranked by deadline urgency, follow-up window, and active interview prep.
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/reminders')}>
              All reminders
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>

          {prioritizedActions.length === 0 ? (
            <EmptyState
              icon={<Bell className="h-5 w-5" />}
              title="No urgent actions due today"
              description="Your follow-ups and 72-hour deadlines are caught up. Use this block for mock prep or adding a new role."
              actionLabel="Browse Interview Prep"
              onAction={() => navigate('/prep')}
            />
          ) : (
            <div className="space-y-2">
              {prioritizedActions.map((item) => (
                <div
                  key={item.id}
                  className="rounded-[8px] border border-[var(--border)] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[var(--border-strong)] transition-colors"
                >
                  <div
                    className="min-w-0 flex-1 cursor-pointer"
                    onClick={() =>
                      item.route ? navigate(item.route) : setSelectedApplicationId(item.appId)
                    }
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={cn(
                          'text-[11px] font-medium rounded px-1.5 py-0.5',
                          item.kind === 'Deadline'
                            ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                            : item.kind === 'Prep'
                              ? 'bg-violet-50 text-violet-700 dark:bg-violet-950/70 dark:text-violet-300'
                              : 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300'
                        )}
                      >
                        {item.kind}
                      </span>
                      <span className="text-[13px] font-medium text-[var(--text)]">
                        {item.title}
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                        · {item.dueLabel}
                      </span>
                    </div>
                    <p className="text-[12px] text-[var(--text-secondary)] mt-1 truncate">
                      {item.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {item.reminderId ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => completeReminder(item.reminderId!)}
                      >
                        <Check className="h-3.5 w-3.5" />
                        Done
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          item.route ? navigate(item.route) : setSelectedApplicationId(item.appId)
                        }
                      >
                        {item.kind === 'Prep' ? <BookOpen className="h-3.5 w-3.5" /> : null}
                        {item.ctaLabel}
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Deadlines in 72h */}
        <Card className="p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--text)] flex items-center gap-1.5">
              <CalendarClock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              Deadlines (Next 72h)
            </h2>
            <span className="text-[12px] tabular-nums text-[var(--text-muted)]">
              {urgentDeadlines.length} due
            </span>
          </div>

          {urgentDeadlines.length === 0 ? (
            <p className="text-[13px] text-[var(--text-secondary)] py-4">
              No campus or off-campus deadlines within the next 72 hours.
            </p>
          ) : (
            <div className="space-y-2">
              {urgentDeadlines.slice(0, 5).map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => setSelectedApplicationId(app.id)}
                  className="w-full text-left rounded-[8px] border border-[var(--border)] px-3 py-2.5 hover:bg-[var(--surface-subtle)] transition-colors flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium text-[var(--text)] truncate">
                      {app.company}
                    </div>
                    <div className="text-[12px] text-[var(--text-secondary)] truncate">
                      {app.role}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[12px] font-semibold tabular-nums text-amber-600 dark:text-amber-400">
                      {formatRelativeDue(app.deadline)}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                      {app.match.score}% match
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[var(--text)] flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-[var(--text-muted)]" />
            Recent Activity
          </h2>
          <Button variant="ghost" size="sm" onClick={() => navigate('/tracker')}>
            Open Tracker
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>

        <div className="divide-y divide-[var(--border)]">
          {recentActivity.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedApplicationId(item.appId)}
              className="py-2.5 flex items-center justify-between gap-3 cursor-pointer hover:bg-[var(--surface-subtle)]/50 px-2 -mx-2 rounded-md transition-colors"
            >
              <div className="min-w-0 flex items-center gap-3">
                <StatusBadge status={item.status} />
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-[var(--text)] truncate">
                    {item.company} · {item.title}
                  </p>
                  {item.detail && (
                    <p className="text-[12px] text-[var(--text-secondary)] truncate">{item.detail}</p>
                  )}
                </div>
              </div>
              <span className="text-[12px] text-[var(--text-muted)] tabular-nums shrink-0">
                {formatShortDate(item.date)}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
