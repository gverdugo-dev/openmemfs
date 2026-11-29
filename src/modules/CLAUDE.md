# src/modules

## Local Interface & Invariants
- [server.ts:serverModules] `[history, links, suggestions]`; content has no server side.
- [web.ts:webModules] `[content, history, links, suggestions]`.
- The array order of `serverModules` sets migration order (after the core) and `afterWrite` hook order.
- Modules write files only through `ModuleContext.services` and name tables with `table()`, never with `search_path` or their own SQL on `files` ([src/server/module.ts:ModuleContext]).

## Overview
The registries of feature modules. A module is a `ServerModule` ([src/server/module.ts]) and/or a `WebModule` ([src/lib/module.ts]) with an `id`; it can add REST routes, MCP tools, migrations, an `afterWrite` hook, file tabs and pages.

## Subdirectories & Boundaries
- content: [./content/CLAUDE.md](./content/CLAUDE.md) - the Content tab: visual and Markdown editor, frontmatter as properties.
- history: [./history/CLAUDE.md](./history/CLAUDE.md) - file versions, commits, diffs and restore.
- links: [./links/CLAUDE.md](./links/CLAUDE.md) - ordered relations between files in `metadata.links`.
- suggestions: [./suggestions/CLAUDE.md](./suggestions/CLAUDE.md) - edits proposed for the person to accept or reject.

## Verification
- Run: `bun run check`
