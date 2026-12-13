# Phase 1 — Application Foundation

Status: **IN PROGRESS** (live task list: `../current-phase.md`).

## Acceptance criteria
1. `npm run dev` boots a Next.js app: TS strict + Tailwind + shadcn/ui.
2. MongoDB connects reliably; `users`, `organizations`, `memberships`
   models exist with documented indexes.
3. Register + login + logout + password recovery work end-to-end
   (Better Auth, Mongo). Sessions httpOnly, org context resolved.
4. A user can create an organization and becomes its owner.
5. RBAC (`requireOrg` + `assertCan`) gates an admin-only settings page and a
   members page; unauthenticated requests redirect; cross-org reads return
   NOT_FOUND.
6. Application shell: sidebar (sections per navigation.md; admin section
   hidden for members), topbar, org switcher, profile menu, responsive.
7. Dashboard route renders (empty state for a fresh org), no fake data.
8. Build + type-check + lint pass; unit tests for authz helpers and env
   validation pass.

## Task list
See `../current-phase.md` (P1-T01 … P1-T13), mirrored here for the phase
record:
- P1-T01 scaffold · P1-T02 lint/format · P1-T03 env validation · P1-T04
  mongo connection · P1-T05 models+indexes · P1-T06 better-auth flows ·
  P1-T07 current-user+org · P1-T08 RBAC+tests · P1-T09 shell · P1-T10
  dashboard · P1-T11 auth pages · P1-T12 protected routes · P1-T13 seed.

## Notes
- Do **not** overwrite `docs/`, `.ai/`, `tasks/` when scaffolding.
- Confirm Better Auth's exact Mongo adapter + org-plugin behavior and
  reconcile with ADR-002 (our org tables stay the source of truth).
