# src/modules/suggestions

## Overview
Edits proposed on a file (old string, new string, reason) that the person accepts or rejects; the file does not change until acceptance.

## Interface
- [server.ts:suggestions] `ServerModule` id `suggestions`, migrations `src/modules/suggestions/migrations`, table `suggestions_items`.
- [server.ts:routes] `GET /api/suggestions?path&status`, `GET /api/suggestions/counts`, `POST /api/files/:id/suggestions`, `POST /api/suggestions/accept`, `POST /api/suggestions/reject`.
- [server.ts:tools] MCP `suggest`, `list_suggestions`, `accept_suggestions`, `reject_suggestions`.
- [service.ts] `Status`, `Suggestion`, `Proposal`, `Acceptance`, `MAX_PROPOSALS=100`, `createSuggestions(sql, items, files)` returning `{suggest, list, accept, reject, counts}`.
- [diff.ts] `locate`, `inContext`, `tokens`, `wordDiff`, `Piece`, `PieceKind`, `InContext`.
- [web.tsx:suggestions] tab `{id:'suggestions', order:20}` (not on media files) and a Suggestions page.

## Invariants
- [service.ts:suggest] not on media files; 1 to 100 proposals; `old_string` non-empty and found exactly once; `new_string` differs; reason at most 2000 characters; all or none inserted.
- [service.ts:shape] `stale` is computed on read: pending and `old_string` no longer found exactly once.
- [service.ts:accept] per file, in id order over the running result; unlocatable ones stay pending as stale; one write per file with `ifRevision`.
- [migrations/0001_suggestions.sql] status in pending, accepted, rejected; author 1 to 200 characters; `old_string <> new_string`.
- [diff.ts:wordDiff] past 250000 token pairs falls back to one remove plus one add; context is 240 characters per side.

## Side Effects
- [service.ts:suggest] `INSERT` into `suggestions_items`.
- [service.ts:accept] `files.update` with the new content, then status `accepted` and `resolved_at`; [service.ts:reject] status `rejected`.

## Verification
- Run: `bun test src/modules/suggestions`
