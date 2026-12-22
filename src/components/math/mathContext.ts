// MathContext — whether `$…$` in the current deck is LaTeX (true) or currency
// (false, the default). Set once per deck by the slideshow page from
// deckUsesMath(); every Markdown/MathText below it reads it.
import { createContext, useContext } from 'react'

export const MathContext = createContext(false)
export const MathProvider = MathContext.Provider
export const useMathEnabled = () => useContext(MathContext)
