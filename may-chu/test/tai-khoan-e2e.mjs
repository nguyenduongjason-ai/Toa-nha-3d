// Tài khoản tòa nhà trong Chrome thật, với MÃ MÁY CHỦ THẬT (src/tai-khoan.js) chạy trên máy chủ thử có kho nhớ giả.
// Hai "máy" = localhost (A) và 127.0.0.1 (B): cookie và bộ nhớ trình duyệt riêng.
// Kịch bản: A vào như khách, có điểm → tạo tài khoản (mang điểm theo) → B đăng nhập từ hộp chào mừng → nhân vật, tên, điểm theo sang
// → B đăng xuất thì dữ liệu trên máy B bị xóa → Phòng kết nối nhận ra A.
// Chạy: node test/tai-khoan-e2e.mjs [thư-mục-ảnh]   (không cần npm run dev, không đụng dữ liệu thật)
import http from "node:http";
import { spawn } from "node:child_process";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
import { fileURLToPath } from "node:url";
import { TaiKhoan, xuLyTaiKhoan } from "../src/tai-khoan.js";
import { GioiHan } from "../src/gioi-han.js";
import { BangTin, xuLyBangTin } from "../src/bang-tin.js";

const shotDir = process.argv[2], PORT = 8797, cdp = 9353;
const goc = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public");
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? "OK   " : "LỖI ") + m); if (!c) fails++; };

function khoGia() {
  const m = new Map(); let alarm = null;
  return { storage: { get: async (k) => structuredClone(m.get(k)), put: async (k, v) => { m.set(k, structuredClone(v)); }, delete: async (k) => { m.delete(k); }, deleteAll: async () => m.clear(), setAlarm: async (t) => { alarm = t; }, getAlarm: async () => alarm, list: async ({ prefix }) => new Map([...m].filter(([x]) => x.startsWith(prefix)).map(([x, v]) => [x, structuredClone(v)])) } };
}
function ns(Lop, env) {
  const ds = new Map();
  return { idFromName: (n) => n, get: (n) => { if (!ds.has(n)) ds.set(n, new Lop(khoGia(), env)); const o = ds.get(n); return { fetch: (u, init) => o.fetch(new Request(u, init)) }; } };
}
const env = { PHIEN_KEY: "x".repeat(32) };
env.TAI_KHOAN = ns(TaiKhoan, env); env.GIOI = ns(GioiHan, env); env.BANG_TIN = ns(BangTin, env);

