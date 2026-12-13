# Database Schema — Society OS (MongoDB + Mongoose)

Design principle: **separate collections for entities with independent
lifecycle, permissions, or query patterns**; embed only when the child has no
identity outside the parent. Every organization-owned collection carries
`orgId` and a compound index leading with `orgId`.

## 1. ER diagram

```mermaid
erDiagram
    users ||--o{ memberships : "has"
    organizations ||--o{ memberships : "has"
    organizations ||--o{ teams : "has"
    organizations ||--o{ projects : "has"
    organizations ||--o{ channels : "has"
    organizations ||--o{ conversations : "has"
    organizations ||--o{ messages : "has"
    organizations ||--o{ folders : "has"
    organizations ||--o{ documents : "has"
    organizations ||--o{ events : "has"
    organizations ||--o{ notifications : "has"
    organizations ||--o{ integrations : "has"
    organizations ||--o{ auditLogs : "has"

    users ||--o{ users : "friend/invite (none in MVP)"
    teams ||--o{ team_members : "has"
    projects ||--o{ tasks : "has"
    projects ||--o{ milestones : "has"
    channels ||--o{ channel_members : "has"
    conversations ||--o{ conversation_members : "has"
    messages }o--|| channels : "in"
    messages }o--|| conversations : "in"
    messages ||--o{ messages : "thread (parentMessageId)"
    documents ||--o{ document_versions : "has"
    folders ||--o{ documents : "contains"
    events ||--o{ event_participants : "has"
    users ||--o{ comments : "authors"
    projects }o--o| documents : "docs linked"
    projects }o--o| events : "meetings linked"
```

> Notes: many-to-many relationships are split collections (`channel_members`,
> `team_members`, `event_participants`, `conversation_members`) — decided over
> embedded ID arrays because membership needs its own fields (role-in-channel
> later, RSVP state), independent querying ("who is in channel X"), and
> avoids document size limits. Tasks stay lightweight: `assigneeIds` embedded
> (bounded, <25 people, no per-assignee state) — see §8 rules.

## 2. Collections & fields

### users
`_id, name, email (unique, lowercased), passwordHash (better-auth managed),
avatarUrl, bio, timezone (IANA, default "UTC" — set on profile), interests[
string], learningGoals[string], createdAt, updatedAt`
Index: `email` unique. *(Better Auth stores its own user/session tables; the
app `users` collection is the society profile joined 1:1 by email. Decision:
ADR-003.)*

### organizations
`_id, name, slug (unique), description, logoUrl, branding { accentColor,
fontFamily? }, ownerId, settings { } , createdAt, updatedAt`
Index: `slug` unique.

### memberships
`_id, orgId, userId, role (owner|admin|member|guest), status
(active|invited|left), invitedBy?, joinedAt?, createdAt, updatedAt`
Index: `{ orgId, userId }` **unique compound**; `{ userId, status }` for
"my orgs" queries.

### teams
`_id, orgId, name, description, leaderId (user), createdAt, updatedAt`
Index: `{ orgId, name }`.

### team_members
`_id, orgId, teamId, userId, role (lead|member), createdAt`
Index: `{ teamId, userId }` unique; `{ orgId, userId }` for "teams I'm in".

### projects
`_id, orgId, teamId?, name, slug, description, ownerId, memberIds[user],
status (active|paused|done|archived), priority (low|medium|high),
startDate?, dueDate?, archivedAt?, createdAt, updatedAt`
Index: `{ orgId, status }`; `{ orgId, ownerId }`; `{ orgId, teamId }`.

### milestones
`_id, orgId, projectId, title, dueDate, status (open|done|missed)`
Index: `{ projectId, status }`. (Own collection: independent of task workflow,
queried for dashboard "upcoming deadlines".)

