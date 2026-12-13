# Next Session Handoff

> A fresh AI (or human) should be able to continue from this file alone.

## 1. Current phase
Phase 0 is complete (docs + memory + tasks written). Beginning **Phase 1 —
Application Foundation**.

## 2. Last completed task
Phase 0 deliverables: `docs/**`, `.ai/**`, `tasks/**`, `AGENTS.md`,
`README.md`, `CHANGELOG.md`, `.env.example`, ADR-001..003, D-001..007.
Project-local git repo initialized at repo root (D-001).

## 3. Current unfinished task
**P1-T01** — Next.js + TypeScript + Tailwind + shadcn/ui scaffold. No
`package.json` exists yet.

## 4. Relevant files
- `tasks/current-phase.md` — the live Phase 1 task list (source of truth).
- `tasks/phases/phase-01-application-foundation.md` — acceptance criteria.
- `docs/architecture/system-architecture.md` — layout + request flow.
- `docs/architecture/database-schema.md` — models to create in Phase 1.
- `docs/development/conventions.md` — how to structure the code.
- `.env.example` — what env to fill.

## 5. Commands to run
```
npm install                 # after scaffold (P1-T01)
npm run dev                 # verify shell renders
npx tsc --noEmit && npm run lint && npm run build
npm test                    # after first unit tests exist
```
No commands can run until the scaffold exists.

## 6. Known issues
- No `MONGODB_URI` in this environment — DB-touching work can't be
  verified until one is set (or use `mongodb-memory-server` for tests).
- Atlas free tier lacks transactions (documented).

## 7. Exact next actions (in order)
1. `create-next-app` scaffold into `.` (or hand-build): Next.js App
   Router, TypeScript, Tailwind. Do NOT overwrite this docs/.ai/tasks
   tree.
2. Add deps: `mongoose`, `better-auth` (+ `@better-auth/react`), `zod`,
   `@tanstack/react-query`, `zustand`, `lucide-react`, `react-hook-form`,
   `@hookform/resolvers`, shadcn via `npx shadcn@latest init`.
   **Verify the exact Better Auth Mongo adapter package name at install time**
   (candidates: an official Mongoose/Mongo adapter from the better-auth org,
   or the maintained community `better-auth-mongoose`). If neither fits,
   implement a thin custom datastore adapter for Better Auth — it supports
   pluggable databases; do not force a Postgres/Prisma stack (forbidden by
   spec).
3. `lib/db/connection.ts` (singleton) + `lib/env.ts` (zod-validated).
4. Mongoose models for `users`, `organizations`, `memberships` (+ indexes).
5. Better Auth wired to Mongo; `lib/auth/session.ts` `getCurrentUser()`.
6. `lib/authz` `requireOrg()` + `assertCan()` + unit tests.
7. App shell (sidebar/topbar/org-switcher/profile) + dashboard route.
8. Mark P1 tasks in `tasks/current-phase.md` as you verify each.

## 8. Acceptance criteria
See `tasks/phases/phase-01-application-foundation.md`. Phase 1 is done
only when all 8 items there are verified, not just written.
