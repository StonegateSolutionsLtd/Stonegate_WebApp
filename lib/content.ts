import 'server-only'
import fs from 'node:fs'
import path from 'node:path'

/**
 * Reads the site's content files (content/<collection>/*.json). They are edited by hand or in TinaCMS at /cms;
 * the page components decide how they look. Server-only: client components get content through props.
 */

const ROOT = path.join(process.cwd(), 'content')

/** TinaCMS saves cleared fields as null; the page code expects them to be absent */
const dropNulls = (_key: string, value: unknown) => (value === null ? undefined : value)

export function readDoc<T = Record<string, unknown>>(collection: string, name: string): T {
  return JSON.parse(fs.readFileSync(path.join(ROOT, collection, `${name}.json`), 'utf8'), dropNulls)
}

/**
 * The files in a collection's folder. A collection with no documents yet has no folder at all once deployed
 * (git does not keep empty folders), so a missing folder means no documents.
 */
function listFiles(collection: string): string[] {
  const dir = path.join(ROOT, collection)
  return fs.existsSync(dir) ? fs.readdirSync(dir) : []
}

/** Every document of a collection, with its file name (no extension) as `slug` */
export function readCollection<T = Record<string, unknown>>(collection: string): (T & { slug: string })[] {
  return listFiles(collection)
    .filter(f => f.endsWith('.json'))
    .sort()
    .map(f => ({ ...readDoc<T>(collection, f.replace(/\.json$/, '')), slug: f.replace(/\.json$/, '') }))
}

/**
 * Loads a collection once per build. In development it reloads when a file in the folder changes,
 * so edits saved in the CMS (or by hand) show on the next page load without restarting the server.
 */
export function cachedCollection<T>(collection: string, load: () => T): () => T {
  let value: T | undefined
  let stamp = ''
  return () => {
    if (process.env.NODE_ENV === 'development') {
      const dir = path.join(ROOT, collection)
      const next = listFiles(collection).map(f => `${f}:${fs.statSync(path.join(dir, f)).mtimeMs}`).join('|')
      if (next !== stamp) { stamp = next; value = undefined }
    }
    if (value === undefined) value = load()
    return value
  }
}

/**
 * Links to other documents are stored as [{ service: 'content/services/residential.json' }, ...] so the CMS can
 * offer every existing service or city to pick from. The pages only need the slugs.
 */
export function linkedSlugs(list: unknown, key: 'service' | 'city'): string[] {
  if (!Array.isArray(list)) return []
  return list
    .map(item => (typeof item === 'string' ? item : (item as Record<string, unknown> | null)?.[key]))
    .filter((v): v is string => typeof v === 'string' && v.length > 0)
    .map(v => path.basename(v, '.json'))
}

/** Tina stores the block type of a list item as `_template`; the components use `type` */
export function fromTemplate<B extends { type: string }>(item: { _template: string } & Record<string, unknown>): B {
  const { _template, ...rest } = item
  return { type: _template, ...rest } as unknown as B
}