### tasks
`_id, orgId, projectId?, teamId?, title, description, status
(backlog|todo|in_progress|in_review|done), priority (low|medium|high|urgent),
assigneeIds[user], creatorId, labels[string], dueDate?, position
(number, for kanban ordering), parentId?, subtasks[{ _id, title, done }],
attachmentIds[str], createdAt, updatedAt, deletedAt?`
Indexes: `{ orgId, status }`; `{ orgId, projectId, status }`;
`{ orgId, assigneeIds }`; `{ orgId, dueDate }`; `{ orgId, labels }`.
`position`: fractional ordering, reindex occasionally — cheaper than array
reorder.

### task_activity
`_id, orgId, taskId, actorId, action (created|status|assign|...), from?,
to?, note?, createdAt`
Index: `{ taskId }`. (Comments are the generic `comments` collection,
`resourceType='task'`.)

### channels
`_id, orgId, name, slug, description, type (public|private), creatorId,
archivedAt?, createdAt, updatedAt`
Indexes: `{ orgId, slug }` unique; `{ orgId, archivedAt }`.

### channel_members
`_id, orgId, channelId, userId, createdAt`
Index: `{ channelId, userId }` unique; `{ orgId, userId }` for "my channels".

### conversations
`_id, orgId, type (dm|group), participantIds[user], title? (group),
createdAt, updatedAt`
Index: `{ orgId, type }`; `{ orgId, participantIds }` (array query for "my
convos").

### messages
`_id, orgId, channelId?, conversationId?, senderId, content (string,
plain text with mention markers), attachments[{ id, name, url, mime, size }],
mentions[user], parentId? (thread root), reactions[{ emoji, userIds[] }],
editedAt?, deletedAt?, replyCount, createdAt`
Indexes: `{ orgId, channelId, createdAt desc }`; `{ orgId, conversationId,
createdAt desc }`; `{ parentId }`; `{ orgId, mentions }` (mention lookups);
TTL: none (retention policy in operations/backup-recovery.md).
Cursor pagination: `createdAt + _id` descending.

### message_reads (unread indicators)
`_id, orgId, channelId?, conversationId?, userId, lastReadMessageId,
updatedAt`
Indexes: **partial unique** `{ userId, orgId, channelId }` where
`channelId != null`; **partial unique** `{ userId, orgId, conversationId }`
where `conversationId != null`. A document carries exactly one of
`channelId` / `conversationId`, so the two partials coexist. Unread count =
`messages.count({ channelId, _id > lastRead })` (fast with the messages
index). DMs get read receipts from the same collection.

### folders
`_id, orgId, parentFolderId?, name, ownerId, visibility
(org|team|project|private), teamId?, projectId?, createdAt, updatedAt`
Index: `{ orgId, parentFolderId }`; `{ orgId, projectId }`; `{ orgId, teamId }`.

### documents
`_id, orgId, folderId?, projectId?, teamId?, title, content (TipTap JSON),
contentFormat ('tiptap-json' | 'markdown' — markdown import/export is a
stretch), ownerId, lastEditorId, visibility (org|team|project|private),
sharedWith[user] (guest-level shares), pinned, version (int, increments),
archivedAt?, createdAt, updatedAt`
Indexes: `{ orgId, folderId }`; `{ orgId, projectId }`; `{ orgId, pinned }`;
`{ orgId, visibility }`. Search: text index on `title + content` (Phase 3,
`{ orgId, textIndex }` scoped).

### document_versions
`_id, orgId, documentId, version, snapshot (content), editorId, note?,
createdAt`
Index: `{ documentId, version desc }`. MVP: snapshot every N-th save + on
explicit "save version"; capped retention 30 versions (drop oldest).

### events
`_id, orgId, title, description, type (event|meeting|milestone|deadline),
startAt (UTC), endAt (UTC), timezone (IANA, the organizer's context),
location, meetingUrl?, organizerId, projectId?, teamId?,
agendaDocumentId?, notesDocumentId?, decisions[{ text, at }],
actionItems[{ text, taskId?, assigneeId? }], createdAt, updatedAt`
Indexes: `{ orgId, startAt }`; `{ orgId, type, startAt }`;
`{ orgId, projectId }`.

### event_participants
`_id, orgId, eventId, userId, response (pending|accepted|declined),
attendance (present|absent|null), respondedAt?, createdAt`
Index: `{ eventId, userId }` unique; `{ orgId, userId, response }`.

### comments
`_id, orgId, resourceType (task|document|event|project), resourceId,
authorId, content, parentCommentId?, createdAt, updatedAt`
Index: `{ resourceType, resourceId, createdAt }`; `{ orgId, authorId }`.

### notifications
`_id, orgId, recipientId, type (mention|assignment|invite|deadline|
announcement|share|meeting_reminder), title, body?, resourceType,
resourceId, readAt?, createdAt`
Indexes: `{ orgId, recipientId, readAt, createdAt desc }` (unread first);
`{ resourceType, resourceId }` (dedupe on create). Retention: auto-archive
read > 90d (Phase 7 job).

### integrations
`_id, orgId, provider (github|gcal|email|storage|realtime|ai), status
(disabled|connected|error), config { public, provider-specific },
encryptedCredentials (server-side encrypted blob — AES-256-GCM with a
server-only key), createdBy, lastUsedAt?, createdAt, updatedAt`
Index: `{ orgId, provider }`.

### audit_logs
`_id, orgId, actorId, action, resourceType, resourceId, metadata?,
createdAt`
Index: `{ orgId, createdAt desc }`; `{ resourceType, resourceId }`.
Immutable (no updates; only inserts + retention prune in operations docs).

## 3. Indexes summary

All indexes above are declared in `lib/db/models` (schema options), not via
manual `ensureIndexes` at runtime, so they are part of the code and reviewed
with it. The Atlas cluster gets any cloud-side extras (text search)
documented here when added.

## 4. Relationship rules

- All refs are ObjectId strings, `ref`-typed in Mongoose, validated on write
  (`mongoose.validate` + explicit existence checks where a missing ref would
  corrupt UX, e.g. task assignee).
- **Cross-org leakage prevention**: no service method accepts a ref it didn't
  scope-check; the `authz.assertSameOrg(resource.orgId, session.orgId)`
  pattern is mandatory on every read/update/delete.
- Deleting an org cascades: memberships, channels, messages, docs, tasks,
  events, notifications, audit (Phase 7 implements `orgs.purge()`).

## 5. Seeding

`npm run db:seed` (dev only, refuses in production env): creates one society
org ("Sample Society"), 5 users across roles, seed channels (the 9 defaults
as *configurable presets* created via the same service that creates user
channels — not hardcoded rows), a team, 2 projects with tasks, a folder + 2
docs, 2 events with participants, sample notifications. Idempotent via
upsert on slugs/emails.

## 6. Transactions

Used (Atlas replica set required) for: membership role change + audit log;
project archive (+task status freeze optional); meeting → action items
(event + tasks + notifications); org purge. Everything else is
single-collection or tolerates eventual consistency (notifications,
activity).

## 7. Data rules (from spec)

ObjectId refs · indexes from query patterns · orgId on owned data ·
cross-org prevention · ref validation · cursor pagination for
messages/tasks/activity · no unbounded arrays (subtasks ≤ 50, reactions
emoji ≤ 30 distinct, decisions ≤ 50; enforced by validators) · transactions
where atomicity matters · no plaintext secrets · retention documented
(operations/backup-recovery.md) · all indexes in this doc · seed scripts.

## 8. Deliberate deviations / open questions

- **users vs Better Auth's user table**: we keep our own `users` profile
  collection and join by email (ADR-003) — keeps society data portable and
  avoids coupling the domain schema to the auth lib's internal shape.
- **Milestones as their own collection** (not tasks with a flag): dashboard
  deadline queries and project "milestones" UI need independent lifecycle.
- **message_reads collection** added (not in spec's collection list) because
  "unread indicators" at channel *and* conversation level, plus DM read
  status, need a normalized store; embedding in user docs would break at
  channel count.
