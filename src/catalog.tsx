// Loads the catalogue once and shares it with every page.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { fetchCatalog, type Catalog } from './data'
import { pruneStale } from './offline'

interface CatalogState {
  catalog: Catalog | null
  error: string | null
}

const Ctx = createContext<CatalogState>({ catalog: null, error: null })

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CatalogState>({ catalog: null, error: null })
  useEffect(() => {
    let live = true
    fetchCatalog().then(
      (catalog) => {
        if (!live) return
        setState({ catalog, error: null })
        void pruneStale(catalog).catch(() => 0)
      },
      (e: Error) => live && setState({ catalog: null, error: e.message }),
    )
    return () => {
      live = false
    }
  }, [])
  return <Ctx.Provider value={state}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCatalog = () => useContext(Ctx)
