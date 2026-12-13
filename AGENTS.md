# AGENTS.md — Society OS

This file is the entry point for any human or AI working in this repository.
Read it before touching code. It is short by design — it points at the sources of truth.

## What this project is

**Society OS** (working name, branding configurable) — a unified digital workspace for a
student software engineering society: chat & channels, documents & knowledge base,
projects & tasks (kanban), calendar & meetings, notifications, and role-based access.
Multi-organization by data model; first audience is one small student society (<10 members).

## Read first, in this order

1. `.ai/current-state.md` — what works, what's broken, current build/test status.
2. `.ai/next-session.md` — exact next actions for the current session.
3. `tasks/current-phase.md` — the task list that is the source of truth for work.
4. `.ai/memory.md` — durable product/architecture context.
5. `docs/architecture/system-architecture.md` and `docs/architecture/database-schema.md` — before writing features.
6. Inspect the actual code. **Never trust docs over the running code.**

## Commands

```bash
npm run dev        # dev server
npm run build      # production build (must pass before claiming done)
npm run lint       # eslint
npx tsc --noEmit   # type check
npm test           # vitest unit/integration tests
npm run test:e2e   # playwright e2e
npm run db:seed    # dev seed data (never in production)
```

Required env: see `.env.example`. `MONGODB_URI` and `BETTER_AUTH_SECRET` (or `AUTH_SECRET`)
are required for any session of real work. Without a MongoDB URI nothing that touches the
database can be verified — say so explicitly instead of marking things complete.

## Hard rules (non-negotiable)

- Server-side authorization for **every** protected operation. Hiding UI is not security.
- No `any` in new code. Strict TypeScript.
- No mock/demo data on production paths. Demo data lives in seed scripts only, clearly labeled.
- No fake APIs, no dead buttons, no "TODO" disguised as done.
- Never commit secrets, `.env`, or generated sensitive files.
- Never mark a task `[x]` without running the verification method listed in `tasks/current-phase.md`.
- Update `.ai/current-state.md`, `.ai/next-session.md`, and `tasks/` at the end of every working session.
- Record every significant decision in `.ai/decisions.md` (append-only) and, for architecture
  decisions, in `docs/architecture/decisions/` as an ADR.

## Layout

```
app/            Next.js App Router (route groups per module)
features/       Feature code: services, validators, types per module
components/     UI: primitives (shadcn), layout, and feature components
lib/            Shared utilities, db, auth, error handling
tests/          vitest + playwright
docs/           Product, architecture, design, development, operations docs
.ai/            AI memory system (current state, decisions, blockers, handoffs)
tasks/          Backlog + phase task lists (source of truth for work)
```

## Tech stack (frozen — see ADR-001)

Next.js App Router · TypeScript strict · Tailwind · shadcn/ui · Lucide · React Hook Form ·
Zod · TanStack Query · Zustand (only when genuinely needed) · MongoDB Atlas · Mongoose ·
Better Auth · TipTap (documents) · Ably (realtime, optional) · Vitest · Playwright.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
