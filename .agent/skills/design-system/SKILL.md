---
name: design-system
description: Use for any UI work on PlaceTrack. Enforces tokens, components and UX rules.
---

# PlaceTrack Design System

## Tech Stack
- React + Vite + TypeScript (strict)
- Tailwind CSS + shadcn/ui patterns (Radix-accessible primitives)
- Recharts for charts
- Framer Motion for 150–200ms micro-interactions
- `lucide-react` for crisp 1.5px stroke icons

## Visual Tokens & Aesthetic
- **Style**: Clean, calm, Linear/Notion-like. Neutral gray base, ONE accent (`indigo-600`, dark mode `indigo-500`).
- **Typography**: `Inter`, `14px` body, `12px` meta/captions, `tabular-nums` on all metrics and numbers.
- **Spacing Scale**: `4px / 8px / 12px / 16px / 24px / 32px` (`1 / 2 / 3 / 4 / 6 / 8` Tailwind units).
- **Border Radius**: `10px` (`rounded-[10px]`) for cards/panels, `8px` (`rounded-[8px]`) for inputs/buttons/controls.
- **Elevation**: Soft 1px borders (`border-[var(--border)]`), minimal subtle shadows—no heavy drop shadows.
- **Dark Mode**: CSS variables defined in `:root` and `.dark` from day one, switchable in-app and persisted.

## Semantic Status Colors
Never use red for Rejected. Use consistent pill/badge tokens:
- **Wishlist**: `slate` (`bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300`)
- **Applied**: `blue` (`bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300`)
- **OA**: `amber` (`bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300`)
- **Interview**: `violet` (`bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300`)
- **Offer**: `green` (`bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300`)
- **Rejected**: `gray` (`bg-zinc-100 text-zinc-600 dark:bg-zinc-800/80 dark:text-zinc-400`)

## Component & UX Rules
1. **State Completeness**: Every list and chart has a loading skeleton, an empty state with a clear CTA, and an error state with retry.
2. **Action Hierarchy**: Max 1 primary (`indigo-600`) button per view/panel. Secondary actions use outline/ghost variants.
3. **Keyboard Shortcuts**:
   - `N`: Open Quick Add new application modal
   - `/`: Focus global/tracker search input
   - `G` then `D`: Navigate to Dashboard ("Today")
   - `Esc`: Close open drawers/modals
4. **Match Score Display**: Always show the circular match score ring alongside **3 specific reasons** (never a bare number).
5. **Motion**: Keep transitions between `150ms` and `200ms` ease-out, wrapped in reduced-motion awareness (`MotionConfig reducedMotion="user"`).
