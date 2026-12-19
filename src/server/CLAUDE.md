# src/server

## Overview
The server side of openmemfs: one Hono app that mounts the core REST routes under `/api`, the MCP endpoint at `/mcp` and every module, behind a request guard. It also loads config, opens Postgres and runs migrations.

## Interface
- [app.ts:createApp] `GET /api/health` (before guard and middlewares), core routes under `/api`, `ALL /mcp`; unmatched `/api/*` returns 404 `{error:'no such route'}`. [app.ts:EDITOR_HEADER] is `X-Openmemfs`.
- [api.ts:coreRoutes] REST: `GET /api/organisation`; `GET|POST /api/files`, `GET|PUT /api/files/by-path`, `POST /api/files/append`, `GET|PATCH|DELETE /api/files/:id`, `POST /api/files/:id/edit`, `PUT /api/files/:id/category`, `POST /api/files/:id/tags`, `DELETE /api/files/:id/tags/:tag`; `GET|DELETE /api/trash`, `POST /api/trash/:id/restore`, `DELETE /api/trash/:id`; `GET|POST|DELETE /api/folders`, `GET /api/folders/tree`, `GET /api/folders/contents`, `POST /api/folders/move`, `GET|POST|DELETE /api/folders/tags`; `GET|POST /api/tags`, `PATCH|DELETE /api/tags/:name`; `GET|POST /api/categories`, `PATCH|DELETE /api/categories/:id`.
- [mcp.ts:coreTools] MCP tools: `get_organisation`, `get_tree`, `list_folder`, `search_files`, `list_files`, `read_file`, `create_file`, `write_file`, `append_file`, `update_file`, `edit_file`, `delete_file`, `list_trash`, `restore_file`, `empty_trash`, `list_folders`, `create_folder`, `move_folder`, `delete_folder`, `set_file_category`, `tag_file`, `untag_file`, `tag_folder`, `untag_folder`, `list_tags`, `create_tag`, `update_tag`, `delete_tag`, `list_categories`, `create_category`, `update_category`, `delete_category`.
- [mcp.ts:tool|fileRef|writer|describe] helpers to register module tools; [mcp.ts:createMcpHandler] `McpServer {name:'openmemfs'}` over a stateless `WebStandardStreamableHTTPServerTransport` with JSON responses.
- [module.ts:ServerModule|ModuleParts|ModuleContext|AppEnv] the module contract: `{id, migrations?, setup?(ctx)}` returning `{middleware, openRoutes, afterWrite, contentLimit, routes, tools}`.
- [caller.ts:runAs|caller|reaches|checkReach] the caller (author and reach) per request, in AsyncLocalStorage.
- [config.ts:loadConfig] reads `DATABASE_URL` (required), `VERSION_WINDOW_SECONDS` (300), `MIGRATE_ON_START`, `ALLOWED_HOSTS`, `DATABASE_SCHEMA`, `MAX_BODY_BYTES`.
- [instance.ts:getServer] builds the app once per process, lazily. [migrate.ts:migrate] applies core then module migrations (also a CLI, `bun run migrate`). [db.ts:tablesOf|connect] table names and connection. [paths.ts:checkPath|folderOf]. [http.ts:body]. [errors.ts:DomainError|statusOf|invalid|notFound].
- services: [./services/CLAUDE.md](./services/CLAUDE.md) - the domain layer every route and tool calls.

## Invariants
- [app.ts:createApp] module ids are unique; author is a non-empty string of at most 200 characters; reach is null or a list of strings that start and end with `/`; core sets reach to null.
- [api.ts] `hidden=true` on `GET /api/files`, `/folders`, `/folders/tree` and `/folders/contents` is `includeHidden`; [mcp.ts] `include_hidden` on `get_tree`, `list_folder`, `search_files`, `list_files` and `list_folders`, and `hidden` on `create_tag` and `update_tag`; the instructions tell agents never to present hidden things as current.
- [app.ts:onError] a `DomainError` maps through `statusOf`; anything else is 500 `{error:'internal error'}`.
- [guard.ts:requestGuard] 403 when the host is not allowed (loopback by default, or `*`), when `sec-fetch-site` is `cross-site` or the Origin host differs; 413 over `MAX_BODY_BYTES` (4 MiB default); 415 when a body is not `application/json`. Refusals are `{error, code:'refused'}`.
- [http.ts:body] a body must be a JSON object; an empty body reads as `{}`.
- [caller.ts:checkReach] a path outside the caller's reach is `not_found`, never `forbidden`; with no store the caller is `{author:'agent', reach:null}`.
- [config.ts:schemaName] `DATABASE_SCHEMA` matches `^[a-z_][a-z0-9_]{0,62}$`; `MIGRATE_ON_START` is true unless exactly `false`.
- [mcp.ts:annotationsOf] tools named `list_`, `read_`, `get_`, `search_` get `readOnlyHint`; any name not starting `create_`, `tag_`, `commit_`, `restore_`, `append_` gets `destructiveHint`.
- [migrate.ts] each migration runs once, recorded as `<owner>/<file>`, under `pg_advisory_xact_lock(4206573353)`.
- [db.ts:connect] Postgres opens with `prepare: false` for pooler compatibility.
- [instance.ts:getServer] a failed start is not cached; the next request retries.

## Side Effects
- [instance.ts:start] connects to Postgres, applies migrations, logs `applied ...`, then requests `/api/organisation` so `/organisation.md` exists.
- [migrate.ts:migrate] creates the schema and `openmemfs_migrations` if missing and runs SQL with a local `search_path`.
- [app.ts:onError], [mcp.ts:tool] log internal errors to the console.
- [mcp.ts:createMcpHandler] a new McpServer and transport per `/mcp` request, with no sessions.

## Verification
- Run: `bun run check`
