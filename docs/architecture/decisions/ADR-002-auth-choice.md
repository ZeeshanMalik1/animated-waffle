# ADR-002 — Authentication: Better Auth over Auth.js

- **Status**: accepted
- **Date**: 2026-12-13

## Decision

Use **Better Auth** (`better-auth` + `@better-auth/react`) for
email/password, sessions, email verification, and password reset, with the
MongoDB plugin.

## Context

The spec said "evaluate Auth.js or Better Auth before choosing". Both are
maintained and Next-compatible. Deciding factors:

- **Postgres/MySQL/Mongo**: Better Auth has a first-class Mongoose adapter
  and treats Mongo as a first-class backend; Auth.js (next-auth v5) supports
  Mongo via a community adapter. Native beats community for a DB we chose in
  the spec.
- **Organization scoping**: Better Auth has a built-in **organization
  plugin** (orgs, membership, roles, invites) that maps almost 1:1 to our
  `organizations`/`memberships` model. Auth.js has no equivalent — we would
  hand-roll the exact same collections + membership semantics + invites.
- **TypeScript strictness**: Better Auth is TS-first with end-to-end types
  (inferred client API); Auth.js is also typed but the adapter layer is
  looser.

## Trade-offs accepted

- Smaller community than Auth.js → mitigate by pinning versions and keeping
  the auth code isolated in `lib/auth` (swappable behind a thin interface;
  the app only uses session + org primitives).
- The org plugin's schema is close to, but not identical to, our schema
  (we store richer branding/settings on `organizations`). **Resolution**: we
  use Better Auth's plugin for the *identity/session/verify/reset* part and
  keep our own `organizations`/`memberships` collections as the source of
  truth for org data, mapping Better Auth's org to our org by slug. This is
  recorded so nobody later "fixes" the duplication.

## Revisit

If Better Auth's org plugin proves a poor fit during Phase 1, we drop just
the org plugin and keep sessions + our own membership model. No app code
changes beyond `lib/auth`.
