import { create } from 'zustand';
import type {
  Application,
  ApplicationSource,
  ApplicationStatus,
  MatchAnalysis,
  ReminderItem,
  ResumeVersion,
  ThemeMode,
  ToastItem,
  TrackedEvent,
  UserProfile,
} from '@/types';
import {
  buildSeedEvents,
  SEED_APPLICATIONS,
  SEED_PROFILE,
  SEED_REMINDERS,
  SEED_RESUMES,
} from '@/data/seed';
import { analyzeResumeMatch, extractSkills, generateInterviewPrep } from '@/lib/aiEngine';
import { getTrackedEvents, initTelemetry, resetTelemetry, track } from '@/lib/telemetry';
import { uid } from '@/lib/utils';

const STORAGE_KEY = 'placetrack_workspace_v1';

interface PersistedData {
  theme: ThemeMode;
  applications: Application[];
  resumes: ResumeVersion[];
  reminders: ReminderItem[];
  profile: UserProfile;
}

function loadInitialData(): PersistedData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedData>;
      if (parsed.applications && parsed.applications.length > 0 && parsed.profile) {
        return {
          theme: parsed.theme === 'dark' ? 'dark' : 'light',
          applications: parsed.applications,
          resumes: parsed.resumes && parsed.resumes.length > 0 ? parsed.resumes : SEED_RESUMES,
          reminders: parsed.reminders ?? SEED_REMINDERS,
          profile: parsed.profile,
        };
      }
    }
  } catch {
    // ignore corrupted local storage
  }
  return {
    theme: 'light',
    applications: SEED_APPLICATIONS,
    resumes: SEED_RESUMES,
    reminders: SEED_REMINDERS,
    profile: SEED_PROFILE,
  };
}

function savePersisted(state: PersistedData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota error
  }
}

function applyThemeClass(theme: ThemeMode): void {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }
}

function dateOffsetStr(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function dateBeforeStr(isoDate: string, daysBefore: number): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return dateOffsetStr(1);
  d.setDate(d.getDate() - daysBefore);
  const today = new Date();
  return d.getTime() < today.getTime() ? today.toISOString().slice(0, 10) : d.toISOString().slice(0, 10);
}

export interface AddApplicationInput {
  company: string;
  role: string;
  location: string;
  compensation?: string;
  status: ApplicationStatus;
  source: ApplicationSource;
  deadline?: string;
  jdUrl?: string;
  jdText: string;
  skillsRequired?: string[];
  resumeVersionId?: string;
  nextStep?: string;
}

interface AppStoreState extends PersistedData {
  events: TrackedEvent[];
  selectedApplicationId: string | null;
  quickAddOpen: boolean;
  toasts: ToastItem[];
  simulateLoading: boolean;
  simulateError: boolean;

  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setSelectedApplicationId: (id: string | null) => void;
  setQuickAddOpen: (open: boolean) => void;
  setSimulateLoading: (v: boolean) => void;
  setSimulateError: (v: boolean) => void;

  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;

  addApplication: (input: AddApplicationInput) => Promise<Application>;
  updateApplicationStatus: (id: string, status: ApplicationStatus) => void;
  bulkUpdateStatus: (ids: string[], status: ApplicationStatus) => void;
  bulkDeleteApplications: (ids: string[]) => void;
  deleteApplication: (id: string) => void;
  updateApplicationNotes: (id: string, notes: string) => void;
  updateApplicationNextStep: (id: string, nextStep: string) => void;
  addApplicationTask: (id: string, title: string) => void;
  toggleApplicationTask: (appId: string, taskId: string) => void;
  addApplicationContact: (appId: string, contact: { name: string; role: string; email?: string }) => void;

  runMatchForApplication: (appId: string, resumeId?: string) => Promise<MatchAnalysis | null>;
  markMatchViewed: (appId: string, score: number) => void;

  togglePrepTopic: (appId: string, topicId: string) => void;
  togglePrepQuestion: (appId: string, questionId: string) => void;
  updatePrepScratchpad: (appId: string, scratchpad: string) => void;

