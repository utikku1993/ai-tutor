import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { CatalogProvider } from '../catalog'
import Player from './Player'
import { _resetProgressCache, getProgress } from '../progress'

const catalog = {
  version: 'v', generated: '2026-12-23T00:00:00Z', categories: ['Finance & Economics'],
  specs: [{ id: 's', category: 'Finance & Economics', title: 'Spec', description: '', thumb: null, courses: [{ id: 'c', title: 'Course', description: '', thumb: null,
    decks: [{ id: 'd1', title: 'Deck one', summary: '', slides: 3, file: 'decks/d1.x.json', bytes: 10 },
            { id: 'd2', title: 'Deck two', summary: '', slides: 1, file: 'decks/d2.x.json', bytes: 10 }] }] }],
}
const deck = {
  id: 'd1', title: 'Deck one',
  slides: [
    { id: 'a', idx: 0, type: 'title', title: 'Opening', bullets: [], media: [] },
    { id: 'b', idx: 1, type: 'content', title: 'Volatility $\\sigma$', body_md: 'Scale by $\\sqrt{252}$; fees cost $5 a trade.', bullets: [], media: [], notes: 'A note' },
    { id: 'c', idx: 2, type: 'summary', title: 'Recap', bullets: ['done'], media: [] },
  ],
}

beforeEach(() => {
  localStorage.clear()
  _resetProgressCache()
  vi.stubGlobal('fetch', vi.fn(async (url: string) => ({
    ok: true, status: 200, json: async () => (url.endsWith('catalog.json') ? catalog : deck),
  })))
})

const renderPlayer = () =>
  render(
    <CatalogProvider>
      <MemoryRouter initialEntries={['/deck/d1']}>
        <Routes><Route path="/deck/:deckId" element={<Player />} /></Routes>
      </MemoryRouter>
    </CatalogProvider>,
  )

describe('Player', () => {
  it('pages through a deck, renders LaTeX but not currency, and records progress', async () => {
    const { container } = renderPlayer()
    expect(await screen.findByText('Opening')).toBeInTheDocument()
    expect(screen.getByText('1 / 3')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /next/i }))
    await waitFor(() => expect(screen.getByText('2 / 3')).toBeInTheDocument())
    expect(container.querySelectorAll('.katex').length).toBe(2) // title + body; "$5" stays text
    expect(container.textContent).toContain('$5 a trade')
    expect(getProgress('d1')?.pos).toBe(1)

    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(await screen.findByText('Deck finished ✓')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Next: Deck two/ })).toBeInTheDocument()
    expect(getProgress('d1')?.done).toBe(true)
  })

  it('swipes left to advance', async () => {
    renderPlayer()
    const slide = await screen.findByText('Opening')
    fireEvent.touchStart(slide, { touches: [{ clientX: 300, clientY: 200 }] })
    fireEvent.touchEnd(slide, { changedTouches: [{ clientX: 120, clientY: 210 }] })
    await waitFor(() => expect(screen.getByText('2 / 3')).toBeInTheDocument())
  })

  it('resumes an unfinished deck where it was left', async () => {
    localStorage.setItem('fd.progress.v1', JSON.stringify({ d1: { pos: 2, furthest: 2, total: 3, done: false, at: 1 } }))
    _resetProgressCache()
    renderPlayer()
    expect(await screen.findByText('3 / 3')).toBeInTheDocument()
  })

  it('goes full screen in landscape, shows the scaled stage, and unlocks on exit', async () => {
    const lock = vi.fn(async () => {})
    const unlock = vi.fn()
    Object.defineProperty(window.screen, 'orientation', {
      configurable: true, value: { lock, unlock },
    })
    Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, value: true })
    let fsEl: Element | null = null
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => fsEl })
    HTMLElement.prototype.requestFullscreen = async function () {
      fsEl = this
      document.dispatchEvent(new Event('fullscreenchange'))
    }
    document.exitFullscreen = async () => {
      fsEl = null
      document.dispatchEvent(new Event('fullscreenchange'))
    }

    renderPlayer()
    await screen.findByText('Opening')
    fireEvent.click(screen.getByRole('button', { name: /Full screen/ }))
    expect(await screen.findByTestId('fullscreen-stage')).toBeInTheDocument()
    expect(lock).toHaveBeenCalledWith('landscape')
    expect(screen.getByText('Slide 1 of 3')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Next slide' }))
    expect(await screen.findByText('Slide 2 of 3')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Exit full screen/ }))
    await waitFor(() => expect(screen.queryByTestId('fullscreen-stage')).not.toBeInTheDocument())
    expect(unlock).toHaveBeenCalled()
    expect(screen.getByText('2 / 3')).toBeInTheDocument()
  })
})
