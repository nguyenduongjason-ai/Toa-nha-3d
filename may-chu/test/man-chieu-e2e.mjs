// Màn chiếu Hội trường trong Chrome thật: tạo một video thử ngay trong trang (webm vẽ từ canvas), chiếu lên màn 3D.
// Chạy: node test/man-chieu-e2e.mjs [cổng] [ảnh.png]. Không kiểm tra được: link kho Xeon thật, YouTube thật (cần mạng).
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const port = process.argv[2] || "8787", shot = process.argv[3], cdp = 9335;
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mc-e2e-"));
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--autoplay-policy=no-user-gesture-required", "--user-data-dir=" + dir, "--window-size=1100,700", "--remote-debugging-port=" + cdp, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? "OK   " : "LỖI ") + m); if (!c) fails++; };
try {
  for (let i = 0; i < 50; i++) { try { const l = await (await fetch("http://127.0.0.1:" + cdp + "/json/list")).json(); if (l.length) break; } catch {} await sleep(300); }
  const t = await (await fetch("http://127.0.0.1:" + cdp + "/json/new?http://localhost:" + port + "/?floor=2&q=low", { method: "PUT" })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const w = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && w.has(m.id)) { w.get(m.id)(m); w.delete(m.id); } };
  const call = (method, params = {}) => new Promise((r) => { const i = ++id; w.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (e) => { const r = await call("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true }); return r.result?.result?.value; };
  const until = async (e, ms = 90000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await ev(e)) return true; } catch {} await sleep(300); } return false; };
  ok(await until("document.getElementById('mc')&&document.getElementById('mc').style.display==='block'"), "vào Hội trường thì hiện bảng Màn chiếu");
  // tạo video thử: canvas đổi màu 1.5 giây -> webm -> blob URL
  const blobUrl = await ev(`(async()=>{const c=document.createElement('canvas');c.width=320;c.height=180;const g=c.getContext('2d');const s=c.captureStream(15);const rec=new MediaRecorder(s,{mimeType:'video/webm'});const ch=[];rec.ondataavailable=e=>ch.push(e.data);rec.start();let n=0;const iv=setInterval(()=>{g.fillStyle='hsl('+(n*20)+',80%,50%)';g.fillRect(0,0,320,180);n++;},60);await new Promise(r=>setTimeout(r,2500));clearInterval(iv);rec.stop();await new Promise(r=>rec.onstop=r);return URL.createObjectURL(new Blob(ch,{type:'video/webm'}));})()`);
  ok(typeof blobUrl === "string" && blobUrl.startsWith("blob:"), "tạo được video thử");
  await ev(`document.getElementById('mclink').value=${JSON.stringify(blobUrl)};document.getElementById('mcplay').click()`);
  ok(await until("window.manChieu&&window.manChieu.material.map&&window.manChieu.material.map.isVideoTexture", 20000), "màn 3D đã dùng ảnh video (VideoTexture)");
  ok(await until("(()=>{const v=document.querySelector('body > video');return v&&v.readyState>=2&&v.currentTime>0})()", 10000), "video đang chạy (currentTime tăng)");
  if (shot) { const r = await call("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(shot, Buffer.from(r.result.data, "base64")); }
  await ev("document.getElementById('mcbig').click()");
  ok(await ev("document.getElementById('mcov').style.display")==="block", "phóng to: khung nổi hiện");
  await ev("document.getElementById('mcstop').click()");
  ok(await ev("!window.manChieu.material.map.isVideoTexture"), "dừng thì màn trở về hình cũ");
  await ev("goFloor(4)");
  ok(await until("document.getElementById('mc').style.display==='none'", 20000), "rời Hội trường thì ẩn bảng điều khiển");
} finally { try { spawnSync("taskkill", ["/PID", String(proc.pid), "/T", "/F"], { stdio: "ignore" }); } catch {} try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} }
console.log(fails ? "CÓ " + fails + " LỖI" : "TẤT CẢ ĐẠT"); process.exit(fails ? 1 : 0);
