// Service worker: האפליקציה עובדת גם בלי אינטרנט אחרי הביקור הראשון.
// בכל שינוי בקבצים — העלו את מספר הגרסה כדי שהמשתמשים יקבלו את העדכון.
const VERSION = 'v4';
const CACHE = `gta6-money-map-${VERSION}`;
// נתיבים יחסיים — עובד גם בתת-תיקייה של GitHub Pages
const CORE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-512.png',
  'icons/apple-touch-icon.png',
  'icons/favicon-48.png'
];
const INDEX = new URL('index.html', self.registration.scope).href;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // דפים: קודם רשת (כדי לקבל עדכונים), ואם אין אינטרנט — מהמטמון
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(INDEX, copy)); return res; })
        .catch(() => caches.match(INDEX))
    );
    return;
  }

  // גופנים של Google וקבצים מקומיים: קודם מטמון, ובמקביל רענון ברקע
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin === self.location.origin || isFont) {
    e.respondWith(
      caches.match(req).then((hit) => {
        const net = fetch(req).then((res) => {
          if (res && (res.ok || res.type === 'opaque')) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        }).catch(() => hit);
        return hit || net;
      })
    );
  }
});
