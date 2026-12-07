// Kiểm tra Lớp sức khỏe (hoc-suc-khoe.html): mặc định lớp chính 25 buổi của thầy Vũ; KHOA=tong-hop thử lớp bổ sung 12 bài trong Chrome thật, không hiện cửa sổ.
// Chạy: (trong may-chu/public) python -m http.server 8911   rồi   node test/hoc-suc-khoe-e2e.mjs [thư mục ảnh]  (thêm DT=1 cho khổ điện thoại)
// Kiểm: đủ 12 bài, duyệt hết các bước của MỌI bài không lỗi JS, ghi chú tự lưu, Xong bài lưu tiến độ, nút "Khi nào đi khám", nhúng trong tòa nhà.
// KHÔNG kiểm: nội dung đúng sai về y khoa (người duyệt làm).
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";

const BASE = `http://127.0.0.1:${process.env.PORT || 8911}`;
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
assert.ok(chrome, "Không tìm thấy Chrome hoặc Edge");
const anh = process.argv[2], cdp = 9644;
const TH = process.env.KHOA === "tong-hop", N = TH ? 12 : JSON.parse(fs.readFileSync(new URL("../public/hoc-suc-khoe/vu.json", import.meta.url), "utf8")).bai.length, Q = TH ? "?khoa=tong-hop" : "", KEY = TH ? "hsk_tien_do_th" : "hsk_tien_do";
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hsk-e2e-"));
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
  const bam = (sel, n = 0) => ev(`(()=>{const e=document.querySelectorAll(${JSON.stringify(sel)})[${n}];if(!e)throw new Error("không thấy ${sel.replace(/"/g, "'")}");e.click();return true})()`);
  const chup = async (ten) => { if (!anh) return; fs.mkdirSync(anh, { recursive: true }); const r = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path.join(anh, ten + ".png"), Buffer.from(r.data, "base64")); };
  await send("Page.enable"); await send("Runtime.enable");
  if (process.env.DT) await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  else await send("Emulation.setDeviceMetricsOverride", { width: 1100, height: 800, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: BASE + "/hoc-suc-khoe.html" + Q }); await sleep(1200);

  ok((await ev("document.querySelectorAll('.the').length")) === N, `trang chính có ${N} bài`);
  const txt = await ev("document.body.innerText");
  ok(txt.includes("không thay thế bác sĩ"), "có cảnh báo không thay thế bác sĩ");
  ok(txt.includes("BẢN NHÁP"), "ghi rõ bản nháp");
  ok((await ev("getComputedStyle(document.body).fontFamily")).includes("Times New Roman"), "font Times New Roman");
  ok((await ev("document.documentElement.scrollWidth <= window.innerWidth + 1")), "không tràn ngang");
  await chup("00-danh-sach");

  // duyệt hết các bước của mọi bài
  let tongBuoc = 0;
  for (let b = 0; b < N; b++) {
    await bam(".the", b); await sleep(80);
    let n = 0;
    for (;;) {
      n++;
      const nd = await ev("document.querySelector('#nd').innerText.length");
      if (nd < 20) { ok(false, `Bài ${b + 1} bước ${n} trống`); break; }
      if (!(await ev("!!document.querySelector('#tiep')"))) break;
      if (b === 0 && n === 2) await chup("01-bai1-buoc2");
      await bam("#tiep"); await sleep(40);
      if (n > 30) { ok(false, `Bài ${b + 1}: vòng lặp bước quá dài`); break; }
    }
    tongBuoc += n;
    ok((await ev("document.querySelector('#nd').innerText")).length > 5 && n >= 4, `Bài ${b + 1}: duyệt ${n} bước tới cuối`);
    if (b === 0) { await chup("02-bai1-cuoi"); }
    await bam("#xong"); await sleep(60);
  }
  ok(tongBuoc >= N * 4, `tổng ${tongBuoc} bước đã duyệt`);
  ok((await ev("document.querySelectorAll('.the.xong').length")) === N, `${N} bài đều đánh dấu đã học`);
  ok((await ev(`JSON.parse(localStorage.getItem('${KEY}')).xong['${N}']`)) === 1, "tiến độ lưu trong localStorage");
  ok((await ev("document.querySelector('.tien i').style.width")) === "100%", "thanh tiến độ 100%");
  await chup("03-xong-het");

  // ghi chú tự lưu + còn sau khi mở lại
  await bam(".the", 0);
  for (let i = 0; i < 20 && !(await ev("!!document.querySelector('textarea')")); i++) await bam("#tiep");
  await ev("(()=>{const t=document.querySelector('textarea');t.value='thử ghi chú';t.dispatchEvent(new Event('input'))})()");
  ok((await ev(`JSON.parse(localStorage.getItem('${KEY}')).ghi['1:hd']`)) === "thử ghi chú", "ghi chú hoạt động được lưu");
  await chup("04-hoat-dong");
  await send("Page.navigate", { url: BASE + "/hoc-suc-khoe.html" + Q }); await sleep(900);
  await bam(".the", 0);
  for (let i = 0; i < 20 && !(await ev("!!document.querySelector('textarea')")); i++) await bam("#tiep");
  ok((await ev("document.querySelector('textarea').value")) === "thử ghi chú", "ghi chú còn sau khi tải lại trang");

  // nút đi khám
  await send("Page.navigate", { url: BASE + "/hoc-suc-khoe.html" + Q }); await sleep(900);
  await bam("#bKham"); await sleep(100);
  ok((await ev("getComputedStyle(document.querySelector('#bcb')).display")) === "block", "bấm 🚑 hiện bảng dấu hiệu đi khám");
  ok((await ev("document.querySelector('#bcbNd').innerText")).includes("đau ngực"), "bảng có 'đau ngực' (tim-phổi)");
  await chup("05-di-kham");
  await bam("#bcbX"); ok((await ev("getComputedStyle(document.querySelector('#bcb')).display")) === "none", "đóng bảng được");

  // nhúng trong tòa nhà
  await send("Page.navigate", { url: BASE + "/hoc-suc-khoe.html?nhung=1" + Q.replace("?", "&") }); await sleep(900);
  ok((await ev("getComputedStyle(document.querySelector('#ve')).display")) === "none", "nhúng: ẩn link ← Tòa nhà");

  ok(loi.length === 0, "không có lỗi JS" + (loi.length ? ": " + loi.slice(0, 3).join(" | ") : ""));
  console.log(`\n${dat} phép thử đạt`);
}
main().catch((e) => { console.error("LỖI:", e.message); process.exitCode = 1; }).finally(dung);
