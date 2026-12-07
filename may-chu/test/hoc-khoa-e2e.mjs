// Kiểm tra 5 lớp mới của hoc-khoa.html (teamwork-ai, vibe-coding, dong-y, dinh-duong, du-an-sach) trong Chrome thật, không hiện cửa sổ.
// Chạy: (trong may-chu/public) python -m http.server 8913   rồi   PORT=8913 node test/hoc-khoa-e2e.mjs [thư mục ảnh]   (thêm DT=1 cho khổ điện thoại)
// Kiểm: số bài đúng tệp .json, duyệt hết các bước của MỌI bài không trống/không lỗi JS, Xong bài lưu tiến độ, ghi chú tự lưu, không tràn ngang, lớp sức khỏe có nút "Khi nào đi khám".
// KHÔNG kiểm: nội dung đúng sai (người duyệt làm).
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";

const BASE = `http://127.0.0.1:${process.env.PORT || 8913}`;
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
assert.ok(chrome, "Không tìm thấy Chrome hoặc Edge");
const anh = process.argv[2], cdp = 9655;
const KHOA = ["teamwork-ai", "vibe-coding", "dong-y", "dinh-duong", "du-an-sach"];
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hk-e2e-"));
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--user-data-dir=" + dir, "--remote-debugging-port=" + cdp, "--no-first-run", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const dung = () => { try { spawnSync("taskkill", ["/PID", String(proc.pid), "/T", "/F"], { stdio: "ignore" }); } catch {} try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} };
let dat = 0; const ok = (c, m) => { console.log((c ? "OK   " : "LỖI ") + m); if (!c) process.exitCode = 1; else dat++; };

async function main() {
  let pages; for (let i = 0; i < 60; i++) { try { pages = await (await fetch(`http://127.0.0.1:${cdp}/json/list`)).json(); if (pages.length) break; } catch {} await sleep(300); }
  const ws = new WebSocket(pages.find((p) => p.type === "page").webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map(); let loi = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data);
    if (d.id && pend.has(d.id)) { const p = pend.get(d.id); pend.delete(d.id); d.error ? p.rej(new Error(JSON.stringify(d.error))) : p.res(d.result); }
    else if (d.method === "Runtime.exceptionThrown") loi.push(d.params.exceptionDetails.exception ? d.params.exceptionDetails.exception.description : d.params.exceptionDetails.text);
    else if (d.method === "Runtime.consoleAPICalled" && d.params.type === "error") loi.push(d.params.args.map((a) => a.value || a.description || "").join(" ")); };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error("Lỗi trong trang: " + (r.exceptionDetails.exception ? r.exceptionDetails.exception.description : r.exceptionDetails.text)); return r.result.value; };
  const bam = (sel, n = 0) => ev(`(()=>{const e=document.querySelectorAll(${JSON.stringify(sel)})[${n}];if(!e)throw new Error("không thấy ${sel.replace(/"/g, "'")}");e.click();return true})()`);
  const chup = async (ten) => { if (!anh) return; fs.mkdirSync(anh, { recursive: true }); const r = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path.join(anh, ten + ".png"), Buffer.from(r.data, "base64")); };
  await send("Page.enable"); await send("Runtime.enable");
  if (process.env.DT) await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  else await send("Emulation.setDeviceMetricsOverride", { width: 1100, height: 800, deviceScaleFactor: 1, mobile: false });

  for (const ma of KHOA) {
    const J = JSON.parse(fs.readFileSync(new URL(`../public/hoc-khoa/${ma}.json`, import.meta.url), "utf8"));
    const N = J.bai.length; loi = [];
    await send("Page.navigate", { url: BASE + "/hoc-khoa.html?khoa=" + ma }); await sleep(1300);
    await ev("localStorage.removeItem('hk_" + ma + "')");
    await send("Page.navigate", { url: BASE + "/hoc-khoa.html?khoa=" + ma }); await sleep(1300);
    console.log("--- " + ma + " (" + N + " bài)");
    ok((await ev("document.querySelectorAll('.the').length")) === N, `${ma}: danh sách có ${N} bài`);
    ok((await ev("document.querySelector('h1').innerText")) === J.khoa.tieu_de, `${ma}: đúng tên lớp`);
    const txt = await ev("document.body.innerText");
    ok(txt.includes("BẢN NHÁP"), `${ma}: ghi rõ bản nháp`);
    ok(J.khoa.suc_khoe ? txt.includes("không thay thế bác sĩ") : true, `${ma}: cảnh báo sức khỏe khi cần`);
    ok((await ev("getComputedStyle(document.body).fontFamily")).includes("Times New Roman"), `${ma}: font Times New Roman`);
    ok(await ev("document.documentElement.scrollWidth <= window.innerWidth + 1"), `${ma}: không tràn ngang`);
    if ((await ev("getComputedStyle(document.getElementById('bKham')).display")) !== "none" || J.khoa.suc_khoe) ok(await ev("getComputedStyle(document.getElementById('bKham')).display") !== "none", `${ma}: có nút Khi nào đi khám`);
    await chup(ma + "-00-danh-sach");
    let tongBuoc = 0;
    for (let b = 0; b < N; b++) {
      await bam(".the", b); await sleep(60);
      let n = 0;
      for (;;) {
        n++; tongBuoc++;
        const nd = await ev("document.querySelector('#nd').innerText.length");
        if (nd < 20) { ok(false, `${ma} bài ${b + 1} bước ${n} trống`); break; }
        if (!(await ev("!!document.querySelector('#tiep')"))) break;
        if (b === 0 && n === 2) await chup(ma + "-01-bai1-buoc2");
        await bam("#tiep"); await sleep(25);
        if (n > 40) { ok(false, `${ma} bài ${b + 1}: vòng lặp bước quá dài`); break; }
      }
      if (b === 0) { // ghi chú tự lưu ở bài 1 nếu có ô ghi chú
        const co = await ev("!!document.querySelector('textarea[data-k]')");
        if (co) { await ev("(()=>{const t=document.querySelector('textarea[data-k]');t.value='ghi thử';t.dispatchEvent(new Event('input'));})()"); const s = await ev("JSON.parse(localStorage.getItem('hk_" + ma + "')).ghi"); ok(Object.values(s).includes("ghi thử"), `${ma}: ghi chú tự lưu`); }
      }
      await bam("#xong"); await sleep(40);
    }
    ok((await ev("document.querySelectorAll('.the.xong').length")) === N, `${ma}: Xong bài đánh dấu đủ ${N}/${N}`);
    ok((await ev("document.querySelector('.tien i').style.width")) === "100%", `${ma}: thanh tiến độ 100%`);
    console.log(`     duyệt ${tongBuoc} bước`);
    await chup(ma + "-02-xong-het");
    ok(loi.length === 0, `${ma}: không có lỗi JS` + (loi.length ? ": " + loi[0] : ""));
  }
  console.log(`\nĐạt ${dat} phép thử` + (process.exitCode ? " — CÓ LỖI" : ""));
}
main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(dung);
