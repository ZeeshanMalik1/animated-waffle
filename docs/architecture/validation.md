# Architecture Validation (Phase 0, Step 3)

A pre-code review of the Phase 0 architecture for the spec's required
dimensions. Contradictions found here are resolved and cross-referenced so
they don't resurface in Phase 1.

## Dimensions

- **Scalability**: multi-org data model from day one (orgId on every owned
  collection, leading composite index); cursor pagination on unbounded
  collections. No single-org assumption. Scales to "many orgs" by adding
  orgs, not re-architecting.
- **Maintainability**: feature-based layout + a single dependency rule
  (`app → features → lib`); services are the only model importers; one
  authz chokepoint; one notification producer. Beginner-maintainable.
- **Security**: server-enforced RBAC on every op; cross-org isolation via
  mandatory orgId scoping + out-of-org → NOT_FOUND; secrets out of the
  browser; integration creds encrypted at rest; rate limiting + headers in
  Phase 7.
- **MongoDB compatibility**: Mongoose models + indexes declared in code;
  M2M split collections where needed; bounded embedded arrays; text index
  for doc search; **transaction caveat** (free tier = no replica set) with
  a documented sequential + audit-log degradation.
- **Next.js compatibility**: server-only DB access behind a connection
  singleton (avoids the "too many connections" hot-reload bug); RSC by
  default, client only where interaction demands; Server Actions + Route
  Handlers split by ergonomics.
- **Beginner-friendly**: one deployable, boring stack, TS strict, typed
  errors, conventions doc written for a first-time maintainer.
- **Avoidable complexity**: deliberately NOT doing — microservices, a
  separate API server, a Redux store, a caching layer, or Prisma. Polling
  fallback keeps realtime optional.

## Contradictions found & resolved

1. **Better Auth org-plugin vs. our own org tables** (ADR-002 vs.
   database-schema §2). *Resolution*: our `organizations`/`memberships`
   collections remain the **source of truth**. We use Better Auth's
   *session/identity* capabilities; we **do not depend on the org plugin's
   own collections**. If the plugin still adds value (invites), we map its
   org to ours by slug. Revisit at end of Phase 1 — possibly drop the org
   plugin entirely and just use sessions + our membership model.
2. **`message_reads` unread at conversation level** (DMs) vs. a unique
   index keyed only on channel. *Resolution*: two **partial unique
   indexes** — one on `(userId, orgId, channelId)` where `channelId`
   exists, one on `(userId, orgId, conversationId)` where `conversationId`
   exists. (Fixed in `database-schema.md`.)
3. **`users` vs. Better Auth's `user` table** (ADR-003). *Resolution*: keep
   both, join by email (1:1). Documented so nobody "fixes" the
   duplication.
4. **Milestones** could be a task flag. *Resolution*: separate collection
   (independent lifecycle + clean dashboard deadline query) — D-005.
5. **Documents stored as HTML vs. structured** (spec forbids
   HTML-only). *Resolution*: TipTap JSON is the stored form; HTML is
   render/export only — D-006.

## Verdict

No blocking contradictions remain. The two that needed fixing (org-plugin
dependency, message_reads index) are resolved and recorded. **Cleared to
begin Phase 1.**
