# ADR-001 — Initial Architecture

- **Status**: accepted
- **Date**: 2026-12-13
- **Phase**: 0

## Decision

Build Society OS as a **single Next.js App Router monolith** (React +
TypeScript strict + Tailwind + shadcn/ui), with Mongoose/MongoDB persistence,
Better Auth for identity, Zod at every boundary, a feature-based code layout
(`features/<mod>/{services,validators,types}`), a centralized authorization
module, and a modular-monolith boundary that could later be split without
rewrites (the split seams are the `features/` service interfaces).

## Context

- Audience is one small society now, multiple orgs later → need
  multi-org data model from day one, not microservices.
- Beginners maintain this codebase → one deployable, one runtime, boring
  tooling beats a cluster of services.
- The spec forbids premature microservices and requires reusable, testable
  services separated from UI.

## Alternatives considered

1. **Separate API server (Express/NestJS) + Next frontend** — rejected: two
   deployables, duplicated auth/session logic, CORS, harder for beginners.
2. **Microservices per module** — rejected: 10x the ops burden for a
   <10-user product; no throughput requirement justifies it.
3. **Server-Side-Only (no client interactivity) forms only** — rejected:
   kanban drag, chat realtime, and live search need a client layer.
4. **Keep client state in React Context only** — rejected: server data
   belongs in React Query; Context is for UI state; Zustand reserved.

## Consequences

- We commit to Next.js platform specifics (Route Handlers + Server Actions,
  RSC). If the team later wants a non-Next frontend, the `features/`
  services and Mongoose models move unchanged (they are framework-free).
- All authorization lives in one module → testable in isolation, but that
  module is now a critical path: changes require security-suite tests.
- Realtime is pluggable, not a platform dependency.

## Follow-ups

- See ADR-002 (auth) and ADR-003 (user data ownership) for sub-decisions
  this ADR delegates.
