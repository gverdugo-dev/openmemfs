# src/lib

## Overview
Browser-side helpers shared by components and web modules: the REST client, React Query keys, the web module contract, guides, line diff, URL state and the colour list.

## Interface
- [api.ts:api] `api<T>(method, path, body?)` against `/api${path}`; [api.ts:ApiError] `status`, `code`; [api.ts:filtersQuery]; namespaces [api.ts:files|trash|folders|tags|categories] wrap the core REST routes.
- [queries.ts] `filesQuery(hidden)`, `searchQuery(filters)`, `fileQuery(path)`, `foldersQuery(hidden)`, `tagsQuery`, `categoriesQuery`, `folderTagsQuery(folder)`, `trashQuery`.
- [module.ts:WebModule|FileTab|TabProps|WritePatch|ModulePage] the web module contract: `{id, tabs?, pages?, Wrap?}`.
- [guides.ts:readGuides|guideHtml|REPOSITORY] guides from `NN-slug.md` files, rendered with marked, links rewritten.
- [diff.ts:diffLines|hunks|diffText] Myers line diff.
- [place.ts:placeOf] parses the URL search into `Place` (`path`, `tab`, `page`, `view`, `guide`, `folder`, `layout`, `q`, `in`, `tag`, `category`).
- [colors.ts:COLORS|Color].
- [hidden.ts:useShowHidden|hidingOf|folderHidden|entryHidden] the show-hidden choice (localStorage `show-hidden`, shared by every component through `useSyncExternalStore`) and, from the tag list, what is hidden, to dim it.

## Invariants
- [api.ts:api] every request sends `X-Openmemfs: 1`, so history records a person, not an agent.
- [queries.ts:fileQuery] `staleTime: Infinity` and no refetch on focus: an agent's change shows as a conflict, never a silent reload. Search, folders and trash keys sit under `['files']`.
- [colors.ts:COLORS] the server checks colours against this list: the names are the contract.
- [diff.ts:MAX_EDITS] past 2000 edits the diff is all removed plus all added.
- [place.ts:placeOf] unknown values and empty strings are dropped.
- [module.ts:FileTab.order] tabs sort by `order` (Content 10, Suggestions 20, History 30, Links 40).
- `guides.ts` is also imported by the companion website: keep `readGuides`, `guideHtml` and `REPOSITORY` stable.

## Side Effects
- [api.ts:api] `fetch` to `/api/*` with JSON bodies.
- [hidden.ts:useShowHidden] localStorage `show-hidden`, read and written inside try/catch.

## Verification
- Run: `bun test src/lib`
