const CACHE_NAME = 'perfect-building-v1';
const OFFLINE_URL = '/offline';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll([
        '/',
        '/index.html',
        '/css/index.css',
        '/js/main.js',
        '/manifest.json',
        '/sw.js',
      ]);
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
});

self.addEventListener('fetch', (event) => {
  // API so'rovlarini proxy qilish
  if (event.request.url.includes('localhost:8000') || event.request.url.includes('127.0.0.1:8000')) {
    event.respondWith(
      fetch(event.request).then((response) => {
        // CORS va auth headerlari saqlash
        const modifiedHeaders = new Headers(response.headers);
        modifiedHeaders.set('Access-Control-Allow-Origin', '*');
        modifiedHeaders.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
        modifiedHeaders.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');

        return new response(response.body, {
          status: response.status,
          statusText: response.statusText,
          headers: modifiedHeaders,
        });
      }).catch(() => {
        return new Response(JSON.stringify({ error: 'Backend unavailable' }), {
          status: 502,
          headers: { 'Content-Type': 'application/json' }
        });
      })
    );
    return;
  }

  // Statik fayllarni cache qilish
  if (event.request.method === 'GET') {
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }

        return fetch(event.request).then((response) => {
          // Faqat GET so'rovlar uchun cache qilish
          if (response.status === 200) {
            const responseToCache = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }
          return response;
        });
      }).catch(() => {
        // Offline rejim: offline sahifasini qaytaramiz
        if (event.request.mode === 'navigate') {
          return caches.match(OFFLINE_URL);
        }
      })
    );
  }
});