# User Journeys

Five MVP journeys. Each is an end-to-end flow tested by Playwright
(see `docs/development/testing-strategy.md`).

## J1 — New member onboarding
```
Register (email/password) → sign in → create or join organization
→ see dashboard (empty states guide them) → open a channel →
→ read announcements → open onboarding doc → view projects.
```
Key states: empty dashboard must be welcoming, not broken-looking.

## J2 — Project creation → execution
```
Owner/Admin creates project → adds members → creates task in project →
assigns to member → member sees it in "My Tasks" → moves status on kanban →
task activity records who/when → project page shows progress.
```

## J3 — Collaboration
```
Member opens channel → sends message → another member replies in thread →
first member mentions @Sara in the channel → Sara gets a notification →
Sara opens it from the notification center → message context intact.
```

## J4 — Documentation
```
Member creates folder → creates document in folder → edits rich content
(headings, code block, checklist) → saves → refreshes (content survives) →
links the doc to a project → project page lists it → searches for it later
by title.
```

## J5 — Meeting
```
Organizer creates event/meeting → invites members → member accepts →
event shows in all participants' calendars with correct timezone →
meeting has a notes doc attached → decisions recorded → one decision
becomes an action-item task assigned to a member.
```

## Journey-level invariants

- Authorization: at every step, a non-member/guest of the org cannot follow
  the same path (tested in security suite).
- Timezone: J5 verified in at least two IANA timezones.
- Persistence: every artifact created in a journey survives a full server
  restart (integration tests hit the real DB layer, not in-memory mocks).
