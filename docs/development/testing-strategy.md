# Testing Strategy

## Levels

### Unit (Vitest)
- Zod validators (valid + invalid, edge cases like malformed objectIds).
- `authz` helpers (role matrix, resource rules, team-lead scoping).
- Utils: tz formatting, cursor encode/decode, date math, slug generation.
- Service pure logic that can run without a DB (e.g. kanban position
  math, unread-count computation given a lastRead id).

### Integration (Vitest + real MongoDB)
- Auth: register → session → login → reset flow.
- Orgs: create org → membership → role change → cross-org read denied.
- Per module: projects, tasks, documents, messages, events,
  notifications.
- DB choice: `mongodb-memory-server` for CI/local by default; a real
  Atlas "test" database via `MONGODB_TEST_URI` when available. Never the
  dev database.
- Each test file gets a fresh `orgId` fixture; cleanup between files.

### Security suite (integration level, tagged `@security`)
- Unauthorized access (no session / wrong org / guest on member content).
- Cross-org data access (org A user cannot read/update org B resources —
  including by id).
- Private channel + private document access.
- Unauthorized task update (member editing someone else's task status
  without a role).
- Invalid resource ids (non-ObjectId → `VALIDATION`, not 500).
- Malformed input (oversized content, wrong types → `VALIDATION`).
- Rate-limited endpoints return `RATE_LIMITED`.

### End-to-end (Playwright)
The five journeys from `docs/product/user-journeys.md`:
J1 new member, J2 project creation, J3 collaboration, J4 documentation,
J5 meeting. Plus a responsive spot-check (3 viewport widths on the 3
highest-traffic pages) and an a11y pass (`@playwright/test` +
`axe-core` for landmark/focus/contrast on shell + dashboard + task page).

E2E runs against `npm run dev` + a dedicated e2e seed (isolated db or a
dedicated org), not production data.

## Running

```
npm test            # unit
npm run test:int    # integration (needs MONGODB_TEST_URI or memory-server)
npm run test:sec    # security suite
npm run test:e2e    # playwright (dev server + seed required)
```

## Definition of "tests pass"

A phase's tests pass when: all unit + integration for that module are
green, and (from Phase 2 on) at least one security test per module. A single
flaky test is a blocker, not a footnote — fix the flake, don't skip it.
