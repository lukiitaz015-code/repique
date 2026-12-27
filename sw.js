// Guarda el sitio para jugar sin internet. Con conexión siempre busca primero la versión nueva.
const CACHE = 'bravios-aed630427f', FILES = ['./', 'jugar.html', 'manifest.webmanifest', 'img/icono-192.png', 'img/icono-512.png'];
// algunos servidores sirven /jugar.html como /jugar: se guarda siempre con el mismo nombre
const key = (u) => { const p = new URL(u, self.registration.scope); return p.origin + p.pathname.replace(/\/index(\.html)?$/, '/').replace(/\.html$/, ''); };
// una respuesta que vino de una redirección no se puede usar para abrir una página: se copia limpia
const clean = async (r) => (r.redirected ? new Response(await r.blob(), { status: r.status, headers: r.headers }) : r);
self.addEventListener('install', (e) => e.waitUntil((async () => { const c = await caches.open(CACHE); await Promise.all(FILES.map(async (f) => { const r = await fetch(f, { cache: 'no-cache' }); if (!r.ok) throw new Error(f); await c.put(key(f), await clean(r)); })); await self.skipWaiting(); })()));
self.addEventListener('activate', (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('bravios-') && k !== CACHE) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', (e) => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || q.headers.has('range') || /\.(mp4)$/.test(u.pathname)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try { const r = await clean(await fetch(q)); if (r.ok) e.waitUntil(c.put(key(q.url), r.clone())); return r; } catch (x) { const r = await c.match(key(q.url)); if (r) return r; throw x; }
  })());
});
