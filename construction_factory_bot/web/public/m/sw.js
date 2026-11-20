/*
 * Mobil PWA service worker — scope: /m/
 *
 * TZ 11-D: "Sayt mobil telefonda ilova kabi ishlaydi, offline rejimda
 * katalog va buyurtma saqlaydi."
 *
 * Struktura:
 *   - App shell (HTML/CSS/JS) — keshdan birinchi (offline ishlashi uchun)
 *   - Navigatsiya — tarmoq, bo'lmasa keshdagi shell
 *   - /api/* — hech qachon keshlanmaydi (ma'lumot yangi bo'lishi kerak);
 *     yozish so'rovlari ilovaning localStorage navbati orqali yuboriladi.
 */
const CACHE = "qurilish-mobile-v2";
const SHELL = ["/m/", "/m/index.html", "/m/m.css", "/m/m.js", "/m/manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL)).catch(() => null)
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith("qurilish-mobile-") && k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;               // yozish so'rovlari navbatda

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname === "/health") return; // API keshsiz

  // Navigatsiya: tarmoq -> keshdagi shell
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put("/m/index.html", copy)).catch(() => null);
          return res;
        })
        .catch(() => caches.match("/m/index.html").then((r) => r || caches.match("/m/")))
    );
    return;
  }

  // Statik: kesh-birinchi, orqada yangilash (stale-while-revalidate)
  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => null);
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});