---
name: frontend-design
description: Use for any UI work to avoid generic template-looking interfaces.
---

# Frontend Design Standards

1. **Commit to a Clear Aesthetic Direction**:
   - PlaceTrack uses a calm, high-clarity editorial productivity aesthetic inspired by Linear and Notion.
   - Crisp 1px hairlines, subtle surface elevation shifts (`bg-surface`, `bg-surface-subtle`), restrained color usage, and generous breathing room.
2. **Intentional Typography**:
   - Use `Inter` for all UI copy with crisp line-heights and letter spacing.
   - Enforce `font-variant-numeric: tabular-nums` (`tabular-nums`) on every metric, countdown, conversion percentage, match score, and table number so columns and counters align cleanly.
3. **Restrained Palette & Purposeful Whitespace**:
   - Neutral gray/slate base with a single primary accent (`indigo-600`).
   - Avoid generic gradient hero sections, purple-on-white SaaS clichés, glowing neon cards, and cookie-cutter 3-column feature grids.
   - Prioritize visual hierarchy: primary actions stand out cleanly, secondary metadata steps back into muted tones.
4. **Design Every State**:
   - Every data-driven list, chart, drawer, and panel must explicitly design and support:
     - **Loading state**: shape-matched skeleton loaders.
     - **Empty state**: clear explanation + primary CTA to resolve the emptiness.
     - **Error state**: actionable recovery button + clear human message.
     - **Success state**: subtle feedback toast or inline confirmation.
5. **Subtle, Meaningful Motion**:
   - Use Framer Motion sparingly (150–200ms transitions) for drawer slides, modal entrances, tab switches, and score ring fills.
   - Always respect `prefers-reduced-motion`.
6. **Scannable Dense Data Screens**:
   - Group related information with subtle dividers or whitespace rather than heavy nested boxes.
   - Left-align text, right-align numbers, keep labels concise, and ensure cards never overflow or clip text.
