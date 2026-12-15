// Radix offline support. Pages: network first (new deploys show up), cached copy when offline.
// Assets: cache first; Vite gives them hashed names, so a new build means new URLs.
// shortcut: un-hashed files (favicon, manifest) stay cached until CACHE changes; bump it if you edit them.
const CACHE = 'radix-v1'

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
)

const save = (req, res) => {
  if (res.ok) {
    const copy = res.clone()
    caches.open(CACHE).then((c) => c.put(req, copy))
  }
  return res
}

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((res) => save(req, res)).catch(() => caches.match(req)))
    return
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => save(req, res))))
})
