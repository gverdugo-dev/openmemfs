# Connect your agent

openmemfs speaks MCP at `/mcp`. Any harness that takes an MCP server over HTTP can read and write
your memory with it.

## Claude Code

```bash
claude mcp add --transport http openmemfs http://localhost:3000/mcp
```

Use the address where yours runs: `http://localhost:8080/mcp` with Docker, your domain once it is
deployed. Add `--scope user` to have it in every project.

## Other harnesses

Point them at the same URL as a "Streamable HTTP" MCP server. If you added authentication, pass
the header your server expects (see [Add authentication](05-authentication.md)):

```bash
claude mcp add --transport http openmemfs https://memory.example.com/mcp \
  --header "Authorization: Basic <base64 of user:password>"
```

## What your agent can do

Everything you can do in the interface, and the tools an agent needs to find its way:

- **Find**: `get_tree` (the folders, nested, with how many files each holds), `list_folder` (what
  one folder holds), `search_files` (every word of a query, in names, whole paths or content, with
  a snippet) and `list_files` (filters by folder, tags and category).
- **Read and write**: `read_file` (a window of lines for long files), `write_file` (create or
  replace), `edit_file` (one exact piece, or every occurrence), `append_file`, `update_file` (move,
  rename, metadata) and the trash.
- **Organise**: folders, tags on files and folders, categories and subcategories. A tag marked
  hidden (`update_tag` with `hidden: true`) keeps what carries it out of `get_tree`,
  `list_folder`, `search_files`, `list_files` and `list_folders`, for what is no longer active but
  stays for the record; `include_hidden: true` brings it back, and `read_file` reads it as ever.
- **History**: `list_changes` (what changed since the last commit), `get_diff`,
  `commit_changes` (a folder or the whole memory, with one message), `list_commits`, and per file
  `list_versions`, `read_version`, `commit_file` and `restore_version`.
- **Links**: `set_links` (a file points at others by relation and in order, like a post at its
  images), `list_links` and `list_backlinks` (who points at a file). Links follow files when they
  move.
- **Suggestions**: `suggest` proposes edits to a file without making them, each with its reason;
  you accept or reject them in the Suggestions tab. `list_suggestions` shows them (the rejected
  ones tell an agent what you do not want), and `accept_suggestions` and `reject_suggestions`
  decide them when you ask.

Ask it "what do you know about my project X?" and it will search here.

Programs use the same operations through the REST API at `/api`.

Next: [Your organisation file](03-organisation.md).
