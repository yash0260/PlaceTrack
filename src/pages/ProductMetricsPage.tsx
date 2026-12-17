import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Activity } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button, Card } from '@/components/ui/Primitives';
import { computeProductMetrics } from '@/lib/telemetry';
import { cn, formatShortDate } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';

export function ProductMetricsPage() {
  const navigate = useNavigate();
  const events = useAppStore((s) => s.events);
  const applications = useAppStore((s) => s.applications);

  const summary = useMemo(() => computeProductMetrics(events), [events]);

  const userAppSubmitted = applications.filter((a) => a.status !== 'Wishlist').length;
  const userInterviews = applications.filter((a) =>
    ['Interview', 'Offer'].includes(a.status)
  ).length;
  const liveInterviewConversion = userAppSubmitted
    ? Math.round((userInterviews / userAppSubmitted) * 100)
    : summary.interviewConversionRate;

  return (
    <div className="space-y-5 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Live Telemetry & Cohort Analytics
          </span>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--text)] mt-0.5">
            PlaceTrack Product Metrics
          </h1>
          <p className="text-[13px] text-[var(--text-secondary)]">
            Computed in real time from <code className="bg-[var(--surface-subtle)] px-1.5 py-0.5 rounded text-[12px]">track(event, props)</code> across {events.length} logged events.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={() => navigate('/product')}>
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to PM Docs
        </Button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="p-4">
          <div className="text-[12px] text-[var(--text-secondary)]">Weekly Active Users (WAU)</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-semibold tabular-nums">{summary.wau}</span>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
              Rolling 7d
            </span>
          </div>
        </Card>

        <Card className="p-4">
          <div className="text-[12px] text-[var(--text-secondary)]">24h Activation Rate</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-semibold tabular-nums">{summary.activationRate}%</span>
            <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
              Target &gt;= 45%
            </span>
          </div>
        </Card>

        <Card className="p-4">
          <div className="text-[12px] text-[var(--text-secondary)]">W1 / W4 Retention</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-semibold tabular-nums">
              {summary.w1Retention}% / {summary.w4Retention}%
            </span>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400">Above target</span>
          </div>
        </Card>

        <Card className="p-4">
          <div className="text-[12px] text-[var(--text-secondary)]">Interview Conversion</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-semibold tabular-nums">{liveInterviewConversion}%</span>
            <span className="text-[11px] text-[var(--text-muted)] tabular-nums">Target &gt;= 22%</span>
          </div>
        </Card>
      </div>

      {/* Activation Funnel + Retention Cohorts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--text)]">Activation Funnel</h2>
            <span className="text-[12px] text-[var(--text-muted)] tabular-nums">
              n = {summary.totalSignups} signups
            </span>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.funnel} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="step" interval={0} tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
                <YAxis unit="%" domain={[0, 100]} tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="rate" name="Conversion %" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[12px] text-[var(--text-secondary)] bg-[var(--surface-subtle)] rounded-[8px] px-3 py-2">
            <strong>Insight:</strong> {summary.activationRate}% of signups reach the Activation gate (1st application + 1st AI match viewed); biggest drop occurs between adding an app and opening match diagnostics.
          </p>
        </Card>

        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--text)]">Retention Cohorts (%)</h2>
            <span className="text-[12px] text-[var(--text-muted)]">Weekly active return</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[12px] tabular-nums">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--text-muted)]">
                  <th className="py-2 pr-3">Cohort</th>
                  <th className="py-2 px-2 text-right">Users</th>
                  <th className="py-2 px-2 text-center">W1</th>
                  <th className="py-2 px-2 text-center">W2</th>
                  <th className="py-2 px-2 text-center">W3</th>
                  <th className="py-2 px-2 text-center">W4</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {summary.cohorts.map((row) => (
                  <tr key={row.cohort}>
                    <td className="py-2.5 pr-3 font-medium text-[var(--text)]">{row.cohort}</td>
                    <td className="py-2.5 px-2 text-right text-[var(--text-secondary)]">{row.size}</td>
                    {[row.w1, row.w2, row.w3, row.w4].map((val, i) => (
                      <td key={i} className="py-2 px-1.5 text-center">
                        {val > 0 ? (
                          <span
                            className={cn(
                              'inline-block w-12 rounded py-1 font-medium',
                              val >= 65
                                ? 'bg-indigo-600 text-white'
                                : val >= 50
                                  ? 'bg-indigo-500/25 text-indigo-800 dark:text-indigo-200'
                                  : 'bg-indigo-500/10 text-[var(--text)]'
                            )}
                          >
                            {val}%
                          </span>
                        ) : (
                          <span className="text-[var(--text-muted)]">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[12px] text-[var(--text-secondary)] bg-[var(--surface-subtle)] rounded-[8px] px-3 py-2">
            <strong>Insight:</strong> Cohorts launched with auto-follow-ups hold 45–47% W4 retention, beating the 40% benchmark.
          </p>
        </Card>
      </div>

      {/* Live Event Stream */}
      <Card className="p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
            <Activity className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            Live Instrumented Event Log
          </h2>
          <span className="text-[12px] text-[var(--text-muted)] tabular-nums">
            Showing latest 12 of {events.length} events
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12px]">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-muted)]">
                <th className="py-2 pr-3">Event</th>
                <th className="py-2 pr-3">User</th>
                <th className="py-2 pr-3">Properties</th>
                <th className="py-2 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {events.slice(0, 12).map((evt) => (
                <tr key={evt.id}>
                  <td className="py-2 pr-3 font-mono text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                    {evt.event}
                  </td>
                  <td className="py-2 pr-3 font-mono text-[11px] text-[var(--text-secondary)]">
                    {evt.userId}
                  </td>
                  <td className="py-2 pr-3 font-mono text-[11px] text-[var(--text-secondary)] truncate max-w-md">
                    {JSON.stringify(evt.props)}
                  </td>
                  <td className="py-2 text-right tabular-nums text-[var(--text-muted)] whitespace-nowrap">
                    {formatShortDate(evt.timestamp)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
