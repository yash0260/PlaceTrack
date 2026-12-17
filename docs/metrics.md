# PlaceTrack — Success Metrics & Instrumentation Spec

## North Star Metric
**Weekly Active Prepared Applicants (WAPA)**: Number of students per week who complete at least **1 high-intent readiness action** (add an application, review an AI match score, complete a follow-up reminder, or practice an interview prep item).
- *Why*: Pure "applications logged" encourages spam applying; WAPA measures **quality pipeline progress**.

## KPI Tree

```
North Star: Weekly Active Prepared Applicants (WAPA)
├── Acquisition & Activation
│   ├── 24h Activation Rate (Target: >= 45%)
│   └── Time-to-First-Match (Target: <= 90 sec)
├── Engagement & Retention
│   ├── W1 Retention (Target: >= 70%)
│   ├── W4 Retention (Target: >= 40%)
│   └── Reminder Completion Rate (Target: >= 60%)
└── Student Outcome Value
    ├── Application -> Interview Conversion Rate (Target: >= 22%)
    └── Tailored (>= 75% Match) vs Untailored Lift (Target: >= +8 pp)
```

## Metric Definitions, Formulas & Targets

| Metric | Exact Definition | Formula | MVP Target | Guardrail |
| :--- | :--- | :--- | :---: | :--- |
| **Weekly Active Users (WAU)** | Unique users firing >= 1 meaningful action event in rolling 7 days. | `COUNT(DISTINCT user_id WHERE event IN active_events AND ts >= NOW() - 7d)` | **500+** (Alpha) | Session length > 45s (avoid accidental bounces) |
| **24h Activation Rate** | % of signups who add >= 1 application AND view >= 1 AI match score within 24h. | `COUNT(users with application_added AND match_viewed <= 24h) / COUNT(signup)` | **>= 45%** | Onboarding skip rate < 35% |
| **W1 / W4 Retention** | % of signup cohort returning to perform an active event in Week 1 / Week 4. | `COUNT(cohort users active in Week N) / COUNT(cohort signups)` | **70% W1 / 40% W4** | Notification opt-out rate < 10% |
| **Interview Conversion Rate** | % of submitted applications (`Applied`+) reaching `Interview` or `Offer`. | `COUNT(apps reaching Interview/Offer) / COUNT(apps submitted)` | **>= 22%** | Avg match score at apply >= 72% |
| **Prep Readiness Lift** | Difference in Interview -> Offer pass rate when Prep Readiness >= 70% vs < 70%. | `OfferRate(prep >= 70%) - OfferRate(prep < 70%)` | **>= +12 pp** | Prep checklist completion time < 15m/session |

## Event Instrumentation Specification (`track(event, props)`)

| Event Name | Trigger | Required Properties | Used In |
| :--- | :--- | :--- | :--- |
| `signup` | User starts workspace / onboarding | `cohort`, `source` | Cohort denominator, Activation funnel |
| `onboarding_step_completed` | User completes Step 1, 2, or 3 | `step` | Onboarding drop-off diagnostics |
| `onboarding_skipped` | User clicks "Skip for now" | `atStep` | Guardrail on onboarding friction |
| `resume_uploaded` | Resume added or parsed | `label`, `skillCount` | Activation funnel Step 2 |
| `quick_add_parsed` | JD extracted in Quick Add modal | `company`, `engine` (`gemini` \| `local-heuristic`) | Parser reliability & latency |
| `application_added` | Application saved to store | `company`, `role`, `source`, `status`, `matchScore` | Activation funnel Step 3, WAU |
| `match_viewed` | Match analysis opened or re-scored | `company`, `score`, `resumeVersion` | **Activation Gate** (Step 4) |
| `prep_started` | User toggles a prep topic | `company`, `topicId` | Prep engagement & WAPA |
| `prep_question_practiced` | User marks a practice question done | `company`, `questionId` | Prep readiness correlation |
| `status_changed` | Card dragged or status updated | `company`, `from`, `to` (or `bulkCount`) | Funnel & Interview Conversion Rate |
| `reminder_completed` | User marks a reminder done | `company`, `type` | Retention & follow-up efficacy |
| `reminder_snoozed` | User snoozes reminder (+2d) | `company`, `days` | Reminder noise guardrail |
| `csv_exported` | User downloads CSV backup | `count` | Data portability health |
