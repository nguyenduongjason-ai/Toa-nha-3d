// Kiểm tra Quán cà phê + gọi nhóm theo bàn bằng HAI Chrome không cửa sổ (micro + camera giả), đi qua máy LiveKit thật ở Xeon.
// Cần máy chủ đang chạy có khóa LiveKit: may-chu/.dev.vars có LK_URL, LK_KEY, LK_SECRET, CHO_MO=1 rồi `npx wrangler dev --local --port 8791`.
// Chạy: node test/ca-phe-e2e.mjs [cổng=8791]   (hoặc E2E_URL=https://.../khu-do-thi để thử bản trên web)
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";

const port = process.argv[2] || "8791";
const base = process.env.E2E_URL || ("http://127.0.0.1:" + port + "/khu-do-thi");
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ok = 0; const step = (s) => { ok++; console.log("  ✓ " + s); };
const procs = [];

async function moChrome(dbg, ten) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cafe-e2e-"));
  const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--autoplay-policy=no-user-gesture-required",
    "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--user-data-dir=" + dir, "--window-size=900,640", "--remote-debugging-port=" + dbg, "about:blank"], { stdio: "ignore" });
  procs.push(proc);
  let pages; for (let i = 0; i < 60; i++) { try { pages = await (await fetch("http://127.0.0.1:" + dbg + "/json/list")).json(); if (pages.length) break; } catch (e) {} await sleep(300); }
  const ws = new WebSocket(pages.find((p) => p.type === "page").webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map(), loi = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data);
    if (d.id && pend.has(d.id)) { const p = pend.get(d.id); pend.delete(d.id); d.error ? p.rej(new Error(JSON.stringify(d.error))) : p.res(d.result); }
    else if (d.method === "Runtime.exceptionThrown") loi.push(d.params.exceptionDetails.exception ? d.params.exceptionDetails.exception.description : d.params.exceptionDetails.text); };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true, userGesture: true }); if (r.exceptionDetails) throw new Error(ten + ": " + expr.slice(0, 90) + " -> " + JSON.stringify(r.exceptionDetails.exception && r.exceptionDetails.exception.description)); return r.result.value; };
  await send("Page.enable"); await send("Runtime.enable");
  await send("Page.navigate", { url: base + "?q=low&nohelp=1&fast=1&ca-phe=4" });
  for (let i = 0; i < 240; i++) { try { if (await ev("!!(window.KDT_APP && KDT_APP.ready && KDT_APP.frames>=3 && KDT.cafeGoi)")) break; } catch (e) {} await sleep(250); }
  await ev(`localStorage.setItem('kdtCaPheTen', ${JSON.stringify(ten)}), 1`);
  return { ev, loi, send };
}
const doi = async (b, expr, ms = 20000, msg) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (await b.ev(expr)) return; } catch (e) {} await sleep(250); }
  let ct = ""; try { ct = await b.ev("JSON.stringify({ngoi:!!KDT.cafeGoi.CP.seat, phong:!!KDT.cafeGoi.CP.room, lyDo:KDT.cafeGoi.CP.lyDo||'', loi:KDT.cafeGoi.CP.loi, ng:KDT.cafeGoi.CP.room?[...KDT.cafeGoi.CP.room.remoteParticipants.values()].map(p=>[p.name,[...p.trackPublications.values()].map(t=>[t.source,t.isSubscribed,!!t.track,t.isMuted,t.track&&t.track.attachedElements.length])]):null, o:[...document.querySelectorAll('#cpVid .cpT')].map(t=>t.id+':'+(t.querySelector('video')?t.querySelector('video').videoWidth+'/'+t.querySelector('video').readyState:'-')), fps:KDT_APP.frames, P:[KDT_APP.state().P.x,KDT_APP.state().P.z,KDT_APP.state().mode]})"); } catch (e) {}
  throw new Error((msg || "hết giờ chờ") + ": " + expr + " | " + ct); };

