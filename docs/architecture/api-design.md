# API & Interface Design

Society OS exposes three interface styles. We choose per operation by
ergonomics, not dogma.

## 1. Which surface, when

- **Server Components / Server Actions** (default for pages + forms):
  dashboard, projects list/detail, docs editor save, task create/edit, event
  create, channel create, settings forms. No JSON round-trip, no client
  serialization, best for authenticated mutations from forms.
- **Route Handlers** (GET read endpoints + realtime-adjacent + anything
  called from the browser's React Query cache): listing/paginating resources,
  global search, notifications unread count, health. These are the
  "API" that TanStack Query consumes.
- **Client fetch** is used only for: React Query cache reads and the
  realtime message stream. No component ever talks to `lib/db`.

Concretely, the read surface React Query uses (Route Handlers under
`app/api/**`):

| Method & path | Purpose |
|---|---|
| `GET /api/dashboard` | personalized dashboard payload |
| `GET /api/channels` · `GET /api/channels/[id]/messages?cursor=` | channels + cursor-paginated messages |
| `POST /api/messages` (or Server Action) | send (Action preferred) |
| `GET /api/conversations` · `GET /api/conversations/[id]/messages?cursor=` | DMs/groups |
| `GET /api/documents?folder=&project=` · `GET /api/documents/[id]` · `GET /api/documents/[id]/versions` | docs |
| `POST /api/search?q=&types=` | global search |
| `GET /api/notifications?cursor=` · `POST /api/notifications/read` | notifications |
| `GET /api/projects` · `GET /api/projects/[id]` · `GET /api/tasks?view=&project=&status=&cursor=` | projects/tasks |
| `GET /api/events?range=&view=` | calendar |
| `GET /api/health` | DB ping + uptime |

Mutations prefer Server Actions (`actions/` per feature) so forms stay simple;
the same Zod schema is shared between the Action and any Route Handler twin.

## 2. Conventions

- REST-y resource paths, plural nouns.
- All responses: `{ data }` or `{ error: { code, message } }` (envelope from
  system-architecture §4). Errors carry a machine `code` from the fixed
  vocabulary + a human `message` (safe to show).
- Pagination: **cursor-based** for messages, tasks, notifications, activity —
  response includes `nextCursor`; request passes `?cursor=`. Cursor is an
  opaque `{ createdAt, id }` base64. Other collections may use offset at MVP
  but the pattern is reserved.
- Timestamps: ISO-8601 UTC on the wire.
- IDs: Mongo ObjectId as strings.

## 3. Validation

Every write validates against a Zod schema in `features/<mod>/validators`.
One schema per resource op (`createTaskSchema`, `updateTaskSchema`, ...).
Shared field helpers in `lib/validators` (objectId, dateString, enum,
arrayMax). Invalid input → `VALIDATION` error with field-level detail.

## 4. Authorization in the API layer

Each handler/Action calls `requireOrg()` then the relevant
`assertCan(...)`. `docs/architecture/authorization.md` defines the verb map.
A handler that 404s for an out-of-org id returns `NOT_FOUND` (no leak).

## 5. Realtime interface

`features/messages/realtime.ts` exposes `subscribe({ orgId, channelId },
onEvent)` / `publish(event)`. Events: `message:new`, `message:updated`,
`message:deleted`, `message:reaction`. The Ably and Polling adapters
implement the same interface (system-architecture §6). Clients subscribe via
a small hook; on a new message they push into the React Query cache and
bump unread.

## 6. No fake endpoints

If an endpoint isn't implemented, the UI does not call it and the route does
not exist. Stubbing a Route Handler that returns mock data is a Phase 0
violation.
