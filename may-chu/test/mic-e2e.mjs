// Kiểm tra luồng nói chuyện bằng micro trong Chrome thật (không hiện cửa sổ), dùng micro và loa GIẢ.
// Chạy: node test/mic-e2e.mjs [đường-dẫn-ảnh.png]   (mất khoảng 1 phút vì vẽ 3D bằng phần mềm)
// Không kiểm tra được: chất lượng nhận dạng giọng thật, giọng đọc thật, xin quyền micro thật.
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath, pathToFileURL } from "node:url";

const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
assert.ok(chrome, "Không tìm thấy Chrome hoặc Edge");
const pub = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "index.html");
// Mặc định mở bằng file; đặt E2E_URL=http://127.0.0.1:8787/?floor=3&near=1&q=low để thử với máy chủ thật đang chạy.
const url = process.env.E2E_URL || pathToFileURL(pub).href + "?floor=3&near=1&q=low";
const port = 9333, shotPath = process.argv[2];
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mic-e2e-"));

const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--user-data-dir=" + dir, "--window-size=1280,720", "--remote-debugging-port=" + port, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function dungChrome() { try { spawnSync("taskkill", ["/PID", String(proc.pid), "/T", "/F"], { stdio: "ignore" }); } catch (e) {} try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} }

// micro giả và loa giả, cài trước khi trang chạy
const GIA = `
window.__sr = []; window.__spoken = []; window.__delay = 30;
window.SpeechRecognition = window.webkitSpeechRecognition = class {
  constructor() { window.__sr.push(this); }
  start() { setTimeout(() => this.onstart && this.onstart(), 10); }
  abort() { setTimeout(() => { this.onerror && this.onerror({ error: 'aborted' }); this.onend && this.onend(); }, 0); }
  say(text) { this.onresult({ results: [Object.assign([{ transcript: text }], { isFinal: true })] }); this.onend(); }
  silence() { this.onerror({ error: 'no-speech' }); this.onend(); }
  fail(e) { this.onerror({ error: e }); this.onend(); }
};
Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
  getVoices() { return [{ name: 'Microsoft HoaiMy Online (Natural) - Vietnamese (Vietnam)', lang: 'vi-VN' }]; },
  speak(u) { window.__spoken.push(u.text); setTimeout(() => u.onend && u.onend(), window.__delay); },
  cancel() {}, addEventListener() {} } });
window.SpeechSynthesisUtterance = function (t) { this.text = t; };
`;

