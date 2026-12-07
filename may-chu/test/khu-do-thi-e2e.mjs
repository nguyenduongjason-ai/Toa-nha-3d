// Kiểm tra trang khu đô thị 3D trong Chrome thật (không hiện cửa sổ, vẽ bằng phần mềm nên chậm).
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
const shotPath = process.argv[2], port = 9611;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kdt-e2e-"));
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

  console.log("1. Dựng cảnh");
  await waitFor("window.KDT_APP && KDT_APP.ready && KDT_APP.frames>=3", "trang dựng xong");
  const info = await ev("KDT_APP.info()");
  assert.ok(info.houses > 300, "phải có hàng trăm căn nhà, có " + info.houses);
  assert.ok(info.trees > 1000, "phải có cây, có " + info.trees);
  assert.ok(info.people >= 60, "phải có người, có " + info.people);
  assert.ok(info.cars >= 10, "phải có xe");
  buoc(info.houses + " nhà, " + info.trees + " cây, " + info.people + " người, " + info.cars + " xe, " + info.calls + " lệnh vẽ");
  assert.equal(await ev("document.querySelectorAll('#chips .btn').length"), 13, "12 nút khu (có Sở thú, Quán cà phê) + nút Nơi học tập");
  assert.equal(await ev("KDT_APP.state().mode"), "orbit");

  console.log("2. Kéo chuột để xoay, lăn chuột để phóng to");
  const yaw0 = await ev("KDT_APP.state().cam.g.yaw"), d0 = await ev("KDT_APP.state().cam.g.dist");
  await mouse("mousePressed", 640, 360); await mouse("mouseMoved", 700, 360, { buttons: 1 }); await mouse("mouseMoved", 760, 380, { buttons: 1 }); await mouse("mouseReleased", 760, 380);
  const yaw1 = await ev("KDT_APP.state().cam.g.yaw"); assert.ok(Math.abs(yaw1 - yaw0) > 0.3, "kéo chuột phải làm đổi hướng nhìn");
  await send("Input.dispatchMouseEvent", { type: "mouseWheel", x: 640, y: 360, deltaX: 0, deltaY: -300 });
  const d1 = await ev("KDT_APP.state().cam.g.dist"); assert.ok(d1 < d0 * 0.9, "lăn lên thì phóng to, " + d0 + " -> " + d1);
  buoc("xoay " + (yaw1 - yaw0).toFixed(2) + " rad; khoảng cách " + d0.toFixed(0) + " -> " + d1.toFixed(0) + " m");

  console.log("3. Bấm khu Chợ: máy ảnh bay tới");
  await ev("document.querySelector('#chips .btn[data-id=cho]').click()");
  await waitFor("Math.abs(KDT_APP.state().cam.tx-82)<8 && Math.abs(KDT_APP.state().cam.tz+220)<20", "máy ảnh tới khu chợ", 60000);
  assert.equal(await ev("document.getElementById('cname').textContent"), "Chợ");
  buoc("đã tới khu Chợ, thẻ thông tin đúng");

  console.log("4. Tháp có nút vào Tòa nhà tri thức");
  await ev("document.querySelector('#chips .btn[data-id=thap]').click()");
  assert.notEqual(await ev("document.getElementById('btnTower').style.display"), "none");
  assert.match(await ev("document.getElementById('btnTower').getAttribute('href')"), /index\.html/);

  console.log("5. Chuyển sang đi bộ tại hồ bơi");
  await ev("document.querySelector('#chips .btn[data-id=ho-boi]').click()");
  await ev("document.getElementById('mWalk').click()");
  assert.equal(await ev("document.body.classList.contains('walk')"), true);
  assert.equal(await ev("KDT_APP.state().mode"), "walk");
  assert.equal(await ev("KDT.inLake(KDT_APP.state().P.x,KDT_APP.state().P.z)"), false, "điểm xuất phát không được nằm trong hồ cảnh quan");
  const p0 = await ev("[KDT_APP.state().P.x,KDT_APP.state().P.z]");
  await ev("document.getElementById('c').focus()");
  await key("keyDown", "w", "KeyW"); await sleep(1800); await key("keyUp", "w", "KeyW");
  const p1 = await ev("[KDT_APP.state().P.x,KDT_APP.state().P.z]"); const moved = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
  assert.ok(moved > 1.5, "giữ phím W thì nhân vật đi được, chỉ đi " + moved.toFixed(2) + " m");
  buoc("giữ W đi được " + moved.toFixed(1) + " m");

  console.log("5b. Góc nhìn mắt người và bấm chuột để đi tới");
  assert.equal(await ev("KDT_APP.state().P.view"), 1, "mặc định là mắt người");
  await waitFor("KDT_APP.fov()>56", "góc nhìn rộng hơn khi vào mắt người", 15000);
  assert.equal(await ev("document.body.classList.contains('fpv')"), true, "có viền mờ mắt người");
  const q0 = await ev("[KDT_APP.state().P.x,KDT_APP.state().P.z]");
  await mouse("mousePressed", 640, 480); await mouse("mouseReleased", 640, 480);   // y=480: dưới đó là hàng nút địa điểm (13 nút từ 2026-11-20)
  const dest = await ev("JSON.stringify(KDT_APP.state().P.dest)"); assert.notEqual(dest, "null", "bấm mặt đất thì đặt điểm đến");
  await waitFor("!KDT_APP.state().P.dest", "tới nơi hoặc dừng", 60000).catch(() => {});
  const q1 = await ev("[KDT_APP.state().P.x,KDT_APP.state().P.z]"); assert.ok(Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) > 1.5, "nhân vật tự đi tới điểm đã bấm");
  buoc("bấm chuột vào đất, nhân vật tự đi " + Math.hypot(q1[0] - q0[0], q1[1] - q0[1]).toFixed(1) + " m; mắt người, góc nhìn " + (await ev("KDT_APP.fov().toFixed(0)")) + " độ");

  console.log("6. Không đi xuống hồ cảnh quan; bơi được ở hồ bơi");
  // đặt người sát bờ hồ giữa rồi đẩy hướng về phía hồ
  const r = await ev("(function(){const lk=KDT.lakes[0];let cx=0,cz=0;lk.forEach(p=>{cx+=p[0];cz+=p[1];});cx/=lk.length;cz/=lk.length;const P=KDT_APP.state().P;P.x=cx;P.z=cz+60;let q=null;for(let t=0;t<60;t++){const x=cx,z=cz+60-t;if(!KDT.inLake(x,z)&&KDT.inLake(x,z-1.2)){q=[x,z];break;}}return {cx,cz,q};})()");
  assert.ok(r.q, "tìm được điểm sát bờ hồ");
  // quay mặt về tâm hồ rồi giữ W để đi vào
  await ev("(function(){const s=KDT_APP.state(),P=s.P;P.x=" + r.q[0] + ";P.z=" + (r.q[1] + 0.5) + ";s.look.yaw=Math.atan2(" + r.cx + "-P.x,-(" + r.cz + "-P.z));})()");
  await key("keyDown", "w", "KeyW"); await sleep(2200); await key("keyUp", "w", "KeyW");
  assert.equal(await ev("KDT.inLake(KDT_APP.state().P.x,KDT_APP.state().P.z)"), false, "đi vào hồ cảnh quan phải bị chặn");
  buoc("bị chặn ở bờ hồ, không xuống nước");
  await ev("(function(){const P=KDT_APP.state().P;P.x=KDT.pool.cx;P.z=KDT.pool.cz;})()");
  await waitFor("KDT_APP.state().P.swimK>0.6", "nhân vật chuyển sang tư thế bơi khi ở trong hồ bơi", 30000);
  buoc("xuống hồ bơi thì chuyển sang tư thế bơi");

  console.log("7. Đổi giờ trong ngày");
  await ev("document.getElementById('btnTime').click()"); await ev("document.getElementById('btnTime').click()");
  await doiKhung(3);
  assert.equal(await ev("document.getElementById('btnTime').textContent"), "☾");

  console.log("8. Bay lên xem rồi quay lại chế độ bay quanh");
  await ev("document.getElementById('btnFly').click()");
  assert.equal(await ev("KDT_APP.state().mode"), "orbit");
  assert.equal(await ev("document.body.classList.contains('walk')"), false);
  await doiKhung(4);

  console.log("9. Tòa nhà Amway: vào bên trong, lên từng tầng, đi trong tầng không xuyên tường, ra ngoài");
  await ev("KDT_APP.enter(1)"); await doiKhung(3);
  assert.equal(await ev("KDT_APP.state().inside"), 1, "vào sảnh tầng 1");
  for (let n = 1; n <= 10; n++) {
    await ev("KDT_APP.enter(" + n + ")"); await doiKhung(2);
    const st = await ev("({ i: KDT_APP.state().inside, y: KDT_APP.state().py })");
    assert.equal(st.i, n, "đang ở tầng " + n); assert.ok(st.y > (n === 1 ? 0.5 : 6 + (n - 2) * 4), "độ cao tầng " + n + " = " + st.y);
  }
  await ev("KDT_APP.enter(3)"); await doiKhung(2);
  await key("keyDown", "w", "KeyW"); await doiKhung(60); await key("keyUp", "w", "KeyW");   // đi thẳng vào vách: không được ra ngoài khung tòa nhà
  const inb = await ev("(function(){ const A = KDT.amway, P = KDT_APP.state().P, c = Math.cos(A.th), s = Math.sin(A.th), dx = P.x - A.x, dz = P.z - A.z, lx = c * dx - s * dz, lz = s * dx + c * dz, f = A.fl[3]; return Math.abs(lx) <= f.hx + 0.01 && Math.abs(lz) <= f.hz + 0.01; })()");
  assert.ok(inb, "đi trong tầng không xuyên ra ngoài vách");
  assert.equal(await ev("KDT.amwayGuides.filter((g) => g.floor === 3).length"), 1, "mỗi tầng có một hướng dẫn viên");
  await ev("KDT_APP.exit()"); await doiKhung(2);
  assert.equal(await ev("KDT_APP.state().inside"), 0, "ra ngoài"); assert.equal(await ev("KDT_APP.state().py"), 0);
  await ev("document.getElementById('btnFly').click()"); await doiKhung(2);

  console.log("10. Hành trình Amway: tự đi qua các trạm, đọc phụ đề, đi hết, dừng và nghe riêng một trạm");
  await ev("KDT_APP.enter(1)"); await ev("KDT_APP.story.fast = true"); await doiKhung(2);
  assert.equal(await ev("KDT.amwayStations.length"), 7, "7 trạm ở sảnh");
  assert.equal(await ev("KDT_APP.storyApi.docSo('Năm 1934, 10.000 nhà phân phối, 2026–2028')"), "Năm một chín ba bốn, mười nghìn nhà phân phối, hai không hai sáu đến hai không hai tám", "đổi số sang chữ để đọc");
  // file âm thanh thu sẵn: mỗi đoạn thuyết minh và lời hướng dẫn viên phải có file và nạp được (độ dài > 1 giây)
  const au = await ev(`(async function(){ const miss = [], keys = []; KDT.AMWAY_STORY.forEach((s) => s.noi.forEach((t, n) => keys.push('story-' + s.id + '-' + n))); KDT.AMWAY_GUIDE_LINES.forEach((g) => keys.push('guide-' + g.floor)); let tot = 0;
    for (const k of keys) { const f = KDT.AMWAY_AUDIO[k]; if (!f) { miss.push(k); continue; } const d = await new Promise((r) => { const a = new Audio('giong/' + f); a.onloadedmetadata = () => r(a.duration); a.onerror = () => r(-1); setTimeout(() => r(-2), 8000); }); if (!(d > 1)) miss.push(k + ':' + d); else tot += d; }
    return { n: keys.length, miss: miss, tot: Math.round(tot) }; })()`);
  assert.deepEqual(au.miss, [], "thiếu hoặc hỏng file âm thanh: " + au.miss.join(", ")); buoc(au.n + " file âm thanh nạp được, tổng " + au.tot + " giây");
  await ev("KDT_APP.storyApi.start(0)");
  const seen = new Set(); const t0 = Date.now();
  while (Date.now() - t0 < 240000) { const s = await ev("({ i: KDT_APP.story.i, done: KDT_APP.story.done, shown: document.getElementById('story').style.display, txt: document.getElementById('stText').textContent.length })"); if (s.i >= 0) seen.add(s.i); if (s.done) break; await sleep(400); }
  assert.ok(await ev("KDT_APP.story.done"), "hành trình đi hết");
  assert.equal(seen.size, 7, "đã qua đủ 7 trạm, qua " + [...seen].join(","));
  assert.ok((await ev("document.getElementById('stText').textContent")).indexOf("Thang máy") >= 0, "cuối hành trình mời đi thang máy");
  await ev("KDT_APP.storyApi.stop()"); assert.equal(await ev("document.getElementById('story').style.display"), "none");
  await ev("KDT_APP.storyApi.start(3)"); await waitFor("KDT_APP.story.talking", "tới trạm 4 và bắt đầu nói", 120000);
  await ev("document.getElementById('stPause').click()"); assert.equal(await ev("KDT_APP.story.paused"), true, "bấm Dừng thì tạm dừng");
  await ev("KDT_APP.exit()"); assert.equal(await ev("KDT_APP.story.on"), false, "ra ngoài thì hành trình tự tắt");
  await ev("document.getElementById('btnFly').click()"); await doiKhung(2);

  console.log("11. Học tại màn hình: 10 khóa, mỗi tầng có màn hình, học bài, làm kiểm tra, lưu tiến độ");
  await ev("KDT.amwayLearn.reset()");
  for (let n = 1; n <= 10; n++) {
    await ev("KDT_APP.enter(" + n + ")"); await doiKhung(2);
    assert.equal(await ev("(KDT.amwayKiosks[" + n + "] || []).length"), 2, "tầng " + n + " có 2 màn hình học");
    assert.equal(await ev("document.getElementById('btnLearn').style.display"), "", "nút Học hiện ở tầng " + n);
    await ev("document.getElementById('btnLearn').click()");
    assert.equal(await ev("KDT.amwayLearn.isOpen()"), true, "mở khóa tầng " + n);
    assert.equal(await ev("KDT.AMWAY_LEARN[" + (n - 1) + "].m.every((m, i) => !!KDT.AMWAY_AUDIO['learn-" + n + "-' + i])"), true, "đủ file giọng bài học tầng " + n);
    const L = await ev("JSON.stringify(KDT.AMWAY_LEARN[" + (n - 1) + "].q.map((q) => q.a))"); const ans = JSON.parse(L);
    const nm = await ev("KDT.AMWAY_LEARN[" + (n - 1) + "].m.length");
    for (let i = 0; i < nm; i++) await ev("document.getElementById('lnNext').click()");
    for (let i = 0; i < ans.length; i++) await ev("document.querySelector('#learn .op[data-q=\"" + i + "\"][data-o=\"" + ans[i] + "\"]').click()");
    assert.equal(await ev("KDT.amwayLearnInfo(" + n + ").passed"), true, "đạt bài kiểm tra tầng " + n);
    await ev("KDT.amwayLearn.close()");
  }
  assert.equal(await ev("KDT.amwayLearnDone()"), 10, "hoàn thành 10 tầng");
  const dl = await ev(`(async function(){ let t = 0; for (const k in KDT.AMWAY_AUDIO) { if (!/^learn-/.test(k)) continue; t += await new Promise((r) => { const a = new Audio('giong/' + KDT.AMWAY_AUDIO[k]); a.onloadedmetadata = () => r(a.duration); a.onerror = () => r(0); }); } return Math.round(t); })()`);
  assert.ok(dl > 60, "file giọng bài học nạp được"); console.log("  - 30 bài học có giọng đọc, tổng " + dl + " giây");
  await ev("KDT.amwayLearn.reset()"); await ev("KDT_APP.exit()");
  await ev("document.getElementById('btnFly').click()"); await doiKhung(2);

  assert.deepEqual(loi.filter((s) => !/deprecated/.test(s)), [], "không được có lỗi JavaScript: " + loi.join(" | "));
  if (shotPath) { const shot = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(shotPath, Buffer.from(shot.data, "base64")); console.log("Đã lưu ảnh " + shotPath); }
  console.log("TẤT CẢ ĐẠT");
  ws.close();
}
main().then(() => { dung(); process.exit(0); }).catch((e) => { console.error("KHÔNG ĐẠT: " + e.message); dung(); process.exit(1); });
