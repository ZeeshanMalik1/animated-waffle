# Development Roadmap

Phases map 1:1 to `tasks/phase-NN-*.md`. A phase is complete when its
acceptance criteria in `tasks/current-phase.md` are verified.

```
Phase 0  Foundation & docs            ← we are here (deliverables = this repo's docs + memory system)
Phase 1  App foundation               Next.js + TS + Tailwind + shadcn + Mongo + Better Auth
                                       + orgs/memberships + RBAC + shell + dashboard + auth flows
Phase 2  Projects & tasks            Project/task CRUD, kanban, list, comments, activity, filters
Phase 3  Documents & knowledge base  Folders, TipTap editor, versions, search, permissions
Phase 4  Chat & communication        Channels, DMs, persistence, realtime (Ably/polling),
                                     reactions, threads, mentions, unread, notifications
Phase 5  Calendar & meetings         Cal views, events, meetings, RSVP, notes, reminders, tz
Phase 6  Integration & experience    Dashboard glue, global search, notif center, activity feed,
                                     integration interfaces live where configured, responsive pass
Phase 7  Quality, security, launch   Full test suites, rate limit, headers, a11y, perf, deploy docs
```

## Per-phase exit rules

- Build passes (`npm run build`), type-check clean, lint clean.
- Unit + integration tests for the phase's module pass.
- No `[!]` (blocked) task remaining in the phase file.
- `.ai/current-state.md`, `.ai/next-session.md`, `tasks/` updated.
- A short completion report (built / works / tested / incomplete / blockers
  / docs updated / next).

## Ordering rationale

Auth + orgs + RBAC first (every later module needs them). Projects/tasks
next (highest-value, most-referenced entities). Documents, then chat, then
calendar — each builds on authz + notifications. Integration/glue last so
we never wire integrations to unfinished modules.

## Risk register (Phase 0 output)

| Risk | Likelihood | Mitigation |
|---|---|---|
| Better Auth org plugin schema mismatch (ADR-002) | Med | Keep our own org/membership tables as source of truth; auth plugin only for identity/session. Revisit at end of Phase 1. |
| Realtime scope creep | Med | Polling fallback ships first (Phase 4 step 1); Ably is opt-in env, same interface. |
| MongoDB cross-org leakage | Med | Every service query takes `orgId`; security test suite in Phase 7 asserts it. |
| Mongoose + Next.js server caching footguns | High | Connection singleton in `lib/db`; all DB access behind services; test with real Mongo in CI-ish local run. |
| TipTap content model vs "no HTML-only storage" | Low | Store TipTap JSON as the document; HTML is a render target only. |
| Scope: kanban DnD + tz on mobile | Med | Native DnD for MVP; agenda fallback view on mobile. |
| Beginner maintainers outgrow the monolith | Low | Feature seams (ADR-001) keep a split possible. |
