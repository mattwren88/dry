// Keeps a copy of the whole app on the device so it opens without a connection.
// FILES and VERSION are filled in by scripts/package.js. A new version downloads
// in the background and takes over once the app has been fully closed.
/* global FILES, VERSION */
const PREFIX = 'dry-';
const CACHE = PREFIX + VERSION;

self.addEventListener('install', (event) => {
  // 'reload' skips the browser's own cache, so old files can't slip in.
  const requests = FILES.map((file) => new Request(file, { cache: 'reload' }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(requests)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(
        names
          .filter((name) => name.startsWith(PREFIX) && name !== CACHE)
          .map((name) => caches.delete(name)),
      ),
    ),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const wanted = request.mode === 'navigate' ? 'index.html' : request;
  event.respondWith(
    caches
      .open(CACHE)
      .then((cache) => cache.match(wanted, { ignoreSearch: true }))
      .then((saved) => saved ?? fetch(request)),
  );
});
