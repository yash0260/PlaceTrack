# PlaceTrack — Product & Technical Assumptions

This document captures key product, UX, and architectural assumptions made so the portfolio build is complete, realistic, and demo-ready out of the box.

## 1. Workspace & Customization Paths
- **Antigravity Skills & Rules Path**: Checked `agy-customizations` documentation; Antigravity supports `.agent/skills/<name>/SKILL.md` and `.agent/rules/*.md` at the workspace root. All four required skills (`frontend-design`, `design-system`, `ux-review`, `pm-docs`) and the workspace rule (`design-and-ux.md`) were created under `.agent/`.

## 2. Architecture & Backend Choice
- **Backend Architecture**: **Node/Express API server (`server/`) + SQLite-free JSON/in-memory persistence mirrored with browser `localStorage` fallback** (actually: Express REST API for `/api/ai/*`, `/api/applications`, `/api/events`, `/api/health` paired with an automatic client-side `localStorage` store so the app works seamlessly both with the Express backend running and in static/offline preview).
  - *2-line justification*: Chosen Node/Express over Supabase because it runs 100% locally with zero external account setup, secret keys, or network dependencies during live PM interviews, while still exposing real REST endpoints for Gemini AI extraction, resume-JD matching, and event persistence.

## 3. AI Features & Gemini Mock Fallback
- **Gemini API Integration**: Implemented in `server/services/geminiService.ts` (and mirrored cleanly in client fallback) using `@google/genai` or standard `fetch` against `generativelanguage.googleapis.com` when `GEMINI_API_KEY` is provided in environment variables.
- **Deterministic Mock Fallback**: When `GEMINI_API_KEY` is absent (default demo mode), a rich deterministic NLP/keyword extraction & scoring engine runs locally—parsing real skills, company/role/location/deadlines from pasted JDs, computing skill overlap + ATS keyword gaps + tailored before/after bullet rewrites, and generating role-specific interview prep checklists and 10 practice questions.

## 4. Target User & Demo Persona Assumptions
- **Primary Demo User**: "Aarav Sharma", a final-year Computer Science undergraduate managing both campus placement drives (TPO/Superset portals) and off-campus SWE/Product roles.
- **Seed Data**: 38 realistic applications spanning Wishlist, Applied, OA, Interview, Offer, and Rejected across campus, off-campus, and referral channels, plus 2 resume versions (`SWE_Campus_v3.pdf`, `Product_SWE_General_v2.pdf`), pre-populated follow-up reminders, notes, contacts, prep scratchpads, and 90+ realistic instrumented telemetry events across simulated cohorts so `/analytics` and `/product/metrics` reflect authentic patterns immediately on first load.
- **Onboarding Toggle**: On first load, the demo lands directly on the populated Dashboard with a subtle "Activation Checklist" (4/5 or 3/5 complete, or a "Replay Onboarding" button in the header/sidebar/settings) OR allows launching the 3-step onboarding modal/flow anytime—let's make sure the 3-step onboarding is accessible immediately via a prominent "Launch Onboarding" / first-run switch and `/onboarding` route, while keeping the main workspace immediately rich and demoable for interviewers (and if someone visits `/onboarding` or clicks "Reset / Demo Onboarding", it runs the full 3-step activation flow cleanly). Even better: let's show the Activation Checklist on Dashboard (e.g. 3/4 steps done, 1 step left, or fully interactive) AND include `/onboarding` so both first-time onboarding and rich seeded demo work effortlessly!

## 5. Privacy, Browser Notifications & Digest
- **Browser Notifications**: Uses the standard Web Notifications API (`Notification.requestPermission()`) with an in-app toast fallback if permissions are denied or unsupported in headless browsers.
- **Weekly Digest Email**: Rendered as an interactive, realistic HTML email preview inside the Reminders view (no SMTP server required).
- **CSV Export**: Client-side RFC-4180 CSV generation triggering an immediate file download.
