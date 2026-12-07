// Gọi giọng nói một đối một trong Chrome thật (2 thẻ, micro giả), cần máy chủ đang chạy: node test/giong-e2e.mjs [cổng]
// Kiểm tra: danh sách người, lời gọi đến, Nhận, hai máy nối được (connected), tắt mic, cúp máy, nhắn riêng.
// Không kiểm tra được: chất lượng âm thanh thật, TURN qua máy Xeon, mạng NAT thật.
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const port = process.argv[2] || "8787", cdp = 9334;
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "giong-e2e-"));
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required", "--user-data-dir=" + dir, "--window-size=900,600", "--remote-debugging-port=" + cdp, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (c, m) => { console.log((c ? "OK   " : "LỖI ") + m); if (!c) fails++; };
function xong() { try { spawnSync("taskkill", ["/PID", String(proc.pid), "/T", "/F"], { stdio: "ignore" }); } catch {} try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} }
async function trang(url) {
  const t = await (await fetch("http://127.0.0.1:" + cdp + "/json/new?about:blank", { method: "PUT" })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const wait = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && wait.has(m.id)) { wait.get(m.id)(m); wait.delete(m.id); } };
  const call = (method, params = {}) => new Promise((r) => { const i = ++id; wait.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const r = await call("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true }); return r.result && r.result.result ? r.result.result.value : undefined; };
  const until = async (expr, ms = 90000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await ev(expr)) return true; } catch {} await sleep(300); } return false; };
  // mỗi thẻ một mã máy riêng: ba thẻ cùng trình duyệt dùng chung localStorage nên máy chủ tưởng là một người mở nhiều cửa sổ ("dup") và đá ra
  await call("Page.enable");
  await call("Page.addScriptToEvaluateOnNewDocument", { source: "try{localStorage.setItem('toanha_cid','e2e-'+Math.random().toString(36).slice(2,10)+Date.now());}catch(e){}" });
  await call("Page.navigate", { url });
  const front = () => call("Page.bringToFront");   // thẻ bị che không vẽ hình, không gửi vị trí
  await until("document.readyState==='complete'&&typeof CID!=='undefined'", 60000);   // đợi thẻ này đọc xong mã máy rồi mới mở thẻ kế (chung localStorage)
  return { ev, until, ws, front };
}
try {
  for (let i = 0; i < 50; i++) { try { const l = await (await fetch("http://127.0.0.1:" + cdp + "/json/list")).json(); if (l.length) break; } catch {} await sleep(300); }
  const url = "http://localhost:" + port + "/?floor=4&q=low";
  const A = await trang(url), B = await trang(url), C = await trang(url);
  const R = "document.querySelectorAll('#plist .row').length>=2";
  ok(await A.until(R) && await B.until(R) && await C.until(R), "ba người thấy nhau trong danh sách");
  const dong = (P) => P.ev("document.querySelector('#cstat').textContent");
  const hien = (id) => `getComputedStyle(document.getElementById('${id}')).display!=='none'`;
  for (const [P, t] of [[A, "An"], [B, "Bình"], [C, "Chi"]]) {   // đóng hộp "Chào mừng bạn vào tòa nhà" của lần đầu vào
    await P.ev(`(()=>{const d=document.getElementById("chaoDlg");if(!d||getComputedStyle(d).display==="none")return 0;document.querySelector("#chaoNhom button")?.click();document.getElementById("chaoTen").value="${t}";document.getElementById("chaoTuoi").value="30";document.getElementById("chaoVao").click();return 1})()`);
  }
  await sleep(1500);
  ok(!(await A.ev(hien("gannhau"))) && !(await B.ev(hien("gannhau"))), "mới vào tầng, đứng sát nhau ở thang máy: chưa hiện bong bóng chào");
  // 1) gọi một đối một A -> B
  await A.ev("document.querySelector('#plist .row button:nth-of-type(2)').click()");
  const ai = await Promise.race([B.until("document.querySelectorAll('#ringlist button').length>0", 30000).then((v) => v && "B"), C.until("document.querySelectorAll('#ringlist button').length>0", 30000).then((v) => v && "C")]);
  ok(ai === "B" || ai === "C", "chỉ một người nhận lời gọi (người được chọn)");
  const [X, Y] = ai === "B" ? [B, C] : [C, B];
  await sleep(500);
  ok(await Y.ev("document.querySelectorAll('#ringlist button').length") === 0, "người còn lại không bị gọi");
  ok(await X.ev(hien("cuocgoi")) && (await X.ev("document.getElementById('cgchu').textContent")) === "đang gọi bạn", "người được gọi thấy khung cuộc gọi to giữa màn hình");
  ok(await X.until("document.title.indexOf('📞')===0", 3000), "tiêu đề tab nhấp nháy báo có người gọi");
  ok(!(await Y.ev(hien("cuocgoi"))), "người không được gọi không thấy khung");
  await X.ev("document.getElementById('cgnhan').click()");
  ok(await X.until("!(" + hien("cuocgoi") + ")&&document.title.indexOf('📞')<0", 3000), "bấm Nhận: khung tắt, tiêu đề trở lại bình thường");
  ok(await A.until("document.getElementById('cstat').textContent.indexOf('Đang nói chuyện')>=0", 30000) && await X.until("document.getElementById('cstat').textContent.indexOf('Đang nói chuyện')>=0", 30000), "gọi một đối một: cả hai nối được");
  console.log("   [A]", await A.ev("document.getElementById('cstat').textContent"), "| [X]", await X.ev("document.getElementById('cstat').textContent"), "|", await A.ev("document.getElementById('pmsg').textContent"));
  ok(await X.ev("(document.querySelector('audio')||{}).srcObject&&document.querySelector('audio').srcObject.getAudioTracks().length") === 1, "người nhận có luồng âm thanh");
  await A.ev("document.getElementById('callmute').click()");
  ok(await A.ev("document.getElementById('callmute').textContent") === "Bật mic", "nút tắt mic đổi chữ");
  await A.ev("document.getElementById('callend').click()");
  ok(await X.until("document.getElementById('cstat').textContent===''", 15000), "một bên cúp thì bên kia tự kết thúc");
  // 2) A nói với B và C (chọn cả hai), họ chỉ nghe
  await A.ev("document.getElementById('pall').click()");
  await sleep(300);
  await A.ev("document.getElementById('psay').click()");
  ok(await B.until("document.querySelectorAll('#ringlist button').length>0", 30000) && await C.until("document.querySelectorAll('#ringlist button').length>0", 30000), "cả hai người được chọn đều nhận lời mời nghe");
  ok((await B.ev("document.getElementById('ringlist').textContent")).includes("chỉ nghe"), "lời mời ghi rõ là bạn chỉ nghe");
  await B.ev("document.querySelector('#ringlist button').click()");
  await C.ev("document.querySelector('#ringlist button').click()");
  ok(await B.until("document.getElementById('cstat').textContent.indexOf('Đang nghe')>=0", 30000) && await C.until("document.getElementById('cstat').textContent.indexOf('Đang nghe')>=0", 30000), "hai người nghe nối được");
  ok(await A.until("(document.getElementById('cstat').textContent.match(/Bạn đang nói với/g)||[]).length===2", 30000), "người nói thấy đang nói với 2 người");
  ok(await B.ev("(document.querySelector('audio')||{}).srcObject&&document.querySelector('audio').srcObject.getAudioTracks().length") === 1, "người nghe nhận được âm thanh của người nói");
  ok(await B.ev("document.getElementById('callmute').style.display") === "none", "người nghe không có nút mic (chỉ nghe một chiều)");
  await B.ev("document.querySelector('#cstat button').click()");
  ok(await A.until("(document.getElementById('cstat').textContent.match(/Bạn đang nói với/g)||[]).length===1", 15000), "một người ngừng nghe thì người nói còn lại 1 người");
  await A.ev("document.getElementById('psay').click()");
  ok(await C.until("document.getElementById('cstat').textContent===''", 15000), "người nói ngừng thì người nghe kết thúc");
  // 3) nhắn riêng
  await A.ev("window.prompt=()=>'xin chào riêng';document.querySelector('#plist .row button').click()");
  ok(await B.until("document.getElementById('chatlog').textContent.indexOf('xin chào riêng')>=0", 15000) || await C.until("document.getElementById('chatlog').textContent.indexOf('xin chào riêng')>=0", 15000), "nhắn riêng đến nơi");
  // 4) đi lại gần nhau thì hiện bong bóng Chào / Gọi / Nhắn
  const den = async (P, x, z) => { await P.front(); await P.ev(`player.pos.x=${x};player.pos.z=${z};1`); await sleep(800); };
  await den(B, 3, 3); await den(C, -6, -6); await den(A, -3, 6);
  await sleep(2000);
  ok(!(await A.ev(hien("gannhau"))), "đứng xa nhau: không có bong bóng");
  await den(A, 3, 4.5);
  ok(await A.until(hien("gannhau"), 6000), "A đi lại gần B: hiện bong bóng chào");
  console.log("   [A]", await A.ev("document.getElementById('gannhau').textContent"));
  await A.ev("document.getElementById('ganchao').click()");
  ok(await B.until("document.getElementById('chatlog').textContent.indexOf('Xin chào!')>=0&&" + hien("gtoast"), 15000), "bấm Chào: B nhận lời chào, có thông báo nổi");
  ok(!(await A.ev(hien("gannhau"))), "bấm xong thì bong bóng ẩn");
  // 5) vào lớp học (lớp nhúng): cuộc gọi của người học tự tắt, và đang học thì không nhận cuộc gọi mới (chỉ máy người học)
  const goiRow = () => A.ev("document.querySelector('#plist .row button:nth-of-type(2)').click()");
  const aiDo = () => Promise.race([B.until("document.querySelectorAll('#ringlist button').length>0", 30000).then((v) => v && "B"), C.until("document.querySelectorAll('#ringlist button').length>0", 30000).then((v) => v && "C")]);
  await A.front(); await goiRow();
  const ai2 = await aiDo(); const [X2, Y2] = ai2 === "B" ? [B, C] : [C, B];
  await X2.ev("document.getElementById('cgnhan').click()");
  ok(await A.until("document.getElementById('cstat').textContent.indexOf('Đang nói chuyện')>=0", 30000) && await X2.until("document.getElementById('cstat').textContent.indexOf('Đang nói chuyện')>=0", 30000), "gọi lại: hai bên đang nói chuyện");
  await X2.ev("LopNhung.mo('tieng-anh-nguoi-lon.html','Thử')");
  ok(await X2.until("document.getElementById('cstat').textContent===''", 10000), "người vào lớp: cuộc gọi của họ tự tắt");
  ok(await A.until("document.getElementById('cstat').textContent===''", 15000), "người gọi thấy cuộc gọi kết thúc (đã báo cho họ)");
  await Y2.ev("LopNhung.mo('tieng-anh-nguoi-lon.html','Thử')");
  await goiRow(); await sleep(4000);
  ok((await B.ev("document.querySelectorAll('#ringlist button').length")) === 0 && (await C.ev("document.querySelectorAll('#ringlist button').length")) === 0, "cả hai đang học: không ai bị đổ chuông");
  await X2.ev("LopNhung.dong()"); await Y2.ev("LopNhung.dong()"); await sleep(1500);
  await A.ev("document.getElementById('callend')&&document.getElementById('callend').click()"); await sleep(500);
  await goiRow();
  ok(!!(await aiDo()), "ra khỏi lớp: lại nhận được cuộc gọi");
} finally { xong(); }
console.log(fails ? "CÓ " + fails + " LỖI" : "TẤT CẢ ĐẠT");
process.exit(fails ? 1 : 0);
