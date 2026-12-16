// Double Take Harbor — static server for the game/ folder.
// Node 22, builtins only. Serves index.html at / and game assets
// with correct content types; anything missing gets a plain 404.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "game");
const port = Number(process.env.PORT) || 8080;

const types = {
  ".html": "text/html; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".json": "application/json",
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", "http://localhost");
    let path = decodeURIComponent(url.pathname);
    if (path === "/") path = "/index.html";
    // Resolve inside game/ only — no escaping via ../ segments.
    const file = normalize(join(root, path));
    if (!file.startsWith(root)) {
      res.writeHead(403, { "content-type": "text/plain" });
      return res.end("Forbidden");
    }
    const body = await readFile(file);
    res.writeHead(200, {
      "content-type": types[extname(file).toLowerCase()] || "application/octet-stream",
      "cache-control": "no-cache",
    });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("404 — not found");
  }
});

server.listen(port, () => {
  console.log(`Double Take Harbor serving game/ on http://localhost:${port}`);
});
