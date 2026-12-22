// AI Tutor (phone) service worker (generated from sw.template.js at build time).
//  - App shell: precached on install, served cache-first, replaced per build.
//  - catalog.json: network-first (so new decks appear), cached copy offline.
//  - decks/*.json and img/*: cache-first. Their names carry a content hash, so a
//    cached copy is never stale; an edited deck arrives under a new name.
const VERSION = '__VERSION__'
const SHELL = `fd-shell-${VERSION}`
const CONTENT = 'fd-content-v1' // shared with src/offline.ts
const PRECACHE = __PRECACHE__

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL)
    await c.addAll(PRECACHE.map((f) => new Request(f, { cache: 'reload' })))
    // The first visit loads the catalogue before this worker controls the page,
    // so store a copy now; otherwise the app could not open offline later.
    try {
      await (await caches.open(CONTENT)).add(new Request('content/catalog.json', { cache: 'no-cache' }))
    } catch { /* offline install: the next online visit stores it */ }
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('fd-shell-') && k !== SHELL) await caches.delete(k)
    await self.clients.claim()
  })())
})

async function networkFirst(req) {
  const cache = await caches.open(CONTENT)
  try {
    const ctl = new AbortController()
    const t = setTimeout(() => ctl.abort(), 5000)
    const res = await fetch(req, { cache: 'no-cache', signal: ctl.signal })
    clearTimeout(t)
    if (res.ok) await cache.put(req, res.clone())
    return res
  } catch (err) {
    const hit = await cache.match(req, { ignoreSearch: true })
    if (hit) return hit
    throw err
  }
}

async function cacheFirst(req, cacheName) {
  const cache = await caches.open(cacheName)
  const hit = await cache.match(req, { ignoreSearch: true })
  if (hit) return hit
  // no-store: the only copy on the phone is the one in Cache Storage, so
  // "Remove from phone" really removes it (no leftover in the HTTP cache).
  const res = await fetch(req, { cache: 'no-store' })
  if (res.ok) await cache.put(req, res.clone())
  return res
}

self.addEventListener('fetch', (e) => {
  const req = e.request
  const url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== self.location.origin) return
  const scope = new URL(self.registration.scope)
  const path = url.pathname.slice(scope.pathname.length)
  if (path === 'content/catalog.json') return e.respondWith(networkFirst(req))
  if (path.startsWith('content/')) return e.respondWith(cacheFirst(req, CONTENT))
  if (req.mode === 'navigate') {
    return e.respondWith((async () => (await caches.match('./', { cacheName: SHELL })) || fetch(req))())
  }
  e.respondWith((async () => (await caches.match(req, { cacheName: SHELL })) || fetch(req))())
})
