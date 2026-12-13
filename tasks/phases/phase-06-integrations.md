# Phase 6 — Integration & Experience

Status: NOT STARTED.

## Scope
- Dashboard wiring: real data across all modules (my tasks, upcoming
  meetings, recent announcements, unread, active projects, recent docs,
  team activity, deadlines, quick actions).
- Global search (⌘K palette): documents, tasks, projects, channels,
  members, events — one endpoint, faceted results.
- Notifications center + activity feed (cross-module links: task↔doc↔
  channel↔meeting).
- Integration adapters turned live **only where configured**:
  GitHub, Google Calendar, email, file storage, Ably realtime
  (interfaces already defined in `lib/integrations`).
- Responsive QA pass: every major page at 3 breakpoints.

## Acceptance
- No fake stats on the dashboard — every widget reads the DB.
- Search returns faceted, deep-linkable results.
- Each integration shows an honest "connected / not connected" state
  (integrations.md rule 1); an integration is "live" only after a real
  round-trip succeeded.
- All major pages verified at 375px / 768px / 1440px.

## Task sketch
P6-T01 dashboard real-data wiring · P6-T02 global search endpoint + palette ·
P6-T03 notifications center · P6-T04 activity feed + cross-module links ·
P6-T05 integration adapters (per provider, config-gated) · P6-T06
responsive QA pass · P6-T07 empty/loading/error state sweep.
