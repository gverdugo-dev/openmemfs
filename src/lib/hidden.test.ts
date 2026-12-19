import { describe, expect, test } from 'bun:test'
import type { Tag } from './api'
import { entryHidden, folderHidden, hidingOf } from './hidden'

const tag = (name: string, hidden: boolean, folders: string[] = []): Tag => ({
  id: name,
  name,
  color: 'gray',
  hidden,
  files: 0,
  folders,
})

describe('hiding', () => {
  const hiding = hidingOf([tag('Legacy', true, ['/work/old/']), tag('draft', false, ['/notes/'])])

  test('a folder is hidden by a hidden tag on it or above it', () => {
    expect(folderHidden(hiding, '/work/old/')).toBe(true)
    expect(folderHidden(hiding, '/work/old/clients/')).toBe(true)
    expect(folderHidden(hiding, '/work/')).toBe(false)
    expect(folderHidden(hiding, '/notes/')).toBe(false)
  })

  test('a file is hidden by its folders or its own tags, ignoring case', () => {
    expect(entryHidden(hiding, { path: '/work/old/a.md', tags: [] })).toBe(true)
    expect(entryHidden(hiding, { path: '/a.md', tags: ['legacy'] })).toBe(true)
    expect(entryHidden(hiding, { path: '/a.md', tags: ['draft'] })).toBe(false)
  })
})
