# Architecture Notes

Scratch space for architectural observations that are **not** yet ADRs —
worth remembering but not a frozen decision. Promote to `.ai/decisions.md`
(+ an ADR if it's a big one) when they harden.

## Mongoose + Next.js server runtime
- `mongoose.connect` can only run on the server. The connection module
  (`lib/db/connection.ts`) must be a **singleton** guarded so hot reload /
  server-component re-imports don't open new pools (the classic Next.js
  "too many connections" bug). Cache the promise on `globalThis` in dev.
- Never import a Mongoose model into a `"use client"` file — that pulls the
  DB driver into the browser bundle. The `features/` service layer is the
  firewall.

## Better Auth specifics (Phase 1 will confirm exact API)
- `better-auth` exposes `createAuth(config)` returning `{ api, handlers }`.
  Route handler at `app/api/[...auth]/route.ts` proxies `handlers`.
- Org plugin (`organization`) creates its own `organization` +
  `organizationMember` collections — **we keep our own** and map by slug
  (ADR-002). Don't let the two drift; if they do, prefer *ours*.
- Session: `auth.api.getSession({ headers })`. In server components pass
  `headers()` from `next/headers`.

## Realtime
- Ably channels per conversation: `org:{orgId}:conv:{id}` (channels) and
  `org:{orgId}:conv:{conversationId}` (DMs). A single `org:{orgId}`
  presence channel can carry the "who's online" later.
- Polling fallback: `GET /api/channels/[id]/messages?after={cursor}` every
  30s while the tab is visible (`document.visibilityState`); pause in
  background to save requests. Reuse the React Query cache as the store.

## Transactions caveat
- Atlas free tier = standalone, no transactions. The flows that *want*
  them (meeting→action items, org purge, role change+audit) must be coded
  to **degrade**: write sequentially, then an audit row marking
  "partially applied" if a step fails. Don't silently pretend atomicity.

## Performance at this scale
- <10 users, small orgs: over-engineering is the main risk. Keep queries
  indexed, cursor-paginate the unbounded collections (messages, tasks,
  activity), and don't add a caching layer until we have a measured
  reason. TanStack Query's client cache is enough.

## Cross-cutting seams to preserve
- `assertCan(user, verb, resource)` is the single authz chokepoint. New
  resource types add a verb to its table, not a new check scattered in
  routes.
- `notifications` is produced by services via `notify(actor, type,
  resource)` — one place to add new types and to keep read-tracking
  consistent.
- `orgId` scoping: every service method takes `orgId` as a first-class
  argument (from the session, never the client). A `scoped(orgId)` query
  helper makes it impossible to forget.

## Open (see memory.md "unresolved")
- Kanban DnD: native HTML5 vs dnd-kit — decide in Phase 2 when the board
  exists and feels rough.
- Integration test DB: `mongodb-memory-server` (slow to start) vs a real
  Atlas "test" DB (needs a URI) — pick when Phase 1 tests land.
