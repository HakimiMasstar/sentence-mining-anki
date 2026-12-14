// Bump the version when the app-shell file list changes.
const CACHE_NAME = 'kminer-v2';
const APP_SHELL = [
    './',
    './index.html',
    './styles.css',
    './manifest.json',
    './icon-192.png',
    './icon-512.png'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(APP_SHELL))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

// Network-first for this site's own files so updates show up right away;
// the cache is only used when offline. Gemini API calls (cross-origin POST) are left alone.
self.addEventListener('fetch', event => {
    const req = event.request;
    if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

    // cache: 'no-cache' makes the browser check with the server every time, so a new index.html never
    // gets paired with an old styles.css from the browser's HTTP cache. (A navigation Request can't be
    // re-initialised, so fetch it by URL.)
    const fresh = req.mode === 'navigate'
        ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
        : fetch(req, { cache: 'no-cache' });

    event.respondWith(
        fresh
            .then(res => {
                if (res.ok) {
                    const copy = res.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
                }
                return res;
            })
            .catch(() => caches.match(req, { ignoreSearch: true }))
    );
});
