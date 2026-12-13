# Design System

Goal: one coherent productivity surface — Notion-like clarity, Linear-like
precision, Slack-like communication structure, GitHub-like developer IA.
Original, not a copy of any of them.

## Tokens (light; dark added in Phase 6)

Implemented as CSS variables on `:root` + shadcn `components.json`, so the
brand can be re-skinned per org without touching components.

```
--background        #FCFCFD  (warm neutral, not pure white)
--foreground        #171A20
--card              #FFFFFF
--muted             #F4F5F7
--muted-foreground  #5C6370
--border            #E4E6EA
--primary           #1F6FEB  (purposeful blue; accent configurable per org)
--primary-foreground #FFFFFF
--accent            #EEF4FF
--destructive       #D92D20
--success           #1E9E5A
--warning           #C47900
--radius            8px       (restrained, not pill)
--shadow-sm         0 1px 2px rgba(16,20,30,.05)
--font-sans         Inter (400/500/600/700)
--font-mono         JetBrains Mono (code blocks, kanban labels)
```

Type scale: 12 / 13 / 14 (base) / 16 / 20 / 24. Headings never exceed 24 in
the workspace shell (no hero sizes inside the app).

## Do / Don't

- ✅ neutral backgrounds, strong hierarchy, 4px spacing grid, subtle 1px
  borders, single accent color, dense but breathable (8px gutters in lists).
- ❌ gradients, neon, glassmorphism, oversized cards, 2xl+ radii,
  decorative animation, fake charts/activity, page-wide huge headings.

## Component conventions (shadcn/ui as the base)

- One source of truth: `components/ui/*` (shadcn) — never restyle inline.
- Feature components in `components/<feature>/` compose `ui` primitives.
- Every interactive control: focus ring, hover, pressed, disabled, loading
  (spinner on submit buttons), and a labelled empty state.
- Forms: React Hook Form + Zod resolver; field-level error text, not just
  toasts.
- Tables: sticky header, zebra off, row hover, density "compact" default.
- Kanban: native drag in MVP (HTML5 DnD or dnd-kit if smoothness demands);
  column drop zones, optimistic move with rollback on failure.

## Empty / loading / error states

- **Empty**: a short explanation + one primary action ("No tasks yet —
  create one"). Never a bare 0 or a blank box.
- **Loading**: skeleton blocks matching the real layout (no spinners in
  place of content), chat message list "loading history…" sentinel.
- **Error**: banner with the human message + retry; destructive failures
  also log the error id (see system-architecture §10).

## Responsive

- Breakpoints: 640 / 768 / 1024 / 1280 (Tailwind sm/md/lg/xl).
- **Desktop (≥1024)**: 3-pane — collapsible left sidebar (72px collapsed,
  240px open), main content, optional right context panel (task detail,
  doc outline).
- **Tablet (768–1024)**: sidebar auto-collapses to icons; right panel becomes
  an overlay drawer.
- **Mobile (<768)**: sidebar → drawer via bottom tab bar / hamburger; chat
  becomes a single-column full-viewport view; kanban becomes a swipeable
  horizontal board with snap; calendar falls back to day/agenda list.
- Every major page must have all three. Verified in Phase 6 QA pass.

## Accessibility baseline

- Semantic landmarks (nav/main/aside), skip link, `label` on every input,
  focus management on modal open/close, `aria-live` for toasts and new
  messages, contrast ≥ 4.5:1 on text, keyboard-operable kanban (arrow keys
  move cards) documented in UX guidelines.
