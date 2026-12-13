# Phase 3 — Documents & Knowledge Base

Status: NOT STARTED.

## Scope
- Folder tree (practical nesting) + document CRUD + rename.
- TipTap editor: headings, paragraphs, bold/italic, lists, checklists,
  links, code blocks, quotes, tables.
- Structured JSON content storage (D-006); HTML render-only.
- Search (title + content), pin, share (`sharedWith`), project/team links.
- Version history: snapshot on save + explicit "save version"; list/restore;
  cap 30 per doc.
- Permission enforcement (server-side), creator + last editor tracked.
- Knowledge bases: society / team / project / personal drafts via
  `visibility` scope.

## Acceptance
- Documents persist; edits allowed only for authorized users.
- Private docs inaccessible to unauthorized members/guests.
- Project docs discoverable from their project page (single source of truth:
  `documents.projectId`).
- Editor content survives a full refresh + server restart.
- Unit + integration tests for create/edit/delete/versions/permissions;
  security tests for private-doc access.

## Task sketch
P3-T01 folders service · P3-T02 documents service + CRUD · P3-T03 TipTap
editor (save/load TipTap JSON) · P3-T04 versions (snapshot+restore) ·
P3-T05 search · P3-T06 pin/share/visibility · P3-T07 project/team doc tabs ·
P3-T08 authz + tests.
