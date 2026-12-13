# Navigation & Information Architecture

Global shell (all org pages):
- **Top bar**: org switcher (left), global search (center, ⌘K command
  palette), notifications bell with unread dot, profile menu (right).
- **Sidebar** (left, collapsible, sections per spec):
  - *Workspace*: Overview (dashboard), Inbox, Activity
  - *Communication*: Channels (list + "+ new"), Direct Messages (list + "new")
  - *Work*: Projects, My Tasks, All Tasks
  - *Knowledge*: Documents, Knowledge Base
  - *Schedule*: Calendar, Meetings
  - *Administration*: Members, Teams, Settings — **rendered only for
    owner/admin** (and Team pages for team leads over their teams).
- **Right panel**: contextual (task detail, document outline, event
  detail). Closes on mobile into a drawer.

## URL map (App Router)

```
/login /register /forgot-password /reset-password
/onboarding                 (first-run: create org or accept invite)
/(org)/                     ← all org pages under this route group, [orgSlug] resolved via session
/(org)/overview
/(org)/inbox   /(org)/activity
/(org)/channels        /(org)/channels/[id]
/(org)/dms            /(org)/dms/[id]
/(org)/projects        /(org)/projects/[id]
/(org)/tasks           /(org)/tasks/my   /(org)/tasks/[id]
/(org)/docs            /(org)/docs/[id]   /(org)/docs/new
/(org)/kb
/(org)/calendar        /(org)/events/[id]
/(org)/meetings        (meetings = calendar filtered by type + RSVP panel)
/(org)/members         /(org)/teams       /(org)/settings
/api/**                 (route handlers, per api-design.md)
```

## Rules

- One canonical page per resource type; "Meetings" is a filtered calendar
  view, not a parallel event system (single source of truth: `events`).
- "My Tasks" / "Team Tasks" / "Overdue" / "Upcoming" are **views** of the
  same tasks collection (query presets), not separate routes except `/tasks/my`
  which is a named preset.
- Deep-linking: every resource page accepts its id and is shareable; the
  share link respects authorization (guest gets 403 unless shared).
- Breadcrumbs inside project pages: Project → Tasks / Docs / Meetings / Activity.
