# Product Vision — Society OS

## One-paragraph vision

Society OS is a single connected workspace where a student software engineering
society can do all of its collective work: talk (channels, DMs), write (documents,
knowledge base), build (projects, tasks, kanban), and meet (calendar, meetings,
notes) — with every artifact cross-linked so a discussion about an issue, the
document that explains it, and the meeting that decided it all live in one place.

## Problem

The society currently runs on scattered tools: Discord/WhatsApp for talk,
Notion for docs, Trello/Linear for tasks, Google Meet + calendar for meetings.
Beginner members lose work in the hand-offs between tools. There is no shared
memory: decisions, learning, and accountability live in chat history and
disappear. The society wants one tool that is *their* tool.

## Product thesis

For a small group (<10 people, mixed skill levels, some remote), **connection and
clarity beat features**. A task that links to the right document and channel is
worth more than ten dashboards. The product must feel like one workspace, not
four apps bolted together in a sidebar.

## What "success" looks like

1. **Onboarding**: a new member can register, join the society, and within 10
   minutes see their tasks, channels, and docs without help.
2. **The loop works**: member opens a project → sees tasks → discusses in the
   project channel → attaches a doc → schedules a meeting → records the outcome.
   Each step is one click from the previous.
3. **Memory works**: 6 months later, the society can find the decision behind a
   piece of code, in the meeting notes, in minutes.
4. **Beginner-friendly**: nothing requires prior expertise in the tool; concepts
   mirror familiar ones (channels, boards, calendars).

## Principles (from the master spec, binding for every decision)

1. Simplicity over unnecessary complexity.
2. Collaboration over individual competition.
3. Real functionality over decorative UI.
4. Reusable architecture over duplicated code.
5. Clear ownership and accountability.
6. Beginner-friendly UX.
7. Security and permissions by design (server-enforced, always).
8. Mobile responsiveness (every major page).
9. Accessible, consistent interfaces.
10. Incremental development with working releases.

## Anti-goals (explicitly out, for now)

- Not a social network: no feeds, likes, or follower mechanics beyond tasteful
  activity. No surveillance-style productivity monitoring.
- Not a Notion clone: MVP document editing is a rich-text editor with sensible
  blocks, not a full block editor with infinite nesting.
- Not a Git hosting service. GitHub is an integration, not a replacement.
- No video/voice calling in MVP. Meetings get links, not conferencing rooms.
- No AI features in release 1; architecture leaves a clean seam for them.
- No enterprise analytics, billing, or marketplace.

## Branding

The product name, logo, and colors are **configurable per organization** (stored
on the organization document: name, slug, logo, settings). "Society OS" is the
temporary platform name. The UI reads from org settings, never hardcoded.

## Target audience

- **Now**: one student software engineering society, <10 active members, mostly
  beginners, working on real software, some remote.
- **Later (architecture-ready, not built)**: other university societies,
  technical communities, small dev teams and startups. Multi-organization
  support in the data model from day one.
