# src/server/services

## Overview
The domain layer over Postgres: files, folders, tags, categories and the organisation file. Routes, MCP tools and modules all call these services; nothing else writes the core tables.

## Interface
- [index.ts:createServices(sql, hooks, tables)] returns `{files, organisation, folders, tags, categories}`; type `Services`; re-exports the service types and `SEARCH_IN`.
- [files.ts:createFiles] `search`, `get`, `getByPath`, `find`, `lines`, `write`, `append`, `create`, `update`, `edit`, `moveFolder`, `setCategory`, `remove`, `trash`, `restore`, `emptyTrash`; [files.ts:trashFolder] trashes a folder inside the caller's transaction. Constants `SEARCH_IN`, `ORGANISATION_PATH='/organisation.md'`, `MAX_CONTENT_BYTES` (1 MiB), `MAX_METADATA_BYTES` (64 KiB).
- [folders.ts:createFolders] `list(hiding?)`, `tree(raw?, depth?, {includeHidden})`, `contents(raw?, {withMetadata, includeHidden})`, `create`, `remove(raw, {recursive})`.
- [tags.ts:createTags] `list` (with `hidden`), `create(name, color?, hidden?)`, `update(name, {name, color, hidden})`, `get`, `remove`, `tagFile`, `untagFile`, `ofFolder`, `tagFolder`, `untagFolder`; [tags.ts:checkFolder].
- [categories.ts:createCategories] `list`, `get`, `create`, `update`, `remove`.
- [organisation.ts:createOrganisation] `get()` returns `{path, content, revision, now, seeded}`; [organisation-template.ts:ORGANISATION_TEMPLATE] OKF-frontmatter template with a `{{now}}` placeholder.
- [shared.ts] `checkId`, `checkName`, `MAX_NAME_LENGTH=64`, `COLORS`, `checkColor`, `colorFor`, `likePattern`, `isUniqueViolation`, `lockStructure`, `dropOrphanFolderTags`, `reachable`, `unhidden`, `Hiding`.

## Invariants
- [shared.ts:checkId] a non-UUID id is `not_found`, not `invalid`. [shared.ts:reachable] every file query filters by `caller().reach`.
- [shared.ts:unhidden] a file is hidden by a hidden tag on it or on a folder above it, and a created folder by one on it or above it; never by a tag on `within` (the folder asked for) or above it, nor by a tag in `shown` (filtered by), nor with `includeHidden`. [files.ts:search] and [folders.ts:list|tree|contents] apply it; `get`, `getByPath` and writes do not. Internal callers that must see everything (history `reached`, links `backlinks`) pass `includeHidden: true`.
- [shared.ts:colorFor] the default colour is a hash of the lowercased name and never `COLORS[0]`. [shared.ts:likePattern] search text is literal.
- [files.ts:checkContent|checkSize|checkMetadata] content is a string with no NUL, within `MAX_CONTENT_BYTES` or a module `contentLimit`; metadata is a non-array object within 64 KiB.
- [files.ts:checkNoClash] a name cannot be both a file and a folder.
- [files.ts:write] `ifAbsent` and `ifRevision` are exclusive; [files.ts:append] retries up to 3 times on `stale` or `conflict`; [files.ts:edit] `oldString` appears exactly once unless `replaceAll`.
- [files.ts:search] limit 1 to 1000; every tag must match on the file or a folder above it; a category also matches its subcategories; ordered by `path collate "C"`.
- [files.ts:moveFolder] cannot move a folder inside itself; destination must be free. [files.ts:trashFolder] the root cannot be deleted.
- [files.ts:setCategory] does not change the revision. Every live-file query includes `deleted_at is null`.
- [tags.ts:checkFolder] the root cannot carry tags; tag names are unique ignoring case. [categories.ts:create] two levels only.
- [folders.ts:remove] without `recursive`, a folder with live files is `conflict`.
- [organisation.ts:get] everyone reads `/organisation.md` regardless of reach.

## Side Effects
- [shared.ts:lockStructure] `pg_advisory_xact_lock(4206573354)` serialises create, rename and move.
- [files.ts:create|update|moveFolder|restore] transactions with `SELECT ... FOR UPDATE`, revision `+1`, and `hooks.afterWrite` inside the same transaction (the history module versions there).
- [files.ts:remove] soft delete (`deleted_at = now()`); [files.ts:emptyTrash] hard delete of trashed rows.
- [shared.ts:dropOrphanFolderTags] deletes `folder_tags` rows whose folder no longer exists.
- [organisation.ts:read] creates `/organisation.md` from the template when missing.
- Tables: `files`, `folders`, `tags`, `file_tags`, `folder_tags`, `categories`.

## Verification
- Run: `bun run check`
