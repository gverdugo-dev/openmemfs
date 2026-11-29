# src/modules/content

## Overview
The Content tab of a file: a TipTap visual editor and a Markdown view with autosave. YAML frontmatter is shown as properties and never passes through TipTap.

## Interface
- [web.tsx:content] `WebModule` id `content`, tab `{id:'content', label:'Content', order:10, Component: ContentTab}`. No REST routes, MCP tools or tables.
- [frontmatter.ts] `Split {frontmatter, body}`, `splitFrontmatter(content)`, `joinFrontmatter(split)`, `Value`, `Property`, `readProperties(yaml)`.

## Invariants
- [frontmatter.ts:splitFrontmatter|joinFrontmatter] the frontmatter is kept as the exact YAML text and put back as `---\n{yaml}\n---\n\n{body}`; `readProperties` is display only, not a YAML parser.
- [web.tsx:Visual onCreate] soft-break normalisation is tagged `SOFT_BREAKS` with `addToHistory=false` and skipped by `onUpdate`, so opening a file saves nothing.

## Side Effects
- [web.tsx:ContentTab] autosaves through `write({content})` 700 ms (`AUTOSAVE_MS`) after the last change, and on Cmd/Ctrl+S, tab hidden, mode switch and unmount.
- [web.tsx:loadMode|switchTo] reads and writes localStorage `content-mode`.
- [web.tsx:CopyButton] writes the whole file to the clipboard.

## Verification
- Run: `bun test src/modules/content`
