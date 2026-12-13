# Decisions Log (append-only)

> Format: date · decision · context · alternatives · reason · consequences.
> Do not edit past entries; add new ones below (newest at bottom).

---

## 2026-12-13 · D-001 · Repository-local git at project root
- **Context**: `/home/kinz/mine/Project` was already a git repo (untracked,
  no commits) shared across ~30 unrelated projects. Building Society OS
  inside it would pollute a shared repo.
- **Alternatives**: commit into the parent repo; use a subdir with its own
  `.git` and rely on git's nested-repo detection.
- **Decision**: `git init` a **new, project-local** repo at
  `/home/kinz/mine/Project/society/.git`.
- **Consequences**: Society OS is self-contained; the parent directory's
  `society/` entry becomes a nested repo (git will treat it as a gitlink or
  ignore it). No cross-project commits.

## 2026-12-13 · D-002 · Tech stack freeze (see ADR-001)
- **Context**: master spec mandated a specific stack; several items were
  "evaluate before choosing" (auth, realtime, editor, testing).
- **Decision**:
  - Auth → **Better Auth** (not Auth.js): native Mongo + org plugin.
  - Documents editor → **TipTap**: structured JSON storage, maintained.
  - Realtime → **Ably (optional) + 30s polling fallback**: honest, no fake
    realtime claims.
  - Testing → **Vitest** (unit/integration) + **Playwright** (e2e).
  - Kanban DnD → **defer** (native HTML5 first; dnd-kit only if UX demands).
- **Consequences**: package.json will install these; ADR-002/003 record
  the auth detail. Any later change is a new decision entry, not a silent
  edit.

## 2026-12-13 · D-003 · M2M split collections over embedded arrays
- **Context**: channels↔users, events↔participants, teams↔members,
  conversations↔participants.
- **Alternatives**: embed `memberIds: [ObjectId]` arrays on the parent.
- **Decision**: split collections (`channel_members`, `event_participants`,
  `team_members`, `conversation` keeps `participantIds` since it's bounded
  and has no per-participant state). Tasks keep embedded `assigneeIds`
  (bounded, no per-assignee state in MVP).
- **Reason**: membership needs its own fields + independent queries
  ("who is in channel X", "my events") and avoids document-size pressure.
- **Consequences**: more collections/joins; must keep org-scoped indexes on
  each.

## 2026-12-13 · D-004 · `message_reads` collection for unread
- **Context**: spec asks for unread indicators at channel + DM level plus
  read status.
- **Alternatives**: embed `lastRead` per channel on the user document.
- **Decision**: normalized `message_reads` collection, unique
  `(userId, orgId, channelId)`.
- **Reason**: user doc would grow unbounded with channels/conversations;
  unread count becomes an indexed `count` query.

## 2026-12-13 · D-005 · Milestones = own collection
- **Context**: dashboard "upcoming deadlines" + project milestones UI.
- **Alternatives**: a task with a special status/label.
- **Decision**: separate `milestones` collection.
- **Reason**: independent lifecycle from task workflow; clean
  dashboard-deadline query; not tied to a task's status machine.

## 2026-12-13 · D-006 · Documents stored as TipTap JSON, HTML render-only
- **Context**: spec forbids "arbitrary HTML as the only representation".
- **Decision**: `documents.content` = TipTap JSON; HTML is derived on
  render/export.
- **Consequences**: editor state round-trips losslessly; search indexes the
  JSON text; export to Markdown/HTML available later.

## 2026-12-13 · D-007 · Polling fallback is part of MVP, Ably is optional
- **Context**: realtime infra may not be configured for the first deploy.
- **Decision**: ship 30s polling with an honest "live updates off" note;
  Ably activates when env is set. Same `RealtimeProvider` interface.
- **Consequences**: release does not depend on an external realtime service;
  we never claim polling is realtime.
