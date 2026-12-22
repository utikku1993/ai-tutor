import { beforeEach, describe, expect, it } from 'vitest'
import { _resetProgressCache, getProgress, lastUnfinished, recordSlide, resetDeck } from './progress'

beforeEach(() => {
  localStorage.clear()
  _resetProgressCache()
})

describe('progress', () => {
  it('tracks position, furthest slide and completion', () => {
    recordSlide('d1', 3, 10, 1)
    recordSlide('d1', 1, 10, 2)
    expect(getProgress('d1')).toEqual({ pos: 1, furthest: 3, total: 10, done: false, at: 2 })
    recordSlide('d1', 9, 10, 3)
    expect(getProgress('d1')?.done).toBe(true)
    recordSlide('d1', 0, 10, 4)
    expect(getProgress('d1')?.done).toBe(true) // finishing is permanent
  })

  it('persists across reloads', () => {
    recordSlide('d2', 4, 8)
    _resetProgressCache()
    expect(getProgress('d2')?.pos).toBe(4)
  })

  it('finds the most recent unfinished deck', () => {
    recordSlide('a', 1, 5, 10)
    recordSlide('b', 4, 5, 20) // finished
    recordSlide('c', 2, 5, 15)
    expect(lastUnfinished({ ...JSON.parse(localStorage.getItem('fd.progress.v1')!) })).toBe('c')
    resetDeck('c')
    expect(getProgress('c')).toBeUndefined()
  })
})
