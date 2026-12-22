// Reading progress, kept on this phone only (localStorage).
import { useSyncExternalStore } from 'react'

export interface DeckProgress {
  /** Slide index last shown. */
  pos: number
  /** Furthest slide index reached. */
  furthest: number
  total: number
  done: boolean
  /** Last opened, ms since epoch. */
  at: number
}
export type ProgressMap = Record<string, DeckProgress>

const KEY = 'fd.progress.v1'
const listeners = new Set<() => void>()
let cache: ProgressMap | null = null

function read(): ProgressMap {
  if (cache) return cache
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? '{}') as ProgressMap
  } catch {
    cache = {}
  }
  return cache
}

function write(next: ProgressMap) {
  cache = next
  localStorage.setItem(KEY, JSON.stringify(next))
  listeners.forEach((l) => l())
}

export function getProgress(deckId: string): DeckProgress | undefined {
  return read()[deckId]
}

/** Record that slide `pos` of a `total`-slide deck is on screen. */
export function recordSlide(deckId: string, pos: number, total: number, now = Date.now()) {
  const map = read()
  const prev = map[deckId]
  const furthest = Math.max(prev?.furthest ?? 0, pos)
  write({
    ...map,
    [deckId]: { pos, furthest, total, done: (prev?.done ?? false) || pos >= total - 1, at: now },
  })
}

export function resetDeck(deckId: string) {
  const map = { ...read() }
  delete map[deckId]
  write(map)
}

/** Most recently opened unfinished deck. */
export function lastUnfinished(map: ProgressMap): string | null {
  let best: [string, number] | null = null
  for (const [id, p] of Object.entries(map)) if (!p.done && (!best || p.at > best[1])) best = [id, p.at]
  return best?.[0] ?? null
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null
      l()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(l)
    window.removeEventListener('storage', onStorage)
  }
}

export function useProgress(): ProgressMap {
  return useSyncExternalStore(subscribe, read, read)
}

/** For tests. */
export function _resetProgressCache() {
  cache = null
}
