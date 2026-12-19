import { useCallback, useSyncExternalStore } from 'react'
import type { Entry, Tag } from './api'

const KEY = 'show-hidden'
const listeners = new Set<() => void>()

/** localStorage can be missing or refuse (private windows, blocked storage): then nothing is shown. */
function read(): boolean {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/**
 * Whether the explorer, folder pages and search show what hidden tags hide, remembered in this
 * browser. Off by default: the explorer shows what is active.
 */
export function useShowHidden(): [boolean, (show: boolean) => void] {
  const show = useSyncExternalStore(subscribe, read, () => false)
  const setShow = useCallback((next: boolean) => {
    try {
      localStorage.setItem(KEY, next ? '1' : '0')
    } catch {
      // Not remembered; nothing to show either way.
    }
    for (const listener of listeners) listener()
  }, [])
  return [show, setShow]
}

/** What hidden tags hide, from the tag list: their names and the folders that carry them. */
export interface Hiding {
  tags: Set<string>
  folders: string[]
}

export function hidingOf(tags: Tag[]): Hiding {
  const hidden = tags.filter((t) => t.hidden)
  return { tags: new Set(hidden.map((t) => t.name.toLowerCase())), folders: hidden.flatMap((t) => t.folders) }
}

/** A folder ("/a/b/") a hidden tag hides: it or a folder above it carries one. */
export function folderHidden(hiding: Hiding, folder: string): boolean {
  return hiding.folders.some((f) => folder.startsWith(f))
}

/** A file a hidden tag hides, on itself or on a folder above it. */
export function entryHidden(hiding: Hiding, entry: Pick<Entry, 'path' | 'tags'>): boolean {
  return folderHidden(hiding, entry.path) || entry.tags.some((t) => hiding.tags.has(t.toLowerCase()))
}
