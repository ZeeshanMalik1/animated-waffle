# Phase 5 — Calendar & Meetings

Status: NOT STARTED.

## Scope
- Calendar views: month / week / day + upcoming list.
- Event CRUD + categories + start/end (UTC storage) + timezone (IANA per
  event + per user) + location + description + meeting URL.
- Meetings (event subtype): invite members, accept/decline RSVP,
  attendance record, agenda (doc link), meeting notes (linked doc),
  link to project/team, record decisions + action items (→ tasks).
- Reminders: notification on event creation (organizer + participants),
  upcoming-event sweep.
- Google Calendar integration **interface only** (not claimed live).

## Acceptance
- Events persist; participants can RSVP; timezone displays correctly
  (verify in ≥2 IANA timezones).
- Events link to projects; project page surfaces its meetings.
- Meeting notes doc accessible only to authorized members.
- Security tests: uninvited user cannot RSVP or read notes.

## Task sketch
P5-T01 events service + CRUD · P5-T02 calendar views (month/week/day/
upcoming) · P5-T03 event_participants + RSVP · P5-T04 meetings (agenda,
notes doc, decisions, action items→tasks) · P5-T05 timezone handling +
display · P5-T06 reminders/notifications · P5-T07 GCal interface (not
live) · P5-T08 authz + tests.
