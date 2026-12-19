# migrations

## Overview
Hand-written core SQL migrations, applied once each and in file order by `src/server/migrate.ts` before any module migration.

## Interface
- [0001_files.sql] table `files` (path, content, metadata jsonb, revision, timestamps).
- [0002_categories.sql] table `categories` (two levels through `parent_id`) and `files.category_id` with index `files_category`.
- [0003_tags.sql] tables `tags`, `file_tags` (pk `file_id, tag_id`) and `folder_tags` (pk `folder, tag_id`).
- [0004_colors.sql] `color` on `tags` and `categories`.
- [0005_folders.sql] table `folders` (empty folders created explicitly; `path` is the pk).
- [0006_trash.sql] `files.deleted_at`, drops `files_path_key`, adds `files_live_path` and `files_trash`.
- [0007_hidden_tags.sql] `tags.hidden` (boolean, default false).

## Invariants
- [0001_files.sql:files_path_shape] `files.path` matches `^/[^/]` and does not end with `/`; [files_metadata_object] metadata is a JSON object; revision defaults to 1.
- [0002_categories.sql] names trimmed, 1 to 64 characters, never their own parent, unique by `lower(name)` at the top level and per parent; deleting a category cascades to its subcategories and sets `files.category_id` to null.
- [0003_tags.sql] tag names trimmed, 1 to 64 characters, unique by `lower(name)`; `file_tags` cascades on delete; `folder_tags.folder` matches `^/[^/].*/$`.
- [0004_colors.sql] colour is one of gray, brown, orange, yellow, green, blue, purple, pink, red (default gray), the same list as [src/lib/colors.ts:COLORS].
- [0005_folders.sql] `folders.path` is like `/%/`.
- [0006_trash.sql:files_live_path] a path is unique only where `deleted_at is null`.
- File names match `^\d{4}_[a-z0-9_]+\.sql$` and an applied file is never edited: add a new one ([src/server/migrate.ts:MIGRATION_FILE]).

## Side Effects
- Schema changes on the database in `DATABASE_SCHEMA` when `migrate` runs.

## Verification
- Run: `bun run migrate` against a test database, then `bun run check`.
