// Kiểm tra Lớp phát âm (phat-am.html): 2 lớp, thẻ âm, giọng thật, bài nghe, ghi công.
// Chạy: (trong may-chu/public) python -m http.server 8911   rồi   node test/phat-am-e2e.mjs [thư mục ảnh]  (DT=1: khổ điện thoại)
// KHÔNG kiểm: nghe bằng tai, nội dung đúng sai (người duyệt làm).
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";

const BASE = `http://127.0.0.1:${process.env.PORT || 8911}`;
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
assert.ok(chrome, "Không tìm thấy Chrome hoặc Edge");
const anh = process.argv[2], cdp = 9643;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pa-e2e-"));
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
  await send("Page.navigate", { url: BASE + "/phat-am.html" }); await sleep(1500);
  ok((await ev("document.querySelectorAll('.the').length")) === 12, "lớp cơ bản có 12 bài");
  ok((await ev("getComputedStyle(document.body).fontFamily")).includes("Times New Roman"), "font Times New Roman");
  const tile = await ev("document.querySelector('.co .nho').textContent"); console.log("     " + tile);
  const soThat = +tile.split("/")[0], soTu = +tile.split("/")[1].split(" ")[0];
  ok(soThat / soTu >= 0.8, "ít nhất 80% từ có giọng người thật");
  ok((await ev("document.querySelectorAll('.nguon li').length")) > 50, "có danh sách ghi công từng tệp");
  await chup("00-co-ban");
  await bam("#tIPA"); await sleep(200);
  ok((await ev("document.querySelectorAll('.the').length")) === 12, "lớp IPA có 12 bài");
  // mọi âm trong 46 âm đều có thẻ ở một bài
  let soThe = 0;
  for (let i = 0; i < 12; i++) { await ev(`PHATAM.moBai('ipa',${i})`); soThe += await ev("document.querySelectorAll('.am').length"); }
  ok(soThe === 46, "lớp IPA có đủ 46 thẻ âm (đếm được " + soThe + ")");
  await ev("PHATAM.moBai('ipa',1)"); await sleep(300);
  ok((await ev("document.querySelectorAll('.am .ky').length")) === 4, "bài 2 có 4 âm");
  const mau = await ev("fetch('phat-am/du-lieu.json').then(r=>r.json()).then(j=>j.am['i'].mau_mp3)");
  ok(!!mau, "âm /i/ có âm mẫu");
  ok((await ev(`fetch('phat-am/${mau}',{method:'HEAD'}).then(r=>r.status)`)) === 200, "tệp âm mẫu tải được");
  await bam(".am .w"); await sleep(400);
  ok(!!(await ev("!!document.querySelector('#bt .dap button')")), "có bài nghe chọn đúng");
  await ev("document.querySelector('#bt .dap button').click()"); await sleep(1800);
  ok((await ev("document.querySelector('#bt b').textContent")).includes("2/"), "trả lời xong chuyển câu tiếp");
  await chup("01-ipa-bai2");
  await ev("PHATAM.moBai('co_ban',0)"); await sleep(300);
  ok((await ev("document.querySelectorAll('.chu').length")) === 26, "bài chữ cái có 26 chữ");
  await ev("PHATAM.moBai('co_ban',6)"); await sleep(300);
  ok((await ev("document.querySelectorAll('.cap').length")) === 6, "bài TH có 6 cặp từ");
  await chup("02-co-ban-th");
  await bam("#xong"); await sleep(300);
  ok((await ev("JSON.parse(localStorage.getItem('phatam_tien_do')).co_ban[6]")) === 1, "lưu tiến độ khi xong bài");
  ok(loi.length === 0, "không có lỗi JS" + (loi.length ? ": " + loi.slice(0, 3).join(" | ") : ""));
  console.log(`
Đạt ${dat} phép thử.`);
}
main().catch((e) => { console.error("LỖI:", e.message); process.exitCode = 1; }).finally(dung);
