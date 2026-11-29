# src/routes/api

## Overview
The catch-all server route for the REST API.

## Interface
- [$.ts:Route] `createFileRoute('/api/$')`; every method is forwarded to `(await getServer()).app.fetch(request)`.

## Invariants
- No logic here: routing, guard and errors live in [src/server/app.ts](../../server/CLAUDE.md).

## Side Effects
- None

## Verification
- Run: `bun run check`
