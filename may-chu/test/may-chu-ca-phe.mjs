// Máy chủ thử nhỏ cho Quán cà phê khi không chạy được `wrangler dev` (ví dụ Windows chặn workerd.exe).
// Phục vụ thư mục public/ + đúng mã /api/ca-phe/* trong src/ca-phe.js. Khóa đọc từ .dev.vars (LK_URL, LK_KEY, LK_SECRET).
// Chạy: node test/may-chu-ca-phe.mjs [cổng=8791]   rồi: node test/ca-phe-e2e.mjs 8791
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { xuLyCaPhe } from "../src/ca-phe.js";

const here = path.dirname(fileURLToPath(import.meta.url)), goc = path.join(here, ".."), pub = path.join(goc, "public");
const port = +(process.argv[2] || 8791);
const env = { CHO_MO: "1" };
try { for (const d of fs.readFileSync(path.join(goc, ".dev.vars"), "utf8").split(/\r?\n/)) { const m = d.match(/^([A-Z_]+)=(.*)$/); if (m) env[m[1]] = m[2].replace(/^"|"$/g, ""); } } catch (e) { console.warn("Không có .dev.vars: /api/ca-phe sẽ trả chua_bat"); }
const KIEU = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".webmanifest": "application/manifest+json", ".glb": "model/gltf-binary", ".wasm": "application/wasm" };

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1:" + port);
  if (url.pathname.startsWith("/api/ca-phe/")) {
    const body = req.method === "POST" ? await new Promise((ok) => { let s = ""; req.on("data", (c) => (s += c)); req.on("end", () => ok(s)); }) : undefined;
    const h = {}; for (const [k, v] of Object.entries(req.headers)) if (k === "origin" || k === "content-type") h[k] = v;
    const r = await xuLyCaPhe(new Request(url, { method: req.method, headers: h, body }), env, url);
    res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(await r.text()); return;
  }
  let p = decodeURIComponent(url.pathname); if (p === "/") p = "/index.html"; if (!path.extname(p)) p += ".html";
  const f = path.join(pub, path.normalize(p));
  if (!f.startsWith(pub) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end("khong co"); return; }
  res.writeHead(200, { "content-type": KIEU[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" }); fs.createReadStream(f).pipe(res);
}).listen(port, "127.0.0.1", () => console.log("Máy chủ thử Quán cà phê: http://127.0.0.1:" + port + "/khu-do-thi  (gọi nhóm " + (env.LK_URL ? "BẬT" : "TẮT") + ")"));
