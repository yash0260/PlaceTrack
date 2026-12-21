# PlaceTrack — AI-Powered Job & Campus Placement Tracker

> **Core Promise:** *"Know where you stand, what to fix, and what to do today."*

PlaceTrack is a calm, Linear/Notion-inspired placement operating system built for college students and fresh grads managing simultaneous **campus placement drives** (TPO/Superset) and **off-campus / referral applications**. Every screen combines workflow execution with visible product thinking—from explainable match rings and gap-driven interview prep to live cohort telemetry.

---

## Why PlaceTrack? (The Pitch)

Students don't fail placements because they lack spreadsheets—they fail because:
1. **Fragmented tracking** across campus portals, email, and LinkedIn leads to missed 24–72h OA cutoffs.
2. **Blind applying** with a static resume yields < 8% callbacks without visibility into ATS keyword gaps.
3. **Unfocused prep** wastes hours on generic question banks instead of the exact skills missing from upcoming interviews.
4. **Zero feedback loop** makes it impossible to see which channels (`Campus` vs `Referral` vs `Off-campus`) or resume versions convert.

PlaceTrack closes the loop in one keyboard-first workspace:
**2-Click Quick Add JD** → **Explainable Match Ring (+ 3 Bullet Rewrites)** → **Gap-Driven 10Q Interview Prep** → **Today 3-Action Queue & Auto-Reminders** → **Conversion & Cohort Analytics**.

---

## Screenshots

| Today Dashboard (Light) | Today Dashboard (Dark) |
| :---: | :---: |
| ![Dashboard Light](docs/screenshots/dashboard-desktop.png) | ![Dashboard Dark](docs/screenshots/dashboard-dark.png) |

| Kanban & Table Tracker | AI Resume–JD Match & Bullet Rewrites |
| :---: | :---: |
| ![Tracker](docs/screenshots/tracker-desktop.png) | ![AI Match](docs/screenshots/match-desktop.png) |

| Interview Prep Workspace | Pipeline Analytics |
| :---: | :---: |
| ![Prep](docs/screenshots/prep-desktop.png) | ![Analytics](docs/screenshots/analytics-desktop.png) |

| Live PM Metrics & Cohorts | Mobile Responsive (`375×812`) |
| :---: | :---: |
| ![Live PM Metrics](docs/screenshots/product-metrics-desktop.png) | ![Mobile Dashboard](docs/screenshots/dashboard-mobile.png) |

---

## Setup & Running Locally

### Prerequisites
- Node.js `>= 20` and `npm >= 10`

### Install & Run
```bash
npm install
npm run dev
```

This starts:
- **Frontend (Vite + React + TypeScript):** `http://localhost:5173`
- **Backend API (Express + Gemini / Heuristic Engine):** `http://localhost:3001`

### Optional: Enable Live Gemini AI
By default, PlaceTrack runs a deterministic local NLP/scoring engine so the demo works 100% offline without keys. To enable live Gemini 3.8 Flash extraction and resume matching:
```powershell
$env:GEMINI_API_KEY="your-api-key"
npm run dev
```

### Build & Typecheck
```bash
npm run build
```

### Deploy to Render (1-Click Blueprint)
PlaceTrack ships with [`render.yaml`](render.yaml) so Express serves both `/api/*` and the production `dist/` SPA from a single Node Web Service:
1. Push to GitHub and open **Render Dashboard → New + → Blueprint** (or **New Web Service**).
2. Connect this repository (`render.yaml` sets `buildCommand: npm install --include=dev && npm run build`, `startCommand: npm start`, and `healthCheckPath: /api/health`).
3. Optional: add `GEMINI_API_KEY` in Render Environment Variables to enable live Gemini 3.8 Flash (otherwise the built-in heuristic fallback runs automatically).

---

## Architecture Overview

```
├── .agent/
│   ├── rules/design-and-ux.md        # Workspace UI enforcement rule
│   └── skills/                       # frontend-design, design-system, ux-review, pm-docs
├── docs/                             # PM Case Study artifacts (personas, PRD, RICE, roadmap, metrics, experiments)
│   └── screenshots/                  # Verified desktop & mobile captures
├── server/
│   ├── index.ts                      # Express API (/api/health, /api/ai/parse-jd, /api/ai/match, /api/events)
│   └── gemini.ts                     # Gemini REST integration + deterministic mock fallback
└── src/
    ├── components/                   # AppShell, QuickAddModal, ApplicationDrawer, MatchRing, StatusBadge
    ├── data/seed.ts                  # 38 seeded applications, 2 resume versions, reminders, 120-user cohort telemetry
    ├── lib/
    │   ├── aiEngine.ts               # API client with automatic local-heuristic fallback
    │   ├── telemetry.ts              # track(event, props) + activation funnel & cohort aggregator
    │   └── csvExport.ts              # RFC-4180 CSV exporter
    ├── pages/                        # Today, Tracker, Match, Prep, Analytics, Reminders, Settings, Onboarding, /product, /product/metrics
    └── store/useAppStore.ts          # Zustand state + localStorage persistence + Undo stack + auto-reminders
```

---

## Product Decisions (5 Key Trade-Offs)

1. **Explainable Match Ring (+ 3 Reasons) vs. Bare Percentage Score**
   - *Trade-off:* A bare `74%` badge takes less card space, but students dismiss opaque AI scores when they don't know *why* they lost points.
   - *Decision:* Every match ring is paired with 3 concrete reasons (`MatchRing`), plus matched/missing skills and 3 before/after bullet rewrites. (Tracked in `EXP-01`.)

2. **Node/Express + Local Deterministic Fallback vs. Supabase Cloud Dependency**
   - *Trade-off:* Supabase offers managed Postgres & Auth out of the box, but requires external credentials and internet access that can fail during live PM interviews.
   - *Decision:* Built a lightweight Express API backed by `localStorage` persistence and an identical client-side heuristic engine, ensuring `< 250ms` zero-key reliability anywhere.

3. **Auto-Scheduled Follow-Ups (+7d / +2d / -3d) vs. Manual Reminder Creation**
   - *Trade-off:* Auto-creating reminders risks notification fatigue if users ignore them.
   - *Decision:* Automatically schedule follow-ups on `Applied` (+7d), `Interview` (+2d), and deadlines (-3d), paired with 1-click `Snooze 2d` and `Undo` toasts—and monitor snooze rate as a guardrail (`< 45%` in `EXP-03`).

4. **Seeded Realistic Workspace + Replayable Onboarding vs. Empty First-Run Screen**
   - *Trade-off:* Landing new interviewers on an empty Kanban board hides the power of Analytics, Reminders, and Prep Readiness.
   - *Decision:* Pre-seed 38 realistic student applications across 6 stages and 2 resume versions while keeping the 3-step activation onboarding (`/onboarding`) and Dashboard Activation Checklist 1 click away.

5. **Neutral `Rejected` Gray Status Pill vs. Red Semantic Styling**
   - *Trade-off:* Red badges visually highlight rejections quickly, but amplify rejection anxiety during intense placement cycles.
   - *Decision:* Enforced calm `zinc/gray` tokens for `Rejected` and reserved `amber` strictly for actionable `OA` and 72-hour deadline urgency.

---

## Keyboard Shortcuts
- `N` — Open 2-click Quick Add modal
- `/` — Focus application search
- `G` then `D` — Jump to **Today** dashboard
- `Esc` — Close open modals or detail drawer
