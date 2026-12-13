# Security

Threat model is a small, trusted group, but the code must hold up if it
scales to many orgs. Server-enforced, always.

## Identity & secrets

- **Passwords**: hashed by Better Auth (argon2 preferred; confirm which it
  uses in Phase 1 and record here). Never logged, never in URLs.
- **Sessions**: httpOnly + Secure (prod) + SameSite=Lax cookie,
  server-stored (Mongo `session` collection via Better Auth). Revocable on
  logout.
- **Org-scoped authz**: `requireOrg()` + `assertCan()` on every route and
  service (authorization.md). A resource id outside the session's org is a
  `NOT_FOUND`, not a `FORBIDDEN` (avoid leaking existence).
- **Integration credentials**: AES-256-GCM encrypted at rest with
  `INTEGRATION_ENCRYPTION_KEY` (server-only). The key never ships to the
  browser. Per-provider config is namespaced (integrations.md).

## Web

- **Headers** (Phase 7, set in `next.config.js`): `Strict-Transport-Security`,
  `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`,
  `X-Frame-Options: DENY`, CSP (allow-self + Google Fonts + Ably +
  Vercel analytics).
- **CSRF**: Next.js Server Actions are POST-only with a built-in
  double-submit token; same-origin `fetch` from the app is protected by
  `SameSite=Lax` + our API requiring `Authorization`/session. Public
  read-only GETs are idempotent.
- **XSS**: TipTap content is sanitized on render (no raw HTML injection);
  message content is text-rendered (no `dangerouslySetInnerHTML`) unless a
  future markdown renderer is added behind the sanitizer.
- **Rate limiting** (Phase 7): in-memory per-IP + per-user for auth, login,
  password reset, message create. Configurable thresholds; returns
  `RATE_LIMITED` (429) with `Retry-After`. Documented upgrade path to a
  shared store (Redis) if we outgrow per-instance limits.
- **File uploads**: MIME allow-list + size cap (default 10MB), random
  stored names, stored outside the web root, served via signed URLs for
  private content. No executable file types served.
- **Input**: Zod at every write; invalid object ids → `VALIDATION`, not
  exceptions (security suite asserts no 500s on malformed ids).

## Data

- Cross-org isolation tested (security suite).
- Audit logs for: role changes, membership changes, channel/doc/project
  deletes+archives, org settings edits, integration connect/disconnect.
- Retention (see backup-recovery): notifications pruned (read >90d), audit
  logs ≥1yr, messages no auto-prune (society-owned data).

## OWASP-style pre-flight (Phase 7 gate)

AuthN / AuthZ / injection / XSS / CSRF / secrets / headers / rate / file /
logging — each has at least one test in the security suite. A "production-
ready" claim requires the full green, not local run.
