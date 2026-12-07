// Lớp học nhúng (lop-nhung.js) trong Chrome thật:
//  - Tòa nhà tầng 7: nút "Bắt đầu học · Nội tâm" mở noi-tam.html trong khung, nút video cũ ẩn, đóng thì về tòa nhà.
//  - Tòa nhà: nút "Tiếng Anh người lớn" mở 12 bài trong khung, vào Bài 1 có câu tiếng Anh bấm nghe được.
//  - Khu đô thị, Tòa Amway tầng 3: nút "Vào lớp học" -> bảng chọn 4 lớp -> mở lớp tiếng Anh.
// Chạy: node test/lop-nhung-e2e.mjs [cổng] [thư-mục-ảnh] (cần npm run dev đang chạy).
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const port = process.argv[2] || "8787", shotDir = process.argv[3], cdp = 9339;
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ln-e2e-"));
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
  return { ev, until, shot, loi, close: () => ws.close() };
}
const F = "document.querySelector('#lnh iframe')";
const FD = F + ".contentDocument";
try {
  for (let i = 0; i < 50; i++) { try { const l = await (await fetch("http://127.0.0.1:" + cdp + "/json/list")).json(); if (l.length) break; } catch {} await sleep(300); }

  // ---- Tòa nhà tri thức, tầng 7 ----
  const A = await tab("http://localhost:" + port + "/?floor=7&q=low");
  ok(await A.until("document.getElementById('lnhNut')&&document.getElementById('lnhNut').style.display==='block'"), "tầng 7 hiện nút học Nội tâm");
  ok(await A.ev("document.getElementById('hvbtn')?document.getElementById('hvbtn').style.display!=='block':true"), "nút video cũ ở tầng 7 đã ẩn");
  await A.ev("document.getElementById('lnhNut').click()");
  ok(await A.ev("document.getElementById('lnh').style.display") === "flex", "bấm nút thì mở khung lớp học");
  ok(await A.until(FD + "&&" + FD + ".readyState==='complete'&&/noi-tam\\.html/.test(" + F + ".src)", 30000), "khung tải noi-tam.html");
  ok(await A.until("[..." + FD + ".querySelectorAll('a[href=\"index.html\"]')].every(a=>a.style.display==='none')", 10000), "link '← Tòa nhà' trong lớp đã ẩn");
  await sleep(1500); await A.shot("1-tang7-noi-tam.png");
  await A.ev("document.getElementById('lnhX').click()");
  ok(await A.ev("document.getElementById('lnh').style.display") === "none" && await A.ev("!document.querySelector('#lnh iframe')"), "đóng thì về tòa nhà, gỡ khung");
  // ---- Tiếng Anh người lớn ----
  await A.ev("document.getElementById('tiengAnhNlBtn').click()");
  ok(await A.until(FD + "&&" + FD + ".querySelectorAll('.the').length===12", 20000), "lớp Tiếng Anh người lớn mở trong khung, có 12 bài");
  await A.ev(FD + ".querySelector('.the').click()");
  ok(await A.until(FD + ".querySelectorAll('#dd .en').length>=3", 5000), "Bài 1 đoạn 1 có câu tiếng Anh bấm nghe");
  ok(await A.ev(FD + ".querySelector('#dd .en').dataset.c") === "Hello, my name is Lan.", "câu đầu là 'Hello, my name is Lan.'");
  for (let i = 0; i < 8; i++) await A.ev(FD + ".getElementById('sau')?" + FD + ".getElementById('sau').click():0");
  ok(await A.until("!!" + FD + ".getElementById('viet')", 5000), "qua 4 đoạn thì tới bài tập");
  await A.ev(FD + ".getElementById('xongBai').click()");
  ok(await A.ev("JSON.parse(" + F + ".contentWindow.localStorage.getItem('tanl_tien_do')).xong[1]===1"), "xong bài 1 được lưu");
  await A.shot("2-tieng-anh-nguoi-lon.png");
  await A.ev("document.getElementById('lnhX').click()");
  ok(A.loi.length === 0, "tòa nhà không có lỗi JS" + (A.loi.length ? ": " + A.loi[0] : ""));
  A.close();

  // ---- Khu đô thị: Tòa Amway tầng 3 ----
  const B = await tab("http://localhost:" + port + "/khu-do-thi.html?zone=amway&walk=1&nohelp=1&q=nhe");
  ok(await B.until("!!(window.KDT_APP&&KDT_APP.ready&&KDT_APP.frames>=3&&window.LopNhung&&KDT.amwayLearn)", 90000), "khu đô thị tải xong, có LopNhung");
  await B.ev("KDT_APP.enter(3,false)");
  ok(await B.until("document.getElementById('lopBtn').style.display==='inline-flex'", 30000), "tầng 3 Amway hiện nút Vào lớp học");
  await B.ev("document.getElementById('lopBtn').click()");
  ok(await B.ev("document.querySelectorAll('#lnh .chon button').length") === 11, "bảng chọn có 11 lớp (khóa tầng 3, Anh, Nga, phát âm, nội tâm, thầy Vũ, phòng sức khỏe, bổ sung 12 bài, Đông y, Dinh dưỡng từ gốc, phòng họp)");
  await B.shot("3-amway-t3-chon-lop.png");
  await B.ev("document.querySelectorAll('#lnh .chon button')[1].click()");
  ok(await B.until(FD + "&&" + FD + ".querySelectorAll('.the').length===12", 20000), "chọn lớp Tiếng Anh thì mở 12 bài");
  await B.ev("document.getElementById('lnhX').click()");
  await B.ev("document.getElementById('lopBtn').click()");
  await B.ev("document.querySelectorAll('#lnh .chon button')[0].click()");
  ok(await B.ev("KDT.amwayLearn.isOpen()"), "chọn 'Khóa tầng 3' thì mở bài học tại màn hình");
  await B.ev("KDT.amwayLearn.close()");
  await B.ev("KDT_APP.enter(4,false)");
  ok(await B.until("document.getElementById('lopBtn').style.display==='none'", 10000), "sang tầng 4 thì ẩn nút Vào lớp học");
  ok(B.loi.length === 0, "khu đô thị không có lỗi JS" + (B.loi.length ? ": " + B.loi[0] : ""));
  B.close();
} finally { try { spawnSync("taskkill", ["/PID", String(proc.pid), "/T", "/F"], { stdio: "ignore" }); } catch {} try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} }
console.log(fails ? "CÓ " + fails + " LỖI" : "TẤT CẢ ĐẠT"); process.exit(fails ? 1 : 0);
