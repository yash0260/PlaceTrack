import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Calendar,
  CheckSquare,
  ExternalLink,
  FileText,
  MapPin,
  Plus,
  Sparkles,
  Square,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { MatchRing } from '@/components/MatchRing';
import { SourceBadge } from '@/components/StatusBadge';
import { Button, Card, Input, Select, Textarea } from '@/components/ui/Primitives';
import { computePrepReadiness, formatShortDate, STATUS_ORDER } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import type { ApplicationStatus } from '@/types';

export function ApplicationDrawer() {
  const navigate = useNavigate();
  const selectedId = useAppStore((s) => s.selectedApplicationId);
  const setSelectedId = useAppStore((s) => s.setSelectedApplicationId);
  const applications = useAppStore((s) => s.applications);
  const resumes = useAppStore((s) => s.resumes);
  const updateStatus = useAppStore((s) => s.updateApplicationStatus);
  const updateNotes = useAppStore((s) => s.updateApplicationNotes);
  const updateNextStep = useAppStore((s) => s.updateApplicationNextStep);
  const addTask = useAppStore((s) => s.addApplicationTask);
  const toggleTask = useAppStore((s) => s.toggleApplicationTask);
  const addContact = useAppStore((s) => s.addApplicationContact);
  const runMatch = useAppStore((s) => s.runMatchForApplication);
  const deleteApp = useAppStore((s) => s.deleteApplication);

  const app = applications.find((a) => a.id === selectedId) ?? null;

  const [tab, setTab] = useState<'overview' | 'timeline' | 'notes'>('overview');
  const [newTask, setNewTask] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactRole, setContactRole] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setConfirmDelete(false);
    setTab('overview');
  }, [selectedId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedId) {
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedId, setSelectedId]);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!app || !newTask.trim()) return;
    addTask(app.id, newTask);
    setNewTask('');
  };

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!app || !contactName.trim()) return;
    addContact(app.id, {
      name: contactName.trim(),
      role: contactRole.trim() || 'Recruiter / Referrer',
      email: contactEmail.trim() || undefined,
    });
    setContactName('');
    setContactRole('');
    setContactEmail('');
  };

  return (
    <AnimatePresence>
      {app && (
        <div className="fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal="true" aria-label={`${app.company} details`}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setSelectedId(null)}
            className="fixed inset-0 bg-black/35 backdrop-blur-[1px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="relative z-10 w-full max-w-xl bg-[var(--surface)] border-l border-[var(--border)] shadow-xl flex flex-col h-full"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-[var(--border)] flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base font-semibold text-[var(--text)] truncate">
                    {app.company}
                  </h2>
                  <SourceBadge source={app.source} />
                </div>
                <p className="text-[13px] text-[var(--text-secondary)] truncate">{app.role}</p>
                <div className="mt-1.5 flex items-center gap-3 text-[12px] text-[var(--text-muted)] flex-wrap">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {app.location}
                  </span>
                  {app.compensation && (
                    <span className="tabular-nums font-medium text-[var(--text-secondary)]">
                      {app.compensation}
                    </span>
                  )}
                  {app.deadline && (
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Calendar className="h-3.5 w-3.5" />
                      Due {formatShortDate(app.deadline)}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Select
                  aria-label="Application status"
                  value={app.status}
                  onChange={(e) => updateStatus(app.id, e.target.value as ApplicationStatus)}
                  className="h-8 text-[12px]"
                >
                  {STATUS_ORDER.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label="Close drawer"
                  className="p-2 rounded-md text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Match & Prep Summary Strip */}
            <div className="px-5 py-3.5 border-b border-[var(--border)] bg-[var(--surface-subtle)]/60 space-y-3">
              <MatchRing score={app.match.score} reasons={app.match.reasons} size="md" />
              <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
                <div className="text-[12px] text-[var(--text-secondary)] tabular-nums">
                  Prep readiness:{' '}
                  <span className="font-semibold text-[var(--text)]">
                    {computePrepReadiness(app.prep)}%
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelectedId(null);
                      navigate(`/match?app=${app.id}`);
                    }}
                  >
                    <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                    Match Analysis
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelectedId(null);
                      navigate(`/prep?app=${app.id}`);
                    }}
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Interview Prep
                  </Button>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="px-5 border-b border-[var(--border)] flex gap-5" role="tablist">
              {(
                [
                  { id: 'overview', label: 'Overview & Tasks' },
                  { id: 'timeline', label: `Timeline (${app.timeline.length})` },
                  { id: 'notes', label: `Notes & Contacts (${app.contacts.length})` },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.id}
                  onClick={() => setTab(item.id)}
                  className={`py-2.5 text-[13px] font-medium border-b-2 transition-colors ${
                    tab === item.id
                      ? 'border-[var(--accent)] text-[var(--text)]'
                      : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {tab === 'overview' && (
                <>
                  <div className="space-y-1.5">
                    <label htmlFor="drawer-next-step" className="text-[12px] font-medium text-[var(--text-secondary)]">
                      Next Step
                    </label>
                    <Input
                      id="drawer-next-step"
                      value={app.nextStep}
                      onChange={(e) => updateNextStep(app.id, e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="drawer-resume" className="text-[12px] font-medium text-[var(--text-secondary)]">
                      Resume Version Used (re-scores automatically)
                    </label>
                    <Select
                      id="drawer-resume"
                      className="w-full"
                      value={app.resumeVersionId}
                      onChange={(e) => runMatch(app.id, e.target.value)}
                    >
                      {resumes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.label} — {r.targetRole}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-[12px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                      Tasks
                    </h3>
                    <div className="space-y-1.5">
                      {app.tasks.map((task) => (
                        <button
                          key={task.id}
                          type="button"
                          onClick={() => toggleTask(app.id, task.id)}
                          className="w-full flex items-start gap-2.5 rounded-[8px] px-2.5 py-2 text-left hover:bg-[var(--surface-subtle)] transition-colors"
                        >
                          {task.done ? (
                            <CheckSquare className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                          ) : (
                            <Square className="h-4 w-4 text-[var(--text-muted)] shrink-0 mt-0.5" />
                          )}
                          <span
                            className={`text-[13px] ${
                              task.done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text)]'
                            }`}
                          >
                            {task.title}
                          </span>
                        </button>
                      ))}
                    </div>
                    <form onSubmit={handleAddTask} className="flex gap-2 pt-1">
                      <Input
                        placeholder="Add a follow-up or prep task..."
                        value={newTask}
                        onChange={(e) => setNewTask(e.target.value)}
                      />
                      <Button type="submit" variant="outline" size="sm">
                        <Plus className="h-3.5 w-3.5" />
                        Add
                      </Button>
                    </form>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-[12px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                      Documents & JD
                    </h3>
                    <div className="space-y-1.5">
                      {app.documents.map((doc) => (
                        <div
                          key={doc.id}
                          className="flex items-center justify-between rounded-[8px] border border-[var(--border)] px-3 py-2 text-[13px]"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <FileText className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
                            <span className="truncate">{doc.name}</span>
                          </div>
                          <span className="text-[11px] text-[var(--text-muted)]">{doc.kind}</span>
                        </div>
                      ))}
                      {app.jdUrl && (
                        <a
                          href={app.jdUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-[12px] text-indigo-600 dark:text-indigo-400 hover:underline pt-1"
                        >
                          Open job posting <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </>
              )}

              {tab === 'timeline' && (
                <div className="space-y-3">
                  {app.timeline.map((evt) => (
                    <div key={evt.id} className="flex gap-3 items-start">
                      <div className="mt-1.5 h-2 w-2 rounded-full bg-indigo-600 dark:bg-indigo-400 shrink-0" />
                      <div className="min-w-0 flex-1 pb-3 border-b border-[var(--border)] last:border-b-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[13px] font-medium text-[var(--text)]">{evt.title}</p>
                          <span className="text-[11px] text-[var(--text-muted)] tabular-nums shrink-0">
                            {formatShortDate(evt.date)}
                          </span>
                        </div>
                        {evt.detail && (
                          <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">{evt.detail}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'notes' && (
                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <label htmlFor="drawer-notes" className="text-[12px] font-medium text-[var(--text-secondary)]">
                      Application Notes (autosaved)
                    </label>
                    <Textarea
                      id="drawer-notes"
                      rows={5}
                      placeholder="Interview feedback, OA edge cases, referral context..."
                      value={app.notes}
                      onChange={(e) => updateNotes(app.id, e.target.value)}
                    />
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="text-[12px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                      Contacts
                    </h3>
                    {app.contacts.length === 0 ? (
                      <p className="text-[12px] text-[var(--text-muted)]">
                        No contacts saved yet. Add a recruiter, TPO coordinator, or alumni referrer below.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {app.contacts.map((c) => (
                          <Card key={c.id} className="p-3 flex items-center justify-between gap-2">
                            <div>
                              <p className="text-[13px] font-medium text-[var(--text)]">{c.name}</p>
                              <p className="text-[12px] text-[var(--text-secondary)]">{c.role}</p>
                            </div>
                            {c.email && (
                              <a
                                href={`mailto:${c.email}`}
                                className="text-[12px] text-indigo-600 dark:text-indigo-400 hover:underline"
                              >
                                {c.email}
                              </a>
                            )}
                          </Card>
                        ))}
                      </div>
                    )}

                    <form onSubmit={handleAddContact} className="space-y-2 pt-2 border-t border-[var(--border)]">
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          placeholder="Name"
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                        />
                        <Input
                          placeholder="Role (e.g. Recruiter)"
                          value={contactRole}
                          onChange={(e) => setContactRole(e.target.value)}
                        />
                      </div>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Email (optional)"
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                        />
                        <Button type="submit" variant="outline" size="sm">
                          <UserPlus className="h-3.5 w-3.5" />
                          Add
                        </Button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-[var(--border)] flex items-center justify-between">
              {!confirmDelete ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmDelete(true)}
                  className="text-[var(--text-muted)] hover:text-[var(--text)]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete application
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => deleteApp(app.id)}
                  >
                    Confirm delete
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
                    Cancel
                  </Button>
                </div>
              )}
              <Button variant="outline" size="sm" onClick={() => setSelectedId(null)}>
                Done
              </Button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
