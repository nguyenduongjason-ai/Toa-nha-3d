// Nút "Học tiếp" (lop-nhung.js) trong Chrome thật, với /api/su-kien giả lập. Chạy: node test/hoc-tiep-e2e.mjs [cổng] [thư-mục-ảnh] (cần npm run dev).
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const port = process.argv[2] || "8787", shotDir = process.argv[3], cdp = 9347;
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ht-e2e-"));
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--user-data-dir=" + dir, "--window-size=1100,700", "--remote-debugging-port=" + cdp, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? "OK   " : "LỖI ") + m); if (!c) fails++; };
async function tab(url) {
  const t = await (await fetch("http://127.0.0.1:" + cdp + "/json/new?" + url, { method: "PUT" })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const w = new Map(), loi = [];
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && w.has(m.id)) { w.get(m.id)(m); w.delete(m.id); } if (m.method === "Runtime.exceptionThrown") loi.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); };
  const call = (method, params = {}) => new Promise((r) => { const i = ++id; w.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await call("Runtime.enable");
  const ev = async (e) => { const r = await call("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true }); return r.result?.result?.value; };
  const until = async (e, ms = 90000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await ev(e)) return true; } catch {} await sleep(300); } return false; };
  const shot = async (ten) => { if (!shotDir) return; fs.mkdirSync(shotDir, { recursive: true }); const r = await call("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path.join(shotDir, ten), Buffer.from(r.result.data, "base64")); };
  return { ev, until, shot, loi, call, close: () => ws.close() };
}

const STUB = (resp) => "(()=>{const f=window.fetch;window.fetch=function(u,o){if(String(u).indexOf('/api/su-kien')===0&&(!o||!o.method||o.method==='GET'))return Promise.resolve(new Response(JSON.stringify(" + JSON.stringify(resp) + "),{headers:{'content-type':'application/json'}}));return f.apply(this,arguments)}})()";
async function mo(resp, url) {
  const t = await tab("about:blank");
  await t.call("Page.enable");
  await t.call("Page.addScriptToEvaluateOnNewDocument", { source: STUB(resp) });
  await t.call("Page.navigate", { url });
  return t;
}
try {
  for (let i = 0; i < 50; i++) { try { const l = await (await fetch("http://127.0.0.1:" + cdp + "/json/list")).json(); if (l.length) break; } catch {} await sleep(200); }
  const URL_ = "http://localhost:" + port + "/?floor=3&q=low";
  // 1) đã đăng nhập, sổ nói lớp gần nhất là tiếng Nga bài 3
  const A = await mo({ ok: true, dang_nhap: true, tom_tat: { hoc_tiep: { lop: "nga", bai: "bai-3" } } }, URL_);
  ok(await A.until("(document.getElementById('lnhTiep')||{}).style&&document.getElementById('lnhTiep').style.display==='block'", 60000), "đăng nhập + có sổ: hiện nút Học tiếp");
  const chu = await A.ev("document.getElementById('lnhTiep').textContent");
  ok(/Tiếng Nga/.test(chu) && /Bài 3/.test(chu), "nút ghi đúng lớp và bài: " + chu);
  await A.shot("hoc-tiep-1.png");
  await A.ev("document.getElementById('lnhTiep').click()");
  ok(await A.until("/tieng-nga\.html/.test((document.querySelector('#lnh iframe')||{}).src||'')", 20000), "bấm nút thì mở đúng lớp tiếng Nga");
  ok(await A.until("document.getElementById('lnhTiep').style.display!=='block'", 3000), "lớp đang mở thì nút Học tiếp ẩn (sau một nhịp 400ms của vòng cập nhật)");
  A.close();
  // 2) chưa đăng nhập: không hiện nút
  const B = await mo({ ok: true, dang_nhap: false }, URL_);
  await sleep(4000);
  ok(await B.ev("!!document.getElementById('lnhTiep')") && await B.ev("document.getElementById('lnhTiep').style.display") !== "block", "chưa đăng nhập: nút Học tiếp không hiện");
  ok(B.loi.length === 0, "không có lỗi JS" + (B.loi.length ? ": " + B.loi[0] : ""));
  B.close();
} catch (e) { console.log("LỖI chạy kiểm thử:", e && e.message); fails++; }
finally { try { proc.kill(); } catch {} try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} }
console.log(fails ? fails + " LOI" : "TAT CA DAT");
process.exit(fails ? 1 : 0);
