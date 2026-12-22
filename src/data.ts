// Content model and loading. Content is static JSON under ./content/ written by
// AITutor's scripts/phone/export_finance.py; the service worker caches it.
import type { SlideDTO } from './api/types'

export interface Credit {
  title?: string
  creator?: string
  creator_url?: string
  license?: string
  license_url?: string
  source_url?: string
}
export interface Thumb {
  src: string
  credit?: Credit
}
export interface DeckRef {
  id: string
  title: string
  summary: string
  slides: number
  file: string
  bytes: number
}
export interface Course {
  id: string
  title: string
  description: string
  thumb: Thumb | null
  decks: DeckRef[]
}
export interface Spec {
  id: string
  category: string
  title: string
  description: string
  thumb: Thumb | null
  courses: Course[]
}
export interface Catalog {
  version: string
  generated: string
  categories: string[]
  specs: Spec[]
}
export type Slide = Omit<SlideDTO, 'completed' | 'dwell_seconds'>
export interface Deck {
  id: string
  title: string
  slides: Slide[]
}

export interface DeckLocation {
  spec: Spec
  course: Course
  deck: DeckRef
  /** Next deck in reading order (across courses within the spec), if any. */
  next: DeckRef | null
}

/** Absolute URL of a content file, relative to wherever the app is hosted. */
export const contentUrl = (file: string) => new URL(`content/${file}`, document.baseURI).href

export async function fetchCatalog(): Promise<Catalog> {
  const res = await fetch(contentUrl('catalog.json'))
  if (!res.ok) throw new Error(`Could not load the catalogue (${res.status}).`)
  return res.json()
}

export async function fetchDeck(ref: DeckRef): Promise<Deck> {
  let res: Response
  try {
    res = await fetch(contentUrl(ref.file))
  } catch {
    throw new Error('This deck is not downloaded and you are offline.')
  }
  if (!res.ok) throw new Error(`Could not load this deck (${res.status}).`)
  return res.json()
}

export function allDecks(catalog: Catalog): DeckRef[] {
  return catalog.specs.flatMap((s) => s.courses.flatMap((c) => c.decks))
}

export function specDecks(spec: Spec): DeckRef[] {
  return spec.courses.flatMap((c) => c.decks)
}

export function locateDeck(catalog: Catalog, deckId: string): DeckLocation | null {
  for (const spec of catalog.specs) {
    const flat = specDecks(spec)
    for (const course of spec.courses) {
      const deck = course.decks.find((d) => d.id === deckId)
      if (deck) {
        const i = flat.indexOf(deck)
        return { spec, course, deck, next: flat[i + 1] ?? null }
      }
    }
  }
  return null
}

/** Thumbnail files of the given specs (and their courses). */
export function imageFiles(specs: Spec[]): string[] {
  const out = new Set<string>()
  for (const s of specs) {
    if (s.thumb) out.add(s.thumb.src)
    for (const c of s.courses) if (c.thumb) out.add(c.thumb.src)
  }
  return [...out]
}
