import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  FileUp,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { MatchRing } from '@/components/MatchRing';
import { EmptyState, ErrorState, PageLoadingSkeleton } from '@/components/StateFeedback';
import { StatusBadge } from '@/components/StatusBadge';
import { Button, Card, Input, Select, Textarea } from '@/components/ui/Primitives';
import { useAppStore } from '@/store/useAppStore';

export function MatchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const applications = useAppStore((s) => s.applications);
  const resumes = useAppStore((s) => s.resumes);
  const runMatch = useAppStore((s) => s.runMatchForApplication);
  const markMatchViewed = useAppStore((s) => s.markMatchViewed);
  const uploadResume = useAppStore((s) => s.uploadResume);
  const setQuickAddOpen = useAppStore((s) => s.setQuickAddOpen);
  const pushToast = useAppStore((s) => s.pushToast);
  const simulateLoading = useAppStore((s) => s.simulateLoading);
  const simulateError = useAppStore((s) => s.simulateError);
  const setSimulateError = useAppStore((s) => s.setSimulateError);

  const paramId = searchParams.get('app');
  const selectedApp = applications.find((a) => a.id === paramId) ?? applications[0] ?? null;

  const [selectedResumeId, setSelectedResumeId] = useState(
    selectedApp?.resumeVersionId ?? resumes[0]?.id ?? ''
  );
  const [analyzing, setAnalyzing] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [resumeLabel, setResumeLabel] = useState('');
  const [resumeRole, setResumeRole] = useState('Software Engineer Intern');
  const [resumeText, setResumeText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (selectedApp) {
      setSelectedResumeId(selectedApp.resumeVersionId);
      markMatchViewed(selectedApp.id, selectedApp.match.score);
    }
  }, [selectedApp?.id]);

  const handleRunMatch = async () => {
    if (!selectedApp) return;
    setAnalyzing(true);
    await runMatch(selectedApp.id, selectedResumeId);
    setAnalyzing(false);
    pushToast({
      title: 'Match refreshed',
      description: `Updated score and ATS gap analysis for ${selectedApp.company}`,
      variant: 'success',
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setResumeLabel(file.name);
    if (file.type === 'text/plain' || file.name.endsWith('.txt') || file.name.endsWith('.md')) {
      const text = await file.text();
      setResumeText(text);
    } else {
      // Extract readable ASCII snippets from PDF or guide user to confirm pasted summary
      const buf = await file.arrayBuffer();
      const decoded = new TextDecoder('latin1').decode(buf);
      const readable = decoded
        .replace(/[^\x20-\x7E\n]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      setResumeText(
        readable.length > 120
          ? `${file.name}\n${readable.slice(0, 1800)}`
          : `Uploaded PDF: ${file.name}\nSkills: TypeScript, React, Node.js, SQL, Python, Docker, REST APIs, Data Structures`
      );
    }
  };

  const handleSaveNewResume = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeText.trim()) return;
    const created = uploadResume({
      label: resumeLabel || 'Uploaded_Resume_v4.pdf',
      targetRole: resumeRole,
      fileName: resumeLabel || 'Uploaded_Resume_v4.pdf',
      content: resumeText,
    });
    setSelectedResumeId(created.id);
    setShowUpload(false);
    setResumeText('');
    setResumeLabel('');
    if (selectedApp) {
      await runMatch(selectedApp.id, created.id);
    }
  };

  const handleCopyBullet = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  if (simulateLoading) return <PageLoadingSkeleton variant="analytics" />;
  if (simulateError) {
    return (
      <ErrorState
        title="AI Match service temporarily unreachable"
        description="Simulated error state active. Retry to run local heuristic scoring."
        onRetry={() => setSimulateError(false)}
      />
    );
  }

  if (!selectedApp) {
    return (
      <EmptyState
        title="Add an application to score your resume"
        description="Once you save a job description, PlaceTrack extracts ATS gaps and rewrites 3 tailored resume bullets."
        actionLabel="Quick Add Application"
        onAction={() => setQuickAddOpen(true)}
      />
    );
  }

  const { match } = selectedApp;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-[var(--text)]">
            AI Resume–JD Match
          </h1>
          <p className="text-[13px] text-[var(--text-secondary)]">
            Diagnose ATS keyword gaps and tailor high-impact bullets before you submit.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            aria-label="Select application"
            value={selectedApp.id}
            onChange={(e) => setSearchParams({ app: e.target.value })}
            className="max-w-[230px]"
          >
            {applications.map((a) => (
              <option key={a.id} value={a.id}>
                {a.company} — {a.role}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Select resume version"
            value={selectedResumeId}
            onChange={(e) => setSelectedResumeId(e.target.value)}
            className="max-w-[200px]"
          >
            {resumes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </Select>

          <Button variant="outline" size="sm" onClick={() => setShowUpload((v) => !v)}>
            <FileUp className="h-3.5 w-3.5" />
            Upload Resume
          </Button>

          <Button variant="primary" size="sm" onClick={handleRunMatch} disabled={analyzing}>
            <RefreshCw className={`h-3.5 w-3.5 ${analyzing ? 'animate-spin' : ''}`} />
            {analyzing ? 'Scoring...' : 'Re-score Match'}
          </Button>
        </div>
      </div>

      {/* Upload Resume Panel */}
      {showUpload && (
        <Card className="p-4 space-y-3 border-indigo-200 dark:border-indigo-900">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--text)]">Upload New Resume Version (PDF or Text)</h2>
            <Button variant="ghost" size="sm" onClick={() => setShowUpload(false)}>
              Close
            </Button>
          </div>
          <form onSubmit={handleSaveNewResume} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                placeholder="Version label (e.g. SWE_Backend_v4.pdf)"
                value={resumeLabel}
                onChange={(e) => setResumeLabel(e.target.value)}
              />
              <Input
                placeholder="Target role"
                value={resumeRole}
                onChange={(e) => setResumeRole(e.target.value)}
              />
              <label className="inline-flex items-center justify-center gap-2 rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-[13px] font-medium cursor-pointer hover:bg-[var(--surface-hover)] min-h-[44px] sm:min-h-[36px]">
                <FileUp className="h-4 w-4" />
                <span>Choose PDF / TXT</span>
                <input
                  type="file"
                  accept=".pdf,.txt,.md"
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
            </div>
            <Textarea
              rows={4}
              required
              placeholder="Paste or review extracted resume text (skills, internships, project bullets)..."
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
            />
            <div className="flex justify-end">
              <Button type="submit" variant="outline" size="sm">
                Save Resume & Run Match
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Match Score Overview Card */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-base font-semibold text-[var(--text)]">
              {selectedApp.company} — {selectedApp.role}
            </h2>
            <StatusBadge status={selectedApp.status} />
          </div>
          <div className="flex items-center gap-2 text-[12px] text-[var(--text-muted)]">
            <span>Version: <strong className="text-[var(--text)]">{match.resumeVersionLabel}</strong></span>
            <span>·</span>
            <span>{match.engine === 'gemini' ? 'Gemini AI' : 'Smart Scorer'}</span>
          </div>
        </div>

        <MatchRing score={match.score} reasons={match.reasons} size="lg" />

        <p className="text-[13px] text-[var(--text-secondary)] bg-[var(--surface-subtle)] rounded-[8px] px-3.5 py-2.5">
          {match.explanation}
        </p>
      </Card>

      {/* Skills & ATS Gaps Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-4 space-y-2.5">
          <h3 className="text-[13px] font-semibold text-[var(--text)] flex items-center justify-between">
            <span>Matched Skills</span>
            <span className="tabular-nums text-[12px] text-emerald-600 dark:text-emerald-400">
              {match.matchedSkills.length} found
            </span>
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {match.matchedSkills.map((skill) => (
              <span
                key={skill}
                className="rounded-md bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 px-2 py-0.5 text-[12px] font-medium"
              >
                {skill}
              </span>
            ))}
          </div>
        </Card>

        <Card className="p-4 space-y-2.5">
          <h3 className="text-[13px] font-semibold text-[var(--text)] flex items-center justify-between">
            <span>Missing Skills</span>
            <span className="tabular-nums text-[12px] text-amber-600 dark:text-amber-400">
              {match.missingSkills.length} gaps
            </span>
          </h3>
          {match.missingSkills.length === 0 ? (
            <p className="text-[12px] text-[var(--text-secondary)]">
              All extracted JD skills appear in this resume version.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {match.missingSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 px-2 py-0.5 text-[12px] font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-4 space-y-2.5">
          <h3 className="text-[13px] font-semibold text-[var(--text)]">ATS Keyword Gaps</h3>
          <ul className="space-y-1.5">
            {match.atsGaps.map((gap) => (
              <li key={gap} className="flex items-start gap-2 text-[12px] text-[var(--text-secondary)]">
                <AlertCircle className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <span>{gap}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* 3 Suggested Bullet Rewrites */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-sm font-semibold text-[var(--text)]">
              3 Suggested Resume Bullet Rewrites
            </h2>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/prep?app=${selectedApp.id}`)}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Prep missing skills
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {match.bulletRewrites.map((rw, idx) => (
            <Card key={rw.id} className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Suggestion #{idx + 1}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleCopyBullet(rw.id, rw.after)}
                >
                  {copiedId === rw.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy rewrite
                    </>
                  )}
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)]/50 p-3 space-y-1">
                  <span className="text-[11px] font-medium text-[var(--text-muted)]">Before</span>
                  <p className="text-[13px] text-[var(--text-secondary)]">{rw.before}</p>
                </div>
                <div className="rounded-[8px] border border-indigo-200 dark:border-indigo-900 bg-indigo-50/40 dark:bg-indigo-950/25 p-3 space-y-1">
                  <span className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                    After <ArrowRight className="h-3 w-3" /> Tailored
                  </span>
                  <p className="text-[13px] text-[var(--text)] font-medium">{rw.after}</p>
                </div>
              </div>

              <p className="text-[12px] text-[var(--text-secondary)]">
                <strong className="text-[var(--text)]">Why this helps:</strong> {rw.rationale}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
