"use strict";
// Bộ nhớ đệm để mở lại nhanh (2026-11-13). Chỉ giữ thư viện nặng ít đổi; trang và mã của dự án luôn hỏi mạng trước.
// Đổi CACHE khi thay thư viện lớn (three.min.js...) để máy khách tải bản mới. Không đụng /api, /ws, video, giọng nói.
const CACHE = "tn-v1";
const NANG = ["/three.min.js", "/vrm-bundle.js", "/post-bundle.js", "/gltf-loader.js", "/icon-192.png", "/icon-512.png"];
self.addEventListener("install", e => { self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api") || u.pathname === "/ws") return;
  if (NANG.includes(u.pathname)) {                    // thư viện nặng: lấy trong máy trước
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(r); if (hit) return hit;
      const res = await fetch(r); if (res.ok) c.put(r, res.clone()); return res;
    }));
    return;
  }
  if (r.mode === "navigate" || /\.(html|js|json|webmanifest)$/.test(u.pathname)) {   // trang và mã: mạng trước, mất mạng thì dùng bản cũ
    e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; })
      .catch(() => caches.match(r).then(h => h || Response.error())));
  }
});
