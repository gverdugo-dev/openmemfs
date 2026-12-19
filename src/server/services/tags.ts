import { type Sql, type Tables, tablesOf, type Tx } from '../db'
import { DomainError, invalid, notFound } from '../errors'
import { checkReach } from '../caller'
import { checkPath } from '../paths'
import { type Color, checkColor, checkId, checkName, colorFor, isUniqueViolation, reachable } from './shared'

export interface Tag {
  id: string
  name: string
  color: Color
  /** A hidden tag hides what carries it from listings, the tree and search, unless asked for. */
  hidden: boolean
  /** How many files carry it on themselves. */
  files: number
  /** The folders that carry it. */
  folders: string[]
}

export type Tags = ReturnType<typeof createTags>

/**
 * Tags: names, unique ignoring case, that relate to files and to folders. A tag is named by
 * its name everywhere (it is unique), and putting one on a file or folder creates it if it
 * does not exist yet. A folder is named by its path with the trailing slash ("/notes/").
 */
export function createTags(sql: Sql, tb: Tables = tablesOf(sql)) {
  const tags = {
    async list(): Promise<Tag[]> {
      return sql<Tag[]>`
        select t.id, t.name, t.color, t.hidden,
          (select count(*)::int from ${tb.file_tags} ft join ${tb.files} f on f.id = ft.file_id
            where ft.tag_id = t.id and f.deleted_at is null and ${reachable(sql, sql`f.path`)}) as files,
          coalesce((select array_agg(dt.folder order by dt.folder) from ${tb.folder_tags} dt where dt.tag_id = t.id), '{}') as folders
        from ${tb.tags} t order by lower(t.name)`
    },

    /** Creates a tag. Without a colour it gets one from its name; it is not hidden unless asked. */
    async create(name: string, color?: unknown, hidden?: unknown): Promise<Tag> {
      const checked = checkName(name, 'tag')
      const paint = color === undefined || color === null ? colorFor(checked) : checkColor(color)
      const hides = hidden === undefined || hidden === null ? false : checkHidden(hidden)
      const [row] = await sql<{ id: string }[]>`
        insert into ${tb.tags} (name, color, hidden) values (${checked}, ${paint}, ${hides})
        on conflict ((lower(name))) do nothing returning id`
      if (!row) throw new DomainError('conflict', `the tag ${checked} already exists`)
      return tags.get(checked)
    },

    async get(name: string): Promise<Tag> {
      const found = (await tags.list()).find((t) => t.name.toLowerCase() === name.trim().toLowerCase())
      if (!found) throw notFound(`no tag ${name}`)
      return found
    },

    /** Renames a tag, changes its colour, hides or shows what carries it. What is left out stays. */
    async update(name: string, change: { name?: unknown; color?: unknown; hidden?: unknown }): Promise<Tag> {
      const current = await tags.get(name)
      const checked = change.name === undefined || change.name === null ? current.name : checkName(change.name, 'tag')
      const color = change.color === undefined || change.color === null ? current.color : checkColor(change.color)
      const hidden = change.hidden === undefined || change.hidden === null ? current.hidden : checkHidden(change.hidden)
      const updated = await sql`
        update ${tb.tags} set name = ${checked}, color = ${color}, hidden = ${hidden} where id = ${current.id} returning id`
        .catch((error) => {
          if (isUniqueViolation(error)) throw new DomainError('conflict', `the tag ${checked} already exists`)
          throw error
        })
      if (updated.length === 0) throw notFound(`no tag ${name}`)
      return tags.get(checked)
    },

    /** Deletes the tag, and with it every place it was put. Files and folders stay. */
    async remove(name: string): Promise<void> {
      const deleted = await sql`delete from ${tb.tags} where lower(name) = lower(${name.trim()}) returning id`
      if (deleted.length === 0) throw notFound(`no tag ${name}`)
    },

    async tagFile(fileId: string, name: string): Promise<void> {
      checkId(fileId, 'file')
      await sql.begin(async (tx) => {
        const tagId = await ensure(tb, tx, name)
        const [file] = await tx`select 1 from ${tb.files} where id = ${fileId} and deleted_at is null and ${reachable(tx, tx`path`)}`
        if (!file) throw notFound(`no file with id ${fileId}`)
        await tx`insert into ${tb.file_tags} (file_id, tag_id) values (${fileId}, ${tagId}) on conflict do nothing`
      })
    },

    async untagFile(fileId: string, name: string): Promise<void> {
      checkId(fileId, 'file')
      await sql`
        delete from ${tb.file_tags} where file_id = ${fileId}
          and file_id in (select id from ${tb.files} where ${reachable(sql, sql`path`)})
          and tag_id = (select id from ${tb.tags} where lower(name) = lower(${name.trim()}))`
    },

    /** The tags of a folder itself, not of the folders above it. */
    async ofFolder(folder: string): Promise<string[]> {
      const rows = await sql<{ name: string }[]>`
        select t.name from ${tb.folder_tags} dt join ${tb.tags} t on t.id = dt.tag_id
        where dt.folder = ${checkFolder(folder)} order by lower(t.name)`
      return rows.map((r) => r.name)
    },

    async tagFolder(folder: string, name: string): Promise<string[]> {
      const checked = checkReach(checkFolder(folder))
      await sql.begin(async (tx) => {
        const [inside] = await tx`
          select 1 from ${tb.files} where deleted_at is null and starts_with(path, ${checked})
          union all select 1 from ${tb.folders} where starts_with(path, ${checked}) limit 1`
        if (!inside) throw notFound(`no folder ${checked}`)
        const tagId = await ensure(tb, tx, name)
        await tx`insert into ${tb.folder_tags} (folder, tag_id) values (${checked}, ${tagId}) on conflict do nothing`
      })
      return tags.ofFolder(checked)
    },

    async untagFolder(folder: string, name: string): Promise<string[]> {
      const checked = checkReach(checkFolder(folder))
      await sql`
        delete from ${tb.folder_tags} where folder = ${checked}
          and tag_id = (select id from ${tb.tags} where lower(name) = lower(${name.trim()}))`
      return tags.ofFolder(checked)
    },
  }
  return tags
}

/** The id of the tag with this name, creating it when it does not exist. */
async function ensure(tb: Tables, tx: Tx, name: string): Promise<string> {
  const checked = checkName(name, 'tag')
  await tx`insert into ${tb.tags} (name, color) values (${checked}, ${colorFor(checked)}) on conflict ((lower(name))) do nothing`
  const [tag] = await tx<{ id: string }[]>`select id from ${tb.tags} where lower(name) = lower(${checked})`
  return tag!.id
}

function checkHidden(hidden: unknown): boolean {
  if (typeof hidden !== 'boolean') throw invalid('hidden must be true or false')
  return hidden
}

/** A folder path with its trailing slash, "/notes/". The root cannot carry tags: that would be every file. */
export function checkFolder(folder: unknown): string {
  if (typeof folder !== 'string' || folder === '' || folder === '/') {
    throw invalid('folder is required, like "/notes/" (the root cannot carry tags)')
  }
  return `${checkPath(folder.replace(/\/$/, ''))}/`
}
