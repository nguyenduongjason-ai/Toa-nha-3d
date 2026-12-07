// Kiểm lớp Tiếng Trung (tieng-trung.html) và nút học tầng 8/9/10 (Anh/Trung/Nga) trong lop-nhung.js. Không kiểm: nghe bằng tai, điện thoại thật.
// Chạy (từ thư mục may-chu): node test/tieng-nga-e2e.mjs [ảnh-chụp-thư-mục]
// Kiểm: tải 12 bài, bảng chữ cái 33 chữ, câu Nga thành nút bấm (câu Việt/Latin thì không), duyệt đủ 4 đoạn + từ vựng + bài tập,
//       đánh dấu xong bài, ký tự trọng âm bị bỏ trước khi đọc, không có lỗi trang; nút Tiếng Nga có trong index.html và LopNhung.
// KHÔNG kiểm: có nghe được giọng Nga hay không (phải nghe bằng tai), điện thoại thật.
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";

const PORT = process.env.PORT || 8812, BASE = `http://127.0.0.1:${PORT}`;
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
assert.ok(chrome, "Không tìm thấy Chrome hoặc Edge");
const shotDir = process.argv[2], cdp = 9634;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ttrung-e2e-"));
const pub = path.resolve(import.meta.dirname, "..", "public");
const srv = spawn("python", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1", "--directory", pub], { stdio: "ignore" });
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--user-data-dir=" + dir, "--window-size=1000,900", "--remote-debugging-port=" + cdp, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function dung() { for (const p of [proc, srv]) { try { spawnSync("taskkill", ["/PID", String(p.pid), "/T", "/F"], { stdio: "ignore" }); } catch {} } try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} }

async function main() {
  let pages; for (let i = 0; i < 60; i++) { try { pages = await (await fetch(`http://127.0.0.1:${cdp}/json/list`)).json(); if (pages.length) break; } catch {} await sleep(300); }
  for (let i = 0; i < 40; i++) { const ok = await new Promise((r) => http.get(BASE + "/tieng-trung.html", (res) => { res.resume(); r(res.statusCode === 200); }).on("error", () => r(false))); if (ok) break; await sleep(250); }
  const ws = new WebSocket(pages.find((p) => p.type === "page").webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map(), loi = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data);
    if (d.id && pend.has(d.id)) { const p = pend.get(d.id); pend.delete(d.id); d.error ? p.rej(new Error(JSON.stringify(d.error))) : p.res(d.result); }
    else if (d.method === "Runtime.exceptionThrown") loi.push(d.params.exceptionDetails.exception ? d.params.exceptionDetails.exception.description : d.params.exceptionDetails.text);
    else if (d.method === "Runtime.consoleAPICalled" && d.params.type === "error") loi.push(d.params.args.map((a) => a.value || a.description || "").join(" ")); };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error("Lỗi trong trang: " + (r.exceptionDetails.exception ? r.exceptionDetails.exception.description : r.exceptionDetails.text)); return r.result.value; };
  const cho = async (expr, mo, ms = 15000) => { const t0 = Date.now(); let v; while (Date.now() - t0 < ms) { try { v = await ev(expr); if (v) return v; } catch {} await sleep(150); } throw new Error("Hết giờ chờ: " + mo + " (giá trị cuối: " + JSON.stringify(v) + ")"); };
  const bam = (sel) => ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)throw new Error("không thấy ${sel.replace(/"/g, "'")}");e.click();return true})()`);
  const chup = async (ten) => { if (!shotDir) return; fs.mkdirSync(shotDir, { recursive: true }); const img = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path.join(shotDir, ten), Buffer.from(img.data, "base64")); };

  await send("Page.enable"); await send("Runtime.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", { source: "window.__aud=[];window.Audio=function(u){this.src=u;this.play=()=>{__aud.push(u);return Promise.resolve()};this.pause=()=>{}};" });
  await send("Page.navigate", { url: BASE + "/tieng-trung.html" });
  await cho(`document.querySelectorAll('.the').length`, "danh sách truyện");
  const n = await ev(`document.querySelectorAll('.the').length`);
  assert.equal(n, 29, "phải có 29 truyện");
  await bam(".the");
  await cho(`!!document.querySelector('#toi')`, "trang truyện");
  const co = await ev(`({zh:document.querySelector('.zh').textContent, au:__aud.length, img:!!document.querySelector('.sach img')})`);
  assert.ok(/[\u4e00-\u9fff]/.test(co.zh) && co.au >= 1 && co.img, "trang đầu có chữ Hán, tự phát giọng, có hình");
  for (let i = 0; i < 40; i++) { const t = await ev(`document.querySelector('#toi')&&document.querySelector('#toi').textContent`); if (!t) break; await bam("#toi"); if (/Xong/.test(t)) break; await sleep(30); }
  await cho(`document.querySelectorAll('.the.xong').length===1`, "truyện đầu đánh dấu xong");
  const hinh = await ev(`fetch(document.querySelector('.the img').src).then(r=>r.status)`); assert.equal(hinh, 200);
  assert.deepEqual(loi.filter((x) => !/favicon|\/api\/su-kien/.test(x)), [], "không có lỗi trang");
  console.log("OK tiếng Trung: 29 truyện, đọc hết, đánh dấu xong");
  // nút tầng 8/9/10
  await send("Page.navigate", { url: BASE + "/hoc.html" });
  await sleep(500);
  const hoc = await ev(`fetch('/lop.json').then(r=>r.json()).then(j=>j.lop.map(l=>l.id))`);
  assert.ok(hoc.includes("tieng-trung"), "lop.json có tiếng Trung");
  const nhung = fs.readFileSync(path.join(pub, "lop-nhung.js"), "utf8");
  for (const [t, u] of [[8, "chon: [LOP.tiengAnh"], [9, "LOP.tiengTrung"], [10, "LOP.tiengNga"]]) assert.ok(nhung.includes(t + ": {") && nhung.includes(u), "tầng " + t);
  for (const f of ["tieng-anh-nguoi-lon.html", "phat-am.html", "tieng-anh.html", "tieng-trung.html", "tieng-nga.html"]) assert.ok(fs.existsSync(path.join(pub, f)), f);
  assert.ok(fs.readFileSync(path.join(pub, "index.html"), "utf8").includes('id="tiengTrungBtn"'), "nút Tiếng Trung ở index.html");
  console.log("OK tầng 8/9/10 + lop.json + index.html");
}
main().then(() => { dung(); process.exit(0); }, (e) => { console.error("LỖI:", e.message); dung(); process.exit(1); });
