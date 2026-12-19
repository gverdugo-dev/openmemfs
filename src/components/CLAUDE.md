# src/components

## Overview
The React UI of the workspace: explorer sidebar, file and folder pages, search, organize (tags and categories), trash, guides and drag and drop. Components talk to the server only through [src/lib/api.ts](../lib/CLAUDE.md) and React Query.

## Interface
- [Workspace.tsx:Workspace] uses `filesQuery(showHidden)`, `foldersQuery(showHidden)` and `tagsQuery`; [Sidebar.tsx] shows the eye button (only when some tag is hidden) and dims hidden rows when they are shown; [Sidebar.tsx:Sidebar, treeOf] builds the folder tree.
- [FilePage.tsx:FilePage] uses `fileQuery`; calls `files.update` (with `if_revision`), `files.setCategory`, `files.tag`, `files.untag`, `files.remove`; renders the module tabs.
- [FolderPage.tsx:FolderPage] uses `folderTagsQuery`, `searchQuery({prefix})`, `foldersQuery`; calls `folders.tag`, `folders.untag`, `folders.remove`.
- [ContextMenu.tsx:ContextMenuHost, contextMenuProps, renameKeyProps] delete, duplicate (`POST /files`) and open actions.
- [Move.tsx:useRelocate, useDropTarget, dragProps, notify, MoveNotice, nameOf, parentOf, Dragged] moves through `files.update({path})` or `folders.move`.
- [NewFile.tsx:NewFile, NewFolder], [Organize.tsx:Organize], [Trash.tsx:Trash], [Search.tsx:Search], [Guides.tsx:Guides] (loads `docs/guides/*.md` with `import.meta.glob`).
- [Tags.tsx:TagList, TagEditor], [Categories.tsx:CategoryBadge, CategorySelect, categoryLabel], [Color.tsx:Swatch, ColorPicker, useTagColors].
- Presentational: [Breadcrumbs.tsx], [FileList.tsx], [Page.tsx], [Logo.tsx:Logo, Mark, TAGLINE], [Icons.tsx], [Theme.tsx:ThemeToggle, THEME_SCRIPT], [SidebarLayout.tsx:useSidebarLayout, SidebarResizer].

## Invariants
- [FilePage.tsx:write] writes run one at a time through a queue and send `if_revision` unless forced; an `ApiError` with code `stale` is a conflict and the patch is kept for "Keep mine"; a 404 shows "Not here".
- [FilePage.tsx:organize] category and tag changes wait in the same queue though they do not move the revision.
- [Move.tsx:useRelocate] refuses to move a folder inside itself; a no-op when the target equals the current path.
- [Trash.tsx:Trash] a `conflict` on restore asks for another path and retries.
- [FolderPage.tsx, Search.tsx] follow `useShowHidden`; a hidden folder that is opened lists its subfolders. [Organize.tsx] has the Hidden switch of each tag.
- [SidebarLayout.tsx:clamp] sidebar width between 192 and 480 (256 by default).

## Side Effects
- React Query invalidation of `['files']`, `['file']`, `['tags']`, `['categories']`, `['folder-tags']` after writes.
- [Theme.tsx] localStorage `theme` and the `dark` class on `<html>`; [SidebarLayout.tsx] localStorage `sidebar-width`, `sidebar-collapsed` and a Cmd/Ctrl+\ shortcut.
- [Organize.tsx, Trash.tsx] `window.confirm` and `window.prompt`; [ContextMenu.tsx] `window.open(..., 'noopener')`.
- Navigation through the router to `/` with `Place` search params.

## Verification
- Run: `bun run check`
