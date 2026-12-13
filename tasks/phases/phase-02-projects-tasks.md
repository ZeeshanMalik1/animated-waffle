# Phase 2 — Projects & Tasks

Status: NOT STARTED (begins after Phase 1 exit).

## Scope
- Project CRUD + membership + archive; status/priority/dates; milestones.
- Task CRUD + multi-assign + status/priority/labels/subtasks/comments/
  attachments + activity history.
- Views: list, kanban (default 5-status workflow), My/Team/Project/
  Overdue/Upcoming tasks.
- Filters + cursor pagination.
- Authorization on every op; tests.

## Acceptance
- Members access only authorized projects/tasks.
- Tasks persist in MongoDB; status updates persist.
- Kanban + list views show consistent data (same collection, two projections).
- Critical ops (create/assign/status/delete) covered by unit + integration tests;
  at least one security test per op class.

## Open decisions to make here
- Kanban DnD: native HTML5 vs dnd-kit — decide when the board feels rough.
- Task `position` reindexing strategy (fractional vs periodic sort).

## Task sketch (refined into current-phase when Phase 2 starts)
P2-T01 project-service + CRUD · P2-T02 project membership+archive ·
P2-T03 task-service + CRUD · P2-T04 kanban board (5-status) ·
P2-T05 list + filtered views · P2-T06 comments + activity · P2-T07
attachments · P2-T08 authz + tests.
