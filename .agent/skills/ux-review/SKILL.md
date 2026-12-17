---
name: ux-review
description: Run after building each screen to check UX quality.
---

# UX Review Checklist

Run this audit on every screen after implementation and resolve any failures before moving on:

1. **All States Covered**: Verify loading skeleton, empty state (with CTA), and error state (with recovery) exist and render cleanly.
2. **Mobile Layout (375px)**: Verify zero horizontal overflow, clean stacking, readable text, and accessible bottom navigation bar on mobile viewports (`375x812`).
3. **Keyboard Navigation & Focus Rings**: Verify `Tab` order is logical, `N` / `/` / `G` then `D` shortcuts work when not typing in an input, and `focus-visible` indigo focus rings are clearly visible on every interactive element.
4. **Color Contrast (WCAG AA)**: Verify body text (>= 4.5:1) and large text/UI borders (>= 3:1) pass WCAG AA in both light and dark modes.
5. **Touch Targets (44px+)**: Ensure buttons, nav items, filter chips, and icon actions meet 44x44px minimum hit area on mobile (or >= 36px desktop with adequate spacing).
6. **Consistent Spacing & Tokens**: Verify 4/8/12/16/24/32 spacing, 10px card radius, 8px input radius, single indigo-600 accent, and tabular numbers on metrics.
7. **Zero Dead Controls or Placeholder Text**: Every button, link, tab, toggle, and filter must work end-to-end; zero "Lorem ipsum", "TODO", or unimplemented handlers.
8. **Specific & Friendly Microcopy**: Empty states, errors, tooltips, and CTAs use concrete, student-friendly language (e.g., "No follow-ups due today—your pipeline is caught up").
9. **Destructive Action Safety**: Deleting an application, clearing notes, or resetting data must provide either a confirmation dialog or an Undo toast.
