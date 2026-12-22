import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Home from './pages/Home'
import SpecPage from './pages/SpecPage'
import Player from './pages/Player'

/** Each page opens at its top, not at the previous page's scroll position. */
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => window.scrollTo({ top: 0 }), [pathname])
  return null
}

export default function App() {
  return (
    <>
    <ScrollToTop />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/spec/:specId" element={<SpecPage />} />
      <Route path="/deck/:deckId" element={<Player />} />
      <Route path="*" element={<Home />} />
    </Routes>
    </>
  )
}