  completeReminder: (reminderId: string) => void;
  snoozeReminder: (reminderId: string, days?: number) => void;
  addManualReminder: (input: { applicationId: string; title: string; dueAt: string }) => void;

  uploadResume: (input: { label: string; targetRole: string; fileName: string; content: string }) => ResumeVersion;
  updateProfile: (patch: Partial<UserProfile>) => void;
  completeOnboardingStep: (step: 'roleChosen' | 'resumeUploaded' | 'firstAppAdded' | 'firstMatchViewed') => void;
  dismissActivationChecklist: () => void;
  resetDemoData: () => void;
}

const initial = loadInitialData();
applyThemeClass(initial.theme);
const initialEvents = initTelemetry(buildSeedEvents());

export const useAppStore = create<AppStoreState>((set, get) => {
  const persistCurrent = (next: Partial<PersistedData>) => {
    const cur = get();
    savePersisted({
      theme: next.theme ?? cur.theme,
      applications: next.applications ?? cur.applications,
      resumes: next.resumes ?? cur.resumes,
      reminders: next.reminders ?? cur.reminders,
      profile: next.profile ?? cur.profile,
    });
  };

  return {
    ...initial,
    events: initialEvents,
    selectedApplicationId: null,
    quickAddOpen: false,
    toasts: [],
    simulateLoading: false,
    simulateError: false,

    setTheme: (theme) => {
      applyThemeClass(theme);
      set({ theme });
      persistCurrent({ theme });
    },

    toggleTheme: () => {
      const next = get().theme === 'light' ? 'dark' : 'light';
      get().setTheme(next);
    },

    setSelectedApplicationId: (id) => set({ selectedApplicationId: id }),
    setQuickAddOpen: (open) => set({ quickAddOpen: open }),
    setSimulateLoading: (v) => set({ simulateLoading: v }),
    setSimulateError: (v) => set({ simulateError: v }),

    pushToast: (toast) => {
      const id = uid('toast');
      set((s) => ({ toasts: [...s.toasts, { ...toast, id }] }));
      window.setTimeout(() => {
        get().dismissToast(id);
      }, 4800);
    },

    dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

    addApplication: async (input) => {
      const state = get();
      const resume =
        state.resumes.find((r) => r.id === input.resumeVersionId) ?? state.resumes[0];
      const skillsRequired =
        input.skillsRequired && input.skillsRequired.length > 0
          ? input.skillsRequired
          : extractSkills(input.jdText || `${input.role} ${input.company}`);

      const match = await analyzeResumeMatch({
        jdText: input.jdText || `${input.company} ${input.role}`,
        role: input.role,
        company: input.company,
        skillsRequired,
        resume,
      });

      const id = uid('app');
      const now = new Date().toISOString();
      const prep = generateInterviewPrep({
        applicationId: id,
        company: input.company,
        role: input.role,
        missingSkills: match.missingSkills,
        matchedSkills: match.matchedSkills,
      });

      const appliedAt = input.status !== 'Wishlist' ? dateOffsetStr(0) : undefined;
      const nextStep =
        input.nextStep?.trim() ||
        (input.status === 'Wishlist'
          ? 'Review resume match & submit application'
          : 'Follow up in 7 days if no recruiter response');

      const newApp: Application = {
        id,
        company: input.company,
        role: input.role,
        location: input.location || 'Remote / Hybrid',
        compensation: input.compensation,
        status: input.status,
        source: input.source,
        deadline: input.deadline,
        appliedAt,
        updatedAt: now,
        createdAt: now,
        jdUrl: input.jdUrl,
        jdText: input.jdText || `${input.company} — ${input.role}`,
        skillsRequired,
        resumeVersionId: resume.id,
        nextStep,
        notes: '',
        contacts: [],
        tasks: [
          { id: uid('task'), title: nextStep, done: false, dueAt: input.deadline },
        ],
        documents: [
          { id: uid('doc'), name: resume.fileName, kind: 'Resume', addedAt: now },
        ],
        timeline: [
          {
            id: uid('tl'),
            date: now,
            title: `Added ${input.company} — ${input.role}`,
            detail: `Source: ${input.source} · Initial match ${match.score}%`,
            type: 'created',
          },
        ],
        match,
        prep,
      };

      const autoReminders: ReminderItem[] = [];
      if (input.status === 'Applied') {
        autoReminders.push({
          id: uid('rem'),
          applicationId: id,
          company: input.company,
          role: input.role,
          type: 'follow_up',
          title: '7-day post-application follow-up',
          description: `Auto-created when ${input.company} was marked Applied.`,
          dueAt: dateOffsetStr(7),
          status: 'pending',
          autoGenerated: true,
        });
      }
      if (input.deadline) {
        autoReminders.push({
          id: uid('rem'),
          applicationId: id,
          company: input.company,
          role: input.role,
          type: 'deadline',
          title: `Deadline approaching for ${input.company}`,
          description: 'Auto-created 3 days before application/OA deadline.',
          dueAt: dateBeforeStr(input.deadline, 3),
          status: 'pending',
          autoGenerated: true,
        });
      }

      track('application_added', {
        company: input.company,
        role: input.role,
        source: input.source,
        status: input.status,
        matchScore: match.score,
      });

      const nextApps = [newApp, ...state.applications];
      const nextReminders = [...autoReminders, ...state.reminders];
      const nextProfile: UserProfile = {
        ...state.profile,
        activation: { ...state.profile.activation, firstAppAdded: true },
      };

      set({
        applications: nextApps,
        reminders: nextReminders,
        profile: nextProfile,
        events: getTrackedEvents(),
      });
      persistCurrent({ applications: nextApps, reminders: nextReminders, profile: nextProfile });

      get().pushToast({
        title: `Added ${input.company}`,
        description: `${match.score}% match calculated · Auto-reminders scheduled`,
        variant: 'success',
      });

      return newApp;
    },

    updateApplicationStatus: (id, status) => {
      const state = get();
      const target = state.applications.find((a) => a.id === id);
      if (!target || target.status === status) return;

      const prevStatus = target.status;
      const now = new Date().toISOString();
      const autoReminders: ReminderItem[] = [];

      if (status === 'Applied') {
        autoReminders.push({
          id: uid('rem'),
          applicationId: id,
          company: target.company,
          role: target.role,
          type: 'follow_up',
          title: '7-day post-application follow-up',
          description: `Auto-created after moving ${target.company} to Applied.`,
          dueAt: dateOffsetStr(7),
          status: 'pending',
          autoGenerated: true,
        });
      } else if (status === 'Interview') {
        autoReminders.push({
          id: uid('rem'),
          applicationId: id,
          company: target.company,
          role: target.role,
          type: 'interview_follow_up',
          title: '2-day post-interview thank-you & notes',
          description: `Auto-created when ${target.company} reached Interview stage.`,
          dueAt: dateOffsetStr(2),
          status: 'pending',
          autoGenerated: true,
        });
      }

      const nextApps = state.applications.map((app) =>
        app.id === id
          ? {
              ...app,
              status,
              appliedAt: app.appliedAt ?? (status !== 'Wishlist' ? dateOffsetStr(0) : undefined),
              updatedAt: now,
              timeline: [
                {
                  id: uid('tl'),
                  date: now,
                  title: `Moved from ${prevStatus} to ${status}`,
                  type: 'status' as const,
                },
                ...app.timeline,
              ],
            }
          : app
      );

      track('status_changed', {
        company: target.company,
        from: prevStatus,
        to: status,
      });

      const nextReminders = [...autoReminders, ...state.reminders];
      set({ applications: nextApps, reminders: nextReminders, events: getTrackedEvents() });
      persistCurrent({ applications: nextApps, reminders: nextReminders });
    },

    bulkUpdateStatus: (ids, status) => {
      const idSet = new Set(ids);
      const now = new Date().toISOString();
      const nextApps = get().applications.map((app) =>
        idSet.has(app.id)
          ? {
              ...app,
              status,
              updatedAt: now,
              timeline: [
                { id: uid('tl'), date: now, title: `Bulk moved to ${status}`, type: 'status' as const },
                ...app.timeline,
              ],
            }
          : app
      );
      track('status_changed', { bulkCount: ids.length, to: status });
      set({ applications: nextApps, events: getTrackedEvents() });
      persistCurrent({ applications: nextApps });
      get().pushToast({
        title: `Updated ${ids.length} applications`,
        description: `Moved selected items to ${status}`,
        variant: 'success',
      });
    },

    bulkDeleteApplications: (ids) => {
      const state = get();
      const idSet = new Set(ids);
      const removed = state.applications.filter((a) => idSet.has(a.id));
      const nextApps = state.applications.filter((a) => !idSet.has(a.id));
      const nextReminders = state.reminders.filter((r) => !idSet.has(r.applicationId));
      set({
        applications: nextApps,
        reminders: nextReminders,
        selectedApplicationId: idSet.has(state.selectedApplicationId ?? '') ? null : state.selectedApplicationId,
      });
      persistCurrent({ applications: nextApps, reminders: nextReminders });
      get().pushToast({
        title: `Deleted ${removed.length} applications`,
        undoLabel: 'Undo',
        onUndo: () => {
          const restored = [...removed, ...get().applications];
          set({ applications: restored });
          persistCurrent({ applications: restored });
        },
      });
    },

    deleteApplication: (id) => {
      const state = get();
      const removed = state.applications.find((a) => a.id === id);
      if (!removed) return;
      const removedReminders = state.reminders.filter((r) => r.applicationId === id);
      const nextApps = state.applications.filter((a) => a.id !== id);
      const nextReminders = state.reminders.filter((r) => r.applicationId !== id);

      set({
        applications: nextApps,
        reminders: nextReminders,
        selectedApplicationId: state.selectedApplicationId === id ? null : state.selectedApplicationId,
      });
      persistCurrent({ applications: nextApps, reminders: nextReminders });

      get().pushToast({
        title: `Removed ${removed.company}`,
        description: removed.role,
        undoLabel: 'Undo',
        onUndo: () => {
          const appsBack = [removed, ...get().applications];
          const remsBack = [...removedReminders, ...get().reminders];
          set({ applications: appsBack, reminders: remsBack });
          persistCurrent({ applications: appsBack, reminders: remsBack });
        },
      });
    },

    updateApplicationNotes: (id, notes) => {
      const nextApps = get().applications.map((a) =>
        a.id === id ? { ...a, notes, updatedAt: new Date().toISOString() } : a
      );
      set({ applications: nextApps });
      persistCurrent({ applications: nextApps });
    },

    updateApplicationNextStep: (id, nextStep) => {
      const nextApps = get().applications.map((a) =>
        a.id === id ? { ...a, nextStep, updatedAt: new Date().toISOString() } : a
      );
      set({ applications: nextApps });
      persistCurrent({ applications: nextApps });
    },

    addApplicationTask: (id, title) => {
      if (!title.trim()) return;
      const nextApps = get().applications.map((a) =>
        a.id === id
          ? {
              ...a,
              tasks: [...a.tasks, { id: uid('task'), title: title.trim(), done: false }],
            }
          : a
      );
      set({ applications: nextApps });
      persistCurrent({ applications: nextApps });
    },

    toggleApplicationTask: (appId, taskId) => {
      const nextApps = get().applications.map((a) =>
        a.id === appId
          ? {
              ...a,
              tasks: a.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
            }
          : a
      );
      set({ applications: nextApps });
      persistCurrent({ applications: nextApps });
    },

    addApplicationContact: (appId, contact) => {
      const nextApps = get().applications.map((a) =>
        a.id === appId
          ? {
              ...a,
              contacts: [...a.contacts, { id: uid('contact'), ...contact }],
            }
          : a
      );
      set({ applications: nextApps });
      persistCurrent({ applications: nextApps });
    },

    runMatchForApplication: async (appId, resumeId) => {
      const state = get();
      const app = state.applications.find((a) => a.id === appId);
      if (!app) return null;
      const resume =
        state.resumes.find((r) => r.id === (resumeId ?? app.resumeVersionId)) ?? state.resumes[0];

      const match = await analyzeResumeMatch({
        jdText: app.jdText,
        role: app.role,
        company: app.company,
        skillsRequired: app.skillsRequired,
        resume,
      });

      const now = new Date().toISOString();
      const nextApps = state.applications.map((a) =>
        a.id === appId
          ? {
              ...a,
              resumeVersionId: resume.id,
              match,
              updatedAt: now,
              timeline: [
                {
                  id: uid('tl'),
                  date: now,
                  title: `Ran AI Resume Match (${match.score}%)`,
                  detail: `Resume: ${resume.label}`,
                  type: 'match' as const,
                },
                ...a.timeline,
              ],
            }
          : a
      );

      track('match_viewed', {
        company: app.company,
        score: match.score,
        resumeVersion: resume.label,
      });

      const nextProfile: UserProfile = {
        ...state.profile,
        activation: { ...state.profile.activation, firstMatchViewed: true },
      };

      set({ applications: nextApps, profile: nextProfile, events: getTrackedEvents() });
      persistCurrent({ applications: nextApps, profile: nextProfile });
      return match;
    },

    markMatchViewed: (appId, score) => {
      const state = get();
      const app = state.applications.find((a) => a.id === appId);
      track('match_viewed', { company: app?.company ?? appId, score });
      if (!state.profile.activation.firstMatchViewed) {
        const nextProfile: UserProfile = {
          ...state.profile,
          activation: { ...state.profile.activation, firstMatchViewed: true },
        };
        set({ profile: nextProfile, events: getTrackedEvents() });
        persistCurrent({ profile: nextProfile });
      } else {
        set({ events: getTrackedEvents() });
      }
    },

    togglePrepTopic: (appId, topicId) => {
      const state = get();
      const target = state.applications.find((a) => a.id === appId);
      const nextApps = state.applications.map((a) =>
        a.id === appId
          ? {
              ...a,
              prep: {
                ...a.prep,
                topics: a.prep.topics.map((t) => (t.id === topicId ? { ...t, done: !t.done } : t)),
              },
            }
          : a
      );
      track('prep_started', { company: target?.company ?? appId, topicId });
      set({ applications: nextApps, events: getTrackedEvents() });
      persistCurrent({ applications: nextApps });
    },

    togglePrepQuestion: (appId, questionId) => {
      const state = get();
      const target = state.applications.find((a) => a.id === appId);
      const nextApps = state.applications.map((a) =>
        a.id === appId
          ? {
              ...a,
              prep: {
                ...a.prep,
                questions: a.prep.questions.map((q) =>
                  q.id === questionId ? { ...q, practiced: !q.practiced } : q
                ),
              },
            }
          : a
      );
      track('prep_question_practiced', { company: target?.company ?? appId, questionId });
      set({ applications: nextApps, events: getTrackedEvents() });
      persistCurrent({ applications: nextApps });
    },

    updatePrepScratchpad: (appId, scratchpad) => {
      const nextApps = get().applications.map((a) =>
        a.id === appId ? { ...a, prep: { ...a.prep, scratchpad } } : a
      );
      set({ applications: nextApps });
      persistCurrent({ applications: nextApps });
    },

    completeReminder: (reminderId) => {
      const state = get();
      const target = state.reminders.find((r) => r.id === reminderId);
      const nextReminders = state.reminders.map((r) =>
        r.id === reminderId ? { ...r, status: 'completed' as const } : r
      );
      track('reminder_completed', {
        company: target?.company ?? 'unknown',
        type: target?.type ?? 'manual',
      });
      set({ reminders: nextReminders, events: getTrackedEvents() });
      persistCurrent({ reminders: nextReminders });
      get().pushToast({
        title: 'Reminder completed',
        description: target?.title,
        variant: 'success',
        undoLabel: 'Undo',
        onUndo: () => {
          const reverted = get().reminders.map((r) =>
            r.id === reminderId ? { ...r, status: 'pending' as const } : r
          );
          set({ reminders: reverted });
          persistCurrent({ reminders: reverted });
        },
      });
    },

    snoozeReminder: (reminderId, days = 2) => {
      const state = get();
      const target = state.reminders.find((r) => r.id === reminderId);
      const newDue = dateOffsetStr(days);
      const nextReminders = state.reminders.map((r) =>
        r.id === reminderId
          ? { ...r, status: 'pending' as const, dueAt: newDue, snoozedUntil: newDue }
          : r
      );
      track('reminder_snoozed', { company: target?.company ?? 'unknown', days });
      set({ reminders: nextReminders, events: getTrackedEvents() });
      persistCurrent({ reminders: nextReminders });
      get().pushToast({
        title: `Snoozed for ${days} days`,
        description: target?.title,
      });
    },

    addManualReminder: ({ applicationId, title, dueAt }) => {
      const app = get().applications.find((a) => a.id === applicationId);
      if (!app || !title.trim()) return;
      const item: ReminderItem = {
        id: uid('rem'),
        applicationId,
        company: app.company,
        role: app.role,
        type: 'follow_up',
        title: title.trim(),
        description: 'Custom student reminder.',
        dueAt,
        status: 'pending',
        autoGenerated: false,
      };
      const nextReminders = [item, ...get().reminders];
      set({ reminders: nextReminders });
      persistCurrent({ reminders: nextReminders });
      get().pushToast({ title: 'Reminder scheduled', description: `${app.company} · ${title}`, variant: 'success' });
    },

    uploadResume: ({ label, targetRole, fileName, content }) => {
      const skills = extractSkills(content);
      const lines = content
        .split(/\r?\n/)
        .map((l) => l.replace(/^[-•*]\s*/, '').trim())
        .filter((l) => l.length > 25);

      const newResume: ResumeVersion = {
        id: uid('res'),
        label: label.trim() || fileName,
        targetRole: targetRole.trim() || 'Software Engineer',
        fileName,
        content,
        skills,
        bullets: lines.slice(0, 4),
        updatedAt: new Date().toISOString(),
      };

      const nextResumes = [newResume, ...get().resumes];
      const nextProfile: UserProfile = {
        ...get().profile,
        activation: { ...get().profile.activation, resumeUploaded: true },
      };

      track('resume_uploaded', { label: newResume.label, skillCount: skills.length });
      set({ resumes: nextResumes, profile: nextProfile, events: getTrackedEvents() });
      persistCurrent({ resumes: nextResumes, profile: nextProfile });

      get().pushToast({
        title: 'Resume uploaded',
        description: `${newResume.label} (${skills.length} skills extracted)`,
        variant: 'success',
      });

      return newResume;
    },

    updateProfile: (patch) => {
      const nextProfile = { ...get().profile, ...patch };
      set({ profile: nextProfile });
      persistCurrent({ profile: nextProfile });
    },

    completeOnboardingStep: (step) => {
      const nextProfile: UserProfile = {
        ...get().profile,
        activation: { ...get().profile.activation, [step]: true },
      };
      track('onboarding_step_completed', { step });
      set({ profile: nextProfile, events: getTrackedEvents() });
      persistCurrent({ profile: nextProfile });
    },

    dismissActivationChecklist: () => {
      const nextProfile: UserProfile = {
        ...get().profile,
        activation: { ...get().profile.activation, dismissed: true },
      };
      set({ profile: nextProfile });
      persistCurrent({ profile: nextProfile });
    },

    resetDemoData: () => {
      const freshEvents = resetTelemetry(buildSeedEvents());
      const fresh: PersistedData = {
        theme: get().theme,
        applications: SEED_APPLICATIONS,
        resumes: SEED_RESUMES,
        reminders: SEED_REMINDERS,
        profile: SEED_PROFILE,
      };
      savePersisted(fresh);
      set({ ...fresh, events: freshEvents, selectedApplicationId: null });
      get().pushToast({
        title: 'Demo workspace reset',
        description: 'Loaded 38 seeded applications and cohort telemetry.',
        variant: 'success',
      });
    },
  };
});
