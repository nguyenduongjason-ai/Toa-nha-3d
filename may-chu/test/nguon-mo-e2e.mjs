// Kiểm tra phần tài liệu mở (2026-11-15): Từ vựng NGSL + Nghe VOA ở tieng-anh-nguoi-lon.html, Góc truyện GDL ở tieng-anh.html.
// Chạy: (trong may-chu/public) python -m http.server 8911   rồi   node test/nguon-mo-e2e.mjs [thư mục ảnh]  (DT=1: khổ điện thoại)
// KHÔNG kiểm: giọng đọc nghe có hay không, nội dung dịch đúng sai (người duyệt làm).
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";

const BASE = `http://127.0.0.1:${process.env.PORT || 8911}`;
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
assert.ok(chrome, "Không tìm thấy Chrome hoặc Edge");
const anh = process.argv[2], cdp = 9641;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nm-e2e-"));
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--user-data-dir=" + dir, "--remote-debugging-port=" + cdp, "--no-first-run", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const dung = () => { try { spawnSync("taskkill", ["/PID", String(proc.pid), "/T", "/F"], { stdio: "ignore" }); } catch {} try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} };
let dat = 0; const ok = (c, m) => { console.log((c ? "OK   " : "LỖI ") + m); if (!c) process.exitCode = 1; else dat++; };