async function main() {
  let pages;
  for (let i = 0; i < 50; i++) { try { pages = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json(); if (pages.length) break; } catch (e) {} await sleep(300); }
  assert.ok(pages && pages.length, "Chrome không mở được cổng điều khiển");
  const ws = new WebSocket(pages.find((p) => p.type === "page").webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map(), loi = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pend.has(d.id)) { const p = pend.get(d.id); pend.delete(d.id); d.error ? p.rej(new Error(JSON.stringify(d.error))) : p.res(d.result); }
    else if (d.method === "Runtime.exceptionThrown") loi.push(d.params.exceptionDetails.exception ? d.params.exceptionDetails.exception.description : d.params.exceptionDetails.text);
  };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error("Lỗi trong trang: " + (r.exceptionDetails.exception ? r.exceptionDetails.exception.description : r.exceptionDetails.text)); return r.result.value; };
  const waitFor = async (expr, mo, ms = 60000) => { const t0 = Date.now(); let v; while (Date.now() - t0 < ms) { try { v = await ev(expr); if (v) return v; } catch (e) {} await sleep(250); } throw new Error("Hết giờ chờ: " + mo + " (giá trị cuối: " + JSON.stringify(v) + ")"); };
  const buoc = (s) => console.log("  - " + s);

  await send("Page.enable"); await send("Runtime.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", { source: GIA });
  await send("Page.navigate", { url });

  console.log("1. Đứng gần cố vấn tầng 3");
  await waitFor("typeof TT!=='undefined' && TT.near === true", "người chơi lại gần cố vấn");
  assert.equal(await ev("document.getElementById('talk').style.display"), "block");
  assert.match(await ev("document.getElementById('tname').textContent"), /Cố vấn tầng 3/);
  assert.ok((await ev("document.querySelectorAll('#tchips button').length")) >= 2, "phải có nút gợi ý");
  assert.equal(await ev("TT.state"), "idle");
  buoc("bảng nói chuyện hiện, có " + (await ev("document.querySelectorAll('#tchips button').length")) + " nút gợi ý");

  console.log("2. Bấm micro, nói một câu hỏi bài học");
  await ev("window.__delay=9000; document.getElementById('tmic').click()");
  await waitFor("TT.state==='listening'", "chuyển sang đang nghe");
  assert.equal(await ev("window.__sr.length"), 1);
  assert.equal(await ev("document.getElementById('tmic').classList.contains('on')"), true);
  await ev("window.__sr[0].say('ăn uống thế nào cho lành mạnh')");
  await waitFor("TT.state==='speaking'", "cố vấn bắt đầu trả lời");
  assert.match(await ev("document.getElementById('theard').textContent"), /Bạn: ăn uống thế nào/);
  assert.match(await ev("document.getElementById('ttext').textContent"), /Chọn thực phẩm/);
  assert.ok((await ev("window.__spoken.length")) >= 1, "phải đọc to");
  buoc("trả lời: " + (await ev("document.getElementById('ttext').textContent")).slice(0, 70) + "...");
  await waitFor("window.__spoken.length>=1", "đã đọc");
  await sleep(6000);                                   // để bong bóng chữ và camera kịp dời (vẽ phần mềm rất chậm)
  assert.equal(await ev("TT.state"), "speaking");
  if (shotPath) { const s = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(shotPath, Buffer.from(s.data, "base64")); buoc("đã lưu ảnh " + shotPath); }

  console.log("3. Nói xong thì tự nghe tiếp (chế độ trò chuyện liên tục)");
  await ev("window.__delay=30");
  await waitFor("TT.state==='listening' && window.__sr.length===2", "tự nghe tiếp sau khi trả lời", 30000);
  buoc("đã tự bật micro lần 2");

  console.log("4. Ra lệnh bằng giọng: lên tầng 6");
  await ev("window.__sr[1].say('đưa tôi lên tầng sáu')");
  await waitFor("player.floor===5", "sang tầng 6", 30000);
  await waitFor("TT.state==='idle' && TT.near===false", "dừng nghe sau khi đi");
  assert.equal(await ev("document.getElementById('talk').style.display"), "none");
  assert.match(await ev("document.getElementById('fname').textContent"), /Tầng 6/);
  buoc("đã sang " + (await ev("document.getElementById('fname').textContent")));

  console.log("5. Tầng mới: im lặng hai lần thì tự dừng");
  await ev("player.pos.set(npcPos.x+2,0,npcPos.z+2.2)");
  await waitFor("TT.near===true", "lại gần cố vấn tầng 6");
  assert.match(await ev("document.getElementById('tname').textContent"), /Cố vấn tầng 6/);
  await ev("document.getElementById('tmic').click()");
  await waitFor("TT.state==='listening'", "nghe");
  const n0 = await ev("window.__sr.length");
  await ev("window.__sr[window.__sr.length-1].silence()");
  await waitFor("window.__sr.length===" + (n0 + 1) + " && TT.state==='listening'", "im lặng lần 1: thử nghe lại");
  await ev("window.__sr[window.__sr.length-1].silence()");
  await waitFor("TT.state==='idle'", "im lặng lần 2: dừng");
  assert.match(await ev("document.getElementById('tstat').textContent"), /chưa nghe thấy gì/);
  buoc("dừng sau 2 lần im lặng");

  console.log("6. Micro bị chặn thì báo rõ, không treo");
  await ev("document.getElementById('tmic').click()");
  await waitFor("TT.state==='listening'", "nghe");
  await ev("window.__sr[window.__sr.length-1].fail('not-allowed')");
  await waitFor("TT.state==='idle'", "dừng khi bị chặn");
  assert.match(await ev("document.getElementById('tstat').textContent"), /chặn micro/);
  buoc(await ev("document.getElementById('tstat').textContent"));

  console.log("7. Gõ câu hỏi và bấm nút gợi ý (không cần micro)");
  await ev("(()=>{const i=document.getElementById('tin');i.value='Bài tập hôm nay';i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));})()");
  await waitFor("/Bài tập nhỏ/.test(document.getElementById('ttext').textContent)", "trả lời câu gõ");
  await waitFor("TT.state==='idle'", "xong câu gõ");
  await ev("[...document.querySelectorAll('#tchips button')].find(b=>/Mở bài học/.test(b.textContent)).click()");
  await waitFor("document.getElementById('lesson').style.display==='flex'", "mở bài học bằng nút gợi ý", 15000);
  assert.match(await ev("document.getElementById('ltitle').textContent"), /Ba mức dùng tiền/);
  await ev("document.getElementById('lclose').click()");
  await ev("(()=>{const i=document.getElementById('tin');i.value='mở thang máy';i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));})()");
  await waitFor("document.getElementById('lift').style.display==='flex'", "mở thang máy bằng câu gõ", 15000);
  buoc("gõ chữ, nút gợi ý, mở bài học và mở thang máy đều hoạt động");

  console.log("8. Rời xa cố vấn thì bảng tắt");
  await ev("document.getElementById('close').click(); player.pos.set(0,0,7)");
  await waitFor("TT.near===false && document.getElementById('talk').style.display==='none'", "bảng tắt khi đi xa");

  console.log("9. Cố vấn AI: kịch bản dùng AI khi cần, nhãn AI, lịch sử, và tự lùi về kịch bản khi AI lỗi");
  const hoiGo = async (t) => { await ev("(()=>{const i=document.getElementById('tin');i.value=" + JSON.stringify(t) + ";i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));})()"); };
  await ev("document.getElementById('lift').style.display='none'; player.pos.set(npcPos.x+2,0,npcPos.z+2.2)");
  await waitFor("TT.near===true && TT.state==='idle'", "lại gần cố vấn để thử AI");
  if (/^http/.test(url)) {
    // Máy chủ thật chạy với khóa GIẢ: Anthropic từ chối, trình duyệt phải lùi về kịch bản và ngừng gọi AI
    await ev("TT.ai.tat=false; TT.ai.den=0");
    await hoiGo("xyz abc");
    await waitFor("/chưa hiểu rõ/.test(document.getElementById('ttext').textContent)", "lùi về kịch bản khi máy chủ báo lỗi khóa");
    // máy chủ báo lỗi khóa/hết lượt ngày -> tắt hẳn (tat); hết lượt giờ hoặc lỗi tạm -> nghỉ một lúc (den)
    assert.equal(await ev("TT.ai.tat || TT.ai.den>Date.now()"), true, "AI lỗi thì phải ngừng gọi AI một lúc");
    assert.equal(await ev("document.getElementById('ttag').textContent"), "");
    buoc("máy chủ thật + khóa giả: cố vấn lùi về kịch bản, không treo");
    await waitFor("TT.state==='idle'", "xong");
  }
  await ev("TT.ai.tat=false; TT.ai.den=0; window.__f=0; window.__bodies=[]; window.__fetch0=window.__fetch0||window.fetch; window.fetch=async(u,o)=>{if(String(u).indexOf('api/hoi')<0)return window.__fetch0(u,o); window.__f++; window.__bodies.push(JSON.parse(o.body)); return {json:async()=>({ok:true,noi:'Câu trả lời thử từ AI số '+window.__f+'.'})};}");
  await hoiGo("xyz abc");
  await waitFor("/Câu trả lời thử từ AI số 1/.test(document.getElementById('ttext').textContent)", "câu trả lời AI");
  assert.match(await ev("document.getElementById('ttag').textContent"), /trí tuệ nhân tạo/);
  const truoc = /^http/.test(url) ? 2 : 0;               // chạy với máy chủ thật thì đã có một lượt hỏi đáp trước đó trong lịch sử
  assert.equal(await ev("window.__bodies[0].ls.length"), truoc);
  assert.equal(await ev("window.__bodies[0].tang"), 6);
  await waitFor("TT.state==='idle'", "xong câu AI");
  await hoiGo("qwe rty");
  await waitFor("/AI số 2/.test(document.getElementById('ttext').textContent)", "câu AI thứ hai");
  assert.equal(await ev("window.__bodies[1].ls.length"), truoc + 2, "phải gửi kèm lịch sử trò chuyện");
  assert.equal(await ev("window.__bodies[1].ls[0][0]"), "u");
  await waitFor("TT.state==='idle'", "xong câu AI thứ hai");
  const f = await ev("window.__f");
  await hoiGo("lên tầng 3");                            // lệnh: kịch bản tự xử lý, không được hỏi AI
  await waitFor("player.floor===2", "lệnh lên tầng không qua AI", 30000);
  assert.equal(await ev("window.__f"), f, "lệnh điều hướng không được tốn lượt AI");
  await ev("player.pos.set(npcPos.x+2,0,npcPos.z+2.2)");
  await waitFor("TT.near===true && TT.state==='idle'", "lại gần cố vấn tầng 3");
  await hoiGo("tôi đau bụng");                           // cảnh báo y tế: luôn do kịch bản, không qua AI
  await waitFor("/không thay thế bác sĩ/.test(document.getElementById('ttext').textContent)", "cảnh báo y tế");
  assert.equal(await ev("window.__f"), f, "cảnh báo y tế không được qua AI");
  await waitFor("TT.state==='idle'", "xong");
  await ev("window.fetch=async()=>({json:async()=>({ok:false,loi:'chua_bat'})})");
  await hoiGo("asd fgh");
  await waitFor("/chưa hiểu rõ/.test(document.getElementById('ttext').textContent)", "AI chưa bật thì dùng kịch bản");
  assert.equal(await ev("TT.ai.tat"), true);
  await waitFor("TT.state==='idle'", "xong");
  buoc("AI chỉ được hỏi khi cần; lệnh và cảnh báo y tế không qua AI; AI lỗi thì dùng kịch bản");

  assert.deepEqual(loi, [], "Trang có lỗi JavaScript: " + loi.join(" | "));
  console.log("\nTẤT CẢ ĐẠT (micro giả). Không có lỗi JavaScript trong trang.");
  ws.close();
}

let ma = 0;
try { await main(); } catch (e) { console.error("\nTHẤT BẠI:", e.message); ma = 1; }
dungChrome();
process.exit(ma);
