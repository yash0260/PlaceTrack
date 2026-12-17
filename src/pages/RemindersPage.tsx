import React, { useMemo, useState } from 'react';
import { Bell, BellRing, Check, Clock, Mail, Plus } from 'lucide-react';
import { EmptyState, ErrorState, PageLoadingSkeleton } from '@/components/StateFeedback';
import { Button, Card, Input, Select } from '@/components/ui/Primitives';
import { cn, daysFromNow, formatRelativeDue, formatShortDate } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';

export function RemindersPage() {
  const reminders = useAppStore((s) => s.reminders);
  const applications = useAppStore((s) => s.applications);
  const profile = useAppStore((s) => s.profile);
  const completeReminder = useAppStore((s) => s.completeReminder);
  const snoozeReminder = useAppStore((s) => s.snoozeReminder);
  const addManualReminder = useAppStore((s) => s.addManualReminder);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const setSelectedApplicationId = useAppStore((s) => s.setSelectedApplicationId);
  const pushToast = useAppStore((s) => s.pushToast);
  const simulateLoading = useAppStore((s) => s.simulateLoading);
  const simulateError = useAppStore((s) => s.simulateError);
  const setSimulateError = useAppStore((s) => s.setSimulateError);

  const [tab, setTab] = useState<'today' | 'upcoming' | 'completed'>('today');
  const [newAppId, setNewAppId] = useState(applications[0]?.id ?? '');
  const [newTitle, setNewTitle] = useState('');
  const [newDue, setNewDue] = useState(new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [showDigest, setShowDigest] = useState(true);

  const filtered = useMemo(() => {
    return reminders.filter((r) => {
      const diff = daysFromNow(r.dueAt) ?? 99;
      if (tab === 'completed') return r.status === 'completed';
      if (r.status === 'completed') return false;
      if (tab === 'today') return diff <= 1;
      return diff > 1;
    });
  }, [reminders, tab]);

  const urgentApps = useMemo(
    () =>
      applications.filter((a) => {
        const diff = daysFromNow(a.deadline);
        return diff !== null && diff >= 0 && diff <= 5 && a.status !== 'Rejected';
      }),
    [applications]
  );

  const handleEnableBrowserNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      updateProfile({ notificationsEnabled: true });
      pushToast({
        title: 'In-app reminders enabled',
        description: 'Browser Notification API unavailable in this environment; using in-app alerts.',
      });
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      updateProfile({ notificationsEnabled: permission === 'granted' });
      if (permission === 'granted') {
        new Notification('PlaceTrack Reminders Active', {
          body: `${reminders.filter((r) => r.status === 'pending').length} follow-ups and deadlines tracked.`,
        });
      }
      pushToast({
        title: permission === 'granted' ? 'Browser notifications enabled' : 'Permission declined',
        description:
          permission === 'granted'
            ? 'You will receive alerts 72h before deadlines.'
            : 'In-app Today reminders remain active.',
      });
    } catch {
      updateProfile({ notificationsEnabled: true });
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAppId || !newTitle.trim()) return;
    addManualReminder({ applicationId: newAppId, title: newTitle, dueAt: newDue });
    setNewTitle('');
  };

  if (simulateLoading) return <PageLoadingSkeleton variant="table" />;
  if (simulateError) {
    return (
      <ErrorState
        title="Unable to load reminders"
        description="Simulated error state active. Click Retry to restore reminders."
        onRetry={() => setSimulateError(false)}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-[var(--text)]">
            Reminders & Follow-ups
          </h1>
          <p className="text-[13px] text-[var(--text-secondary)]">
            Auto-created 7 days after applying, 2 days after an interview, and 3 days before every deadline.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleEnableBrowserNotifications}>
            <BellRing className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            {profile.notificationsEnabled ? 'Notifications On' : 'Enable Browser Alerts'}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowDigest((v) => !v)}>
            <Mail className="h-3.5 w-3.5" />
            {showDigest ? 'Hide Digest' : 'Weekly Digest'}
          </Button>
        </div>
      </div>

      {/* Add Custom Reminder */}
      <Card className="p-4">
        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <Select
            aria-label="Application"
            value={newAppId}
            onChange={(e) => setNewAppId(e.target.value)}
          >
            {applications.map((a) => (
              <option key={a.id} value={a.id}>
                {a.company} — {a.role}
              </option>
            ))}
          </Select>
          <Input
            placeholder="Reminder note (e.g. Ping alumna for referral)"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="sm:col-span-2"
          />
          <div className="flex gap-2">
            <Input
              type="date"
              aria-label="Due date"
              value={newDue}
              onChange={(e) => setNewDue(e.target.value)}
            />
            <Button type="submit" variant="outline" size="sm" className="shrink-0">
              <Plus className="h-3.5 w-3.5" />
              Add
            </Button>
          </div>
        </form>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Reminders List */}
        <div className={cn('space-y-3', showDigest ? 'lg:col-span-2' : 'lg:col-span-3')}>
          <div className="flex items-center gap-1 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-0.5 w-fit">
            {(
              [
                { id: 'today', label: 'Today & Overdue' },
                { id: 'upcoming', label: 'Upcoming' },
                { id: 'completed', label: 'Completed' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  'rounded-[6px] px-3 py-1.5 text-[12px] font-medium transition-colors min-h-[36px] sm:min-h-[30px]',
                  tab === item.id
                    ? 'bg-[var(--accent-subtle)] text-[var(--accent)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={<Bell className="h-5 w-5" />}
              title={`No ${tab} reminders`}
              description="New reminders appear automatically whenever you apply, schedule an interview, or set a deadline."
            />
          ) : (
            <div className="space-y-2">
              {filtered.map((rem) => (
                <Card key={rem.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div
                    className="min-w-0 flex-1 cursor-pointer"
                    onClick={() => setSelectedApplicationId(rem.applicationId)}
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[13px] font-semibold text-[var(--text)]">
                        {rem.company}
                      </span>
                      <span className="text-[12px] text-[var(--text-secondary)]">{rem.title}</span>
                      {rem.autoGenerated && (
                        <span className="text-[10px] rounded bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[var(--text-muted)]">
                          Auto
                        </span>
                      )}
                    </div>
                    <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">{rem.description}</p>
                    <div className="mt-1 text-[11px] text-[var(--text-muted)] tabular-nums">
                      Due: {formatRelativeDue(rem.dueAt)} ({formatShortDate(rem.dueAt)})
                    </div>
                  </div>

                  {rem.status !== 'completed' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <Button variant="ghost" size="sm" onClick={() => snoozeReminder(rem.id, 2)}>
                        <Clock className="h-3.5 w-3.5" />
                        Snooze 2d
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => completeReminder(rem.id)}>
                        <Check className="h-3.5 w-3.5" />
                        Complete
                      </Button>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Weekly Digest Email Preview */}
        {showDigest && (
          <Card className="p-4 space-y-3 h-fit">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-2.5">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <h2 className="text-sm font-semibold text-[var(--text)]">Weekly Digest Email Preview</h2>
              </div>
              <span className="text-[11px] text-[var(--text-muted)]">{profile.digestDay} 8:00 AM</span>
            </div>

            <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)]/50 p-3.5 space-y-3 text-[12px]">
              <div>
                <div className="text-[11px] text-[var(--text-muted)]">To: {profile.email}</div>
                <div className="font-semibold text-[var(--text)] mt-0.5">
                  Subject: Your Week Ahead — {urgentApps.length} Deadlines & {reminders.filter((r) => r.status === 'pending').length} Follow-ups
                </div>
              </div>

              <p className="text-[var(--text-secondary)]">
                Hi {profile.name.split(' ')[0]}, here is your placement pulse for the week:
              </p>

              <div className="space-y-1.5">
                <div className="font-semibold text-[var(--text)]">Deadlines in next 5 days</div>
                {urgentApps.slice(0, 4).map((app) => (
                  <div key={app.id} className="flex justify-between text-[var(--text-secondary)]">
                    <span>• {app.company} ({app.status})</span>
                    <span className="tabular-nums font-medium">{formatRelativeDue(app.deadline)}</span>
                  </div>
                ))}
              </div>

              <div className="rounded bg-[var(--surface)] border border-[var(--border)] p-2.5 text-[11px] text-[var(--text-secondary)]">
                <strong className="text-[var(--text)]">Tip:</strong> Applications with a match score ≥ 75% convert to interviews 2.4× more often—fix ATS gaps on Wishlist roles before applying.
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
