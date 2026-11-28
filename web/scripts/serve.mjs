// Minimal static server that behaves like GitHub Pages for the deployed
// site at the repository root: clean URLs, 404.html with a 404 status,
// and byte ranges for video.
//
//   node scripts/serve.mjs [port] [dir]     (defaults: 3219, repo root)
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const web = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.argv[2] || process.env.PORT || 3219);
const dir = resolve(process.argv[3] || resolve(web, ".."));

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
};

const isFile = (p) => existsSync(p) && statSync(p).isFile();

function resolvePath(urlPath) {
  const clean = normalize(decodeURIComponent(urlPath)).replace(/^[/\\]+/, "");
  const base = join(dir, clean);
  if (!base.startsWith(dir + sep) && base !== dir) return null;
  for (const p of [base, base + ".html", join(base, "index.html")]) if (isFile(p)) return p;
  return null;
}

createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  let file = resolvePath(url.pathname);
  let status = 200;
  if (!file || url.pathname.startsWith("/web/") || url.pathname.startsWith("/.git")) {
    file = join(dir, "404.html");
    status = 404;
  }
  const type = TYPES[extname(file).toLowerCase()] || "application/octet-stream";
  const size = statSync(file).size;
  const range = status === 200 && req.headers.range?.match(/bytes=(\d*)-(\d*)/);
  if (range) {
    const start = range[1] ? Number(range[1]) : 0;
    const end = range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    res.writeHead(206, {
      "Content-Type": type,
      "Content-Range": `bytes ${start}-${end}/${size}`,
      "Accept-Ranges": "bytes",
      "Content-Length": end - start + 1,
    });
    if (req.method === "HEAD") return res.end();
    return createReadStream(file, { start, end }).pipe(res);
  }
  res.writeHead(status, { "Content-Type": type, "Content-Length": size, "Accept-Ranges": "bytes" });
  if (req.method === "HEAD") return res.end();
  createReadStream(file).pipe(res);
}).listen(port, () => console.log(`serving ${dir} at http://localhost:${port}`));
