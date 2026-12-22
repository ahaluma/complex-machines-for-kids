// Keeps the whole site for offline use. Every published version has its own store: it is filled
// completely before it takes over, so pages never mix files of two versions.
const VERSION = 'dev'; // the workflow puts the commit here
const STORE = `aufgemacht-${VERSION}`;

/** All files, read from the page, its styles and its manifest, so that no list has to be kept. */
async function files() {
  const text = async (f) => (await fetch(f, { cache: 'reload' })).text();
  const [page, style, manifest] = await Promise.all(['index.html', 'style.css', 'manifest.webmanifest'].map(text));
  const named = [...page.matchAll(/(?:src|href)="(.*?)"/g), ...style.matchAll(/url\('(.*?)'\)/g), ...manifest.matchAll(/"src": "(.*?)"/g)].map((m) => m[1]);
  return [...new Set(['./', 'index.html', ...named])];
}

self.addEventListener('install', (e) => e.waitUntil((async () => {
  const store = await caches.open(STORE);
  await store.addAll((await files()).map((f) => new Request(f, { cache: 'reload' })));
  await self.skipWaiting();
})()));

self.addEventListener('activate', (e) => e.waitUntil((async () => {
  // The address is shared with other sites, so only stores of this one are removed
  for (const k of await caches.keys()) if (k.startsWith('aufgemacht-') && k !== STORE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => (await (await caches.open(STORE)).match(e.request, { ignoreSearch: true })) || fetch(e.request))());
});
