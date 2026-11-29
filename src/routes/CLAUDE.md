# src/routes

## Overview
TanStack Start file routes: the single workspace page and the two server entry points into the Hono app.

## Interface
- [__root.tsx:Route] document head (`robots: noindex`, title `openmemfs`), inline `THEME_SCRIPT`, and a "Not here" not-found page.
- [index.tsx:Route] `/` with `validateSearch: placeOf` and `ssr: false`; renders `Workspace` wrapped by each web module's `Wrap`.
- [mcp.ts:Route] `/mcp`, every method forwarded to `(await getServer()).app.fetch(request)`.
- api: [./api/CLAUDE.md](./api/CLAUDE.md) - `/api/$`.

## Invariants
- All app state lives in the URL search of `/` ([src/lib/place.ts:placeOf]).
- Server routes do no work of their own: they forward to the Hono app.

## Side Effects
- [__root.tsx:Document] `THEME_SCRIPT` runs before the first paint and reads localStorage `theme`.

## Verification
- Run: `bun run check`
