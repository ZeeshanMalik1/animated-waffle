# Development Phases

Each phase: scope, deliverables, and acceptance. Task-level detail lives in
`tasks/phases/phase-NN-*.md`; the live task list is `tasks/current-phase.md`.

## Phase 0 — Discovery & Foundation (this commit)
Deliverables: full docs set, `.ai/` memory system, `tasks/` backlog, ADRs,
`.env.example`, risk register (roadmap.md). **No feature code.**
Done when: docs reviewed, ADR-001..003 recorded, memory system initialized.

## Phase 1 — Application Foundation
Scope: Next.js+TS+Tailwind+shadcn scaffold; Mongo connection + Mongoose
setup; env validation; error handling + logging; Better Auth (register/login/
logout/reset/verify); org + membership models; RBAC (`requireOrg`/`assertCan`);
application shell (sidebar, top bar, org switcher, profile menu, responsive);
basic dashboard route (empty-state first).
Acceptance: items 1–8 in `tasks/phases/phase-01-…md`.

## Phase 2 — Projects & Tasks
Scope: project CRUD + membership + archive; task CRUD + multi-assign +
status/priority/labels/subtasks/comments/attachments + activity; list +
kanban views; My/Team/Overdue/Upcoming views; filters + cursor pagination;
authorization on all ops; tests.
Acceptance: members see only authorized projects; tasks persist; status
updates persist; kanban + list consistent; critical ops covered by tests.

## Phase 3 — Documents & Knowledge Base
Scope: folder management (nested); doc create/edit/delete/rename; TipTap
editor (headings, lists, checklists, code, quotes, tables, links, bold/it);
structured JSON storage; search; project/team doc links; pin + share;
version history (snapshot + restore); permission enforcement; empty/loading
states.
Acceptance: docs persist; edits to authorized docs only; private docs
inaccessible to non-members; project docs discoverable; editor content
survives refresh.

## Phase 4 — Chat & Communication
Scope: channel CRUD + membership + public/private; DM + group
conversations; message persistence + cursor pagination; reactions, edit,
delete, reply-threads, mentions, attachments; unread indicators; realtime
(Ably) **or** documented 30s polling fallback; notification creation
(mentions, assignments).
Acceptance: no reading private channels without access; messages persist;
history loads; permissions enforced; unread works; realtime tested when
configured.

## Phase 5 — Calendar & Meetings
Scope: month/week/day views + upcoming; event CRUD; categories; tz-aware
(times stored UTC, displayed in user/event tz); meetings (event subtype):
invites, RSVP (accept/decline), attendance, agenda (doc link), notes doc,
project link, decisions + action-items→tasks; reminders/notifications;
Google Calendar interface (not live).
Acceptance: events persist; participants RSVP; tz displays correctly;
events link to projects; notes restricted to authorized members.

## Phase 6 — Integration & Experience
Scope: dashboard wiring (real data across modules); global search;
notifications center + activity feed; cross-module navigation (task↔doc↔
channel↔meeting); integration adapters turned live where env/credentials
are configured (GitHub, GCal, email, storage, realtime); responsive QA pass
across every page.
Acceptance: integrations only "live" when actually tested; all major pages
verified at 3 breakpoints.

## Phase 7 — Quality, Security & Launch
Scope: unit + integration + E2E (5 journeys) suites; authorization +
cross-org security tests; input validation audit; rate limiting; secure
headers; CSRF (where forms post); file-upload validation; index audit;
logging + monitoring hooks; accessibility pass; performance pass;
deployment + backup/recovery docs.
Acceptance: full test suites green; security suite green; deployment docs
complete. "Production-ready" is claimed only after this — not because it
runs locally.
