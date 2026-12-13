# Authorization Strategy

All checks are server-side, in `lib/authz`. The UI may hide things for
usability; **hiding UI is never the enforcement**.

## 1. Identity model

A session resolves to `{ userId, orgId, orgRole }` after the org is chosen
(org switcher sets the active org; the session cookie carries it, or it is
read from a stored preference). Every protected route requires a resolved
org context. Users belong to N organizations via `memberships`; within one
org they have exactly one org role, plus optional team roles.

Role ranking (for "can I do X" defaults):
`owner > admin > team_lead > member > guest`.

## 2. Org-role capabilities (defaults)

| Capability | Owner | Admin | TeamLead | Member | Guest |
|---|---|---|---|---|---|
| Org settings, branding | ✅ | ❌ | ❌ | ❌ | ❌ |
| Manage integrations | ✅ | ✅ | ❌ | ❌ | ❌ |
| Invite/remove members | ✅ | ✅ | ❌ | ❌ | ❌ |
| Assign admin role | ✅ | ❌ | ❌ | ❌ | ❌ |
| Manage (all) channels | ✅ | ✅ | team's | own created | shared |
| Create/modify projects | ✅ | ✅ | team's | team's | ❌ |
| Manage events | ✅ | ✅ | team's | any | shared |
| Manage (all) docs | ✅ | ✅ | team's | own/collab | shared |
| Delete org content | ✅ | ✅ | team's | own | ❌ |
| Read org content | ✅ | ✅ | ✅ | ✅ | ❌ |
| Read shared resources | ✅ | ✅ | ✅ | ✅ | ✅ (only) |

Team Lead = member + authority over a specific `teamId`: create/manage that
team's projects, assign that team's tasks, organize that team's meetings.
Enforced by joining the role check to the team membership check:
`authz.isTeamLead(userId, teamId)`.

## 3. Resource-level rules (on top of org role)

- **Private channel**: readable/writable only by `channel_members` ∪ admin ∪
  owner. Public: any org member (guests need an explicit share).
- **Document**: read = visibility scope (org / team / project / private) +
  `sharedWith` list (guests) + collaborators. Write = owner, collaborators,
  or admin/owner. `visibility=private` = owner + explicit `sharedWith` only.
- **Task**: view = org member (or team/project membership where scoped).
  Update status/assign = assignee, creator, project owner/lead, admin, owner.
  Delete = creator, admin, owner.
- **Event**: organize = creator, admin, owner. RSVP = participant. Record
  attendance = organizer/admin/owner. Notes doc access = event access.
- **Team**: manage = team lead of that team, admin, owner.
- **Milestones**: same as their project.

## 4. The two guards

1. `requireOrg()` — route/session must have a membership in the active org
   with `status=active` (or guest). Otherwise 401/403.
2. `assertCan(user, verb, resource)` — verb ∈ {read, create, update, delete,
   assign, rsvp, ...}, resource carries its type + orgId (+ teamId /
   projectId / visibility as needed). Throws `FORBIDDEN` with a stable code.

Both guards run **before** any DB write and **before** returning read data.

## 5. Cross-organization isolation

Every query is built with an `orgId` equality filter (service signature:
`svc.list({ orgId, ... })` — the service itself is called with the session's
orgId, never a client-supplied one). A `FORBIDDEN`/`NOT_FOUND` is returned
for out-of-org ids rather than leaking their shape (no "exists but not yours").

## 6. Audit

Role grants/revokes, membership changes, channel/doc/project deletes and
archives, org settings edits, and integration connections all write
`audit_logs` rows (actor, action, resource, time). See database-schema §2.
