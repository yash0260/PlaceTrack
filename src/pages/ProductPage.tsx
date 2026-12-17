import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, LineChart, Minus } from 'lucide-react';
import { Button, Card } from '@/components/ui/Primitives';
import { cn } from '@/lib/utils';

type DocTab =
  | 'personas'
  | 'prd'
  | 'competitors'
  | 'rice'
  | 'roadmap'
  | 'metrics'
  | 'experiments';

const TABS: Array<{ id: DocTab; label: string }> = [
  { id: 'personas', label: '1. Personas' },
  { id: 'prd', label: '2. PRD' },
  { id: 'competitors', label: '3. Competitors' },
  { id: 'rice', label: '4. RICE & MVP' },
  { id: 'roadmap', label: '5. Roadmap' },
  { id: 'metrics', label: '6. Metrics & Spec' },
  { id: 'experiments', label: '7. Experiments' },
];

const RICE_ROWS = [
  { rank: 1, feature: 'Quick Add JD Parser (2-click URL/Text)', reach: 4800, impact: 3.0, conf: 0.9, effort: 2.0, score: 6480, moscow: 'Must', release: 'MVP' },
  { rank: 2, feature: 'Auto-Reminders (+7d / +2d / -3d deadlines)', reach: 4500, impact: 3.0, conf: 0.9, effort: 2.0, score: 6075, moscow: 'Must', release: 'MVP' },
  { rank: 3, feature: 'Dashboard "Today" 3-Action Queue', reach: 4600, impact: 2.5, conf: 0.9, effort: 2.0, score: 5175, moscow: 'Must', release: 'MVP' },
  { rank: 4, feature: 'AI Match Ring + 3 Reasons + 3 Bullet Rewrites', reach: 4400, impact: 3.0, conf: 0.85, effort: 2.5, score: 4488, moscow: 'Must', release: 'MVP' },
  { rank: 5, feature: 'Kanban + Table Tracker with Bulk Actions', reach: 4900, impact: 2.5, conf: 0.95, effort: 3.0, score: 3879, moscow: 'Must', release: 'MVP' },
  { rank: 6, feature: '3-Step Activation Onboarding + Checklist', reach: 5000, impact: 2.0, conf: 0.85, effort: 2.5, score: 3400, moscow: 'Must', release: 'MVP' },
  { rank: 7, feature: 'Gap-Driven Interview Prep (10Q + Checklist)', reach: 3800, impact: 2.5, conf: 0.8, effort: 2.5, score: 3040, moscow: 'Should', release: 'MVP' },
  { rank: 8, feature: 'Pipeline Analytics + Plain-English Insights', reach: 3500, impact: 2.0, conf: 0.85, effort: 2.5, score: 2380, moscow: 'Should', release: 'MVP' },
  { rank: 9, feature: 'Weekly Digest Email Summary', reach: 3900, impact: 1.5, conf: 0.8, effort: 2.0, score: 2340, moscow: 'Should', release: 'MVP / V1' },
  { rank: 10, feature: 'CSV Export & Multi-Resume Version Tagging', reach: 3000, impact: 1.5, conf: 0.9, effort: 2.0, score: 2025, moscow: 'Must', release: 'MVP' },
  { rank: 11, feature: 'Chrome Clipper Extension (LinkedIn/Superset)', reach: 4200, impact: 2.5, conf: 0.7, effort: 4.5, score: 1633, moscow: 'Should', release: 'V1' },
  { rank: 12, feature: 'Gmail Status Auto-Sync (OA / Rejection parser)', reach: 4000, impact: 3.0, conf: 0.6, effort: 6.0, score: 1200, moscow: 'Could', release: 'V1' },
  { rank: 13, feature: 'Alumni Referral Finder & Outreach Templates', reach: 2800, impact: 2.0, conf: 0.7, effort: 3.5, score: 1120, moscow: 'Could', release: 'V1' },
  { rank: 14, feature: 'Offer Comparison & Compensation Calculator', reach: 1600, impact: 2.0, conf: 0.8, effort: 2.5, score: 1024, moscow: 'Could', release: 'V2' },
  { rank: 15, feature: 'Peer Mock Interview Matching', reach: 2200, impact: 2.0, conf: 0.5, effort: 5.0, score: 440, moscow: "Won't", release: 'V2' },
  { rank: 16, feature: 'Campus TPO Admin Portal (B2B)', reach: 900, impact: 3.0, conf: 0.6, effort: 8.0, score: 203, moscow: "Won't", release: 'V2' },
];

