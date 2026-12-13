# ADR-003 — User Data Ownership (app users vs auth user table)

- **Status**: accepted
- **Date**: 2026-12-13

## Decision

The app keeps its own `users` collection (society profile: name, avatar,
bio, skills, interests, learning goals, timezone). Better Auth keeps its own
`user` table (identity: email, password hash, session links). The two are
joined **1:1 by email** on read.

## Context

Better Auth's Mongo plugin creates a `user` collection with its own fields.
If we stored society profile data *on* that collection, the domain schema
would be coupled to the auth library's internals (field renames, schema
migrations, or a future auth swap would touch core domain data).

## Alternatives

1. **Profile fields on the Better Auth `user` doc via plugin field
   extension** — rejected: couples domain to auth internals.
2. **Separate `users` collection, join by email (chosen)** — clean
   separation; one `findById` + one lookup per request, negligible cost at
   our scale.

## Consequences

- `authz` and services operate on *our* user; session still comes from
  Better Auth. A thin `getCurrentUser()` merges both (our profile + session
  id + active org/role) into the app user object.
- Email remains the unique join key and must stay unique in both
  collections (Better Auth enforces it; we index it too).
- Deleting an account = remove our `users` row + Better Auth user +
  memberships (Phase 7 `account.purge()`).
