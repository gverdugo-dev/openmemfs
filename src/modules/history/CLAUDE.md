# src/modules/history

## Overview
Versions every write of a file through an `afterWrite` hook, and lets a person or an agent name versions (commit), diff, list and restore them.

## Interface
- [server.ts:history] `ServerModule` id `history`, migrations `src/modules/history/migrations`; types `Version`, `VersionEntry`, `Change`, `Commit`, `Diff`.
- [server.ts:routes] `GET /api/files/:id/versions`, `GET /api/files/:id/versions/:version`, `POST /api/files/:id/commit`, `GET /api/files/:id/diff?from&to`, `GET /api/history/changes?prefix`, `POST /api/history/commit`, `GET /api/history/commits?prefix&limit`, `POST /api/files/:id/versions/:version/restore`.
- [server.ts:tools] MCP `list_versions`, `commit_file`, `read_version`, `restore_version`, `get_diff`, `list_changes`, `commit_changes`, `list_commits`.
- [web.tsx:history] `WebModule` id `history`, tab `{id:'history', label:'History', order:30}`.
- [migrations/0001_file_versions.sql] table `file_versions` (cascades with `files`, `unique(file_id, version)`); [0002_version_messages.sql] adds `message`; [0003_any_author.sql] author is any string of 1 to 200 characters.

## Invariants
- [server.ts:afterWrite] no version when path, content and metadata equal the latest; a write folds into the latest version only with the same author, no message, within `VERSION_WINDOW_SECONDS` and without `checkpoint`; otherwise `latest + 1`.
- [server.ts:checkMessage] a commit message is trimmed, required, at most 500 characters; committing fails with no versions or when the latest already has a message.
- [server.ts:versions.log] limit 1 to 500, default 50. Cross-file queries only see files the caller reaches.
- [server.ts:versions.diff] `from` defaults to the latest committed version (or 1); `to` to the current file.

## Side Effects
- [server.ts:afterWrite] inside every file write transaction: `SELECT ... FOR UPDATE` on `file_versions`, then `UPDATE` or `INSERT`.
- [server.ts:versions.commit|commitAll] `UPDATE file_versions SET message`.
- [server.ts:versions.restore] writes the old content back with `checkpoint: true`, which makes a new version.
- [web.tsx:HistoryTab.restore] asks `window.confirm` before restoring.

## Verification
- Run: `bun run check`