const KIEU = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".glb": "model/gltf-binary", ".vrm": "model/gltf-binary", ".webmanifest": "application/manifest+json" };
const may = http.createServer(async (rq, rs) => {
  const u = new URL(rq.url, "http://" + rq.headers.host);
  const xl = u.pathname.startsWith("/api/tk/") ? xuLyTaiKhoan : u.pathname === "/api/bang-tin" ? xuLyBangTin : null;
  if (xl) {
    const chunks = []; for await (const c of rq) chunks.push(c);
    const r = await xl(new Request(u, { method: rq.method, headers: rq.headers, body: rq.method === "POST" ? Buffer.concat(chunks) : undefined }), env, u);
    rs.writeHead(r.status, Object.fromEntries(r.headers)); return rs.end(await r.text());
  }
  if (u.pathname === "/api/ma") { rs.writeHead(200, { "content-type": "application/json" }); return rs.end('{"ok":true,"can":false}'); }   // như bản thật: đang mở, không cần mã mời
  if (u.pathname.startsWith("/api/") || u.pathname === "/ws") { rs.writeHead(501, { "content-type": "application/json" }); return rs.end('{"ok":false,"loi":"chua_bat"}'); }
  const f = path.join(goc, decodeURIComponent(path.normalize(u.pathname === "/" ? "/index.html" : u.pathname)));
  if (!f.startsWith(goc) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rs.writeHead(404); return rs.end("404"); }
  rs.writeHead(200, { "content-type": KIEU[path.extname(f)] || "application/octet-stream" }); rs.end(fs.readFileSync(f));
});
await new Promise((r) => may.listen(PORT, "0.0.0.0", r));

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tk-e2e-"));
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--user-data-dir=" + dir, "--window-size=420,900", "--remote-debugging-port=" + cdp, "about:blank"], { stdio: "ignore" });
async function tab() {
  const t = await (await fetch("http://127.0.0.1:" + cdp + "/json/new?about:blank", { method: "PUT" })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const w = new Map(), loi = [];
  ws.onmessage = (e) => { const x = JSON.parse(e.data); if (x.id && w.has(x.id)) { w.get(x.id)(x); w.delete(x.id); } if (x.method === "Page.javascriptDialogOpening") { loi.push("hộp thoại bất ngờ: " + x.params.message); ws.send(JSON.stringify({ id: 999999, method: "Page.handleJavaScriptDialog", params: { accept: false } })); } if (x.method === "Runtime.exceptionThrown") loi.push(x.params.exceptionDetails.exception?.description || x.params.exceptionDetails.text); };
  const call = (method, params = {}) => new Promise((r) => { const i = ++id; w.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); setTimeout(() => { if (w.has(i)) { w.delete(i); r({ hetGio: true }); } }, 15000); });
  await call("Runtime.enable"); await call("Page.enable");
  await call("Emulation.setDeviceMetricsOverride", { width: 420, height: 900, deviceScaleFactor: 1, mobile: true });
  const ev = async (e) => { const r = await call("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true }); return r.result?.result?.value; };
  const until = async (e, ms = 20000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await ev(e)) return true; } catch {} await sleep(200); } return false; };
  const go = async (url) => { await call("Page.navigate", { url }); await sleep(500); };
  const shot = async (ten) => { if (!shotDir) return; fs.mkdirSync(shotDir, { recursive: true }); const r = await call("Page.captureScreenshot", { format: "png" }); if (!r.result?.data) return console.log("(bỏ qua ảnh " + ten + ": máy bận)"); fs.writeFileSync(path.join(shotDir, ten), Buffer.from(r.result.data, "base64")); };
  const dien = (id, v) => ev(`(()=>{const e=document.getElementById(${JSON.stringify(id)});e.value=${JSON.stringify(v)};e.dispatchEvent(new Event('input',{bubbles:true}))})()`);
  const bam = (sel, chu) => ev(`(()=>{const l=[...document.querySelectorAll(${JSON.stringify(sel)})].filter(b=>b.offsetParent!==null&&(!${JSON.stringify(chu || "")}||b.textContent.includes(${JSON.stringify(chu || "")})));if(!l[0])return false;l[0].click();return true})()`);
  return { ev, until, go, shot, dien, bam, loi, close: () => ws.close() };
}
const sanSang = "!!(window.TK&&document.getElementById('tkBox')&&document.getElementById('tkBox').style.display==='block')";
try {
  for (let i = 0; i < 50; i++) { try { const l = await (await fetch("http://127.0.0.1:" + cdp + "/json/list")).json(); if (l.length) break; } catch {} await sleep(200); }
  const A = await tab();
  console.log("… đã mở thẻ A");
  await A.go(`http://localhost:${PORT}/index.html`);
  ok(await A.until(sanSang, 40000), "A: tòa nhà mở, ô tài khoản hiện (khách)");
  ok(await A.until("document.getElementById('chaoDlg').style.display==='flex'"), "A: hộp chào mừng hiện cho người mới");
  ok(await A.ev("document.getElementById('chaoTkP').style.display==='block'"), "A: hộp chào có lối 'Đã có tài khoản? Đăng nhập'");
  // A vào như khách: chọn Nữ, tên, tuổi
  await A.ev(`(()=>{const b=[...document.querySelectorAll('#chaoNhom button')].find(x=>/Nữ/.test(x.textContent));b.click()})()`);
  await A.dien("chaoTen", "Chị Lan"); await A.dien("chaoTuoi", "45");
  await A.bam("#chaoVao");
  await A.ev("(()=>{const m=document.getElementById('muonDlg');if(m)m.style.display='none'})()");
  await A.ev("save.xp=35;save.lessons={3:1};persist();renderXp();1");
  const avA = await A.ev("save.av");
  // tạo tài khoản
  await A.ev("document.getElementById('hoSoBtn').click()");   // điện thoại: mở bảng hồ sơ như người dùng thật
  ok(await A.until("document.getElementById('tkBtn').offsetParent!==null", 5000), "A: mở hồ sơ thấy nút Đăng nhập / Tạo tài khoản");
  await A.shot("0-ho-so-khach.png");
  await A.bam("#tkBtn");
  ok(await A.until("!!document.querySelector('.tkN')&&document.querySelector('.tkN').style.display==='flex'"), "A: bấm nút mở hộp Đăng nhập");
  await A.ev("[...document.querySelectorAll('.tkH a')].find(a=>/Tạo tài khoản/.test(a.textContent)).click()");
  ok(await A.ev("document.getElementById('tkHien').value") === "Chị Lan", "A: hộp tạo tài khoản điền sẵn tên hiển thị");
  await A.dien("tkTen", "Lan.Anh"); await A.dien("tkMk", "hoa sen 2026"); await A.dien("tkMk2", "hoa sen 2025");
  await A.bam(".tkH button", "Tạo tài khoản");
  ok(await A.until("/chưa giống/.test(document.getElementById('tkLoi').textContent)", 5000), "A: gõ lại mật khẩu sai thì báo");
  await A.dien("tkMk2", "hoa sen 2026");
  await A.bam(".tkH button", "Tạo tài khoản");
  ok(await A.until("!!document.querySelector('.tkMa')"), "A: tạo xong, hiện mã khôi phục");
  const ma = await A.ev("document.querySelector('.tkMa').textContent");
  ok(/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(ma || ""), "A: mã khôi phục đúng dạng (" + ma + ")");
  await A.shot("1-ma-khoi-phuc.png");
  await A.bam(".tkH button", "Tôi đã lưu mã");
  ok(await A.until("/lan\\.anh/.test(document.getElementById('tkTt').textContent)"), "A: ô hồ sơ ghi 'Tài khoản: Chị Lan (lan.anh)'");
  ok(!(await A.ev("document.cookie.includes('tk=')")), "A: cookie phiên HttpOnly, mã trang không đọc được");
  await A.ev("save.xp=50;persist();1");
  await sleep(5000);   // đợi gom-gửi (4 giây)
  const svA = await A.ev("fetch('/api/tk/toi').then(r=>r.json())");
  ok(svA && svA.ban_luu && svA.ban_luu.xp === 50 && svA.ban_luu.lessons && svA.ban_luu.lessons[3], "máy chủ có tiến độ mới nhất của A (xp 50, bài tầng 3)");

  // B: máy khác, đăng nhập từ hộp chào mừng
  const B = await tab();
  await B.go(`http://127.0.0.1:${PORT}/index.html`);
  ok(await B.until(sanSang, 40000), "B: tòa nhà mở");
  ok(await B.until("document.getElementById('chaoDlg').style.display==='flex'"), "B: máy mới thấy hộp chào");
  await B.ev("document.getElementById('chaoTk').click()");
  await B.dien("tkTen", "lan.anh"); await B.dien("tkMk", "sai mat khau");
  await B.bam(".tkH button", "Đăng nhập");
  ok(await B.until("/không đúng/.test(document.getElementById('tkLoi').textContent)", 5000), "B: sai mật khẩu thì báo rõ");
  await B.dien("tkMk", "hoa sen 2026");
  await B.bam(".tkH button", "Đăng nhập");
  ok(await B.until("document.getElementById('chaoDlg').style.display==='none'"), "B: đăng nhập xong, hộp chào tự đóng");
  ok(await B.ev("document.getElementById('nameIn').value") === "Chị Lan", "B: tên theo sang");
  ok(await B.ev("save.xp") === 50 && (await B.ev("save.av")) === avA && (await B.ev("save.tuoi")) === 45, "B: điểm, nhân vật, tuổi theo sang");
  await B.shot("2-may-B-da-dang-nhap.png");
  // B đăng xuất → máy B về khách mới
  await B.ev("document.body.classList.contains('hoSoMo')||document.getElementById('hoSoBtn').click()");
  await B.bam("#tkBtn");
  await B.bam(".tkH button", "Đăng xuất máy này");
  ok(await B.until("document.readyState==='complete'&&!!window.TK&&document.getElementById('chaoDlg').style.display==='flex'", 40000), "B: đăng xuất thì tải lại thành khách mới (dữ liệu trên máy đã xóa)");
  ok(!(await B.ev("localStorage.getItem('toanha_demo')||''")).includes("Chị Lan"), "B: không còn tên của A trên máy B");

  // Phòng kết nối nhận ra A
  await A.go(`http://localhost:${PORT}/bang-tin.html`);
  const coTen = await A.until("/Chị Lan/.test((document.getElementById('tkNut')||{}).textContent||'')");
  ok(coTen, "Phòng kết nối: nút góc trên ghi tên A" + (coTen ? "" : " — thấy: " + JSON.stringify(await A.ev("JSON.stringify({nut:(document.getElementById('tkNut')||{}).textContent,tk:window.TK&&TK.tk,bat:window.TK&&TK.bat,url:location.href})"))));
  ok(await A.until("fetch('/api/bang-tin').then(r=>r.json()).then(j=>j.dang_nhap===true)"), "Phòng kết nối: máy chủ coi A là đã đăng nhập (đăng tin được)");

  const loi = [...A.loi, ...B.loi].filter((x) => !/WebSocket|ws:|501|Failed to load/.test(x));
  ok(loi.length === 0, "không có lỗi JavaScript" + (loi.length ? ": " + loi.slice(0, 3).join(" | ") : ""));
} catch (e) { console.error(e); fails++; }
finally { proc.kill(); may.close(); try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} }
console.log(fails ? `\n${fails} LỖI` : "\nTẤT CẢ ĐẠT");
process.exit(fails ? 1 : 0);
