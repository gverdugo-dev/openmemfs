# src/modules/links

## Overview
Ordered, named relations from one file to others (a post to its images), stored by file id in `metadata.links`. No tables of its own.

## Interface
- [server.ts:links] `ServerModule` id `links`; routes `GET /api/files/:id/links`, `PUT /api/files/:id/links/:rel`, `GET /api/files/:id/backlinks`; MCP `list_links`, `set_links`, `list_backlinks`.
- [service.ts] `MAX_LINKS=50`, `Target`, `Backlink`, `linksOf(metadata)`, `createLinks(files)` returning `{of, set, backlinks}`, type `Links`.
- [web.tsx:links] `WebModule` id `links`, tab `{id:'links', label:'Links', order:40}`.

## Invariants
- [service.ts:REL] a relation matches `^[a-z0-9]+(-[a-z0-9]+)*$`, at most 64 characters.
- [service.ts:set] at most 50 paths; each target exists and is reachable; no self link; ids deduplicated; an empty list deletes the relation, an empty map deletes `metadata.links`.
- [service.ts:createLinks] links are by id, so they follow moves; unreachable or trashed targets are left out on read.

## Side Effects
- [service.ts:set] `files.update` of the metadata with `ifRevision`, so it is versioned by history.

## Verification
- Run: `bun test src/modules/links`
