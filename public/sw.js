// Service worker של Vice City Secrets: האפליקציה עובדת גם בלי אינטרנט אחרי הביקור הראשון.
// מספר הגרסה מגיע מ-js/version.js — העלאת גרסה שם מרעננת את המטמון אצל כולם.
importScripts('js/version.js', 'js/data.js');
const CACHE = `vice-city-secrets-${APP.version}`;
// נתיבים יחסיים — עובד גם בתת-תיקייה של GitHub Pages
const CORE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'js/version.js',
  'js/basemap.js',
  'js/data.js',
  'js/app.js',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-512.png',
  'icons/apple-touch-icon.png',
  'icons/favicon-48.png'
];
const INDEX = new URL('index.html', self.registration.scope).href;

// כל התמונות שמוגדרות בנקודות (images/spots/*.webp). קובץ שעוד לא קיים פשוט מדולג.
const IMAGES = [...P, ...DEST].flatMap((p) => (p.images || []).map((m) => m.src));

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(async (c) => {
    await c.addAll(CORE);
    await Promise.all(IMAGES.map((src) => c.add(src).catch(() => {})));
  }).then(() => self.skipWaiting()));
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
