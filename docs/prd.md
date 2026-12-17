# PlaceTrack — Product Requirements Document (PRD)

- **Owner**: Senior Product Manager & Product Engineering
- **Status**: MVP + V1 Demo Ready
- **Core Promise**: *"Know where you stand, what to fix, and what to do today."*

## 1. Problem Statement
College students and fresh grads apply across fragmented channels (campus placement portals like Superset, LinkedIn, Greenhouse/Lever, alumni referrals). Because applications live across spreadsheets, emails, and bookmarks:
1. **38%+ of active student applicants miss or rush an OA/application deadline** due to lack of 72h surfacing.
2. **Students apply with untailored resumes**, leading to < 8% cold callback rates without visibility into ATS keyword gaps.
3. **Interview prep is disconnected from actual pipeline stages**, causing wasted hours on low-relevance topics.
4. **Zero feedback loop** on which resume versions or sources (Campus vs Referral vs Off-campus) convert to interviews.

## 2. Goals & Non-Goals

| Goals (In Scope for MVP) | Non-Goals (Explicitly Deferred) |
| :--- | :--- |
| Cut time-to-log a new JD from ~4 minutes to **< 45 seconds** via 2-click AI Quick Add. | Browser auto-fill extension for Workday/Greenhouse forms (V1). |
| Achieve **>= 45% 24h Activation** (signup -> 1st app added + 1st AI match viewed). | Automated email/Gmail scraping via OAuth (V1 due to Google CASA verification). |
| Surface 100% of follow-ups (Day +7 applied, Day +2 interview) & 72h deadlines in **Today** view. | Peer-to-peer mock interview matching marketplace (V2). |
| Improve **Application -> Interview conversion rate** from 12% baseline to **>= 22%** for tailored apps. | University TPO admin B2B billing portal (V2). |

## 3. User Stories & Acceptance Criteria

| ID | User Story | Acceptance Criteria (Given / When / Then) |
| :--- | :--- | :--- |
| **US-1** | As a student, I want a 3-step skippable onboarding flow so I see my first match score in under 90 seconds. | **Given** a new user opens `/onboarding`, **When** they pick target roles, confirm/upload a resume, and paste a JD, **Then** PlaceTrack saves the app, displays the circular match ring + 3 reasons, and updates the dashboard activation checklist. |
| **US-2** | As an applicant, I want to paste a JD or URL and confirm extracted fields in 2 clicks so tracking doesn't feel like data entry. | **Given** the Quick Add modal (`N` shortcut), **When** the user pastes JD text/URL and clicks "Extract details", **Then** company, role, location, skills, source, and deadline populate for 1-click confirmation. |
| **US-3** | As a visual planner, I want Kanban drag-and-drop plus a Table view with bulk actions so I can manage 35+ applications effortlessly. | **Given** `/tracker`, **When** the user drags a card across columns (`Wishlist`, `Applied`, `OA`, `Interview`, `Offer`, `Rejected`) or uses table bulk move, **Then** status persists, timeline updates, and auto-reminders trigger. |
| **US-4** | As a candidate, I want an explainable Resume–JD match score with bullet rewrites so I know *what* to fix before applying. | **Given** `/match`, **When** a resume version and JD are paired, **Then** PlaceTrack renders a match ring + 3 reasons, matched/missing skills, ATS gaps, and 3 before/after bullet rewrites with copy support. |
| **US-5** | As an interviewee, I want role- and gap-specific prep checklists and 10 practice questions so prep directly targets my weak spots. | **Given** `/prep`, **When** viewing any application, **Then** topics, 10 categorized questions (`Technical`, `Behavioral`, `HR`), curated links, and an autosaved scratchpad update the Prep Readiness %. |
| **US-6** | As a busy student, I want Today actions and auto-reminders so I never miss an OA or follow-up. | **Given** `/reminders` and `/`, **When** an app moves to `Applied` or `Interview` or has a deadline, **Then** reminders auto-schedule (+7d, +2d, -3d), support snooze/complete with Undo, and preview in a weekly digest. |

## 4. Functional & Non-Functional Requirements
- **Functional**: Full CRUD + Undo on deletion, keyboard navigation (`N`, `/`, `G` then `D`, `Esc`), CSV export (RFC-4180), light/dark theme tokens, live telemetry `track(event, props)` feeding `/product/metrics`.
- **Non-Functional**:
  - **Performance**: Initial render < 1.2s; client-side AI fallback returns in < 250ms when `GEMINI_API_KEY` is absent.
  - **Accessibility**: WCAG AA contrast (>= 4.5:1 body text), 44px+ mobile touch targets, visible `:focus-visible` indigo rings, `prefers-reduced-motion` support.
  - **Reliability**: Graceful degradation between Express `/api/ai/*` backend and deterministic local engine + `localStorage` persistence.

## 5. Assumptions, Risks & Open Questions
- **Assumptions**: Students already maintain at least one base PDF/text resume and paste JDs from campus portals or job boards.
- **Risks**:
  1. *AI Hallucination on Resume Bullets* -> **Mitigation**: Rewrite prompt & local heuristic strictly anchor metrics/skills to existing user context and label suggestions as editable before/after drafts.
  2. *Tracking Fatigue (churn after Week 2)* -> **Mitigation**: Auto-created follow-ups, "Today" 3-action focus, and weekly digest keep pull-back value high with minimal manual input.
- **Open Questions**: Should campus TPO coordinators be able to publish verified drive templates directly to students in V1?

## 6. Phased Launch Plan
1. **Alpha (Weeks 1–2)**: Seeded single-student campus pilot (50 CS/APM students), validate 24h activation >= 45% and Quick Add < 45s.
2. **Beta (Weeks 3–6)**: Open campus clubs + Chrome clipper extension, run 5 prioritized A/B experiments.
3. **GA (Week 8+)**: Gmail status sync, multi-campus cohort benchmarks, and referral network prompts.
