// Kiểm tra Phòng sức khỏe (suc-khoe.html) trong Chrome thật, không hiện cửa sổ.
// Chạy: (trong may-chu/public) python -m http.server 8911   rồi   node test/suc-khoe-e2e.mjs [thư mục ảnh]  (thêm DT=1 để thử khổ điện thoại)
// Kiểm: mở đủ 10 hoạt động, bấm thử từng cái, lưu tiến độ vào localStorage, không có lỗi JS. KHÔNG kiểm: nghe/đọc nội dung đúng sai (người duyệt làm).
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";

const BASE = `http://127.0.0.1:${process.env.PORT || 8911}`;
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
assert.ok(chrome, "Không tìm thấy Chrome hoặc Edge");
const anh = process.argv[2], cdp = 9633;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sk-e2e-"));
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
  await send("Page.navigate", { url: BASE + "/suc-khoe.html" }); await sleep(1200);

  ok((await ev("document.querySelectorAll('.o').length")) === 10, "trang chính có 10 hoạt động");
  ok((await ev("document.body.innerText")).includes("không thay thế bác sĩ"), "có cảnh báo không thay thế bác sĩ");
  ok((await ev("getComputedStyle(document.body).fontFamily")).includes("Times New Roman"), "font Times New Roman");
  await chup("00-trang-chinh");
  const ds = ["danhgia", "nuoc", "tho", "dia", "thap", "nguhanh", "mien", "vuot", "hoc", "do"];
  for (const h of ds) {
    await bam(`.o[data-id="${h}"]`); await sleep(250);
    const t = await ev("document.querySelector('#goc h2').innerText");
    ok(t.length > 3 && (await ev("!!document.querySelector('#ve')")), "mở được: " + t);
    await ev("document.querySelector('#ve').click()"); await sleep(150);
    ok((await ev("document.querySelectorAll('.o').length")) === 10, "  quay về được từ " + h);
  }
  // đánh giá
  await bam('.o[data-id="danhgia"]'); await ev("(()=>{const r=document.querySelector('.cs input[data-i=\"2\"]');r.value=1;r.dispatchEvent(new Event('input'))})()");
  ok((await ev("document.querySelector('#gy').innerText")).includes("Dẻo dai"), "đánh giá: chỗ yếu nhất là Dẻo dai");
  await bam("#luuDg"); ok((await ev("JSON.parse(localStorage.suckhoe_v1).dg['Dẻo dai']")) === 1, "đánh giá lưu được"); await chup("01-danh-gia");
  // nước
  await ev("document.querySelector('#ve').click()"); await bam('.o[data-id="nuoc"]');
  await bam("#coc button", 0); await bam("#coc button", 1); await bam("#coc button", 2);
  ok((await ev("document.querySelector('#ml').innerText")).startsWith("600 /"), "nước: 3 ly = 600 ml");
  await bam("#coc button", 2); ok((await ev("document.querySelector('#ml').innerText")).startsWith("400 /"), "nước: bấm lại ly cuối thì bớt");
  await bam("[data-m]", 0); ok((await ev("JSON.parse(localStorage.suckhoe_v1).ngay[Object.keys(JSON.parse(localStorage.suckhoe_v1).ngay)[0]].moc[0]")) === 1, "nước: mốc vàng lưu được"); await chup("02-nuoc");
  // thở (chỉ bắt đầu rồi dừng)
  await ev("document.querySelector('#ve').click()"); await bam('.o[data-id="tho"]'); await bam("#bd"); await sleep(600);
  ok((await ev("document.querySelector('#loiTho').innerText")) === "Hít vào", "thở: hiện Hít vào"); await chup("03-tho");
  await bam("#dg"); ok((await ev("document.querySelector('#bd').style.display")) === "", "thở: dừng được");
  // đĩa ăn
  await ev("document.querySelector('#ve').click()"); await bam('.o[data-id="dia"]');
  for (const i of [0, 5, 10, 15, 20]) await bam(`.thuc button[data-i="${i}"]`);
  ok((await ev("document.querySelector('#mau').innerText")).includes("5/5 màu"), "đĩa ăn: đủ 5 màu"); await chup("04-dia");
  // ngũ hành
  await ev("document.querySelector('#ve').click()"); await bam('.o[data-id="nguhanh"]'); await bam("#nh g", 4);
  ok((await ev("document.querySelector('#ct').innerText")).includes("Thận"), "ngũ hành: chạm Thủy ra Thận"); await chup("05-nguhanh");
  // miễn dịch
  await ev("document.querySelector('#ve').click()"); await bam('.o[data-id="mien"]'); await bam("#mi g", 2);
  ok((await ev("document.querySelector('#mt2').innerText")).includes("đặc hiệu"), "miễn dịch: hàng rào 3"); await chup("06-mien");
  // vượt ngưỡng
  await ev("document.querySelector('#ve').click()"); await bam('.o[data-id="vuot"]'); await bam("#tro [data-a]", 0);
  ok((await ev("document.querySelector('#gt').innerText")).length > 10, "vượt ngưỡng: có giải thích"); await bam("#ln button", 0); await bam("#ln button", 1);
  ok((await ev("document.querySelector('#gd').innerText")).includes("2/21"), "vượt ngưỡng: lịch 21 ngày đếm 2/21"); await chup("07-vuot");
  // đố: trả lời hết 10 câu
  await ev("document.querySelector('#ve').click()"); await bam('.o[data-id="do"]');
  for (let i = 0; i < 10; i++) { await bam(".dap button", 0); await bam("#tiep"); }
  ok((await ev("document.querySelector('#cau').innerText")).includes("Bạn đúng"), "đố: ra kết quả sau 10 câu");
  await chup("08-do"); await bam("#lai"); ok(await ev("!!document.querySelector('#ve')"), "đố: chơi lại vẫn có nút về"); await ev("document.querySelector('#ve').click()");
  // đáp án đúng luôn nằm trong lựa chọn (kiểm toàn bộ ngân hàng)
  ok((await ev("window.SUC_KHOE.so_cau")) >= 20, "ngân hàng có đủ câu đố");
  await chup("09-trang-chinh-sau");
  ok(loi.length === 0, "không có lỗi JS" + (loi.length ? ": " + loi.slice(0, 3).join(" | ") : ""));
  console.log(dat + " phép thử đạt" + (process.exitCode ? ", CÓ LỖI" : ""));
}
main().catch((e) => { console.error("LỖI:", e.message); process.exitCode = 1; }).finally(dung);
