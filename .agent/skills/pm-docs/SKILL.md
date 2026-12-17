---
name: pm-docs
description: Use when writing PM artifacts (personas, PRD, competitor analysis, RICE, roadmap, metrics).
---

# PM Documentation Standards

1. **Specific, Quantified & Product-Consistent**:
   - Every feature, status name, KPI, and screen referenced in PM docs must match the implemented PlaceTrack application 1:1.
   - Replace vague adjectives ("fast", "better", "engaging") with quantified targets (e.g., ">= 45% activation within 24h", "< 60s Quick Add flow").
2. **Problem-Traceable Claims**:
   - Every requirement, feature, or roadmap item must explicitly trace back to a validated student pain point (scattered tracking, missed campus/off-campus deadlines, resume-JD mismatch, unfocused interview prep, blind application volume).
3. **Explicit RICE Formula**:
   - Always calculate and display `RICE = (Reach * Impact * Confidence) / Effort` with documented scales:
     - Reach: estimated active students impacted per quarter (e.g., 1,000–10,000 or % of MAU converted to user count)
     - Impact: `3` (massive), `2` (high), `1` (medium), `0.5` (low), `0.25` (minimal)
     - Confidence: `100%` (1.0), `80%` (0.8), `50%` (0.5)
     - Effort: person-weeks (or person-months, consistently labeled)
4. **Rigorous Metrics Instrumentation**:
   - Every KPI and secondary metric must define: **Definition**, **Exact Formula**, **Target**, **Guardrail**, and **Event Instrumentation** (`event_name` + required properties).
5. **Skimmable Structure**:
   - Lead with an executive summary or TL;DR, use clean Markdown tables for comparisons, matrices, acceptance criteria, and roadmaps, and keep prose crisp.
