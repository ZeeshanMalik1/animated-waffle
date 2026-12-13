# Phase 4 — Chat & Communication

Status: NOT STARTED.

## Scope
- Channel CRUD + membership + public/private + description + archive.
  Default preset channels are *configurable presets created through the
  same service*, not hardcoded rows: general, announcements, development,
  frontend, backend, design, projects, resources, help.
- DM + group conversations (`conversations`).
- Message persistence + cursor pagination + reply threads.
- Reactions, message edit, message delete, @mentions, basic file
  attachments.
- Unread indicators via `message_reads` (channel + DM level).
- Realtime: `RealtimeProvider` interface — Ably adapter (env-configured)
  **or** documented 30s polling fallback (D-007). Never claim polling is
  realtime.
- Notification creation on mention/assignment.

## Acceptance
- Members cannot read private channels/conversations without access.
- Messages persist; conversation history loads correctly (cursors).
- Message permissions enforced (sender can edit/delete own; admin can
  moderate).
- Unread state works (count + divider + read receipts on DMs).
- Realtime tested when Ably is configured; fallback explicitly documented
  in the UI.
- Security tests: private-channel denial, cross-org message denial.

## Task sketch
P4-T01 channels service + CRUD + membership · P4-T02 conversations (dm/
group) · P4-T03 messages service + cursor pagination + threads ·
P4-T04 reactions/edit/delete/mentions · P4-T05 attachments (Storage
provider) · P4-T06 message_reads + unread UI · P4-T07 RealtimeProvider
(Ably + polling) · P4-T08 notification creation · P4-T09 authz + tests.
