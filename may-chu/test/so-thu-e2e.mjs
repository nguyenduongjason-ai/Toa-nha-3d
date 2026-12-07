// Kiểm tra Sở thú của bé trong khu đô thị 3D bằng Chrome không cửa sổ.
// Chạy: node test/so-thu-e2e.mjs [ảnh-điện-thoại.png]
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url)), pubDir = path.join(here, "..", "public");
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
const url = (process.env.E2E_URL || pathToFileURL(path.join(pubDir, "khu-do-thi.html")).href) + "?q=low&nohelp=1&fast=1", port = 9631, shot = process.argv[2];
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "zoo-e2e-"));
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--autoplay-policy=no-user-gesture-required", "--allow-file-access-from-files", "--user-data-dir=" + dir, "--window-size=1100,760", "--remote-debugging-port=" + port, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ok = 0; const step = (s) => { ok++; console.log("  ✓ " + s); };
try {
  let pages; for (let i = 0; i < 60; i++) { try { pages = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json(); if (pages.length) break; } catch (e) {} await sleep(300); }
  const ws = new WebSocket(pages.find((p) => p.type === "page").webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map(), loi = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data);
    if (d.id && pend.has(d.id)) { const p = pend.get(d.id); pend.delete(d.id); d.error ? p.rej(new Error(JSON.stringify(d.error))) : p.res(d.result); }
    else if (d.method === "Runtime.exceptionThrown") loi.push(d.params.exceptionDetails.exception ? d.params.exceptionDetails.exception.description : d.params.exceptionDetails.text); };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true, userGesture: true }); if (r.exceptionDetails) throw new Error(expr.slice(0, 80) + " -> " + JSON.stringify(r.exceptionDetails.exception && r.exceptionDetails.exception.description)); return r.result.value; };
  await send("Page.enable"); await send("Runtime.enable");
  await send("Page.navigate", { url });
  for (let i = 0; i < 240; i++) { try { if (await ev("window.KDT_APP && KDT_APP.ready && KDT_APP.frames>=3")) break; } catch (e) {} await sleep(250); }
  const frames = async (n) => { const f0 = await ev("KDT_APP.frames"); for (let i = 0; i < 400; i++) { if ((await ev("KDT_APP.frames")) >= f0 + n) return; await sleep(100); } };
  const tems = async () => JSON.parse((await ev("localStorage.getItem('kdtZooTem')")) || "[]");
  const goPen = (pid) => ev(`(()=>{const p=KDT.zoo.pens.find(q=>q.id=='${pid}'),s=KDT_APP.state();s.P.x=p.vp[0];s.P.z=p.vp[1];s.P.dest=null;return 1})()`);
  const goPlaza = () => ev("(()=>{const s=KDT_APP.state();s.P.x=KDT.zoo.x;s.P.z=KDT.zoo.z+17;s.P.dest=null;return 1})()");

  console.log("1. Dựng sở thú, không làm đổi địa chỉ nhà");
  assert.equal(await ev("KDT.houseCount"), 886, "vẫn 886 nhà"); assert.equal(await ev("KDT.stalls.length"), 36, "vẫn 36 gian");
  assert.equal(await ev("KDT.zoo.pens.length"), 10); assert.equal(await ev("KDT.zoo.pens.reduce((s,p)=>s+p.list.length,0)"), 35);
  assert.ok(await ev("KDT.zones.some(z=>z.id==='so-thu')"));
  assert.ok(await ev("[...document.querySelectorAll('#chips .btn')].some(b=>/Sở thú/.test(b.textContent))"), "có nút Sở thú");
  assert.ok(await ev("KDT.guides.some(g=>g.zone==='so-thu')")); step("10 chuồng, 35 bạn thú, khu + nút + hướng dẫn viên; 886 nhà / 36 gian giữ nguyên");

  console.log("2. Giọng đọc thu sẵn");
  const A = JSON.parse(await ev("JSON.stringify(KDT.ZOO_AUDIO||{})"));
  assert.equal(Object.keys(A).length, 35, "35 đoạn"); for (const f of Object.values(A)) assert.ok(fs.statSync(path.join(pubDir, "so-thu", f)).size > 1000, f);
  step("35 file mp3 có đủ (10 giới thiệu, 10 tiếng Anh, 10 đi tìm, 5 câu chung)");

  console.log("3. Vào sở thú, đứng trước chuồng voi");
  await ev("KDT_APP.select('so-thu'); KDT_APP.walk(KDT.zones.find(z=>z.id==='so-thu')); localStorage.removeItem('kdtZooTem'); 1"); await frames(20);
  await goPen("voi"); await frames(8);
  assert.ok(await ev("document.getElementById('zooUI').classList.contains('on')"), "hiện thẻ sở thú");
  assert.match(await ev("document.getElementById('zooUI').innerText"), /Con voi[\s\S]*Elephant/); step("thẻ hiện Con voi · Elephant");

  console.log("4. Nghe -> nhận tem, phát file giọng");
  await ev("document.querySelector('#zooUI [data-a=hear]').click(); 1"); await sleep(400);
  assert.deepEqual(await tems(), ["voi"]);
  assert.match(await ev("KDT.zooApi.Z.audio ? KDT.zooApi.Z.audio.src : ''"), /so-thu\/vi_voi-/); step("tem voi + phát so-thu/vi_voi-*.mp3");

  console.log("5. Cho ăn: đồ ăn bay vào, bạn thú chạy lại ăn, tim bay lên, nhận tem");
  await goPen("huou"); await frames(6);
  await ev("document.querySelector('#zooUI [data-a=feed]').click(); 1");
  let st = ""; for (let i = 0; i < 100 && st !== "eat"; i++) { await sleep(150); st = await ev("(KDT.zooApi.Z.feedAn||{}).state||''"); }
  assert.equal(st, "eat", "hươu tới ăn");
  for (let i = 0; i < 60; i++) { if ((await tems()).includes("huou")) break; await sleep(150); }
  assert.ok((await tems()).includes("huou")); step("hươu tới chỗ cho ăn, ăn, tem hươu");

  console.log("5b. Đứng cạnh hông chuồng (không phải trước bảng tên) vẫn hiện nút Cho ăn, đứng hàng đầu");
  await ev(`(()=>{const p=KDT.zoo.pens.find(q=>q.id=='ngua-van'),z=KDT.zoo,gp=p.g.position,r=p.g.rotation.y,lx=p.p.w/2+2.5,lz=0,s=KDT_APP.state();s.P.x=z.x+gp.x+lx*Math.cos(r)+lz*Math.sin(r);s.P.z=z.z+gp.z-lx*Math.sin(r)+lz*Math.cos(r);s.P.dest=null;return 1})()`); await frames(6);
  assert.match(await ev("document.getElementById('zooUI').innerText"), /Ngựa vằn/);
  assert.equal(await ev("document.querySelector('#zooUI .zb button').dataset.a"), "feed", "nút đầu tiên là Cho ăn");
  for (let i = 0; i < 40 && await ev("KDT.zooApi.Z.feeding"); i++) await sleep(150);
  await ev("KDT.zooApi.Z.feedAn = null; document.querySelector('#zooUI [data-a=feed]').click(); 1");
  let st2 = ""; for (let i = 0; i < 100 && st2 !== "eat"; i++) { await sleep(150); st2 = await ev("(KDT.zooApi.Z.feedAn||{}).state||''"); }
  assert.equal(st2, "eat", "ngựa vằn chạy ra phía hông chuồng để ăn");
  assert.ok(await ev("Math.abs(KDT.zooApi.Z.feedAn.fx) > 5"), "chỗ ăn ở phía hông, gần bé"); step("đứng hông chuồng: hiện Cho ăn, thú chạy ra phía bé");
  for (let i = 0; i < 40 && await ev("KDT.zooApi.Z.feeding"); i++) await sleep(150);

  console.log("5c. Bé đứng trước chuồng sư tử: bạn thú đi lại gần hàng rào phía bé");
  await goPen("su-tu");
  let gan = 99; const t5 = Date.now();   // chờ tới khi sư tử lại gần (máy thử dựng 3D bằng phần mềm nên ít khung hình, thú đi chậm hơn máy thật)
  while (Date.now() - t5 < 30000) { await sleep(1000); gan = await ev("(()=>{const p=KDT.zoo.pens.find(q=>q.id=='su-tu');return Math.min(...p.list.map(a=>p.p.d/2-a.z))})()"); if (gan < 4) break; }
  assert.ok(gan < 4, "sư tử gần hàng rào trước (còn " + gan.toFixed(1) + " m)"); step("sư tử lại gần, cách rào " + gan.toFixed(1) + " m");

  console.log("6. Không đi xuyên vào chuồng");
  const inside = await ev(`(()=>{const p=KDT.zoo.pens.find(q=>q.id=='su-tu');const c=new THREE.Vector3();p.g.getWorldPosition(c);const r=KDT.collide(c.x,c.z,0.45);return Math.hypot(r[0]-c.x,r[1]-c.z)})()`);
  assert.ok(inside > 3, "bị đẩy ra khỏi chuồng sư tử: " + inside);
  const gate = await ev("(()=>{const g=KDT.zoo.gate;const r=KDT.collide(g[0],g[1]+1,0.45);return Math.hypot(r[0]-g[0],r[1]-g[1]-1)})()");
  assert.ok(gate < 0.01, "cổng đi qua được: " + gate); step("chuồng chặn người, cổng mở");

  console.log("7. Trò đi tìm");
  await goPlaza(); await frames(6);
  assert.equal(await ev("document.getElementById('zooUI').classList.contains('on')"), false, "đi lại trong sở thú: không có thẻ to che màn hình");
  assert.ok(await ev("document.getElementById('zooMini').classList.contains('on')"), "chỉ còn 2 nút nhỏ bên phải");
  await ev("document.querySelector('#zooMini [data-a=find]').click(); 1"); await frames(4);
  const fid = await ev("KDT.zooApi.Z.find.a.id"); assert.ok(!["voi", "huou"].includes(fid), "chọn con chưa có tem");
  assert.match(await ev("document.getElementById('zooUI').innerText"), /đi tìm/i);
  await goPen(fid); await frames(6);
  assert.equal(await ev("KDT.zooApi.Z.find"), null, "tìm thấy"); assert.ok((await tems()).includes(fid)); step("giữa sở thú chỉ có 2 nút nhỏ; đi tìm " + fid + " -> đúng rồi, có tem");

  console.log("8. Sổ tem, đủ 10 tem");
  await ev("localStorage.setItem('kdtZooTem', JSON.stringify(KDT.ZOO_DATA.animals.map(a=>a.id).filter(i=>i!=='tho'))); 1");
  await goPen("tho"); await frames(6); await ev("document.querySelector('#zooUI [data-a=hear]').click(); 1"); await sleep(300);
  assert.equal((await tems()).length, 10);
  await goPlaza(); await frames(6);
  await ev("document.querySelector('#zooMini [data-a=book]').click(); 1");
  assert.equal(await ev("document.querySelectorAll('#zooBook .tm.ok').length"), 10); step("đủ 10 tem, sổ tem hiện 10 ô sáng");
  await ev("document.querySelector('#zooBook [data-b=close]').click(); 1");

  console.log("9. Ra khỏi sở thú thì ẩn thẻ");
  await ev("(()=>{const s=KDT_APP.state();s.P.x=KDT.zoo.gateOut[0];s.P.z=KDT.zoo.gateOut[1]-8;return 1})()"); await frames(6);
  assert.equal(await ev("document.getElementById('zooUI').classList.contains('on') || document.getElementById('zooMini').classList.contains('on')"), false);
  assert.equal(await ev("KDT.zooApi.Z.err ? String(KDT.zooApi.Z.err) : null"), null, "không lỗi trong vòng lặp sở thú"); step("ra ngoài cổng: thẻ ẩn, không lỗi");

  if (shot) {
    await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await goPen("su-tu"); await ev(`(()=>{const p=KDT.zoo.pens.find(q=>q.id=='su-tu'),s=KDT_APP.state(),c=new THREE.Vector3();p.g.getWorldPosition(c);s.look.yaw=Math.atan2(c.x-p.vp[0],-(c.z-p.vp[1]));s.look.pitch=-0.08;return 1})()`); await frames(12);
    const img = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(shot, Buffer.from(img.data, "base64")); console.log("  ảnh điện thoại: " + shot);
  }
  assert.deepEqual(loi, [], "lỗi trong trang: " + loi.join("\n"));
  console.log("\nTẤT CẢ ĐẠT (" + ok + " bước)");
} catch (e) { console.error("\nTHẤT BẠI:", e.message); process.exitCode = 1; }
finally { try { spawnSync("taskkill", ["/PID", String(proc.pid), "/T", "/F"], { stdio: "ignore" }); } catch (e) {} try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} }
