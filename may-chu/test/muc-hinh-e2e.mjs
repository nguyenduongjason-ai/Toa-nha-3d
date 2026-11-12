// Kiểm tra "gửi đúng bản cho đúng máy" (public/kdt-may.js) trong Chrome thật.
// Chạy: node test/muc-hinh-e2e.mjs
// Kiểm: máy không có card đồ họa → Nhẹ, không tải mô hình Blender; card thật (máy này) → Đẹp, có tải mô hình;
//       ?q=vua ép mức Vừa; người xem tự chọn (localStorage) thắng tự đoán; máy chậm được nhớ cho lần sau.
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath, pathToFileURL } from "node:url";

const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
assert.ok(chrome, "Không tìm thấy Chrome hoặc Edge");
const base = pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "khu-do-thi.html")).href;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function moChrome(gpuThat, port) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kdt-muc-"));
  const co = gpuThat ? ["--use-angle=d3d11", "--ignore-gpu-blocklist"] : ["--disable-gpu", "--enable-unsafe-swiftshader", "--use-angle=swiftshader"];
  const proc = spawn(chrome, ["--headless=new", ...co, "--allow-file-access-from-files", "--user-data-dir=" + dir, "--window-size=1280,720", "--remote-debugging-port=" + port, "about:blank"], { stdio: "ignore" });
  let pages; for (let i = 0; i < 60; i++) { try { pages = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json(); if (pages.length) break; } catch (e) {} await sleep(300); }
  const ws = new WebSocket(pages.find((p) => p.type === "page").webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { const p = pend.get(d.id); pend.delete(d.id); d.error ? p.rej(new Error(JSON.stringify(d.error))) : p.res(d.result); } };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => (await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true })).result.value;
  async function mo(q, cho) {
    await send("Page.navigate", { url: base + "?nohelp=1" + q });
    for (let i = 0; i < 200; i++) { await sleep(300); if (await ev("!!(window.KDT_APP && KDT_APP.ready)")) break; }
    if (cho) for (let i = 0; i < 60; i++) { if (await ev("!!(window.KDT_GLBS && (KDT_GLBS['thap-hoc-tap'] || KDT_GLBS.boQua))")) break; await sleep(300); }
    return ev("({muc: KDT_MAY.muc, nguon: KDT_MAY.nguon, gpu: KDT_MAY.gpu, ly: KDT_MAY.lyDo, glb: JSON.stringify(KDT_GLBS), bong: KDT_MAY.bong, ready: KDT_APP.ready, nut: (document.getElementById('btnQual')||{}).textContent})");
  }
  const dong = () => { try { ws.close(); } catch (e) {} try { spawnSync("taskkill", ["/PID", String(proc.pid), "/T", "/F"], { stdio: "ignore" }); } catch (e) {} try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} };
  return { mo, ev, dong };
}

let ok = 0; const dat = (s) => { ok++; console.log("  đạt:", s); };
try {
  // 1) không có card đồ họa
  const a = await moChrome(false, 9621);
  try {
    let r = await a.mo("", true); console.log("Không card:", JSON.stringify(r));
    assert.equal(r.muc, "nhe"); assert.equal(r.bong, false); assert.match(r.glb, /boQua/); assert.ok(r.ready); dat("không card → Nhẹ, không tải mô hình, cảnh vẫn hiện");
    assert.match(r.nut, /Tự động \(Nhẹ\)/); dat("nút ⚙ ghi Tự động (Nhẹ)");
    r = await a.mo("&q=vua", false); assert.equal(r.muc, "vua"); assert.equal(r.nguon, "địa chỉ ?q="); dat("?q=vua ép mức Vừa");
    await a.ev("localStorage.setItem('kdt_muc','dep')"); r = await a.mo("", false); assert.equal(r.muc, "dep"); assert.equal(r.nguon, "người xem chọn"); dat("người xem chọn Đẹp thắng tự đoán");
    await a.ev("KDT_MAY.chon('tu-dong')"); r = await a.mo("", false); assert.equal(r.muc, "nhe"); dat("chọn lại Tự động thì về Nhẹ");
  } finally { a.dong(); }
  // 2) card đồ họa thật của máy này
  const b = await moChrome(true, 9622);
  try {
    let r = await b.mo("", true); console.log("Card thật:", JSON.stringify(r));
    if (/swiftshader|basic/i.test(r.gpu)) console.log("  (Chrome không dùng được card thật ở chế độ ẩn, bỏ qua phần này)");
    else {
      assert.equal(r.muc, "dep"); assert.match(r.glb, /"thap-hoc-tap":"ok"/); dat("card thật → Đẹp, có tải mô hình Blender");
      await b.ev("KDT_MAY.ghiCham()"); r = await b.mo("", false); assert.equal(r.muc, "vua"); assert.equal(r.nguon, "lần trước máy chậm"); dat("máy bị chậm → lần sau mở Vừa");
    }
  } finally { b.dong(); }
  console.log("TẤT CẢ ĐẠT (" + ok + ")");
} catch (e) { console.error("LỖI:", e.message); process.exitCode = 1; }
