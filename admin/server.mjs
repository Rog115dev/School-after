/**
 * Production admin static server (Node only — no Vite preview).
 * - Serves dist/ with correct MIME types
 * - Proxies /api and /uploads to the backend
 * - SPA fallback to index.html ONLY for non-file routes
 * - Never returns HTML for /assets/* (fixes white page)
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(__dirname, "dist");
const PORT = Number(process.env.PORT || 5174);
const API = new URL(process.env.API_PROXY || "http://127.0.0.1:4100");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".map": "application/json",
};

if (!fs.existsSync(path.join(dist, "index.html"))) {
  console.error("Missing dist/. Run: npm run build");
  process.exit(1);
}

function sendFile(res, filePath, status = 200) {
  const ext = path.extname(filePath).toLowerCase();
  const type = MIME[ext] || "application/octet-stream";
  const data = fs.readFileSync(filePath);
  res.writeHead(status, {
    "Content-Type": type,
    "Content-Length": data.length,
    "Cache-Control": ext === ".html" ? "no-store" : "public, max-age=31536000, immutable",
  });
  res.end(data);
}

function proxy(req, res) {
  const target = new URL(req.url, API);
  const headers = { ...req.headers, host: API.host };
  const upstream = http.request(
    target,
    { method: req.method, headers },
    (up) => {
      res.writeHead(up.statusCode || 502, up.headers);
      up.pipe(res);
    }
  );
  upstream.on("error", (err) => {
    res.writeHead(502, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: `API proxy failed: ${err.message}` }));
  });
  req.pipe(upstream);
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);

  if (urlPath.startsWith("/api") || urlPath.startsWith("/uploads")) {
    proxy(req, res);
    return;
  }

  const safe = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(dist, safe);

  if (
    filePath.startsWith(dist) &&
    fs.existsSync(filePath) &&
    fs.statSync(filePath).isFile()
  ) {
    sendFile(res, filePath);
    return;
  }

  if (urlPath.startsWith("/assets/")) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Asset not found");
    return;
  }

  sendFile(res, path.join(dist, "index.html"));
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Admin static server http://0.0.0.0:${PORT} (API → ${API.origin})`);
});
