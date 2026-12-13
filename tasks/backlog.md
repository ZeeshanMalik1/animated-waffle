# Backlog

Work items not yet placed into an active phase. When a phase ends, pull
the next items from here.

## Phase 1 candidates (detailed in phases/phase-01)
- P1-T01 scaffold (Next.js + TS + Tailwind + shadcn)
- P1-T02 lint/prettier/eslint config
- P1-T03 env validation (`lib/env.ts`)
- P1-T04 Mongo connection singleton
- P1-T05 Mongoose models: users, organizations, memberships
- P1-T06 Better Auth setup (register/login/logout/reset/verify)
- P1-T07 session → current user + org context
- P1-T08 RBAC: `requireOrg()` + `assertCan()` + tests
- P1-T09 app shell (sidebar/topbar/org switcher/profile)
- P1-T10 dashboard route (loading/empty states)
- P1-T11 auth pages (login/register/reset/verify)
- P1-T12 protected-route middleware/redirects
- P1-T13 seed script (dev-only)

## Phase 2 (see phases/phase-02)
- Project CRUD + membership + archive
- Task CRUD + multi-assign + labels + subtasks
- Kanban board (5-status default) + list + My/Team/Overdue/Upcoming views
- Task comments + activity history + attachments
- Filters + cursor pagination
- Authz on all task/project ops + tests

## Phase 3 (see phases/phase-03)
- Folder tree (nested) + doc CRUD
- TipTap editor (headings, lists, checklists, code, quote, table, links)
- Structured JSON storage + version snapshots + restore
- Doc search + pin + share + project/team links
- Permission enforcement + tests

## Phase 4 (see phases/phase-04)
- Channel CRUD + membership + public/private + seed presets
- DM + group conversations
- Message persistence + cursor pagination + threads
- Reactions, edit, delete, mentions, attachments
- Unread indicators (`message_reads`)
- Realtime: Ably adapter + 30s polling fallback (interface)
- Notification creation (mention/assignment)

## Phase 5 (see phases/phase-05)
- Calendar month/week/day + upcoming
- Event CRUD + categories + timezone
- Meetings: invites + RSVP + attendance + agenda + notes doc + action items→tasks
- Reminders/notifications + tz display tests

## Phase 6 (see phases/phase-06)
- Dashboard real-data wiring across modules
- Global search (⌘K palette)
- Notification center + activity feed
- Cross-module links (task↔doc↔channel↔meeting)
- Integration adapters live where configured (GitHub, GCal, email, storage, Ably)
- Responsive QA pass (3 breakpoints, every major page)

## Phase 7 (see phases/phase-07)
- Full unit/integration/e2e/security suites green
- Rate limiting + secure headers + CSRF audit + upload validation
- Index audit + logging/monitoring hooks
- Accessibility + performance passes
- Deployment + backup/recovery docs finalized; restore drill run

## Deferred / post-MVP (seams only, no implementation)
- Learning-through-building flows (task→doc→channel→review→"what I learned")
- Member development profiles (skills/interests/goals, privacy-gated)
- Project knowledge graph navigation
- AI assistant (provider-configured, permission-aware)
- Google Calendar sync (real OAuth) · GitHub live integration
- Task dependencies · custom workflows · multi-user doc co-editing
- Billing · native mobile · marketplace
