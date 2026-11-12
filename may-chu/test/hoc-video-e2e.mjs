// Học bằng video ở tầng 7 trong Chrome thật: nút Bắt đầu học, màn hình lớn, khóa chặng, tự mở chặng kế khi xem xong.
// Chạy: node test/hoc-video-e2e.mjs [cổng] [ảnh.png] (cần npm run dev đang chạy).
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const port = process.argv[2] || "8787", shot = process.argv[3], cdp = 9337;
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hv-e2e-"));
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--autoplay-policy=no-user-gesture-required", "--user-data-dir=" + dir, "--window-size=1100,700", "--remote-debugging-port=" + cdp, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? "OK   " : "LỖI ") + m); if (!c) fails++; };
try {
  for (let i = 0; i < 50; i++) { try { const l = await (await fetch("http://127.0.0.1:" + cdp + "/json/list")).json(); if (l.length) break; } catch {} await sleep(300); }
  const t = await (await fetch("http://127.0.0.1:" + cdp + "/json/new?http://localhost:" + port + "/?floor=7&q=low", { method: "PUT" })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const w = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && w.has(m.id)) { w.get(m.id)(m); w.delete(m.id); } };
  const call = (method, params = {}) => new Promise((r) => { const i = ++id; w.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (e) => { const r = await call("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true }); return r.result?.result?.value; };
  const until = async (e, ms = 90000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await ev(e)) return true; } catch {} await sleep(300); } return false; };
  ok(await until("document.getElementById('hvbtn')&&document.getElementById('hvbtn').style.display==='block'"), "ở tầng 7 hiện nút Bắt đầu học");
  await ev("document.getElementById('hvbtn').click()");
  ok(await ev("document.getElementById('hv').style.display") === "flex", "bấm nút thì mở màn hình lớn");
  ok(await until("(()=>{const v=document.getElementById('hvv');return v.readyState>=2&&v.videoWidth>0})()", 30000), "video chặng 1 tải được (có hình)");
  ok(await ev("document.getElementById('hvt').textContent") === "Chặng 1: Mở đèn", "tiêu đề chặng 1");
  ok(await ev("document.querySelectorAll('#hvc button:disabled').length") === 6, "chặng 2–7 đang khóa");
  if (shot) { const r = await call("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(shot, Buffer.from(r.result.data, "base64")); }
  await ev("document.getElementById('hvv').dispatchEvent(new Event('ended'))");   // giả lập xem xong (máy thử trên máy không hỗ trợ tua); phát thật từng đoạn chưa thử
  ok(await until("document.querySelectorAll('#hvc button:disabled').length===5", 20000), "xem xong chặng 1 thì mở chặng 2");
  ok(await ev("document.getElementById('hvc').children[0].textContent.startsWith('✓')"), "chặng 1 có dấu ✓");
  await ev("document.getElementById('hvx').click()");
  ok(await ev("document.getElementById('hv').style.display") === "none", "đóng thì ẩn màn hình lớn");
  await ev("goFloor(4)");
  ok(await until("document.getElementById('hvbtn').style.display==='none'", 20000), "sang tầng khác thì ẩn nút");
} finally { try { spawnSync("taskkill", ["/PID", String(proc.pid), "/T", "/F"], { stdio: "ignore" }); } catch {} try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} }
console.log(fails ? "CÓ " + fails + " LỖI" : "TẤT CẢ ĐẠT"); process.exit(fails ? 1 : 0);
