// SlideFit — when set (to a minimum height in px), SlideFrame drops its fixed
// 16:9 box and internal scrolling, so the slide renders at its natural height
// (never shorter than the given minimum). The full-screen stage uses this and
// then scales the whole slide to fit the screen, so nothing ever scrolls.
import { createContext, useContext } from 'react'

export const SlideFitContext = createContext<number | null>(null)
export const useSlideFit = () => useContext(SlideFitContext)
