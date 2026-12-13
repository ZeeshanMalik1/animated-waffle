# System Architecture — Society OS

## 1. Shape

**Modular monolith** on Next.js App Router. No microservices, no separate API
server: Route Handlers for API-style endpoints, Server Actions for form
mutations, one codebase, one deployable. The module boundaries below are
enforced by folder structure and import rules, not by network boundaries.

```
Browser (React, TanStack Query, Zustand)
   │  fetch (JSON) / Server Actions
Next.js (App Router, TypeScript strict)
   ├── app/            routes per module (server components by default)
   ├── features/       per-module logic:
   │     auth, organizations, members, channels, messages,
   │     documents, projects, tasks, events, notifications, search
   │     each feature = { services/ , validators/ (zod), types.ts }
   ├── lib/
   │     db/           mongoose connection (singleton), models/, seeds/
   │     auth/         Better Auth setup, session helpers
   │     authz/        centralized authorization (org + resource checks)
   │     errors/       AppError hierarchy + handlers
   │     integrations/ adapter interfaces (github, gcal, email, storage, realtime, ai)
   │     utils/
   ├── components/     ui (shadcn), layout (shell/sidebar/topbar), feature components
   └── tests/          vitest (unit+integration) · playwright (e2e)
```

**Dependency rule**: `app/` → `features/` → `lib/`. Nothing imports sideways
across features except through `lib/` (e.g. the notification service is called
by features, not vice versa). UI never imports `lib/db` models directly —
only through feature services.

## 2. Request flow (read)

1. Server Component / Route Handler receives request.
2. `getSession()` (Better Auth) → `{ user, orgId, role }`. No session → 401
   (or redirect to /login for pages).
3. Feature service performs the DB query **scoped by orgId** (every model
   query builder takes an `orgId` parameter — no raw model access without it).
4. Resource-level check where needed (`authz.can(user, 'read', resource)`).
5. Typed response.

## 3. Request flow (write)

1. Zod schema validates input at the feature boundary (same schema for
   Server Action and Route Handler — one source of truth).
2. Authorization check before mutation (`authz.assertCan(...)`).
3. Service runs the mutation (transactions when multi-collection atomicity
   is required — see database-schema.md §8).
4. Side effects: notification creation, activity entry, audit log row.
5. Consistent error envelope (below).

## 4. Consistent response conventions

- Route Handlers: JSON `{ data }` on success; `{ error: { code, message } }`
  with proper HTTP status on failure.
- Server Actions: return `{ ok: true, data } | { ok: false, error: { code, message } }`
  and let the calling UI render toasts/field errors.
- Error codes are a fixed vocabulary (in `lib/errors`): `UNAUTHENTICATED`,
  `FORBIDDEN`, `NOT_FOUND`, `VALIDATION`, `CONFLICT`, `RATE_LIMITED`,
  `INTERNAL`.

## 5. AuthN

**Better Auth** (chosen over Auth.js — see ADR-002), MongoDB adapter,
sessions in MongoDB, email/password via `@better-auth/...` plugins:
email verification, password reset (both with pluggable email delivery,
console/log fallback until email provider is configured).
Client: `@better-auth/react` session client + React Query for refresh.

## 6. Realtime

Adapter interface `RealtimeProvider` (`publish(event)`, `subscribe(channel,
handler)`). Implementations:
- **Ably** (env-configured; recommended for production chat).
- **Polling fallback** (30s): same interface, timer-based. UI shows an
  honest "updates may be delayed" note when the fallback is active.

Event names are stable and org-scoped: `org:{orgId}:channel:{channelId}` for
messages; `org:{orgId}:tasks` for board updates. Messages are the priority;
other modules can ride the same channels later.

## 7. Authorization

Single module `lib/authz`. Two layers, both server-side:
- **Org membership gate**: you must be a member of the org (or guest with an
  explicit share) to touch any of its resources.
- **Role + resource checks**: `owner > admin > team_lead > member > guest`,
  plus per-resource rules (private channel membership, doc visibility,
  task ownership). See `docs/architecture/authorization.md`.

## 8. State management

- Server data: **TanStack Query** (invalidation after mutations).
- Shared client UI state (sidebar collapsed, current view mode, draft
  message buffer): **Zustand**, sparingly.
- Form state: **React Hook Form + Zod** resolver.
- No global app state for server data (no Redux).

## 9. Security baseline (from Phase 1)

- Passwords: Better Auth default (argon2/bcrypt — verify in lib).
- Sessions: httpOnly + Secure + SameSite=Lax cookies.
- No secrets in the browser; `NEXT_PUBLIC_*` only for the app URL and realtime
  public keys.
- Rate limiting on auth + message endpoints (in-memory at MVP; documented
  upgrade path to a shared store).
- Helmet-equivalent headers via `next.config.js` headers.
- File uploads: MIME + size validation, random storage names.
- Audit log rows for: membership changes, role changes, channel/doc
  delete/archive, project archive, org settings changes.

## 10. Observability

- `lib/logging`: structured console logger (pino) with request id;
  error handler attaches the id and returns it in the error envelope.
- Deployment: Vercel (Next) + Atlas (DB). Local dev: Node + local or Atlas
  M0. Health endpoint `/api/health` (DB ping + uptime).

## 11. Testing pyramid

- Unit: validators, authz helpers, utils (Vitest).
- Integration: services against real MongoDB (Vitest + a test database;
  `mongodb-memory-server` or a dedicated Atlas test DB — see testing-strategy).
- E2E: the 5 journeys (Playwright, against `npm run dev` + seed script).
- Security suite: unauthorized / cross-org / private-resource / malformed
  input / rate-limit cases (integration level).

## 12. Environment

See `.env.example`. Validation at startup: `lib/env.ts` (zod-validated)
throws a readable list of missing vars in production; warns in development
for optional vars.
