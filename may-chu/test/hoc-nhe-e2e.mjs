// "Học nhẹ máy": kiểm tra trong Chrome thật (đếm lệnh vẽ WebGL và số lần xin vẽ khung) rằng
//  1) tòa nhà 3D NGỦ HẲN khi lớp học nhúng mở, và vẽ lại khi đóng; khu đô thị cũng vậy;
//  2) Nội tâm và Tiếng Anh cho bé mặc định KHÔNG nạp three.js (chế độ nhẹ), ?3d=1 thì có cảnh 3D;
//  3) trang Vào học nhanh (hoc.html) không nạp three.js, liệt kê lớp, và khuôn ngoại ngữ (ngoai-ngu.html?lop=mau) chạy được;
//  4) trang lớp mở từ hoc.html đổi nút về thành "Danh sách lớp".
// Chạy: node test/hoc-nhe-e2e.mjs [cổng] [thư-mục-ảnh]   (cần npm run dev / ChayThu.bat đang chạy)
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const port = process.argv[2] || "8787", shotDir = process.argv[3], cdp = 9347;
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ln-e2e-"));
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--user-data-dir=" + dir, "--window-size=1100,700", "--remote-debugging-port=" + cdp, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? "OK   " : "LỖI ") + m); if (!c) fails++; };
async function tab(url) {
  const t = await (await fetch("http://127.0.0.1:" + cdp + "/json/new?about:blank", { method: "PUT" })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const w = new Map(), loi = [];
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && w.has(m.id)) { w.get(m.id)(m); w.delete(m.id); } if (m.method === "Runtime.exceptionThrown") loi.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); };
  const call = (method, params = {}) => new Promise((r) => { const i = ++id; w.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await call("Runtime.enable");
  await call("Page.enable");
  // đếm số lần gọi requestAnimationFrame và số lệnh vẽ WebGL của cửa sổ chính (không tính khung con)
  await call("Page.addScriptToEvaluateOnNewDocument", { source: `(function(){ if (window.top !== window) return; window.__raf=0; window.__draw=0;
    const r=window.requestAnimationFrame.bind(window); window.requestAnimationFrame=function(f){window.__raf++;return r(f);};
    for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) { if(!C) continue; for (const n of ["drawElements","drawArrays","drawElementsInstanced","drawArraysInstanced"]) { const o=C.prototype[n]; if(!o) continue; C.prototype[n]=function(){window.__draw++;return o.apply(this,arguments);}; } } })();` });
  await call("Page.navigate", { url });
  const ev = async (e) => { const r = await call("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true }); return r.result?.result?.value; };
  const until = async (e, ms = 90000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await ev(e)) return true; } catch {} await sleep(300); } return false; };
  const shot = async (ten) => { if (!shotDir) return; fs.mkdirSync(shotDir, { recursive: true }); const r = await call("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path.join(shotDir, ten), Buffer.from(r.result.data, "base64")); };
  return { ev, until, shot, loi, close: () => ws.close() };
}
const F = "document.querySelector('#lnh iframe')";
const FD = F + ".contentDocument";
const dem = async (T) => ({ raf: await T.ev("window.__raf"), draw: await T.ev("window.__draw") });
try {
  for (let i = 0; i < 50; i++) { try { const l = await (await fetch("http://127.0.0.1:" + cdp + "/json/list")).json(); if (l.length) break; } catch {} await sleep(300); }
  const U = "http://localhost:" + port + "/";

  // ---- 1) Tòa nhà 3D ngủ khi lớp mở ----
  const A = await tab(U + "?floor=7&q=low");
  ok(await A.until("document.getElementById('lnhNut')&&document.getElementById('lnhNut').style.display==='block'", 90000), "tòa nhà tải xong, tầng 7 có nút học");
  await A.ev("['chaoDlg','muonDlg','lift','lesson'].forEach(i=>{const e=document.getElementById(i);if(e)e.style.display='none';})");   // hộp chào lần đầu cũng làm tòa nhà ngừng vẽ: tắt đi để đo đúng
  await sleep(1500);
  let a0 = await dem(A); await sleep(3000); let a1 = await dem(A);
  const dangChay = a1.draw - a0.draw; console.log("     tòa nhà đang đi dạo, 3 giây: " + dangChay + " lệnh vẽ, " + (a1.raf - a0.raf) + " lần xin khung");
  ok(dangChay > 50, "trước khi mở lớp: tòa nhà đang vẽ (" + dangChay + " lệnh vẽ / 3 giây)");
  await A.ev("document.getElementById('lnhNut').click()");
  ok(await A.until(FD + "&&" + FD + ".readyState==='complete'", 30000), "lớp Nội tâm mở trong khung");
  await sleep(800); a0 = await dem(A); await sleep(3000); a1 = await dem(A);
  console.log("     lớp đang mở, 3 giây: " + (a1.draw - a0.draw) + " lệnh vẽ, " + (a1.raf - a0.raf) + " lần xin khung");
  ok(a1.draw - a0.draw === 0, "lớp mở: tòa nhà KHÔNG vẽ nữa (0 lệnh vẽ)");
  ok(a1.raf - a0.raf <= 2, "lớp mở: vòng lặp đã ngủ, không xin khung mới (" + (a1.raf - a0.raf) + " lần)");
  ok(await A.until(FD + ".documentElement.getAttribute('data-canh3d')==='0'", 5000), "Nội tâm trong khung chạy chế độ nhẹ (không 3D)");
  await A.shot("1-lop-mo.png");
  await A.ev("document.getElementById('lnhX').click()");
  await sleep(500); a0 = await dem(A); await sleep(3000); a1 = await dem(A);
  ok(a1.draw - a0.draw > 50, "đóng lớp: tòa nhà vẽ lại (" + (a1.draw - a0.draw) + " lệnh vẽ / 3 giây)");
  ok(await A.ev("typeof Giong==='object'&&typeof Giong.hoc==='function'"), "có Giong.hoc (tắt gọi thoại khi vào lớp)");
  ok(A.loi.length === 0, "tòa nhà không có lỗi JS" + (A.loi.length ? ": " + A.loi[0] : ""));
  A.close();

  // ---- khu đô thị ----
  const B = await tab(U + "khu-do-thi.html?zone=amway&walk=1&nohelp=1&q=nhe");
  ok(await B.until("!!(window.KDT_APP&&KDT_APP.ready&&KDT_APP.frames>=3&&window.LopNhung)", 90000), "khu đô thị tải xong");
  await sleep(1000); let b0 = await dem(B); await sleep(3000); let b1 = await dem(B);
  ok(b1.draw - b0.draw > 50, "khu đô thị đang vẽ (" + (b1.draw - b0.draw) + " lệnh vẽ / 3 giây)");
  await B.ev("LopNhung.mo('tieng-anh-nguoi-lon.html','Tiếng Anh')");
  await sleep(800); b0 = await dem(B); await sleep(3000); b1 = await dem(B);
  ok(b1.draw - b0.draw === 0, "khu đô thị: lớp mở thì ngủ hẳn (0 lệnh vẽ)");
  await B.ev("LopNhung.dong()");
  await sleep(500); b0 = await dem(B); await sleep(3000); b1 = await dem(B);
  ok(b1.draw - b0.draw > 50, "khu đô thị: đóng lớp thì vẽ lại (" + (b1.draw - b0.draw) + " lệnh vẽ / 3 giây)");
  ok(B.loi.length === 0, "khu đô thị không có lỗi JS" + (B.loi.length ? ": " + B.loi[0] : ""));
  B.close();

  // ---- 2) Nội tâm, Tiếng Anh cho bé: mặc định nhẹ ----
  for (const [trang, ten, doi] of [["noi-tam.html", "Nội tâm", "NoiTam3D"], ["tieng-anh.html", "Tiếng Anh cho bé", "Lop3D"]]) {
    const N = await tab(U + trang);
    ok(await N.until("document.readyState==='complete'&&!!document.getElementById('man')&&document.getElementById('man').children.length>0", 30000), ten + ": trang mở");
    ok(await N.ev("typeof THREE==='undefined'"), ten + ": mặc định KHÔNG nạp three.js");
    ok(await N.ev("!document.querySelector('canvas')"), ten + ": mặc định không có canvas 3D");
    ok(await N.ev("document.getElementById('canh3d').classList.contains('gon')&&document.getElementById('nut3d').textContent.includes('Bật 3D')"), ten + ": có nút 'Bật 3D', khung gọn");
    ok(await N.ev("typeof window['" + doi + "']==='object'&&typeof window['" + doi + "'].noi==='function'"), ten + ": đối tượng " + doi + " là hàm rỗng, mã trang không vỡ");
    ok(await N.ev("document.getElementById('canh3d').getBoundingClientRect().height<200"), ten + ": khung gọn (cao " + Math.round(await N.ev("document.getElementById('canh3d').getBoundingClientRect().height")) + "px), nhường chỗ cho bài học");
    await N.shot("2-" + doi + "-nhe.png");
    ok(N.loi.length === 0, ten + ": không có lỗi JS" + (N.loi.length ? ": " + N.loi[0] : ""));
    N.close();
    const N3 = await tab(U + trang + "?3d=1");
    ok(await N3.until("typeof THREE!=='undefined'&&!!document.querySelector('#canh3d canvas')", 40000), ten + ": ?3d=1 thì có three.js và cảnh 3D");
    ok(await N3.ev("document.getElementById('nut3d').textContent.includes('Tắt 3D')"), ten + ": ở chế độ 3D nút là 'Tắt 3D'");
    await sleep(1500); await N3.shot("2-" + doi + "-3d.png");
    ok(N3.loi.length === 0, ten + " (3D): không có lỗi JS" + (N3.loi.length ? ": " + N3.loi[0] : ""));
    N3.close();
  }

  // ---- 3) Vào học nhanh + khuôn ngoại ngữ ----
  const H = await tab(U + "hoc.html");
  ok(await H.until("document.querySelectorAll('a.the').length===6", 20000), "hoc.html liệt kê 6 lớp");
  ok(await H.ev("typeof THREE==='undefined'&&!document.querySelector('canvas')"), "hoc.html không nạp three.js");
  ok(await H.ev("[...document.querySelectorAll('a.the')].every(a=>/tu=hoc/.test(a.href))"), "mọi liên kết lớp mang ?tu=hoc");
  await H.shot("3-hoc-nhanh.png");
  ok(H.loi.length === 0, "hoc.html không có lỗi JS");
  H.close();
  const Q = await tab(U + "noi-tam.html?tu=hoc");
  ok(await Q.until("document.getElementById('thanh')&&document.querySelector('#thanh a')", 20000), "Nội tâm mở từ hoc.html");
  ok(await Q.until("/hoc\\.html$/.test(document.querySelector('#thanh a').href)&&/Danh sách lớp/.test(document.querySelector('#thanh a').textContent)", 5000), "nút về đổi thành '← Danh sách lớp' → hoc.html");
  Q.close();
  const G = await tab(U + "ngoai-ngu.html?lop=mau");
  ok(await G.until("document.querySelectorAll('.the').length===1", 20000), "ngoai-ngu.html?lop=mau mở, có 1 bài");
  ok(await G.ev("typeof THREE==='undefined'"), "ngoai-ngu.html không nạp three.js");
  await G.ev("document.querySelector('.the').click()");
  ok(await G.until("document.querySelectorAll('#dd .en').length>=2", 5000), "bài 1 có câu tiếng Đức bấm nghe được");
  ok(await G.ev("document.querySelector('#dd .en').dataset.c") === "Hallo, ich heiße Lan.", "câu đầu là 'Hallo, ich heiße Lan.'");
  ok(await G.ev("/tiếng Đức/.test(document.body.innerText)"), "giao diện dùng tên ngôn ngữ 'tiếng Đức'");
  await G.ev("document.getElementById('sau')&&document.getElementById('sau').click()");
  await G.ev("document.getElementById('sau')&&document.getElementById('sau').click()");
  await G.ev("document.getElementById('sau')&&document.getElementById('sau').click()");
  ok(await G.until("!!document.getElementById('viet')", 5000), "đi qua đoạn, từ vựng tới bài tập");
  ok(await G.ev("document.getElementById('viet').placeholder")==="Hallo, ich heiße …", "ô viết có gợi ý tiếng Đức");
  await G.ev("document.getElementById('xongBai').click()");
  ok(await G.ev("JSON.parse(localStorage.getItem('nn_tien_do_mau')).xong[1]===1"), "xong bài lưu tiến độ riêng cho lớp (nn_tien_do_mau)");
  await G.shot("3-ngoai-ngu.png");
  ok(G.loi.length === 0, "ngoai-ngu.html không có lỗi JS" + (G.loi.length ? ": " + G.loi[0] : ""));
  G.close();
  const G2 = await tab(U + "ngoai-ngu.html");
  ok(await G2.until("/Chưa chọn lớp/.test(document.body.innerText)", 10000), "ngoai-ngu.html không có ?lop thì báo chưa chọn lớp");
  G2.close();
} finally { try { spawnSync("taskkill", ["/PID", String(proc.pid), "/T", "/F"], { stdio: "ignore" }); } catch {} try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} }
console.log(fails ? "CÓ " + fails + " LỖI" : "TẤT CẢ ĐẠT"); process.exit(fails ? 1 : 0);
