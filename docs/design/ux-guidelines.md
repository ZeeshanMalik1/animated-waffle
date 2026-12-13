# UX Guidelines

## Beginner-first rules

1. **Name the blank page.** Every empty list says what it is and the one
   next action ("No channels yet — create the first one").
2. **One primary action per screen.** The most important CTA is visually
   the only filled button.
3. **Progressive disclosure.** Create-task form shows title + assignee +
   status by default; "More options" (priority, due, labels, description,
   subtasks, attachments) expands. Expert users see the same fields, later.
4. **Explain, don't warn.** Destructive actions get a confirm modal that
   says *what will happen and whether it's reversible* — not "Are you
   sure?".
5. **Mentor seams.** In task detail, a "needs help" toggle posts a
   structured request to the project's channel + notifies the project owner.
   This is how learning-through-building is wired (post-MVP feature, the
   seam exists in Phase 2 task schema via comments/activity).

## Consistency

- Verbs in buttons: "Create", "Save", "Send", "Move to…". No "Submit"
  except on auth forms.
- One toast style (bottom-right, 4s auto-dismiss, "Undo" action when the
  mutation is reversible).
- Kanban status order is fixed: Backlog → Todo → In Progress → In Review →
  Done. Custom statuses are a later feature and must preserve this default.
- Dates: relative for <7d ("2d ago"), absolute otherwise; meeting times
  show the event's timezone label.

## Communication UX

- Message input: Enter sends, Shift+Enter newline, `@` opens the mention
  picker (top-5 + "all in channel"), `/` opens channel commands (later).
- Threads open in the right panel on desktop, full view on mobile.
- Unread badges: count on channel/DM rows; a hard divider in the message
  list separating read/unread.
- "Live updates off" banner (polling fallback) dismissible, reappears
  per session.

## Document UX

- Editor autosaves (debounced 2s) with a subtle "Saving… / Saved" status;
  Ctrl/Cmd+S also saves. Version snapshots on manual "Save version".
- Doc view has a right-side outline (from headings).
- A doc linked to a project appears on the project page's Documents tab
  (single source of truth: `documents.projectId`).

## Calendar / meeting UX

- Creating a meeting: default duration 30m, timezone pre-filled from user
  profile, participants picker (org members), optional project link.
- RSVP states visible on the organizer's view; participants see their own
  state + a one-tap change.
- After a meeting, organizer can "record attendance" (toggle per
  participant) and open the notes doc directly.

## Search UX

- ⌘K opens the palette; results grouped by type; Enter on a group jumps to
  its listing page with the query applied. No full-text magic in MVP —
  title/prefix matching is fine and honest.

## Accessibility quick list

Skip link · keyboard nav for sidebar + kanban (arrows + Enter to open) ·
visible focus · screen-reader labels on icon-only buttons · reduced-motion
respects `prefers-reduced-motion` (kanban moves don't animate).
