#!/usr/bin/env node
/**
 * 🏗️ Qurilish Korxonasi — Node.js Web Frontend (v3)
 *
 * Zero-dependency Node server:
 *  - Builddan chop etilgan React + Vite fayllarni xizmat qiladi
 *  - /api/* so'rovlarini Python (FastAPI) backend'iga proxylaydi
 *
 * Ishga tushirish:
 *   1) Backend (Python): uvicorn dashboard.app:app --port 8000
 *   2) Frontend (Node):  node web/server.js  (yoki npm start)
 *   -> http://localhost:3000
 *
 * Konfiguratsiya (env):
 *   PORT          - Node server porti (default 3000)
 *   PY_API_URL    - Python API manzili (default http://127.0.0.1:8000)
 */

const http = require("http");
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const PORT = process.env.PORT || 3000;
const PY_API_URL = process.env.PY_API_URL || "http://127.0.0.1:8000";
const PUBLIC_DIR = path.join(__dirname, "public");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

/** Statik faylni o'qish (ETag/304, gzip, xavfsizlik headerlari bilan) */
const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "geolocation=(), microphone=(), camera=()",
};
const COMPRESSIBLE = new Set([".html", ".css", ".js", ".json", ".svg"]);

function sendText(res, status, text) {
  res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8", ...SECURITY_HEADERS });
  res.end(text);
}

function sendIndexFallback(req, res) {
  fs.readFile(path.join(PUBLIC_DIR, "index.html"), (err, html) => {
    if (err) return sendText(res, 404, "404 Not Found");
    res.writeHead(200, { "Content-Type": MIME[".html"], "Cache-Control": "no-cache", ...SECURITY_HEADERS });
    res.end(html);
  });
}

/** Mobil PWA (`/m`, `/m/*`) — o'z scope'i va o'z service worker'i bor. */
function serveMobileIndex(res) {
  fs.readFile(path.join(PUBLIC_DIR, "m", "index.html"), (err, html) => {
    if (err) return sendText(res, 404, "404 Not Found — mobil ilova hali o'rnatilmagan (/m)");
    res.writeHead(200, { "Content-Type": MIME[".html"], "Cache-Control": "no-cache", ...SECURITY_HEADERS });
    res.end(html);
  });
}

function serveStatic(req, res) {
  let urlPath;
  try {
    urlPath = decodeURIComponent(req.url.split("?")[0]);
  } catch {
    // Buzilgan percent-encoding (masalan "/%E0%A4%A") butun serverni yiqitmasligi kerak
    return sendText(res, 400, "400 Bad Request");
  }
  if (urlPath === "/") urlPath = "/index.html";

  // Muhim: SW scope "/m/" bo'lgani uchun sahifa ham "/m/" da ochilishi shart.
  // "/m" (slashsiz) SW scope'iga tushmaydi va offline rejim ishlamaydi.
  if (urlPath === "/m") {
    res.writeHead(301, { Location: "/m/" + (req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : ""), ...SECURITY_HEADERS });
    return res.end();
  }

  // Path traversal himoyasi
  const safePath = path.normalize(urlPath).replace(/^(\.\.[\/\\])+/, "");
  const filePath = path.join(PUBLIC_DIR, safePath);
  if (filePath !== PUBLIC_DIR && !filePath.startsWith(PUBLIC_DIR + path.sep)) {
    return sendText(res, 403, "403 Forbidden");
  }

  fs.stat(filePath, (err, st) => {
    if (err || !st.isFile()) {
      const ext = path.extname(urlPath);
      // /m — mobil PWA (fayl topilmasa ham desktop index.html bermaymiz)
      if (urlPath === "/m" || urlPath === "/m/") return serveMobileIndex(res);
      if (urlPath.startsWith("/m/")) {
        return ext ? sendText(res, 404, "404 Not Found") : serveMobileIndex(res);
      }
      // Statik fayl (kengaytmasi bor) topilmadi -> 404. Ilgari bu yerda
      // index.html 200 bilan qaytardi va brauzer JS/CSS o'rniga HTML olldi.
      if (ext) return sendText(res, 404, "404 Not Found");
      // Faqat kengaytmasiz yo'llar (SPA navigation) uchun fallback
      return sendIndexFallback(req, res);
    }

    const ext = path.extname(filePath).toLowerCase();
    const etag = `W/"${st.size.toString(16)}-${Math.floor(st.mtimeMs).toString(16)}"`;
    const headers = {
      "Content-Type": MIME[ext] || "application/octet-stream",
      // HTML hech qachon keshlanmaydi; CSS/JS qayta tekshiriladi (tez yangilanish)
      "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=0, must-revalidate",
      ETag: etag,
      "Last-Modified": st.mtime.toUTCString(),
      ...SECURITY_HEADERS,
    };

    if (req.headers["if-none-match"] === etag) {
      res.writeHead(304, headers);
      return res.end();
    }

    fs.readFile(filePath, (readErr, data) => {
      if (readErr) return sendText(res, 500, "500 Internal Server Error");

      const accept = String(req.headers["accept-encoding"] || "");
      if (COMPRESSIBLE.has(ext) && data.length > 1024 && /\bgzip\b/.test(accept)) {
        zlib.gzip(data, (gzErr, gz) => {
          if (gzErr) {
            headers["Content-Length"] = data.length;
            res.writeHead(200, headers);
            return res.end(data);
          }
          res.writeHead(200, {
            ...headers,
            "Content-Encoding": "gzip",
            Vary: "Accept-Encoding",
            "Content-Length": gz.length,
          });
          res.end(gz);
          return;
        });
        return;
      }

      headers["Content-Length"] = data.length;
      res.writeHead(200, headers);
      res.end(data);
    });
  });
}

/** /api/* -> Python FastAPI'ga proxy */
function proxyApi(req, res) {
  const pyUrl = new URL(req.url, PY_API_URL);
  const headers = { ...req.headers, host: pyUrl.host };
  const proxyReq = http.request(
    pyUrl,
    { method: req.method, headers },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode, {
        "Content-Type": proxyRes.headers["content-type"] || "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
      });
      proxyRes.pipe(res);
    }
  );
  proxyReq.on("error", (e) => {
    res.writeHead(502, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({
      error: `Python backend'ga ulanishda xatolik: ${e.message}`,
      hint: `PY_API_URL=${PY_API_URL} manzilida uvicorn dashboard.app:app ishlayotganini tekshiring`,
    }));
  });
  req.pipe(proxyReq);
}

/** /health — servis holati */
function health(req, res) {
  res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify({
    status: "ok",
    node: true,
    python_api: PY_API_URL,
    time: new Date().toISOString(),
  }));
}

const server = http.createServer((req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    if (url.pathname === "/health") return health(req, res);
    if (url.pathname.startsWith("/api/")) return proxyApi(req, res);
    return serveStatic(req, res);
  } catch (e) {
    // Kutilmagan xato butun jarayonni yiqitmasin (aks holda konteyner restart bo'ladi)
    console.error("So'rovda xato:", e && e.message);
    if (!res.headersSent) sendText(res, 500, "500 Internal Server Error");
    else res.end();
  }
});

server.listen(PORT, () => {
  console.log(`🏗️  Node.js frontend ishga tushdi: http://localhost:${PORT}`);
  console.log(`🔌 Python API proxy: ${PY_API_URL}`);
  console.log(`📁 Static papka: ${PUBLIC_DIR}`);
});