try {
  console.log("1. Mở hai trình duyệt, vào bằng link mời Bàn 4");
  const A = await moChrome(9671, "An"), B = await moChrome(9672, "Bình");
  globalThis.__may = { A, B };
  for (const [b, t] of [[A, "A"], [B, "B"]]) { assert.equal(await b.ev("KDT.cafeGoi.CP.moi"), 4, t + " được mời Bàn 4"); await doi(b, "KDT.cafeGoi.CP.near && KDT.cafeGoi.CP.near.i===4", 5000, t + " đứng cạnh Bàn 4"); }
  assert.equal(await A.ev("KDT.houseCount"), 886, "vẫn 886 nhà"); assert.equal(await A.ev("KDT.cafe.tables.length"), 8);
  step("link ?ca-phe=4 đưa cả hai tới cạnh Bàn 4, thẻ bàn hiện; 886 nhà giữ nguyên");

  console.log("2. Hai người ngồi vào bàn");
  await A.ev("KDT.cafeGoi.lam('ngoi'), 1");
  await doi(A, "!!(KDT.cafeGoi.CP.room && KDT.cafeGoi.CP.seat)", 25000, "A vào phòng");
  assert.equal(await A.ev("KDT_APP.state().P.holder.visible"), false, "nhân vật đứng của A ẩn khi ngồi");
  assert.equal(await A.ev("KDT.cafeGoi.CP.room.name"), "ca-phe-ban-4");
  await B.ev("KDT.cafeGoi.lam('ngoi'), 1");
  await doi(B, "!!(KDT.cafeGoi.CP.room && KDT.cafeGoi.CP.seat)", 25000, "B vào phòng");
  await doi(A, "KDT.cafeGoi.CP.room.remoteParticipants.size===1", 15000, "A thấy B");
  await doi(B, "KDT.cafeGoi.CP.room.remoteParticipants.size===1", 15000, "B thấy A");
  assert.equal(await B.ev("[...KDT.cafeGoi.CP.room.remoteParticipants.values()][0].name"), "An");
  step("A và B cùng ở phòng ca-phe-ban-4, thấy tên nhau");
  for (const b of [A, B]) await b.ev("(window.LopNhung=window.LopNhung||{}, LopNhung.dangMo=()=>true, 1)");   // máy thử không có card đồ họa: cho cảnh 3D nghỉ để mã hóa/giải mã video không bị nghẽn

  console.log("3. Nghe tiếng nhau (micro giả)");
  await doi(A, "document.querySelectorAll('#cpAudio audio').length>=1", 15000, "A nhận tiếng của B");
  await doi(B, "document.querySelectorAll('#cpAudio audio').length>=1", 15000, "B nhận tiếng của A");
  await doi(B, "(async()=>{const p=[...KDT.cafeGoi.CP.room.remoteParticipants.values()][0];const pub=p.getTrackPublication(LivekitClient.Track.Source.Microphone);if(!pub||!pub.track)return false;const s=await pub.track.getRTCStatsReport();let b=0;s&&s.forEach(r=>{if(r.type==='inbound-rtp')b+=r.bytesReceived||0});return b>2000})()", 20000, "B nhận được dữ liệu tiếng");
  step("tiếng đi hai chiều qua máy LiveKit (B đã nhận > 2 KB tiếng của A)");

  console.log("4. A bật hình, B thấy hình");
  await A.ev("KDT.cafeGoi.lam('cam'), 1");
  await doi(A, "KDT.cafeGoi.CP.cam===true", 10000, "A bật camera");
  await doi(B, "(()=>{const v=document.querySelector('#cpVid .cpT:not(.toi) video');return !!(v&&v.videoWidth>0)})()", 25000, "B thấy hình của A");
  assert.ok(await A.ev("!!document.querySelector('#cpVid .cpT.toi video')"), "A thấy hình của chính mình");
  step("hình của A hiện ở máy B (videoWidth > 0)");

  console.log("5. Người ngồi ở ghế + máy chủ biết ai ngồi bàn nào");
  await doi(A, "KDT.cafe.tables[3].chairs.filter(c=>c.fig).length===2", 10000, "2 người ngồi ở Bàn 4 (máy A)");
  let ban; for (let i = 0; i < 12; i++) { ban = await A.ev("fetch('/api/ca-phe/ban').then(r=>r.json())"); if ((ban.ban["4"] || []).length === 2) break; await sleep(1000); }
  console.log("    /api/ca-phe/ban:", JSON.stringify(ban.ban));
  assert.equal(ban.ok, true); assert.deepEqual((ban.ban["4"] || []).map((p) => p.ten).sort(), ["An", "Bình"]);
  step("/api/ca-phe/ban trả An, Bình ở Bàn 4; 3D vẽ 2 người ngồi");

  console.log("6. Tắt mic, rời bàn");
  await B.ev("KDT.cafeGoi.lam('mic'), 1");
  await doi(A, "(()=>{const p=[...KDT.cafeGoi.CP.room.remoteParticipants.values()][0];return p&&p.isMicrophoneEnabled===false})()", 10000, "A thấy B tắt mic");
  await B.ev("KDT.cafeGoi.lam('roi'), 1");
  await doi(A, "KDT.cafeGoi.CP.room.remoteParticipants.size===0", 15000, "A thấy B rời");
  assert.equal(await B.ev("!!KDT.cafeGoi.CP.seat"), false); assert.equal(await B.ev("KDT_APP.state().P.holder.visible"), true, "B hiện lại nhân vật đứng");
  await A.ev("KDT.cafeGoi.lam('roi'), 1");
  step("tắt mic báo cho người kia; rời bàn thì người kia thấy ngay");

  const loi = A.loi.concat(B.loi).filter((s) => !/favicon|AudioContext|NotAllowedError/.test(s));
  assert.deepEqual(loi, [], "không có lỗi JavaScript");
  console.log(`\nĐẠT ${ok}/6 bước.`);
} catch (e) {
  console.error("\nHỎNG sau " + ok + " bước: " + (e && e.stack || e)); process.exitCode = 1;
  for (const [t, b] of Object.entries(globalThis.__may || {})) { try { console.error("  máy " + t + ":", await b.ev("JSON.stringify({ngoi:!!KDT.cafeGoi.CP.seat, phong:!!KDT.cafeGoi.CP.room, lyDo:KDT.cafeGoi.CP.lyDo||'', cam:KDT.cafeGoi.CP.cam, loi:KDT.cafeGoi.CP.loi})"), "lỗi JS:", JSON.stringify(b.loi.slice(0, 3))); } catch (x) {} }
} finally { procs.forEach((p) => { try { p.kill(); } catch (e) {} }); }
