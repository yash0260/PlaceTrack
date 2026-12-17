import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileUp, Sparkles } from 'lucide-react';
import { MatchRing } from '@/components/MatchRing';
import { Button, Card, Input, Textarea } from '@/components/ui/Primitives';
import { parseJobDescription } from '@/lib/aiEngine';
import { track } from '@/lib/telemetry';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import type { MatchAnalysis } from '@/types';

const ROLE_OPTIONS = [
  'Software Engineer Intern',
  'Full-Stack / Product Engineer',
  'Associate Product Manager',
  'Backend Engineer (2026 Grad)',
  'Data / Product Analyst',
];

const DEMO_JD = `Atlassian — Software Engineer Intern (2026)
Location: Bengaluru (Hybrid) | Comp: ₹1,10,000/mo
Deadline: 2026-12-22
We need students fluent in TypeScript, React, Java, REST APIs, Data Structures, Algorithms, and CI/CD pipelines to build collaborative developer tools.`;

export function OnboardingPage() {
  const navigate = useNavigate();
  const profile = useAppStore((s) => s.profile);
  const resumes = useAppStore((s) => s.resumes);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const uploadResume = useAppStore((s) => s.uploadResume);
  const addApplication = useAppStore((s) => s.addApplication);
  const completeOnboardingStep = useAppStore((s) => s.completeOnboardingStep);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedRoles, setSelectedRoles] = useState<string[]>(profile.targetRoles.slice(0, 2));
  const [resumeId, setResumeId] = useState(resumes[0]?.id ?? '');
  const [resumeText, setResumeText] = useState(resumes[0]?.content ?? '');
  const [jdText, setJdText] = useState(DEMO_JD);
  const [saving, setSaving] = useState(false);
  const [firstMatch, setFirstMatch] = useState<{
    company: string;
    role: string;
    match: MatchAnalysis;
  } | null>(null);

  const toggleRole = (role: string) => {
    setSelectedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  const handleSkip = () => {
    track('onboarding_skipped', { atStep: step });
    updateProfile({ onboardingCompleted: true });
    navigate('/');
  };

  const handleStep1Next = () => {
    updateProfile({
      targetRoles: selectedRoles.length > 0 ? selectedRoles : ['Software Engineer Intern'],
    });
    completeOnboardingStep('roleChosen');
    setStep(2);
  };

  const handleStep2Next = () => {
    if (resumeText.trim() && resumeText !== resumes[0]?.content) {
      const created = uploadResume({
        label: 'Onboarding_Resume_v1.pdf',
        targetRole: selectedRoles[0] ?? 'Software Engineer Intern',
        fileName: 'Onboarding_Resume_v1.pdf',
        content: resumeText,
      });
      setResumeId(created.id);
    }
    completeOnboardingStep('resumeUploaded');
    setStep(3);
  };

  const handleStep3Score = async () => {
    setSaving(true);
    const parsed = await parseJobDescription(jdText);
    const created = await addApplication({
      company: parsed.company,
      role: parsed.role,
      location: parsed.location,
      compensation: parsed.compensation,
      status: 'Wishlist',
      source: parsed.sourceGuess,
      deadline: parsed.deadline,
      jdText,
      skillsRequired: parsed.skillsRequired,
      resumeVersionId: resumeId,
    });
    completeOnboardingStep('firstAppAdded');
    completeOnboardingStep('firstMatchViewed');
    track('match_viewed', { company: created.company, score: created.match.score, source: 'onboarding' });
    updateProfile({ onboardingCompleted: true });
    setFirstMatch({ company: created.company, role: created.role, match: created.match });
    setSaving(false);
  };

  return (
    <div className="max-w-2xl mx-auto py-4 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Activation Flow · Step {step} of 3
          </span>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--text)] mt-0.5">
            Set up your placement workspace in 60 seconds
          </h1>
        </div>
        <Button variant="ghost" size="sm" onClick={handleSkip}>
          Skip for now
        </Button>
      </div>

      {/* Progress */}
      <div className="grid grid-cols-3 gap-2">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className={cn(
              'h-1.5 rounded-full transition-colors',
              n <= step ? 'bg-[var(--accent)]' : 'bg-[var(--surface-subtle)]'
            )}
          />
        ))}
      </div>

      {step === 1 && (
        <Card className="p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-[var(--text)]">
              1. Which roles are you targeting?
            </h2>
            <p className="text-[13px] text-[var(--text-secondary)]">
              This tunes your resume–JD match weights and interview prep questions.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {ROLE_OPTIONS.map((role) => {
              const active = selectedRoles.includes(role);
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => toggleRole(role)}
                  className={cn(
                    'rounded-[8px] border px-3 py-2 text-[13px] font-medium transition-colors min-h-[44px] sm:min-h-[38px]',
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-subtle)] text-[var(--accent)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  )}
                >
                  {role}
                </button>
              );
            })}
          </div>
          <div className="flex justify-end pt-2">
            <Button variant="primary" onClick={handleStep1Next}>
              Continue <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      )}

      {step === 2 && (
        <Card className="p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-[var(--text)]">
              2. Upload or confirm your base resume
            </h2>
            <p className="text-[13px] text-[var(--text-secondary)]">
              Upload a PDF/text file or review your pre-loaded student resume below.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2 text-[13px] font-medium cursor-pointer hover:bg-[var(--surface-hover)] min-h-[44px]">
              <FileUp className="h-4 w-4" />
              <span>Upload PDF / TXT</span>
              <input
                type="file"
                accept=".pdf,.txt,.md"
                className="sr-only"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const txt = await file.text();
                  setResumeText(txt.slice(0, 2000) || `Resume: ${file.name}`);
                }}
              />
            </label>
            <Input
              aria-label="Selected resume label"
              value={resumes.find((r) => r.id === resumeId)?.label ?? 'SWE_Campus_v3.pdf'}
              readOnly
              className="max-w-xs"
            />
          </div>

          <Textarea
            rows={6}
            aria-label="Resume text"
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
          />

          <div className="flex justify-between pt-2">
            <Button variant="ghost" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button variant="primary" onClick={handleStep2Next}>
              Continue <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      )}

      {step === 3 && (
        <Card className="p-6 space-y-4">
          {!firstMatch ? (
            <>
              <div>
                <h2 className="text-base font-semibold text-[var(--text)]">
                  3. Paste your first job description to see your match score
                </h2>
                <p className="text-[13px] text-[var(--text-secondary)]">
                  We will extract skills, score your resume, and generate 3 tailored bullet rewrites.
                </p>
              </div>
              <Textarea
                rows={6}
                aria-label="Paste first job description"
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
              />
              <div className="flex justify-between pt-2">
                <Button variant="ghost" onClick={() => setStep(2)}>
                  Back
                </Button>
                <Button variant="primary" onClick={handleStep3Score} disabled={saving}>
                  <Sparkles className="h-4 w-4" />
                  {saving ? 'Analyzing Match...' : 'Calculate First Match Score'}
                </Button>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-sm font-semibold">
                <CheckCircle2 className="h-4 w-4" />
                Activated! Saved {firstMatch.company} — {firstMatch.role}
              </div>

              <MatchRing
                score={firstMatch.match.score}
                reasons={firstMatch.match.reasons}
                size="lg"
              />

              <p className="text-[13px] text-[var(--text-secondary)] bg-[var(--surface-subtle)] rounded-[8px] p-3">
                {firstMatch.match.explanation}
              </p>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => navigate('/match')}>
                  Open Full Match & Rewrites
                </Button>
                <Button variant="primary" onClick={() => navigate('/')}>
                  Go to Today Dashboard
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