export function ProductPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<DocTab>('personas');
  const [moscowFilter, setMoscowFilter] = useState<string>('All');

  const filteredRice =
    moscowFilter === 'All'
      ? RICE_ROWS
      : RICE_ROWS.filter((r) => r.moscow === moscowFilter);

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Product Thinking & Strategy Artifacts
          </span>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--text)] mt-0.5">
            PlaceTrack PM Case Study
          </h1>
          <p className="text-[13px] text-[var(--text-secondary)]">
            Synced with <code className="text-[12px] bg-[var(--surface-subtle)] px-1.5 py-0.5 rounded">/docs/*.md</code> — personas, PRD, competitive moat, RICE, roadmap, metrics & experiments.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={() => navigate('/product/metrics')}>
          <LineChart className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
          Open Live PM Metrics
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>

      {/* Sub-navigation */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-[var(--border)] pb-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              'rounded-[8px] px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors min-h-[36px]',
              tab === t.id
                ? 'bg-[var(--accent-subtle)] text-[var(--accent)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)]'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. Personas */}
      {tab === 'personas' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {[
              {
                name: 'Aarav Mehta',
                archetype: 'Campus-Placement Final-Year Student',
                mix: '70% Campus (TPO/Superset) · 30% Referral',
                quote:
                  '"I missed Atlassian\'s OA window by 4 hours because the link was buried in college email while prepping for another test."',
                goals: [
                  'Convert >= 1 Day-1/Day-2 campus offer (>= 24 LPA)',
                  'Track simultaneous OA links & shortlist PDFs without missing cutoffs',
                ],
                pains: [
                  '24–48h TPO cutoffs scattered across WhatsApp & email',
                  'Uncertain which resume version converts best per tier',
                ],
                workaround: '14-column Google Sheet + starred Gmail threads + sticky notes.',
                jtbd: 'Give me one daily prioritized queue of urgent deadlines & prep gaps so I never drop a cutoff.',
              },
              {
                name: 'Diya Nair',
                archetype: 'Off-Campus Internship Hunter',
                mix: '80% Off-campus Portals · 20% Cold Outreach',
                quote:
                  '"I sent 45 applications last month and heard back from 2, with zero clue if it was my resume keywords or lack of referrals."',
                goals: [
                  'Land 2–3 high-signal interviews out of 40–50 targeted apps',
                  'Measure whether referrals or GitHub demos actually lift callbacks',
                ],
                pains: [
                  'Low (< 8%) response rate from static generic PDFs',
                  'Forgets Day-7 follow-ups after cold applications',
                ],
                workaround: 'LinkedIn "Jobs Applied" tab + manual Notion Kanban board.',
                jtbd: 'Paste a JD, immediately see 3 resume gaps hurting me, and auto-schedule a Day-7 follow-up.',
              },
              {
                name: 'Kabir Verma',
                archetype: 'Career Switcher (Non-CS -> Product / SWE)',
                mix: '50% Off-campus · 30% Referral · 20% Campus',
                quote:
                  '"Every JD lists 8 unfamiliar tools—I need a checklist telling me the 2 things that actually matter for Friday\'s interview."',
                goals: [
                  'Translate non-CS projects into ATS-legible phrasing',
                  'Focus limited prep hours on exact missing JD skills',
                ],
                pains: [
                  'Overwhelmed by generic 500-question prep banks',
                  'Low confidence when JDs ask for unfamiliar stack keywords',
                ],
                workaround: 'YouTube playlists + one-off ChatGPT prompts never linked to applications.',
                jtbd: 'Generate a focused prep checklist & 10 questions directly from my missing JD skills.',
              },
            ].map((p) => (
              <Card key={p.name} className="p-5 space-y-3 flex flex-col">
                <div>
                  <div className="text-sm font-semibold text-[var(--text)]">{p.name}</div>
                  <div className="text-[12px] font-medium text-indigo-600 dark:text-indigo-400">
                    {p.archetype}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{p.mix}</div>
                </div>
                <blockquote className="text-[12px] italic text-[var(--text-secondary)] border-l-2 border-[var(--accent)] pl-3">
                  {p.quote}
                </blockquote>
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold uppercase text-[var(--text-muted)]">Goals</div>
                  <ul className="text-[12px] text-[var(--text-secondary)] space-y-1 list-disc pl-4">
                    {p.goals.map((g) => <li key={g}>{g}</li>)}
                  </ul>
                </div>
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold uppercase text-[var(--text-muted)]">Pain Points</div>
                  <ul className="text-[12px] text-[var(--text-secondary)] space-y-1 list-disc pl-4">
                    {p.pains.map((pain) => <li key={pain}>{pain}</li>)}
                  </ul>
                </div>
                <div className="text-[12px] text-[var(--text-secondary)]">
                  <strong className="text-[var(--text)]">Workaround:</strong> {p.workaround}
                </div>
                <div className="mt-auto rounded-[8px] bg-[var(--surface-subtle)] p-2.5 text-[12px] text-[var(--text)]">
                  <strong>JTBD:</strong> {p.jtbd}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 2. PRD */}
      {tab === 'prd' && (
        <div className="space-y-4">
          <Card className="p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[var(--text)]">Problem Statement</h2>
            <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
              Students manage dual placement pipelines (campus TPO portals + off-campus applications) across fragmented spreadsheets and email threads. 38%+ miss or rush an OA cutoff, cold resumes suffer &lt; 8% callbacks without ATS feedback, and interview prep isn't connected to JD skill gaps.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              <div className="rounded-[8px] border border-[var(--border)] p-3.5 space-y-1.5">
                <div className="text-[12px] font-semibold text-emerald-700 dark:text-emerald-400">Goals (MVP)</div>
                <ul className="text-[12px] text-[var(--text-secondary)] space-y-1 list-disc pl-4">
                  <li>Cut JD logging time from ~4m to &lt; 45s via 2-click Quick Add.</li>
                  <li>Achieve &gt;= 45% 24h Activation (1st app + 1st match viewed).</li>
                  <li>Surface 100% of Day +7 / Day +2 follow-ups &amp; 72h deadlines.</li>
                  <li>Lift Application -&gt; Interview conversion from 12% to &gt;= 22%.</li>
                </ul>
              </div>
              <div className="rounded-[8px] border border-[var(--border)] p-3.5 space-y-1.5">
                <div className="text-[12px] font-semibold text-[var(--text)]">Explicit Non-Goals</div>
                <ul className="text-[12px] text-[var(--text-secondary)] space-y-1 list-disc pl-4">
                  <li>Workday/Greenhouse browser auto-fill extension (deferred to V1).</li>
                  <li>Gmail OAuth scraping (deferred to V1 due to CASA review).</li>
                  <li>Peer mock interview matching marketplace (V2).</li>
                  <li>University TPO B2B admin billing portal (V2).</li>
                </ul>
              </div>
            </div>
          </Card>

          <Card className="p-5 space-y-3 overflow-x-auto">
            <h2 className="text-sm font-semibold text-[var(--text)]">Core User Stories & Acceptance Criteria</h2>
            <table className="w-full text-left border-collapse text-[12px]">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--text-muted)]">
                  <th className="py-2 pr-3">ID</th>
                  <th className="py-2 pr-3">Story</th>
                  <th className="py-2">Acceptance Criteria</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] text-[var(--text-secondary)]">
                {[
                  ['US-1', '3-step skippable onboarding', 'Pick role -> confirm/upload resume -> paste JD -> displays match ring + 3 reasons in < 90s.'],
                  ['US-2', '2-click AI Quick Add', 'Paste JD/URL -> AI extracts company, role, location, skills, deadline -> confirm saves & auto-schedules reminders.'],
                  ['US-3', 'Kanban + Table Tracker', 'Drag across 6 statuses or bulk-update in Table view; timeline & auto-reminders update atomically.'],
                  ['US-4', 'Explainable AI Match', 'Always renders match ring + 3 reasons, matched/missing skills, ATS gaps, and 3 copyable bullet rewrites.'],
                  ['US-5', 'Gap-Driven Interview Prep', 'Checklist + 10 Technical/Behavioral/HR questions + scratchpad dynamically compute Prep Readiness %.'],
                ].map(([id, story, ac]) => (
                  <tr key={id}>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text)] whitespace-nowrap">{id}</td>
                    <td className="py-2.5 pr-3 font-medium text-[var(--text)]">{story}</td>
                    <td className="py-2.5">{ac}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {/* 3. Competitor Analysis */}
      {tab === 'competitors' && (
        <Card className="p-5 space-y-4 overflow-x-auto">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text)]">Competitive Landscape Matrix</h2>
            <p className="text-[12px] text-[var(--text-secondary)]">
              Existing tools either charge $24–$40/mo for mid-career job seekers or leave students maintaining brittle spreadsheets.
            </p>
          </div>
          <table className="w-full text-left border-collapse text-[12px]">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-muted)]">
                <th className="py-2 pr-3">Capability</th>
                <th className="py-2 px-3 text-[var(--accent)] font-semibold">PlaceTrack</th>
                <th className="py-2 px-3">Huntr</th>
                <th className="py-2 px-3">Teal</th>
                <th className="py-2 px-3">Simplify</th>
                <th className="py-2 px-3">Notion/Sheets</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {[
                ['Campus + Off-campus Split', true, false, false, false, 'Manual'],
                ['Explainable Match Ring + 3 Reasons', true, 'Paywalled', 'Keywords', 'Bare %', false],
                ['3 Before/After Bullet Rewrites', true, 'Paid', 'Paid', 'Paid', false],
                ['Gap-Driven 10Q Interview Prep', true, false, false, false, false],
                ['Auto Follow-ups (+7d/+2d/-3d)', true, false, false, false, false],
                ['Today 3-Action Queue', true, false, false, false, false],
                ['Student Pricing', 'Free / ₹199', '$40/mo', '$29/mo', '$24/mo', 'Free'],
              ].map((row) => (
                <tr key={String(row[0])}>
                  <td className="py-2.5 pr-3 font-medium text-[var(--text)]">{row[0]}</td>
                  {row.slice(1).map((cell, i) => (
                    <td key={i} className="py-2.5 px-3 text-[var(--text-secondary)]">
                      {cell === true ? (
                        <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      ) : cell === false ? (
                        <Minus className="h-4 w-4 text-zinc-400" />
                      ) : (
                        <span>{cell}</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* 4. RICE & MVP */}
      {tab === 'rice' && (
        <Card className="p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text)]">
                RICE Prioritization (16 Features)
              </h2>
              <p className="text-[12px] text-[var(--text-secondary)]">
                Formula: <code className="bg-[var(--surface-subtle)] px-1.5 py-0.5 rounded">(Reach × Impact × Confidence) / Effort</code> (Reach out of 5,000 Q1 students; Effort in person-weeks)
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-[8px] border border-[var(--border)] p-0.5">
              {['All', 'Must', 'Should', 'Could', "Won't"].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMoscowFilter(m)}
                  className={cn(
                    'rounded-[6px] px-2.5 py-1 text-[12px] font-medium transition-colors',
                    moscowFilter === m
                      ? 'bg-[var(--accent-subtle)] text-[var(--accent)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[12px]">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--text-muted)]">
                  <th className="py-2 pr-2">#</th>
                  <th className="py-2 pr-3">Feature</th>
                  <th className="py-2 px-2 text-right">Reach</th>
                  <th className="py-2 px-2 text-right">Impact</th>
                  <th className="py-2 px-2 text-right">Conf.</th>
                  <th className="py-2 px-2 text-right">Effort</th>
                  <th className="py-2 px-2 text-right">RICE</th>
                  <th className="py-2 pl-3">MoSCoW</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] tabular-nums">
                {filteredRice.map((r) => (
                  <tr key={r.rank}>
                    <td className="py-2 pr-2 text-[var(--text-muted)]">{r.rank}</td>
                    <td className="py-2 pr-3 font-medium text-[var(--text)]">{r.feature}</td>
                    <td className="py-2 px-2 text-right">{r.reach.toLocaleString()}</td>
                    <td className="py-2 px-2 text-right">{r.impact}</td>
                    <td className="py-2 px-2 text-right">{Math.round(r.conf * 100)}%</td>
                    <td className="py-2 px-2 text-right">{r.effort}w</td>
                    <td className="py-2 px-2 text-right font-semibold text-indigo-600 dark:text-indigo-400">
                      {r.score.toLocaleString()}
                    </td>
                    <td className="py-2 pl-3">
                      <span className="rounded bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] font-medium">
                        {r.moscow} · {r.release}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* 5. Roadmap */}
      {tab === 'roadmap' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              phase: 'Now · MVP (Weeks 1–4)',
              theme: 'Zero-Friction Tracking & Clarity',
              items: [
                '3-step skippable onboarding + Activation checklist',
                '2-click Quick Add JD/URL parser',
                'Kanban + Table Tracker + Detail Drawer',
                'Explainable Match Ring + 3 Bullet Rewrites',
                'Gap-Driven Interview Prep + Today & Auto-Reminders',
              ],
              gate: 'Exit Gate: >= 45% 24h Activation, < 45s Quick Add',
            },
            {
              phase: 'Next · V1 (Weeks 5–10)',
              theme: 'Passive Capture & Feedback Loops',
              items: [
                'Chrome Clipper (LinkedIn, Superset, Greenhouse)',
                'Gmail OAuth status sync for OA & rejection updates',
                'Automated weekly digest email delivery',
                'Alumni referral outreach templates',
              ],
              gate: 'Exit Gate: >= 40% W4 Retention, >= 22% Interview Conv.',
            },
            {
              phase: 'Later · V2 (Months 3–6)',
              theme: 'Network Effects & Campus Scale',
              items: [
                'Anonymous campus peer cutoff & salary benchmarks',
                'Offer comparison & PPO negotiation calculator',
                'Peer mock interview scheduling',
                'University TPO B2B placement portal',
              ],
              gate: 'Exit Gate: > 50% WAU/MAU stickiness during drives',
            },
          ].map((col) => (
            <Card key={col.phase} className="p-5 space-y-3 flex flex-col">
              <div>
                <span className="text-[11px] font-semibold uppercase text-indigo-600 dark:text-indigo-400">
                  {col.phase}
                </span>
                <h3 className="text-sm font-semibold text-[var(--text)] mt-0.5">{col.theme}</h3>
              </div>
              <ul className="text-[12px] text-[var(--text-secondary)] space-y-1.5 list-disc pl-4 flex-1">
                {col.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
              <div className="rounded-[8px] bg-[var(--surface-subtle)] p-2.5 text-[11px] font-medium text-[var(--text)]">
                {col.gate}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* 6. Metrics & Spec */}
      {tab === 'metrics' && (
        <div className="space-y-4">
          <Card className="p-5 space-y-2">
            <div className="text-[11px] font-semibold uppercase text-indigo-600 dark:text-indigo-400">
              North Star Metric
            </div>
            <h2 className="text-base font-semibold text-[var(--text)]">
              Weekly Active Prepared Applicants (WAPA)
            </h2>
            <p className="text-[13px] text-[var(--text-secondary)]">
              Unique students per week completing &gt;= 1 high-intent readiness action (add application, review AI match, complete reminder, or practice interview prep). Prevents spam-applying vanity counts.
            </p>
          </Card>

          <Card className="p-5 overflow-x-auto space-y-3">
            <h3 className="text-sm font-semibold text-[var(--text)]">KPI Formulas & Targets</h3>
            <table className="w-full text-left border-collapse text-[12px]">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--text-muted)]">
                  <th className="py-2 pr-3">Metric</th>
                  <th className="py-2 pr-3">Formula</th>
                  <th className="py-2 pr-3">Target</th>
                  <th className="py-2">Guardrail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] text-[var(--text-secondary)]">
                <tr>
                  <td className="py-2.5 pr-3 font-medium text-[var(--text)]">24h Activation Rate</td>
                  <td className="py-2.5 pr-3 font-mono text-[11px]">users(app_added &amp; match_viewed &lt;=24h) / signups</td>
                  <td className="py-2.5 pr-3 font-semibold text-indigo-600 dark:text-indigo-400">&gt;= 45%</td>
                  <td className="py-2.5">Onboarding skip &lt; 35%</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-medium text-[var(--text)]">W1 / W4 Retention</td>
                  <td className="py-2.5 pr-3 font-mono text-[11px]">cohort_active_week_N / cohort_signups</td>
                  <td className="py-2.5 pr-3 font-semibold text-indigo-600 dark:text-indigo-400">70% / 40%</td>
                  <td className="py-2.5">Digest opt-out &lt; 10%</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-medium text-[var(--text)]">Interview Conversion</td>
                  <td className="py-2.5 pr-3 font-mono text-[11px]">apps(Interview or Offer) / apps(Applied+)</td>
                  <td className="py-2.5 pr-3 font-semibold text-indigo-600 dark:text-indigo-400">&gt;= 22%</td>
                  <td className="py-2.5">Avg apply match &gt;= 72%</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-medium text-[var(--text)]">WAU</td>
                  <td className="py-2.5 pr-3 font-mono text-[11px]">distinct(user_id) in rolling 7d</td>
                  <td className="py-2.5 pr-3 font-semibold text-indigo-600 dark:text-indigo-400">500+ Alpha</td>
                  <td className="py-2.5">Median session &gt; 45s</td>
                </tr>
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {/* 7. Experiments */}
      {tab === 'experiments' && (
        <Card className="p-5 overflow-x-auto space-y-3">
          <h2 className="text-sm font-semibold text-[var(--text)]">Experiment Backlog (5 A/B Tests)</h2>
          <table className="w-full text-left border-collapse text-[12px]">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-muted)]">
                <th className="py-2 pr-3">ID</th>
                <th className="py-2 pr-3">Hypothesis</th>
                <th className="py-2 pr-3">Primary Metric</th>
                <th className="py-2">Success Criteria</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] text-[var(--text-secondary)]">
              {[
                ['EXP-01', 'Explainable Match Ring + 3 Reasons vs Bare % increases trust and bullet rewrite usage.', 'Bullet rewrite copy/edit rate', '>= +18% relative lift (p < 0.05)'],
                ['EXP-02', 'Pre-loaded sample JD in Onboarding Step 3 cuts blank-slate drop-off.', '24h Activation Rate', '>= +10 pp lift; >= 75% real JDs in W1'],
                ['EXP-03', 'Auto Day-7 follow-up reminder vs manual button boosts W2 return visits.', 'W2 Retention & Reminder completion', '>= +7 pp W2 Retention; snooze < 45%'],
                ['EXP-04', 'Pinning missing-skill topics at top of Interview Prep increases completion.', 'Prep Readiness % at interview date', '>= +15% higher readiness 24h prior'],
                ['EXP-05', 'Referral nudge when off-campus match < 65% lifts referral conversion.', '% Referral apps & Interview rate', '>= +5 pp Referral share; <= 2% drop-off'],
              ].map(([id, hyp, metric, crit]) => (
                <tr key={id}>
                  <td className="py-2.5 pr-3 font-semibold text-[var(--text)] whitespace-nowrap">{id}</td>
                  <td className="py-2.5 pr-3">{hyp}</td>
                  <td className="py-2.5 pr-3 font-medium text-[var(--text)]">{metric}</td>
                  <td className="py-2.5">{crit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