async function main() {
  let pages; for (let i = 0; i < 60; i++) { try { pages = await (await fetch(`http://127.0.0.1:${cdp}/json/list`)).json(); if (pages.length) break; } catch {} await sleep(300); }
  const ws = new WebSocket(pages.find((p) => p.type === "page").webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map(), loi = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data);
    if (d.id && pend.has(d.id)) { const p = pend.get(d.id); pend.delete(d.id); d.error ? p.rej(new Error(JSON.stringify(d.error))) : p.res(d.result); }
    else if (d.method === "Runtime.exceptionThrown") loi.push(d.params.exceptionDetails.exception ? d.params.exceptionDetails.exception.description : d.params.exceptionDetails.text);
    else if (d.method === "Runtime.consoleAPICalled" && d.params.type === "error") loi.push(d.params.args.map((a) => a.value || a.description || "").join(" ")); };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error("Lỗi trong trang: " + (r.exceptionDetails.exception?.description || r.exceptionDetails.text)); return r.result.value; };
  const bam = (sel, n = 0) => ev(`(()=>{const e=document.querySelectorAll(${JSON.stringify(sel)})[${n}];if(!e)throw new Error("không thấy ${sel.replace(/"/g, "'")}");e.dispatchEvent(new MouseEvent("click",{bubbles:true}));return true})()`);
  const chup = async (ten) => { if (!anh) return; fs.mkdirSync(anh, { recursive: true }); const r = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path.join(anh, ten + ".png"), Buffer.from(r.data, "base64")); };
  await send("Page.enable"); await send("Runtime.enable");
  if (process.env.DT) await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  else await send("Emulation.setDeviceMetricsOverride", { width: 1100, height: 800, deviceScaleFactor: 1, mobile: false });
  // ---------- Tiếng Anh người lớn ----------
  await send("Page.navigate", { url: BASE + "/tieng-anh-nguoi-lon.html" }); await sleep(1500);
  ok((await ev("document.querySelectorAll('.the').length")) === 24, "người lớn: có 24 bài");
  ok((await ev("document.body.innerText")).includes("New General Service List"), "người lớn: trang chính ghi nguồn NGSL");
  ok((await ev("document.body.innerText")).includes("VOA Learning English"), "người lớn: trang chính ghi nguồn VOA");
  await ev("TANL.moBai(1,3)"); await sleep(200);
  ok((await ev("document.getElementById('sau').textContent")).includes("từ vựng"), "người lớn: đoạn 4 dẫn sang Từ vựng");
  await bam("#sau"); await sleep(200);
  ok((await ev("document.querySelectorAll('.tvd').length")) === 12, "người lớn: bước Từ vựng có 12 từ");
  ok((await ev("document.querySelectorAll('.tvd .en').length")) === 24, "người lớn: mỗi từ có nút nghe từ + câu ví dụ");
  ok(/hạng \d+/.test(await ev("document.body.innerText")), "người lớn: có hạng NGSL");
  await chup("01-tu-vung");
  await bam("#sau"); await sleep(200);
  const src = await ev("document.querySelector('audio') && document.querySelector('audio').getAttribute('src')");
  ok(src === "tieng-anh-nguoi-lon/voa/bai-01.mp3", "người lớn: bước Nghe có audio bài 1");
  ok((await ev(`fetch(${JSON.stringify(src)},{method:'HEAD'}).then(r=>r.status)`)) === 200, "người lớn: tệp mp3 tải được");
  ok((await ev("document.querySelectorAll('.loi p').length")) >= 10, "người lớn: có lời thoại");
  ok((await ev("document.body.innerText")).includes("phạm vi công cộng"), "người lớn: ghi nguồn VOA dưới bài nghe");
  await ev("document.querySelector('.loi').open=true"); await chup("02-nghe");
  await bam("#sau"); await sleep(200);
  ok(!!(await ev("!!document.getElementById('viet')")), "người lớn: sau Nghe là Bài tập");
  let thieu = [];
  for (let s = 1; s <= 12; s++) { await ev(`TANL.moBai(${s},5)`); if (!(await ev("!!document.querySelector('audio')"))) thieu.push(s); }
  ok(thieu.length === 0, "người lớn: cả 12 bài có bài nghe" + (thieu.length ? " (thiếu " + thieu + ")" : ""));

  // ---------- Góc truyện cho bé (chế độ học thử, không cần máy chủ) ----------
  await send("Page.navigate", { url: BASE + "/tieng-anh.html" }); await sleep(2000);
  await bam("#nThu"); await sleep(400);
  await bam("#man .o"); await sleep(600);
  ok(!!(await ev("!!document.getElementById('gocTruyen')")), "bé: có nút Góc truyện");
  await bam("#gocTruyen"); await sleep(1200);
  const n = await ev("document.querySelectorAll('.o.truyen').length");
  ok(n >= 20, "bé: Góc truyện có " + n + " truyện");
  const hinhOk = await ev("Promise.all([...document.querySelectorAll('.o.truyen img')].slice(0,6).map(i=>i.decode().then(()=>i.naturalWidth>0).catch(()=>false))).then(a=>a.every(Boolean))");
  ok(hinhOk, "bé: hình bìa hiện được");
  await chup("03-goc-truyen");
  await bam(".o.truyen"); await sleep(500);
  ok(!!(await ev("!!document.querySelector('.en-truyen')")), "bé: mở truyện thấy chữ tiếng Anh");
  ok((await ev("document.querySelector('.cong-truyen')?.innerText||''")).includes("CC"), "bé: trang bìa ghi tác giả + giấy phép");
  await bam("#sau"); await sleep(400);
  ok((await ev("document.querySelector('.en-truyen').textContent.trim().length")) > 0, "bé: trang 2 có chữ tiếng Anh");
  ok((await ev("document.querySelector('.vi-truyen')?.textContent.trim().length||0")) > 0, "bé: trang 2 có chữ tiếng Việt");
  await chup("04-doc-truyen");
  await bam("#vi"); await sleep(300);
  ok(!(await ev("!!document.querySelector('.vi-truyen')")), "bé: nút Ẩn tiếng Việt hoạt động");
  await bam("#vi"); await sleep(300);

  ok(loi.length === 0, "không có lỗi JS" + (loi.length ? ": " + loi.slice(0, 3).join(" | ") : ""));
  console.log(`
Đạt ${dat} phép thử.`);
}
main().catch((e) => { console.error("LỖI:", e.message); process.exitCode = 1; }).finally(dung);
