# AI Memory — Durable Project Context

> Concise, accurate, updated. Not a code log. If it's in a doc, link it;
> don't duplicate it.

## Product identity
- **Name**: Society OS (temporary, configurable branding per org).
- **What**: unified workspace for a student software engineering society —
  chat/channels, docs/knowledge base, projects/tasks (kanban), calendar/
  meetings, notifications, RBAC. One connected workspace, not four apps.
- **Vision + principles**: `docs/product/vision.md` (binding principles 1–10).
- **Target audience**: NOW one society (<10 members, beginners, some
  remote). LATER multi-org (university societies, small dev teams,
  startups) — architecture supports it, we don't build enterprise features
  before needed.

## Tech stack (frozen, ADR-001)
Next.js App Router · TS strict · Tailwind · shadcn/ui · Lucide · RHF ·
Zod · TanStack Query · Zustand (rare) · MongoDB (Atlas) + Mongoose ·
Better Auth · TipTap · Ably (optional realtime) · Vitest + Playwright.
No Prisma. No microservices. No separate API server.

## Architecture overview
Modular monolith. `app/` (routes) → `features/<mod>/{services,validators,
types}` → `lib/{db,auth,authz,errors,integrations,utils}`. UI never
touches `lib/db` models. Detail: `docs/architecture/system-architecture.md`.

## Main database entities
users · organizations · memberships · teams · team_members · projects ·
milestones · tasks · task_activity · channels · channel_members ·
conversations · messages · message_reads · folders · documents ·
document_versions · events · event_participants · comments ·
notifications · integrations · audit_logs.
Every org-owned collection carries `orgId` + leading-index. Full schema +
indexes + Mermaid ER: `docs/architecture/database-schema.md`.

## Key design decisions (see `.ai/decisions.md` for full log)
- Better Auth over Auth.js (org plugin + native Mongo) — ADR-002.
- Our own `users` profile table, 1:1 join to Better Auth's user by email —
  ADR-003.
- M2M splits (channel_members, event_participants, team_members) over
  embedded ID arrays; tasks keep embedded `assigneeIds` (bounded).
- Messages: `message_reads` collection for unread (channel + DM level).
- Documents: TipTap JSON is the stored form, HTML is render-only.
- Realtime: pluggable; polling fallback ships, Ably optional.
- Milestones are their own collection (independent of task workflow).

## Naming & coding conventions
`docs/development/conventions.md`: kebab files, one-component files,
service = sole model importer, `AppError` classes (never bare
`Error`), `SCREAMING_SNAKE` constants, `verbNoun` service methods, no
`any`, comment the why not the what.

## Security rules
Server-enforced authz on every op (hiding UI ≠ security) · org-scoped
queries always (`orgId` filter; out-of-org id → `NOT_FOUND`) · no secrets
in browser · integration creds AES-encrypted server-side · Zod at every
write · rate limiting on auth + messaging · files validated + signed URLs ·
audit log on role/membership/delete/settings/integration changes. Detail:
`docs/operations/security.md`.

## Current development phase
**Phase 0 (Discovery & Foundation) complete** — docs, memory system, task
backlog, ADRs, `.env.example` all in place. No feature code yet.
Next: **Phase 1 (Application Foundation)**.

## Completed functionality
- (none — Phase 0 produced documentation only)

## Known limitations
- No code exists yet; nothing is runnable. `MONGODB_URI` not configured.
- Atlas free tier has no transactions (replica set) — some multi-write
  flows degrade to sequential + audit (documented).
- Email flows use a console fallback until an email provider is configured.
- Google Calendar / GitHub integrations are interface-only (not live).

## Important unresolved decisions
- None blocking. Revisit list: Better Auth org-plugin fit (end of Phase
  1, per ADR-002), kanban DnD library (native vs dnd-kit, Phase 2),
  integration test DB strategy (memory-server vs Atlas test db).
