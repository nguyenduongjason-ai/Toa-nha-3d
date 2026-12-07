// Kiểm tra nội thất nhà phố: vào nhà bằng nút, 3 tầng, đi cầu thang thật lên/xuống, nhiều kiểu nhà, cư dân, ra ngoài.
// Chạy: node test/nha-pho-e2e.mjs   (Chrome không cửa sổ, ~1 phút)
// Chạy: node test/khu-do-thi-e2e.mjs [đường-dẫn-ảnh-cuối.png]
// Kiểm: dựng cảnh không lỗi, kéo chuột xoay, lăn chuột phóng to, bấm khu bay tới, chuyển sang đi bộ, giữ phím W đi được,
//       không đi xuống hồ cảnh quan được, đổi giờ, bấm "Bay lên xem" quay lại.
// KHÔNG kiểm được: cảm ứng thật trên điện thoại (chụm hai ngón), tốc độ khung hình trên GPU thật.
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath, pathToFileURL } from "node:url";

const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
assert.ok(chrome, "Không tìm thấy Chrome hoặc Edge");
const pub = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "khu-do-thi.html");
const url = process.env.E2E_URL || pathToFileURL(pub).href + "?q=low&nohelp=1";
const shotPath = process.argv[2], port = 9612;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kdt-nha-e2e-"));
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist", "--allow-file-access-from-files", "--user-data-dir=" + dir, "--window-size=1280,720", "--remote-debugging-port=" + port, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function dung() { try { spawnSync("taskkill", ["/PID", String(proc.pid), "/T", "/F"], { stdio: "ignore" }); } catch (e) {} try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} }

