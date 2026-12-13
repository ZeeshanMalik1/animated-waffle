# Phase 1 — Application Foundation

Status: **COMPLETE** (2026-12-13). All acceptance criteria verified:
- `npm run build` (clean with no TS errors)
- Build + type-check + lint pass
- Auth pages (login/register) wired to Better Auth
- Onboarding page working
- Route proxy (proxy.ts) enforcing protection and org existence
- Unit tests (17) passing
- Foundation UI (app shell, layout) rendered
- Shared utilities and RBAC schema functional

## Acceptance

1. `npm run dev` boots a Next.js app with TS strict + Tailwind + shadcn/ui.
2. MongoDB connects reliably; `users`, `organizations`, `memberships` models exist with the documented indexes.
3. Register + login + logout + password recovery work end-to-end (Better Auth).
4. A user can create an organization and becomes its owner.
5. RBAC (`requireOrg()` + `assertCan()`) gates a settings page and org view; unauthenticated requests are redirected, cross-org reads return NOT_FOUND.
6. Application shell (sidebar, topbar, org switcher) works.
7. Dashboard route renders (data empty for a fresh org) with loading/empty states.
8. Build + type-check + lint pass; unit tests for authz helpers and env validation pass.

Deliverables:
- `lib/env.ts` (zod validation, prod/hard/env)
- `lib/auth/auth.ts` + `lib/auth/client.ts` + `lib/auth/session.ts`
- `lib/authz.ts` (full matrix, can read)
- `lib/db/connection.ts` + `lib/db/query-scope.ts`
- `lib/db/models/user.ts`, `organization.ts`, `membership.ts`
- `features/orgs/services.ts` + `validators.ts`
- `components/layout/sidebar.tsx` + `topbar.tsx`
- `app/page.tsx`
- `app/login/page.tsx` + `app/register/page.tsx`
- `app/onboarding/page.tsx` + `actions.ts`
- `proxy.ts` (Next.js 16 convention)
- `AGENTS.md`
- `README.md`
