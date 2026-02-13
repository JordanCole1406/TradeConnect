// TradeConnect Service Worker
// Provides offline caching and app-like experience

const CACHE_NAME = 'tradeconnect-v1';
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/styles.css',
    '/app.js',
    '/manifest.json',
    '/icons/icon-192.svg',
    '/icons/icon-512.svg'
];

const EXTERNAL_ASSETS = [
    'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap',
    'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
    'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
];

// Install: cache all static assets
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log('[SW] Caching static assets');
            // Cache external assets separately (best-effort)
            EXTERNAL_ASSETS.forEach(url => {
                cache.add(url).catch(() => console.log('[SW] Could not cache:', url));
            });
            return cache.addAll(STATIC_ASSETS);
        })
    );
    // Activate immediately
    self.skipWaiting();
});

// Activate: clean up old caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys
                    .filter((key) => key !== CACHE_NAME)
                    .map((key) => {
                        console.log('[SW] Removing old cache:', key);
                        return caches.delete(key);
                    })
            );
        })
    );
    // Take control of all pages immediately
    self.clients.claim();
});

// Fetch: serve from cache, fall back to network (stale-while-revalidate)
self.addEventListener('fetch', (event) => {
    const { request } = event;

    // Skip non-GET requests
    if (request.method !== 'GET') return;

    // Skip map tile requests (always fetch fresh)
    if (request.url.includes('tile.openstreetmap.org')) {
        event.respondWith(
            fetch(request).catch(() => caches.match(request))
        );
        return;
    }

    // For everything else: cache-first, network fallback
    event.respondWith(
        caches.match(request).then((cached) => {
            // Return cached version immediately
            const networkFetch = fetch(request).then((response) => {
                // Update cache in background
                if (response.ok) {
                    const clone = response.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(request, clone);
                    });
                }
                return response;
            }).catch(() => {
                // If both cache and network fail, show offline page
                if (request.destination === 'document') {
                    return caches.match('/index.html');
                }
                return undefined;
            });

            return cached || networkFetch;
        })
    );
});
