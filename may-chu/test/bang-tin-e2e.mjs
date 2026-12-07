// Phòng kết nối (public/bang-tin.html) trong Chrome thật, với MÃ MÁY CHỦ THẬT (src/bang-tin.js) chạy trên một máy chủ thử có kho nhớ giả.
// Hai người dùng = hai "máy" khác nhau: localhost (TV001) và 127.0.0.1 (TV002) có hũ cookie riêng.
// Chạy: node test/bang-tin-e2e.mjs [thư-mục-ảnh]   (không cần npm run dev, không đụng dữ liệu thật)
import http from "node:http";
import { spawn } from "node:child_process";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
import { fileURLToPath } from "node:url";
import { BangTin, xuLyBangTin } from "../src/bang-tin.js";
import { kyPhien } from "../src/diem.js";

const shotDir = process.argv[2], PORT = 8799, cdp = 9351;
const goc = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public");
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? "OK   " : "LỖI ") + m); if (!c) fails++; };

// ---- máy chủ thử ----
const m = new Map();
const kho = { storage: { get: async (k) => structuredClone(m.get(k)), put: async (k, v) => { m.set(k, structuredClone(v)); }, delete: async (k) => { m.delete(k); }, list: async ({ prefix }) => new Map([...m].filter(([x]) => x.startsWith(prefix)).map(([x, v]) => [x, structuredClone(v)])) } };
const doi = new BangTin(kho, {});
const env = { DIEM_URL: "https://d", DIEM_KEY: "k", PHIEN_KEY: "x".repeat(32), BANG_TIN: { idFromName: (n) => n, get: () => ({ fetch: (u, init) => doi.fetch(new Request(u, init)) }) } };
const KIEU = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".png": "image/png" };
const may = http.createServer(async (rq, rs) => {
  const u = new URL(rq.url, "http://" + rq.headers.host);
  if (u.pathname.startsWith("/_dn/")) {   // đăng nhập giả: đặt cookie phiên đã ký
    const ma = u.pathname.slice(5);
    rs.writeHead(200, { "content-type": "text/plain", "set-cookie": "diem=" + (await kyPhien(env, ma)) + "; Path=/; HttpOnly" }); return rs.end("ok " + ma);
  }
  if (u.pathname === "/api/bang-tin") {
    const chunks = []; for await (const c of rq) chunks.push(c);
    const r = await xuLyBangTin(new Request(u, { method: rq.method, headers: rq.headers, body: rq.method === "POST" ? Buffer.concat(chunks) : undefined }), env, u);
    rs.writeHead(r.status, Object.fromEntries(r.headers)); return rs.end(await r.text());
  }
  const f = path.join(goc, path.normalize(u.pathname === "/" ? "/index.html" : u.pathname));
  if (!f.startsWith(goc) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rs.writeHead(404); return rs.end("404"); }
  rs.writeHead(200, { "content-type": KIEU[path.extname(f)] || "application/octet-stream" }); rs.end(fs.readFileSync(f));
});
await new Promise((r) => may.listen(PORT, "0.0.0.0", r));

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bt-e2e-"));
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--user-data-dir=" + dir, "--window-size=420,900", "--remote-debugging-port=" + cdp, "about:blank"], { stdio: "ignore" });
async function tab() {
  const t = await (await fetch("http://127.0.0.1:" + cdp + "/json/new?about:blank", { method: "PUT" })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const w = new Map(), loi = [];
  ws.onmessage = (e) => { const x = JSON.parse(e.data); if (x.id && w.has(x.id)) { w.get(x.id)(x); w.delete(x.id); } if (x.method === "Runtime.exceptionThrown") loi.push(x.params.exceptionDetails.exception?.description || x.params.exceptionDetails.text); };
  const call = (method, params = {}) => new Promise((r) => { const i = ++id; w.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await call("Runtime.enable"); await call("Page.enable");
  await call("Emulation.setDeviceMetricsOverride", { width: 420, height: 900, deviceScaleFactor: 1, mobile: true });
  const ev = async (e) => { const r = await call("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true }); return r.result?.result?.value; };
  const until = async (e, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await ev(e)) return true; } catch {} await sleep(150); } return false; };
  const go = async (url) => { await call("Page.navigate", { url }); await sleep(400); };
  const shot = async (ten) => { if (!shotDir) return; fs.mkdirSync(shotDir, { recursive: true }); const r = await call("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path.join(shotDir, ten), Buffer.from(r.result.data, "base64")); };
  const dien = (id, v) => ev(`(()=>{const e=document.getElementById(${JSON.stringify(id)});e.value=${JSON.stringify(v)};e.dispatchEvent(new Event('input',{bubbles:true}))})()`);
  const bam = (sel, chu) => ev(`(()=>{const l=[...document.querySelectorAll(${JSON.stringify(sel)})].filter(b=>!${JSON.stringify(chu || "")}||b.textContent.includes(${JSON.stringify(chu || "")}));if(!l[0])return false;l[0].click();return true})()`);
  return { ev, until, go, shot, dien, bam, loi, close: () => ws.close() };
}
try {
  for (let i = 0; i < 50; i++) { try { const l = await (await fetch("http://127.0.0.1:" + cdp + "/json/list")).json(); if (l.length) break; } catch {} await sleep(200); }
  const A = await tab(), B = await tab();
  const HA = "http://localhost:" + PORT, HB = "http://127.0.0.1:" + PORT;

  // 1) khách chưa đăng nhập: bảng rỗng, có hướng dẫn, nút đăng báo cần đăng nhập
  await A.go(HA + "/bang-tin.html");
  ok(await A.until("document.querySelectorAll('#loc button').length===7"), "thanh lọc có đủ 7 nút (Tất cả + 5 loại + Tin của tôi)");
  ok(await A.until("/Chưa có tin nào/.test(document.getElementById('ds').textContent)"), "bảng rỗng có lời mời đăng tin đầu tiên");
  ok(await A.until("/chế độ khách/.test(document.getElementById('bao').textContent)"), "khách chưa đăng nhập: hiện giải thích");
  await A.bam("#dang");
  ok(await A.until("/đăng nhập thành viên/.test(document.getElementById('bao').textContent)") && !(await A.ev("document.getElementById('hopDang').open")), "bấm Đăng tin khi chưa đăng nhập: báo cần đăng nhập, không mở form");
  await A.shot("bang-tin-1-khach-rong.png");

  // 2) TV001 đăng nhập và đăng tin
  await A.go(HA + "/_dn/TV001"); await A.go(HA + "/bang-tin.html?nhung=1");
  ok(await A.until("document.getElementById('ve').style.display==='none'"), "nhúng trong tòa nhà (?nhung=1): ẩn link quay về");
  await A.bam("#dang");
  ok(await A.until("document.getElementById('hopDang').open"), "đã đăng nhập: mở form đăng tin");
  ok(await A.ev("document.querySelectorAll('#chonLoai button').length") === 5, "form có 5 loại tin");
  await A.bam("#chonLoai button", "Tặng");
  await A.dien("tieuDe", "Tặng bộ sách thiếu nhi"); await A.dien("noiDung", "Gọi 0912 345 678 để nhận sách nhé, sách còn mới 90%.");
  await A.dien("lienHe", "Zalo 0988 111 222");
  await A.bam("#guiDang");
  ok(await A.until("/số điện thoại/.test(document.getElementById('baoDang').textContent)"), "số điện thoại trong nội dung: bị từ chối kèm hướng dẫn rõ");
  await A.shot("bang-tin-2-loi-so-dt.png");
  await A.dien("noiDung", "Tặng một thùng sách thiếu nhi còn mới 90%, ai cần thì nhận, tự đến lấy ở Quận 7.");
  await A.dien("khuVuc", "Quận 7");
  await A.bam("#guiDang");
  ok(await A.until("!document.getElementById('hopDang').open && /Tặng bộ sách thiếu nhi/.test(document.getElementById('ds').textContent)"), "đăng thành công: tin hiện trong 'Tin của tôi'");
  ok(await A.ev("/Cách liên hệ của bạn[^]*Zalo 0988 111 222/.test(document.getElementById('ds').textContent)"), "chủ tin thấy cách liên hệ của chính mình");
  await A.shot("bang-tin-3-tin-cua-toi.png");

  // 3) TV002 (máy khác) thấy tin công khai KHÔNG có cách liên hệ, bấm quan tâm
  await B.go(HB + "/_dn/TV002"); await B.go(HB + "/bang-tin.html");
  ok(await B.until("/Tặng bộ sách thiếu nhi/.test(document.getElementById('ds').textContent)"), "người khác thấy tin công khai");
  ok(!(await B.ev("document.getElementById('ds').textContent.includes('0988')")), "KHÔNG lộ cách liên hệ của chủ tin cho người xem");
  ok(!(await B.ev("document.documentElement.outerHTML.includes('TV001')")), "KHÔNG lộ mã thành viên của chủ tin");
  await B.shot("bang-tin-4-nguoi-khac-xem.png");
  await B.bam("#ds .nut", "Tôi quan tâm");
  ok(await B.until("document.getElementById('hopQt').open"), "mở hộp 'Tôi quan tâm'");
  await B.bam("#guiQt");
  ok(await B.until("/ít nhất 5 chữ/.test(document.getElementById('baoQt').textContent)"), "lời nhắn quá ngắn bị nhắc");
  await B.dien("loiNhan", "Mình có 2 bé nhỏ, rất cần bộ sách này, cảm ơn bạn!"); await B.dien("tenToi", "Lan");
  await B.bam("#guiQt");
  ok(await B.until("!document.getElementById('hopQt').open && /Bạn đã quan tâm/.test(document.getElementById('ds').textContent)"), "gửi quan tâm thành công, nút đổi thành 'Bạn đã quan tâm'");
  ok(!(await B.ev("document.getElementById('ds').textContent.includes('0988')")), "trước khi được chọn: vẫn chưa thấy cách liên hệ");

  // 4) TV001 thấy người quan tâm và chọn
  await A.go(HA + "/bang-tin.html?nhung=1");
  ok(await A.until("/Có 1 người mới quan tâm tin của bạn/.test(document.getElementById('nhac').textContent) && /^\\(1\\)/.test(document.title)"), "vừa mở trang: thanh báo 'có 1 người mới quan tâm' + số trên tiêu đề");
  ok(!(await A.ev("document.getElementById('nhac').textContent.includes('Lan')")), "thanh báo không lộ tên/liên hệ người quan tâm");
  await A.bam("#loc button", "Tin của tôi");
  ok(await A.until("/1 người quan tâm/.test(document.getElementById('ds').textContent) && /Lan/.test(document.getElementById('ds').textContent)"), "chủ tin thấy 1 người quan tâm (tên Lan) và lời nhắn");
  ok(await A.until("document.getElementById('nhac').textContent===''"), "xem 'Tin của tôi' xong: thanh báo biến mất");
  await A.go(HA + "/bang-tin.html?nhung=1");
  await A.until("document.querySelectorAll('#ds article').length>0");
  ok((await A.ev("document.getElementById('nhac').textContent")) === "", "mở lại trang: không báo lại người đã xem");
  ok(!(await A.ev("document.documentElement.outerHTML.includes('TV002')")), "chủ tin KHÔNG thấy mã thành viên của người quan tâm");
  await A.shot("bang-tin-5-chu-thay-nguoi-quan-tam.png");
  await A.bam("#ds .nut", "Chọn người này");
  ok(await A.until("/Đã cho xem cách liên hệ/.test(document.getElementById('ds').textContent)"), "chọn người: nút chuyển sang 'đã cho xem'");

  // 5) TV002 tải lại: bây giờ thấy cách liên hệ của chủ
  await B.go(HB + "/bang-tin.html");
  ok(await B.until("/Cách liên hệ của người đăng: Zalo 0988 111 222/.test(document.getElementById('ds').textContent)"), "người được chọn thấy cách liên hệ của chủ tin");
  await B.shot("bang-tin-6-duoc-chon.png");
  // 6) tìm kiếm + lọc
  await B.dien("q", "không có từ này");
  ok(await B.until("/Chưa có tin nào khớp/.test(document.getElementById('ds').textContent)", 3000), "tìm từ không có: báo không khớp");
  await B.dien("q", "sách");
  ok(await B.until("/Tặng bộ sách/.test(document.getElementById('ds').textContent)", 3000), "tìm 'sách': ra tin");
  ok(A.loi.length === 0 && B.loi.length === 0, "không có lỗi JS" + (A.loi[0] || B.loi[0] ? ": " + (A.loi[0] || B.loi[0]) : ""));
  A.close(); B.close();
} catch (e) { console.log("LỖI chạy kiểm thử:", e && e.stack || e); fails++; }
finally { try { proc.kill(); } catch {} may.close(); try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} }
console.log(fails ? fails + " LOI" : "TAT CA DAT");
process.exit(fails ? 1 : 0);
