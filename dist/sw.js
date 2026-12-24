/* MyAutoStats Service Worker — caches app shell ONLY (zero user CSV/DB caching, zero ad/analytics caching) */
const CACHE_NAME = 'myautostats-shell-0793fa68d3';
const PRECACHE_URLS = ["/pl/", "/en/", "/pl/re-auto/", "/en/re-auto/", "/manifest.webmanifest", "/manifest-en.webmanifest", "/assets/style.css?v=e8c37b2f", "/assets/app.js?v=44b9f7e0", "/assets/wrapped.js?v=677e74e8", "/assets/fonts/ibm-plex-sans-latin-ext.woff2", "/assets/fonts/ibm-plex-sans-latin.woff2", "/assets/fonts/jetbrains-mono-latin-ext.woff2", "/assets/fonts/jetbrains-mono-latin.woff2", "/assets/icons/apple-touch-icon.png", "/assets/icons/icon-192.png", "/assets/icons/icon-512.png"];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith('myautostats-shell-') && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (!req || req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch (_) {
    return;
  }

  // Strictly same-origin only — never touch Google AdSense, GTM, GA4, or external CDNs
  if (url.origin !== self.location.origin) return;

  // Never cache backup/data endpoints or non-shell queries
  const p = url.pathname;
  if (p.endsWith('.csv') || p.endsWith('.json') || p === '/sw.js') return;

  // Cache-first for static app-shell assets (CSS, JS, self-hosted fonts, icons, manifest)
  if (
    p.startsWith('/assets/fonts/') ||
    p.startsWith('/assets/icons/') ||
    p === '/manifest.webmanifest' ||
    p === '/manifest-en.webmanifest' ||
    p === '/assets/style.css' ||
    p === '/assets/app.js' ||
    p === '/assets/wrapped.js' ||
    p === '/assets/calc.js' ||
    p === '/assets/theme-toggle.js'
  ) {
    event.respondWith(
      caches.match(req).then((hit) => {
        if (hit) return hit;
        return fetch(req).then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
          }
          return res;
        });
      })
    );
    return;
  }

  // Network-first for HTML navigations so hotfixes always apply immediately while online
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok && (p === '/pl/' || p === '/en/' || p === '/pl/re-auto/' || p === '/en/re-auto/')) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match('/pl/')))
    );
  }
});
