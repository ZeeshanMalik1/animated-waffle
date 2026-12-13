# MVP Scope — Release 1

Build-and-ship order. A module is "done" when its rows are verified, not when
its screens exist.

## In scope (20 items)

| # | Item | Module | Notes |
|---|---|---|---|
| 1 | Email/password authentication | Auth | register, login, logout, password recovery |
| 2 | Secure sessions | Auth | server-side, httpOnly, SameSite=Lax |
| 3 | User profiles | Auth/Users | name, email, avatar, bio; editable by self |
| 4 | Organization creation | Orgs | create on signup; slug; owner |
| 5 | Organization membership | Orgs | invite + accept; roles owner/admin/member/guest |
| 6 | Role-based access control | AuthZ | org + resource level, server-enforced |
| 7 | Main dashboard | Dashboard | real data only, per-member personalized |
| 8 | Channels | Chat | public/private, CRUD, membership, seed defaults |
| 9 | Direct messages | Chat | 1:1 + groups |
| 10 | Persistent chat messages | Chat | threads, edit, delete, reactions, mentions, attachments, cursor pagination, unread |
| 11 | Documents + folders | Docs | nested folders, project/team links, pin, share |
| 12 | Rich-text document editing | Docs | TipTap; structured JSON storage; version snapshots |
| 13 | Projects | Projects | CRUD, archive, owner, members, status, priority, dates, milestones |
| 14 | Tasks | Tasks | CRUD, multi-assign, due, priority, labels, subtasks, comments, attachments, activity |
| 15 | Kanban board | Tasks | 5-status default workflow, drag between columns |
| 16 | Calendar | Calendar | month/week/day views; event CRUD; categories; tz-aware |
| 17 | Meetings | Calendar | invites + RSVP, attendance, agenda, notes doc, project link, action items → tasks |
| 18 | Notifications | Cross | in-app center; mention/assign/invite/deadline/announcement types |
| 19 | Search | Cross | docs, tasks, projects, channels, members, events |
| 20 | Responsive design + basic admin settings | Cross | every major page mobile-responsive; org settings (name/logo/branding) |

## Realtime

Realtime chat is an optional enhancement inside items 8–10: with Ably
configured → live; without → documented 30s polling fallback (honest UI).
The fallback **is** part of the MVP; Ably is not required for release.

## Explicitly out of release 1

Video/voice calling · Git hosting / GitHub replacement · workflow automation ·
advanced AI · enterprise analytics · billing · native mobile apps ·
multi-user live co-editing of docs · dependency graphs · multi-provider sync
(Google Calendar etc. — interface only) · public marketplace.

## Stretch (post-release, documented seams)

Learning-through-building flows, development profiles, project knowledge
graph, society activity timeline enhancements, AI assistant (provider-
configured, permission-aware), Google Calendar + GitHub + email integrations
turned live.
