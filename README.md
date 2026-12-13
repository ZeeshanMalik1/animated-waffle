# Society OS

Unified digital workspace for a student software engineering society: communication
(channels, DMs), documents & knowledge base, projects & tasks (kanban), calendar &
meetings, notifications, role-based access — one connected workspace, not four apps.

Multi-organization by design. First users: one small student society.

## Status

In development. Track progress in `tasks/current-phase.md` and `.ai/current-state.md`.
See `docs/product/prd.md` for the full product spec.

## Quickstart (development)

```bash
npm install
cp .env.example .env          # then fill in MONGODB_URI + AUTH_SECRET
npm run dev                   # http://localhost:3000
```

Requires Node 20+. A MongoDB Atlas (or local) database is required.

## Repository map

- `AGENTS.md` — entry point for humans and AI contributors.
- `docs/` — product, architecture, design, development, operations documentation.
- `.ai/` — AI memory system: current state, decisions, blockers, handoffs.
- `tasks/` — backlog and per-phase task lists (source of truth for what to work on).

## License

Proprietary — internal to the society.
