// Offline downloads. Decks and images are stored in the Cache Storage bucket the
// service worker reads from (CONTENT), so anything downloaded here, or simply
// opened once, works with no connection.
import { useCallback, useEffect, useState } from 'react'
import { contentUrl, type Catalog, type DeckRef } from './data'

export const CONTENT_CACHE = 'fd-content-v1' // keep in step with sw.template.js

const hasCaches = () => typeof caches !== 'undefined'

/** Content-file paths ("decks/x.json") currently stored on the phone. */
export async function cachedFiles(): Promise<Set<string>> {
  if (!hasCaches()) return new Set()
  const cache = await caches.open(CONTENT_CACHE)
  const base = contentUrl('')
  return new Set((await cache.keys()).map((r) => r.url.split('?')[0]).filter((u) => u.startsWith(base)).map((u) => u.slice(base.length)))
}

/** Ask Android not to evict our storage under pressure. Granted silently for installed apps. */
export async function requestPersistence(): Promise<boolean> {
  try {
    return (await navigator.storage?.persist?.()) ?? false
  } catch {
    return false
  }
}

export async function storageInfo(): Promise<{ usage: number; quota: number; persisted: boolean }> {
  const est = (await navigator.storage?.estimate?.()) ?? {}
  const persisted = (await navigator.storage?.persisted?.()) ?? false
  return { usage: est.usage ?? 0, quota: est.quota ?? 0, persisted }
}

/**
 * Download every file not yet stored, a few at a time. Resolves with the number
 * that failed (0 = all stored). `signal` cancels between files.
 */
export async function downloadFiles(
  files: string[],
  onProgress: (done: number, total: number) => void,
  signal?: AbortSignal,
): Promise<number> {
  const have = await cachedFiles()
  const todo = files.filter((f) => !have.has(f))
  const cache = await caches.open(CONTENT_CACHE)
  let done = 0
  let failed = 0
  onProgress(0, todo.length)
  const queue = [...todo]
  const worker = async () => {
    while (queue.length && !signal?.aborted) {
      const f = queue.shift()!
      try {
        const res = await fetch(contentUrl(f), { cache: 'no-store' })
        if (!res.ok) throw new Error(String(res.status))
        await cache.put(contentUrl(f), res)
      } catch {
        failed++
      }
      onProgress(++done, todo.length)
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker))
  return failed
}

/** Remove stored decks (and images) the catalogue no longer lists. */
export async function pruneStale(catalog: Catalog): Promise<number> {
  if (!hasCaches()) return 0
  const keep = new Set<string>(['catalog.json'])
  for (const s of catalog.specs) {
    if (s.thumb) keep.add(s.thumb.src)
    for (const c of s.courses) {
      if (c.thumb) keep.add(c.thumb.src)
      for (const d of c.decks) keep.add(d.file)
    }
  }
  const cache = await caches.open(CONTENT_CACHE)
  const base = contentUrl('')
  let n = 0
  for (const req of await cache.keys()) {
    const rel = req.url.split('?')[0].slice(base.length)
    if (!keep.has(rel)) {
      await cache.delete(req)
      n++
    }
  }
  return n
}

/** Remove the given content files ("decks/x.json") from the phone. Returns how many were stored. */
export async function removeFiles(files: string[]): Promise<number> {
  if (!hasCaches()) return 0
  const cache = await caches.open(CONTENT_CACHE)
  let n = 0
  for (const f of files) if (await cache.delete(contentUrl(f), { ignoreSearch: true })) n++
  return n
}

/** Remove every stored deck (the catalogue and images stay). */
export async function removeDecks(): Promise<void> {
  if (!hasCaches()) return
  const cache = await caches.open(CONTENT_CACHE)
  for (const req of await cache.keys()) if (req.url.includes('/content/decks/')) await cache.delete(req)
}

/** Live set of stored content files; call refresh() after a download. */
export function useCachedFiles() {
  const [files, setFiles] = useState<Set<string>>(new Set())
  const refresh = useCallback(() => {
    cachedFiles().then(setFiles, () => setFiles(new Set()))
  }, [])
  useEffect(refresh, [refresh])
  return { files, refresh }
}

export const deckFiles = (decks: DeckRef[]) => decks.map((d) => d.file)

export function formatBytes(n: number): string {
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)} GB`
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)} MB`
  return `${Math.max(1, Math.round(n / 1e3))} KB`
}