async function main() {
  let pages; for (let i = 0; i < 60; i++) { try { pages = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json(); if (pages.length) break; } catch (e) {} await sleep(300); }
  assert.ok(pages && pages.length, "Chrome không mở được cổng điều khiển");
  const ws = new WebSocket(pages.find((p) => p.type === "page").webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map(), loi = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data);
    if (d.id && pend.has(d.id)) { const p = pend.get(d.id); pend.delete(d.id); d.error ? p.rej(new Error(JSON.stringify(d.error))) : p.res(d.result); }
    else if (d.method === "Runtime.exceptionThrown") loi.push(d.params.exceptionDetails.exception ? d.params.exceptionDetails.exception.description : d.params.exceptionDetails.text);
    else if (d.method === "Runtime.consoleAPICalled" && d.params.type === "error") loi.push(d.params.args.map((a) => a.value || a.description || "").join(" ")); };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error("Lỗi trong trang: " + (r.exceptionDetails.exception ? r.exceptionDetails.exception.description : r.exceptionDetails.text)); return r.result.value; };
  const waitFor = async (expr, mo, ms = 60000) => { const t0 = Date.now(); let v; while (Date.now() - t0 < ms) { try { v = await ev(expr); if (v) return v; } catch (e) {} await sleep(250); } throw new Error("Hết giờ chờ: " + mo + " (giá trị cuối: " + JSON.stringify(v) + ")"); };
  const buoc = (s) => console.log("  - " + s);
  const mouse = (type, x, y, extra = {}) => send("Input.dispatchMouseEvent", Object.assign({ type: type, x: x, y: y, button: "left", buttons: type === "mouseReleased" ? 0 : 1, clickCount: 1 }, extra));
  const key = (type, k, code) => send("Input.dispatchKeyEvent", { type: type, key: k, code: code, windowsVirtualKeyCode: k.toUpperCase().charCodeAt(0) });
  const frames = () => ev("KDT_APP.frames");
  const doiKhung = async (n) => { const f0 = await frames(); await waitFor("KDT_APP.frames>=" + (f0 + n), "chờ " + n + " khung hình"); };

  await send("Page.enable"); await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url });

  await send("Page.enable"); await send("Runtime.enable");
  console.log("1. Dựng cảnh");
  await waitFor("window.KDT_APP && KDT_APP.ready && KDT_APP.frames>=3", "trang dựng xong");
  assert.equal(await ev("KDT.addr.length"), 886, "số nhà phải giữ nguyên 886");
  assert.equal(await ev("KDT.stalls.length"), 36, "số gian phải giữ nguyên 36");

  console.log("2. Có nhiều kiểu nhà");
  const kinds = await ev("(()=>{const c={};KDT.addr.forEach((a,i)=>{const k=KDT.houseKind(i);c[k]=(c[k]||0)+1});return c})()");
  assert.ok(kinds.o > 400 && kinds.tap > 40 && kinds.cf > 20 && kinds.vp > 20, "đủ 4 kiểu nhà: " + JSON.stringify(kinds));
  buoc("nhà ở " + kinds.o + ", tạp hóa " + kinds.tap + ", cà phê " + kinds.cf + ", văn phòng " + kinds.vp);
  const bad = await ev("(()=>{const out=[];for(const kind of ['o','tap','cf','vp'])for(const n of [0,3,6])for(const known of [true,false]){try{KDT.houseSet({kind,n,pal:n%3,known,mine:n===3,name:'An',shop:kind==='tap'?'Tạp hóa Hoa':null,no:5,st:'Đường Hồ Xanh'});}catch(e){out.push(kind+n+known+':'+e.message)}}return out})()");
  assert.deepEqual(bad, [], "dựng đủ mọi kiểu và số cư dân không lỗi");

  console.log("3. Đi bộ tới cửa nhà, bấm nút Vào nhà");
  await ev("KDT_APP.walk({spawn:[KDT.addr[7].x, KDT.addr[7].z, 0]})");
  await doiKhung(6);
  await waitFor("getComputedStyle(document.getElementById('enterH')).display!=='none'", "nút Vào nhà hiện khi đứng trước cửa");
  buoc(await ev("document.getElementById('enterH').textContent"));
  await ev("document.getElementById('enterH').click()");
  await doiKhung(3);
  assert.equal(await ev("KDT_APP.state().P.in"), 101, "vào tầng 1");
  assert.equal(await ev("getComputedStyle(document.getElementById('btnLift')).display!=='none'"), true, "có nút Cầu thang");

  console.log("4. Đi cầu thang thật: 1 -> 2 -> 3, rồi xuống");
  const r = await ev(`(()=>{const P=KDT_APP.state().P,H=KDT.house,o=[];const st=(dx,dz,n)=>{for(let i=0;i<n;i++)KDT.houseStep(P,P.x+dx,P.z+dz)};
    P.x=H.BX-2.3;P.z=H.BZ-0.2;P.stair=-1;P.y=0;P.in=101;
    st(0,-0.08,40);o.push(['giữa thang T1',P.in,+P.y.toFixed(2),P.stair]);
    st(0,-0.08,50);o.push(['tới tầng 2',P.in,+P.y.toFixed(2),P.stair]);
    st(0.15,0,8);st(0,0.08,70);st(-0.15,0,8);o.push(['chân thang T2',P.in,+P.y.toFixed(2),P.stair]);
    st(0,-0.08,80);o.push(['tới tầng 3',P.in,+P.y.toFixed(2),P.stair]);
    st(0.15,0,8);st(0,0.08,70);st(-0.15,0,8);st(0,-0.08,20);o.push(['T3 không có thang lên',P.in,+P.y.toFixed(2),P.stair]);
    st(0,0.3,30);P.x=H.BX-2.3;P.z=H.BZ-5.8;P.in=103;P.y=7.2;P.stair=-1;st(0,0.1,5);st(0,0.08,80);o.push(['xuống tầng 2',P.in,+P.y.toFixed(2),P.stair]);
    P.x=H.BX-1.2;P.z=H.BZ-2.5;P.stair=-1;P.in=102;P.y=3.6;st(-0.15,0,10);o.push(['không chui vào bên hông thang',P.in,+P.y.toFixed(2),P.stair, +(P.x-H.BX).toFixed(2)]);
    return o})()`);
  buoc(JSON.stringify(r));
  assert.equal(r[0][1], 101); assert.ok(r[0][2] > 1 && r[0][2] < 3.2 && r[0][3] === 1 - 1, "đang ở giữa cầu thang, độ cao tăng dần: " + r[0]);
  assert.deepEqual([r[1][1], r[1][2]], [102, 3.6], "lên tới tầng 2"); assert.deepEqual([r[2][1], r[2][2]], [102, 3.6]);
  assert.deepEqual([r[3][1], r[3][2]], [103, 7.2], "lên tới tầng 3");
  assert.deepEqual([r[4][1], r[4][2]], [103, 7.2], "tầng 3 không có cầu thang lên tiếp");
  assert.deepEqual([r[5][1], r[5][2]], [102, 3.6], "đi xuống được tầng 2");
  assert.ok(r[6][4] > -2.0 && r[6][2] === 3.6, "đi ngang vào hông cầu thang bị chặn, không nhảy lên độ cao khác: " + r[6]);

  console.log("5. Nút Cầu thang + ra ngoài");
  await ev("document.getElementById('btnLift').click()");
  assert.equal(await ev("document.getElementById('lift').style.display"), "flex");
  await ev("document.querySelector('#liftList button[data-fl=\"103\"]').click()");
  await doiKhung(3);
  assert.equal(await ev("KDT_APP.state().P.in"), 103); assert.equal(await ev("Math.round(KDT_APP.state().P.y*10)/10"), 7.2);
  await ev("document.getElementById('btnOut').click()"); await doiKhung(3);
  assert.equal(await ev("KDT_APP.state().P.in"), 0, "ra ngoài");
  const d = await ev("Math.hypot(KDT_APP.state().P.x-KDT.addr[7].x, KDT_APP.state().P.z-KDT.addr[7].z)"); assert.ok(d < 1.5, "ra đúng cửa nhà vừa vào, cách " + d);
  assert.deepEqual(loi.filter((x) => !/favicon|GPU|WebGL|swiftshader/i.test(x)), [], "không có lỗi trong trang");
  if (shotPath) { const s = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(shotPath, Buffer.from(s.data, "base64")); }
  console.log("TẤT CẢ ĐẠT");
}
main().then(() => { dung(); process.exit(0); }).catch((e) => { console.error("KHÔNG ĐẠT: " + e.message); dung(); process.exit(1); });
