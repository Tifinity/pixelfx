#!/usr/bin/env node
// Serve the repo so the gallery can load the effects as modules: node tools/serve.mjs [port]
// then open http://localhost:8080/gallery/

import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { join, extname, normalize, sep } from "node:path";
import { ROOT } from "./lib/fxlib.mjs";

const PORT = +(process.argv[2] ?? 8080);
const REVIEWS_FILE = join(ROOT, "reviews.json");
const VALID_STATUS = new Set(["", "revise", "keep", "done"]);
let writeQueue = Promise.resolve();

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json", ".png": "image/png", ".gif": "image/gif",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".md": "text/plain; charset=utf-8", ".mp4": "video/mp4",
};

async function loadReviews() {
  try {
    const raw = await readFile(REVIEWS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function readJsonBody(req, maxBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error("payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"));
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }).end(JSON.stringify(data));
}

createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (path === "/api/reviews") {
    if (req.method === "GET") {
      return sendJson(res, 200, await loadReviews());
    }
    if (req.method === "POST") {
      try {
        const body = await readJsonBody(req);
        const id = typeof body.id === "string" ? body.id.trim() : "";
        if (!id || id.includes("..") || id.length > 120) {
          return sendJson(res, 400, { ok: false, error: "invalid id" });
        }
        const rating = Number.isInteger(body.rating) ? Math.max(0, Math.min(5, body.rating)) : 0;
        const status = typeof body.status === "string" && VALID_STATUS.has(body.status) ? body.status : "";
        const note = typeof body.note === "string" ? body.note.slice(0, 4000) : "";

        const reviews = await new Promise((resolve, reject) => {
          writeQueue = writeQueue.then(async () => {
            const current = await loadReviews();
            if (rating === 0 && !status && !note.trim()) {
              delete current[id];
            } else {
              current[id] = { rating, status, note, updatedAt: new Date().toISOString() };
            }
            await writeFile(REVIEWS_FILE, JSON.stringify(current, null, 2) + "\n", "utf8");
            return current;
          });
          writeQueue.then(resolve, reject);
        });
        return sendJson(res, 200, { ok: true, reviews });
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: String(err?.message ?? err) });
      }
    }
    return sendJson(res, 405, { ok: false, error: "method not allowed" });
  }
  if (path === "/") return res.writeHead(302, { location: "/gallery/" }).end();
  if (path.endsWith("/")) path += "index.html";
  const file = normalize(join(ROOT, path));
  if (!file.startsWith(ROOT + sep)) return res.writeHead(403).end();
  try {
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" }).end(body);
  } catch {
    res.writeHead(404).end("not found");
  }
}).listen(PORT, () => console.log(`gallery: http://localhost:${PORT}/gallery/`));
