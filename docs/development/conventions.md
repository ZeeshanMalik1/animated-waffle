# Coding Conventions

Target reader: a beginner who has joined the society. If a convention here
is too clever, simplify it.

## Language & formatting

- TypeScript `strict: true`. `noUncheckedIndexedAccess` on. No `any` (use
  `unknown` + narrowing when you truly must; a lint rule enforces).
- Prettier: 2-space, single quotes, semicolons, trailing commas, 100 col.
- ESLint: `next` + `typescript` + `import` (no cycles: `app` → `features`
  → `lib`).

## Naming

- Files: `kebab-case.ts(x)` (`task-service.ts`, not `TaskService.ts`).
- Components: `PascalCase` file name = component name, one component per
  file, default export.
- Services: `verb + Noun` for methods (`createTask`, `listTasks`,
  `updateTaskStatus`). Repositories are private to a service.
- Constants: `SCREAMING_SNAKE`. Zod schemas: `nounSchema`
  (`createTaskSchema`).
- DB models: `lib/db/models/<snake-collection>.ts`, export `Model` (the
  Mongoose model) and a `Types` namespace alias for the doc interface.

## Structure (feature)

```
features/projects/
  services/project-service.ts   (only place that touches ProjectModel)
  validators/project-schemas.ts (zod)
  types.ts                      (shared DTO types, mapped from models)
  actions.ts                    (Server Actions, if any)
```

`app/**/page.tsx` and `app/api/**/route.ts` may import a feature's
`services` and `types`, never its model. This is the "no direct DB access
from UI" rule made concrete.

## Error handling

- Throw `AppError` subclasses from `lib/errors` (`NotFoundError`,
  `ForbiddenError`, `ValidationError`, `ConflictError`). Handlers catch and
  map to the envelope. **Never** `throw new Error("...")` from a service —
  use the typed classes so the envelope's `code` is stable.
- Log (not throw) for expected degradation (e.g. email provider absent →
  log + return).
- Every `catch` logs at `warn`/`error` with the request id; no silent
  catches.

## Data access

- One model import per service file; the service is the only importer.
- Queries are built with a `.scoped(orgId)` helper (a small wrapper in
  `lib/db/query-scope.ts`) so the org filter is never forgotten.
- Use transactions (`mongoose.startSession` + `withTransaction`) only where
  database-schema.md §6 lists them.

## Time

- All stored timestamps are `Date` (UTC). Convert to display tz at the
  component boundary only. Calendar events carry `timezone` (IANA) + UTC
  instants.

## Comments

Explain *why*, not *what*. Non-obvious: a comment. Obvious: none.
`TODO`/`FIXME` must reference a `tasks/` id; orphan `TODO`s are a Phase-0
violation.

## Testing conventions

- Mirror structure: `tests/unit/<feature>/*.test.ts`,
  `tests/integration/<feature>/*.test.ts`,
  `tests/e2e/<journey>.spec.ts`.
- Integration tests use a dedicated Mongo test db (see
  testing-strategy.md); they must not hit the dev db.
- Assert on *behavior* (the envelope, the authorization outcome), not
  implementation details.
