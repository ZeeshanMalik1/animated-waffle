# PRD — Society OS

## 1. Summary

A multi-organization collaboration workspace with five core modules —
Dashboard, Communication, Documents, Calendar/Meetings, Projects/Tasks — unified
by roles, notifications, global search, and cross-module links. MVP release 1
ships all five with a shared application shell.

## 2. Users & roles

| Role | Scope | Key capabilities |
|---|---|---|
| Owner | organization | Everything; settings, integrations, member management, assign admins |
| Admin | organization | Manage members, channels, projects, events, org content |
| Team Lead | team | Manage assigned teams: projects, task assignment, meetings, progress review |
| Member | org content | View permitted content, participate in channels, edit docs, work tasks |
| Guest | resource | Read-only access to explicitly shared resources only |

Rules:
- Roles are **organization-scoped memberships** (owner/admin/member). Team Lead
  is a team-scoped role stored on the team; a user holds org role + team roles.
- Guest is an org membership with role `guest` plus explicit per-resource shares
  (document visibility, channel invites). Guests get no default access.
- Every authorization check is server-side, organization-scoped
  (`orgId` filter on all queries; see `docs/architecture/authorization.md`).

## 3. Modules

### A. Dashboard (workspace overview)
- Greeting; **my tasks** (open, due, overdue); **upcoming meetings**;
  **recent announcements**; **unread messages** count; **active projects**;
  **recent documents**; **society activity** (created projects, completed
  milestones, new docs, meeting decisions — non-invasive); quick actions
  (new task, new doc, new meeting, open channel).
- All content comes from the database for the signed-in member's org. No fake
  stats.

### B. Chat & communication (first-release priority)
**Channels**: create/edit/archive/delete; public + private; description;
membership; history with cursor pagination; timestamps; reply threads;
edit + delete own messages; reactions; @mentions; unread indicators; basic
file attachments. Default seed channels (configurable, not hardcoded):
general, announcements, development, frontend, backend, design, projects,
resources, help.
**DMs**: 1:1 and group conversations; same message capabilities; read status
(best-effort); unread badges.
**Realtime**: Ably when configured; otherwise a documented 30-second polling
fallback with an honest UI note ("live updates off — realtime not configured").
No realtime claims without the service.

### C. Documents & knowledge base (first-release priority)
- Folders (nestable, practical depth), documents, project- and team-linked docs,
  society KB, personal drafts; search; pin; share (authorized members);
  practical version history (snapshot on save, list/restore); creator + last
  editor tracked.
- Editor: TipTap rich text — headings, paragraphs, bold/italic, lists,
  checklists, links, code blocks, quotes, tables. Content stored as structured
  JSON (TipTap document JSON), **not** HTML-only; HTML render for display.
- Permissions enforced server-side on read and write.

### D. Calendar & meetings (first-release priority)
- Month / week / day views; upcoming list.
- Events: categories, start/end (UTC storage, user-TZ display, IANA tz stored
  per event), description, location, meeting URL, participants.
- Meetings (event subtype): invites with accept/decline, attendance record,
  agenda attachment (doc link), meeting notes (doc, linked), project/team
  link, decisions + action items (action items become tasks).
- Reminders: notification on event creation (organizer + participants),
  upcoming-event notification sweep. No external reminder infra in MVP.
- Google Calendar integration is a **future interface only** — not claimed
  functional until implemented with real OAuth + sync.

### E. Projects & tasks (first-release priority)
- Projects: CRUD, archive, description, owner, members, status, priority,
  start/due dates, milestones; project docs & discussions surfaced on the page.
- Tasks: CRUD, multi-assign, due dates, priority (low/med/high/urgent),
  status workflow (Backlog → Todo → In Progress → In Review → Done;
  customizable statuses = later), labels, description, subtasks, comments,
  attachments, activity history. Dependencies: later enhancement.
- Views: list, kanban (drag between statuses), My Tasks, Team Tasks,
  Project Tasks, Overdue, Upcoming.
- Every task: title, owner, status, priority; project association where
  applicable. No orphan tasks without ownership in the UI.

## 4. Cross-cutting

- **Notifications**: in-app center + badges. Types: mention, assignment,
  meeting invite, deadline, announcement, doc share. Read tracking.
- **Global search**: documents, tasks, projects, channels, members, events.
  One endpoint, faceted results.
- **Activity feed**: society-level, meaningful events only.
- **Search + pagination everywhere**: cursor-based for messages, offset ok for
  others at MVP scale, but messages/tasks/feeds use cursors from day one.
- **Timezones**: store UTC; display in the user's configured tz; calendar
  events carry the event's tz.

## 5. Differentiators (post-MVP order, not release blockers)

1. Learning-through-building: task ↔ doc ↔ channel ↔ review linkages;
   "what I learned" notes on completed tasks.
2. Member development profiles: interests, skills (privacy-gated),
   learning goals, contributions history.
3. Project knowledge graph: navigate task ↔ doc ↔ discussion ↔ meeting ↔
   member.
4. Society activity timeline.
5. AI assistant (future): summaries, doc generation, knowledge search —
   permission-respecting, provider-configured, never blocking the MVP.

## 6. Non-goals (release 1)

Video/voice conferencing · Git hosting · complex workflow automation ·
advanced AI agents · enterprise analytics · billing · native mobile apps ·
multi-user real-time collaborative editing · dependency graphs ·
multi-provider sync · marketplace.

## 7. Acceptance (MVP release 1)

All 20 items of `docs/product/mvp-scope.md` work end-to-end against MongoDB,
with the 5 E2E journeys in `docs/product/user-journeys.md` passing.
