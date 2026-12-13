# Current Phase — PHASE 2: Projects & Tasks

> Source of truth for active work. Acceptance + per-task detail in
> `tasks/phases/phase-02-projects-tasks.md`. Status marks: `[ ]` not
> started · `[~]` in progress · `[x]` verified-complete · `[!]` blocked.

## Tasks

- [ ] **P2-T01** — Project CRUD service (`features/projects/services.ts`)
  - Priority: P0 · Depends: P1-T05
  - Accept: Create, read, update, archive (soft delete) projects; project membership.
  - Verify: CRUD operations against MongoDB.

- [ ] **P2-T02** — Project membership API
  - Priority: P0 · Depends: P2-T01
  - Accept: Invite/remove members; role assignment within project (viewer/collaborator/admin).

- [ ] **P2-T03** — Task CRUD with ownership, status, labels, subtasks
  - Priority: P0 · Depends: P2-T01
  - Accept: Create tasks; assign owners; status updates; subtask hierarchy.

- [ ] **P2-T04** — Kanban board view (5-status default workflow) + list view
  - Priority: P0 · Depends: P2-T03
  - Accept: Board displays tasks; drag-and-drop status changes; filters.

- [ ] **P2-T05** — My Tasks, Team Tasks, All Tasks views
  - Priority: P0 · Depends: P2-T04
  - Accept: Filtered lists by assignee or project.

- [ ] **P2-T06** — Activity history per task and per project
  - Priority: P1 · Depends: P2-T03
  - Accept: Timestamped activity log for audit trails.

- [ ] **P2-T07** — Project visibility and permission enforcement
  - Priority: P0 · Depends: P1-T08
  - Accept: Projects are accessible only to authorized users; private projects hidden.

- [ ] **P2-T08** — Authz integration for projects and tasks
  - Priority: P0 · Depends: P1-T08
  - Accept: Role-based access control per project and task.

## Exit report (fill when all `[x]`)
1. of built2 of works 3 of tested 4 what remains
5 of blockers 6 of docs updated 7 of next phase + first tasks.
