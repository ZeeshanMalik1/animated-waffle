# Current Phase — PHASE 1: Application Foundation

> Source of truth for active work. Acceptance + per-task detail in
> `phases/phase-01-application-foundation.md`. Status marks: `[ ]` not
> started · `[~]` in progress · `[x]` verified-complete · `[!]` blocked.

## Tasks

- [ ] **P1-T01** — Next.js + TS + Tailwind + shadcn/ui scaffold (preserve docs/, .ai/, tasks/)
  - Priority: P0 · Depends: —
  - Accept: `npm run dev` renders; `components.json` present; strict TS.
  - Verify: `npm run build` passes.

- [ ] **P1-T02** — ESLint + Prettier + import-boundary rules
  - Priority: P0 · Depends: P1-T01
  - Accept: `npm run lint` clean; app→features→lib boundary enforced.
  - Verify: `npm run lint && npx tsc --noEmit`.

- [ ] **P1-T03** — `lib/env.ts` zod-validated environment
  - Priority: P0 · Depends: P1-T01
  - Accept: throws a named list of missing vars in prod; warns in dev.
  - Verify: unit test with missing `MONGODB_URI` → fails fast.

- [ ] **P1-T04** — Mongoose connection singleton (`lib/db/connection.ts`)
  - Priority: P0 · Depends: P1-T03
  - Accept: one pool per process (globalThis guard in dev); no reconnect.
  - Verify: hot-reload dev session shows a single `connected` log.

- [ ] **P1-T05** — Mongoose models + indexes: users, organizations, memberships
  - Priority: P0 · Depends: P1-T04
  - Accept: fields/indexes match database-schema.md §2 (orgId compound on memberships unique).
  - Verify: index assertions in a unit/integration test.

- [ ] **P1-T06** — Better Auth: register / login / logout / password reset / email verify
  - Priority: P0 · Depends: P1-T05
  - Accept: full round-trip against Mongo; console email fallback documented.
  - Verify: manual + integration test of each flow.

- [ ] **P1-T07** — Session → `getCurrentUser()` with org context
  - Priority: P0 · Depends: P1-T06
  - Accept: returns `{ user, orgId, orgRole }`; org switcher sets active org.
  - Verify: unit test for resolution + a 2-org user test.

- [ ] **P1-T08** — RBAC: `requireOrg()` + `assertCan()` + tests
  - Priority: P0 · Depends: P1-T07
  - Accept: role matrix + resource rules per authorization.md; out-of-org → NOT_FOUND.
  - Verify: full security-suite slice for authz helpers green.

- [ ] **P1-T09** — Application shell (sidebar sections, topbar, org switcher, profile menu, responsive)
  - Priority: P1 · Depends: P1-T07
  - Accept: admin section hidden for members; drawer on mobile; tokens per design-system.md.
  - Verify: manual at 3 breakpoints + screenshot.

- [ ] **P1-T10** — Dashboard route (loading + empty states, real-data-ready shape)
  - Priority: P1 · Depends: P1-T08
  - Accept: renders for a fresh org (welcoming empty states); no fake data.
  - Verify: build + manual empty-org check.

- [ ] **P1-T11** — Auth pages (login / register / reset / verify)
  - Priority: P1 · Depends: P1-T06
  - Accept: RHF + Zod forms; field-level errors; redirect to org onboarding after login.
  - Verify: journey J1 manual + e2e stub.

- [ ] **P1-T12** — Protected routes (redirect + 401/403 envelopes on API)
  - Priority: P1 · Depends: P1-T08
  - Accept: unauthenticated page → /login; unauthenticated API → 401; no cross-org leak.
  - Verify: security tests (no session, wrong org, guest on member content).

- [ ] **P1-T13** — Dev seed script (`npm run db:seed`, refuses in prod)
  - Priority: P2 · Depends: P1-T05
  - Accept: creates sample org + 5 users (roles) + org presets; idempotent.
  - Verify: run twice, no duplicates; refuses when NODE_ENV=production.

## Exit report (fill when all `[x]`)
1. What was built 2. What works 3. What was tested 4. What remains
5. Blockers 6. Docs updated 7. Next phase + first tasks.
