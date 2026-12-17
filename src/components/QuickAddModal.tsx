import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Sparkles, X } from 'lucide-react';
import { Button, Input, Select, Textarea } from '@/components/ui/Primitives';
import { parseJobDescription } from '@/lib/aiEngine';
import { track } from '@/lib/telemetry';
import { STATUS_ORDER } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import type { ApplicationSource, ApplicationStatus } from '@/types';

const SAMPLE_JD = `Stripe — Software Engineer Intern (Payments Core)
Location: Bengaluru (Hybrid) | Comp: ₹1,20,000/mo
Deadline: 2026-12-23
We are looking for a university intern comfortable with TypeScript, React, Node.js, PostgreSQL, Redis, REST APIs, and automated testing to build resilient merchant dashboards.`;

export function QuickAddModal() {
  const open = useAppStore((s) => s.quickAddOpen);
  const setOpen = useAppStore((s) => s.setQuickAddOpen);
  const resumes = useAppStore((s) => s.resumes);
  const addApplication = useAppStore((s) => s.addApplication);
  const setSelectedApplicationId = useAppStore((s) => s.setSelectedApplicationId);

  const [step, setStep] = useState<'paste' | 'confirm'>('paste');
  const [jdUrl, setJdUrl] = useState('');
  const [jdText, setJdText] = useState('');
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [location, setLocation] = useState('');
  const [compensation, setCompensation] = useState('');
  const [deadline, setDeadline] = useState('');
  const [source, setSource] = useState<ApplicationSource>('Off-campus');
  const [status, setStatus] = useState<ApplicationStatus>('Wishlist');
  const [skillsText, setSkillsText] = useState('');
  const [resumeId, setResumeId] = useState(resumes[0]?.id ?? '');
  const [engineUsed, setEngineUsed] = useState<'gemini' | 'local-heuristic'>('local-heuristic');

  useEffect(() => {
    if (!open) {
      setStep('paste');
      setError(null);
      setParsing(false);
      setSaving(false);
    } else if (!resumeId && resumes[0]) {
      setResumeId(resumes[0].id);
    }
  }, [open, resumes, resumeId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  const handleExtract = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jdText.trim() && !jdUrl.trim()) {
      setError('Paste a job description or URL so AI can extract the details.');
      return;
    }
    setError(null);
    setParsing(true);
    try {
      const parsed = await parseJobDescription(jdText, jdUrl);
      setCompany(parsed.company);
      setRole(parsed.role);
      setLocation(parsed.location);
      setCompensation(parsed.compensation ?? '');
      setDeadline(parsed.deadline ?? '');
      setSource(parsed.sourceGuess);
      setSkillsText(parsed.skillsRequired.join(', '));
      setEngineUsed(parsed.engine);
      track('quick_add_parsed', { company: parsed.company, engine: parsed.engine });
      setStep('confirm');
    } catch {
      setError('Extraction failed. Please enter details manually.');
    } finally {
      setParsing(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) {
      setError('Company and role are required.');
      return;
    }
    setSaving(true);
    const created = await addApplication({
      company: company.trim(),
      role: role.trim(),
      location: location.trim() || 'Remote',
      compensation: compensation.trim() || undefined,
      status,
      source,
      deadline: deadline || undefined,
      jdUrl: jdUrl.trim() || undefined,
      jdText: jdText.trim() || `${company} — ${role}`,
      skillsRequired: skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      resumeVersionId: resumeId,
    });
    setSaving(false);
    setOpen(false);
    setJdText('');
    setJdUrl('');
    setSelectedApplicationId(created.id);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-add-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="relative z-10 w-full max-w-lg rounded-[10px] border border-[var(--border)] bg-[var(--surface)] shadow-lg overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border)]">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <h2 id="quick-add-title" className="text-sm font-semibold text-[var(--text)]">
                  Quick Add Application
                </h2>
                <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                  Step {step === 'paste' ? '1' : '2'} of 2
                </span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Quick Add"
                className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {step === 'paste' ? (
              <form onSubmit={handleExtract} className="p-5 space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="qa-url" className="text-[12px] font-medium text-[var(--text-secondary)]">
                    Job URL (optional)
                  </label>
                  <Input
                    id="qa-url"
                    placeholder="https://careers.company.com/jobs/swe-intern"
                    value={jdUrl}
                    onChange={(e) => setJdUrl(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="qa-jd" className="text-[12px] font-medium text-[var(--text-secondary)]">
                      Paste Job Description
                    </label>
                    <button
                      type="button"
                      onClick={() => setJdText(SAMPLE_JD)}
                      className="text-[12px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Paste sample JD
                    </button>
                  </div>
                  <Textarea
                    id="qa-jd"
                    rows={6}
                    placeholder="Paste role details, requirements, location, and deadline..."
                    value={jdText}
                    onChange={(e) => setJdText(e.target.value)}
                  />
                </div>

                {error && <p className="text-[12px] text-amber-600 dark:text-amber-400">{error}</p>}

                <div className="flex items-center justify-between pt-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setCompany('');
                      setRole('');
                      setLocation('Bengaluru');
                      setStep('confirm');
                    }}
                  >
                    Enter manually
                  </Button>
                  <Button type="submit" variant="primary" disabled={parsing}>
                    {parsing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Extracting...
                      </>
                    ) : (
                      'Extract details'
                    )}
                  </Button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSave} className="p-5 space-y-3.5 max-h-[80vh] overflow-y-auto">
                <div className="flex items-center justify-between text-[12px] rounded-[8px] bg-[var(--surface-subtle)] px-3 py-2 text-[var(--text-secondary)]">
                  <span>Review extracted fields before saving & scoring match.</span>
                  <span className="font-medium text-indigo-600 dark:text-indigo-400">
                    {engineUsed === 'gemini' ? 'Gemini AI' : 'Smart Parser'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="qa-company" className="text-[12px] font-medium text-[var(--text-secondary)]">
                      Company *
                    </label>
                    <Input
                      id="qa-company"
                      required
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="qa-role" className="text-[12px] font-medium text-[var(--text-secondary)]">
                      Role *
                    </label>
                    <Input
                      id="qa-role"
                      required
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="qa-loc" className="text-[12px] font-medium text-[var(--text-secondary)]">
                      Location
                    </label>
                    <Input id="qa-loc" value={location} onChange={(e) => setLocation(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="qa-comp" className="text-[12px] font-medium text-[var(--text-secondary)]">
                      Compensation
                    </label>
                    <Input
                      id="qa-comp"
                      placeholder="e.g. 24 LPA"
                      value={compensation}
                      onChange={(e) => setCompensation(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="qa-deadline" className="text-[12px] font-medium text-[var(--text-secondary)]">
                      Deadline
                    </label>
                    <Input
                      id="qa-deadline"
                      type="date"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="qa-status" className="text-[12px] font-medium text-[var(--text-secondary)]">
                      Status
                    </label>
                    <Select
                      id="qa-status"
                      className="w-full"
                      value={status}
                      onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
                    >
                      {STATUS_ORDER.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="qa-source" className="text-[12px] font-medium text-[var(--text-secondary)]">
                      Source
                    </label>
                    <Select
                      id="qa-source"
                      className="w-full"
                      value={source}
                      onChange={(e) => setSource(e.target.value as ApplicationSource)}
                    >
                      <option value="Campus">Campus</option>
                      <option value="Off-campus">Off-campus</option>
                      <option value="Referral">Referral</option>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="qa-resume" className="text-[12px] font-medium text-[var(--text-secondary)]">
                      Resume
                    </label>
                    <Select
                      id="qa-resume"
                      className="w-full"
                      value={resumeId}
                      onChange={(e) => setResumeId(e.target.value)}
                    >
                      {resumes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.label}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="qa-skills" className="text-[12px] font-medium text-[var(--text-secondary)]">
                    Extracted Skills (comma-separated)
                  </label>
                  <Input
                    id="qa-skills"
                    value={skillsText}
                    onChange={(e) => setSkillsText(e.target.value)}
                  />
                </div>

                {error && <p className="text-[12px] text-amber-600 dark:text-amber-400">{error}</p>}

                <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]">
                  <Button type="button" variant="ghost" size="sm" onClick={() => setStep('paste')}>
                    Back
                  </Button>
                  <Button type="submit" variant="primary" disabled={saving}>
                    {saving ? 'Saving...' : 'Save & Score Match'}
                  </Button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
