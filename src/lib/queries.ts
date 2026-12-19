import { queryOptions } from '@tanstack/react-query'
import { categories, type Filters, files, folders, tags, trash } from './api'

/** Every file, without content: the sidebar tree. What hidden tags hide only with `hidden`. */
export const filesQuery = (hidden: boolean) =>
  queryOptions({ queryKey: ['files', 'all', hidden], queryFn: () => files.list(hidden ? { hidden: 'true' } : {}) })

/** The files that match some filters. Under ['files'], so every change to the list refreshes it. */
export const searchQuery = (filters: Filters) =>
  queryOptions({ queryKey: ['files', 'search', filters], queryFn: () => files.list(filters) })

/**
 * One open file. Never refetched on its own: the page writes over the revision on screen, so
 * a silent refetch would hide an agent's change instead of showing it as a conflict.
 */
export const fileQuery = (path: string) =>
  queryOptions({
    queryKey: ['file', path],
    queryFn: () => files.byPath(path),
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  })

/**
 * Every folder, empty ones included; what hidden tags hide only with `hidden`. Under ['files'],
 * so it follows every change to the files.
 */
export const foldersQuery = (hidden: boolean) =>
  queryOptions({ queryKey: ['files', 'folders', hidden], queryFn: () => folders.list(hidden) })

export const tagsQuery = queryOptions({ queryKey: ['tags'], queryFn: tags.list })

export const categoriesQuery = queryOptions({ queryKey: ['categories'], queryFn: categories.list })

export const folderTagsQuery = (folder: string) =>
  queryOptions({ queryKey: ['folder-tags', folder], queryFn: () => folders.tags(folder) })

/** The trash. Under ['files'], so deleting or restoring a file refreshes it. */
export const trashQuery = queryOptions({ queryKey: ['files', 'trash'], queryFn: trash.list })
