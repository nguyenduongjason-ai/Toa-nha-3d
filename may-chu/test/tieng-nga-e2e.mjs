// Kiểm trang Tiếng Nga (tieng-nga.html) trong Chrome thật không cửa sổ, dùng máy chủ tĩnh python trên máy.
// Chạy (từ thư mục may-chu): node test/tieng-nga-e2e.mjs [ảnh-chụp-thư-mục]
// Kiểm: tải 12 bài, bảng chữ cái 33 chữ, câu Nga thành nút bấm (câu Việt/Latin thì không), duyệt đủ 4 đoạn + từ vựng + bài tập,
//       đánh dấu xong bài, ký tự trọng âm bị bỏ trước khi đọc, không có lỗi trang; nút Tiếng Nga có trong index.html và LopNhung.
// KHÔNG kiểm: có nghe được giọng Nga hay không (phải nghe bằng tai), điện thoại thật.
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";

const PORT = process.env.PORT || 8811, BASE = `http://127.0.0.1:${PORT}`;
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
assert.ok(chrome, "Không tìm thấy Chrome hoặc Edge");
const shotDir = process.argv[2], cdp = 9633;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tnga-e2e-"));
const pub = path.resolve(import.meta.dirname, "..", "public");
const srv = spawn("python", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1", "--directory", pub], { stdio: "ignore" });
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--user-data-dir=" + dir, "--window-size=1000,900", "--remote-debugging-port=" + cdp, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function dung() { for (const p of [proc, srv]) { try { spawnSync("taskkill", ["/PID", String(p.pid), "/T", "/F"], { stdio: "ignore" }); } catch {} } try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} }

async function main() {
  let pages; for (let i = 0; i < 60; i++) { try { pages = await (await fetch(`http://127.0.0.1:${cdp}/json/list`)).json(); if (pages.length) break; } catch {} await sleep(300); }
  for (let i = 0; i < 40; i++) { const ok = await new Promise((r) => http.get(BASE + "/tieng-nga.html", (res) => { res.resume(); r(res.statusCode === 200); }).on("error", () => r(false))); if (ok) break; await sleep(250); }
  const ws = new WebSocket(pages.find((p) => p.type === "page").webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map(), loi = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data);
    if (d.id && pend.has(d.id)) { const p = pend.get(d.id); pend.delete(d.id); d.error ? p.rej(new Error(JSON.stringify(d.error))) : p.res(d.result); }
    else if (d.method === "Runtime.exceptionThrown") loi.push(d.params.exceptionDetails.exception ? d.params.exceptionDetails.exception.description : d.params.exceptionDetails.text);
    else if (d.method === "Runtime.consoleAPICalled" && d.params.type === "error") loi.push(d.params.args.map((a) => a.value || a.description || "").join(" ")); };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error("Lỗi trong trang: " + (r.exceptionDetails.exception ? r.exceptionDetails.exception.description : r.exceptionDetails.text)); return r.result.value; };
  const cho = async (expr, mo, ms = 15000) => { const t0 = Date.now(); let v; while (Date.now() - t0 < ms) { try { v = await ev(expr); if (v) return v; } catch {} await sleep(150); } throw new Error("Hết giờ chờ: " + mo + " (giá trị cuối: " + JSON.stringify(v) + ")"); };
  const bam = (sel) => ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)throw new Error("không thấy ${sel.replace(/"/g, "'")}");e.click();return true})()`);
  const chup = async (ten) => { if (!shotDir) return; fs.mkdirSync(shotDir, { recursive: true }); const img = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path.join(shotDir, ten), Buffer.from(img.data, "base64")); };

  await send("Page.enable"); await send("Runtime.enable");
  // thay giọng đọc bằng bộ ghi lại để biết máy được bảo đọc gì
  await send("Page.addScriptToEvaluateOnNewDocument", { source: "window.__aud=[];window.Audio=function(u){this.src=u;this.play=()=>{__aud.push(u);setTimeout(()=>this.onended&&this.onended(),5);return Promise.resolve()};this.pause=()=>{}};window.__noi=[];window.SpeechSynthesisUtterance=function(t){this.text=t};Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[],speak(u){__noi.push(u.text);setTimeout(()=>u.onend&&u.onend(),10)},cancel(){},onvoiceschanged:null}});" });
  await send("Page.navigate", { url: BASE + "/tieng-nga.html" });

  console.log("1. Trang chính: 48 bài, 12 phần");
  await cho("document.querySelectorAll('.the').length===48", "48 bài");
  assert.equal(await ev("document.querySelectorAll('h2').length"), 12);
  assert.equal(await ev("document.querySelector('h1').innerText"), "Tiếng Nga từ số 0 đến B2");
  assert.ok(await ev("getComputedStyle(document.getElementById('canhBao')).display!=='none'"), "không có giọng Nga thì phải hiện cảnh báo");
  await chup("1-trang-chinh.png");

  console.log("2. Bảng chữ cái: 33 chữ, bấm từ mẫu thì đọc bỏ dấu trọng âm");
  await bam("#chuCai"); await cho("document.querySelectorAll('.chd').length===33", "33 chữ");
  const giong = await ev("fetch('tieng-nga/giong.json').then(r=>r.ok?r.json():{}).catch(()=>({}))");
  const coThat = !!giong["арбуз"];
  await ev("document.querySelector('.chd .en').click()");
  if (coThat) {
    await cho("__aud.length===1", "phát giọng người thật");
    assert.match(await ev("__aud[0]"), /tieng-nga\/giong\/[0-9a-f]{10}\.wav$/);
    assert.equal(await ev("__noi.length"), 0, "đã có giọng thật thì không đọc bằng giọng máy");
  } else {
    await cho("__noi.length===1", "đọc từ mẫu");
    assert.equal(await ev("__noi[0]"), "арбуз", "dấu trọng âm phải bị bỏ trước khi đọc");
  }
  console.log("   từ có giọng người thật:", Object.keys(giong).length);
  await chup("2-bang-chu-cai.png");

  console.log("3. Duyệt hết 48 bài: 4 đoạn, từ vựng, bài tập");
  let tongNut = 0;
  for (let so = 1; so <= 48; so++) {
    let nBai = 0;
    await ev(`TNGA.moBai(${so},0)`);
    for (let k = 0; k < 4; k++) {
      await cho(`document.querySelector('.nho:last-of-type, .hang .nho') && document.querySelector('#dd')`, "đoạn " + (k + 1));
      const n = await ev("document.querySelectorAll('#dd .en').length");
      tongNut += n; nBai += n;   // đoạn giảng thuần văn xuôi (bài 1, bài 12) có thể không có câu Nga
      assert.ok(!(await ev("[...document.querySelectorAll('#dd .en')].some(b=>!/[а-яё]/i.test(b.dataset.c))")), `Bài ${so}: có nút không phải chữ Nga`);
      await bam("#sau");
    }
    assert.ok(nBai >= 8, `Bài ${so} chỉ có ${nBai} câu Nga bấm được trong 4 đoạn`);
    await cho("document.querySelectorAll('#dd .tvd').length===12", `Bài ${so}: 12 từ vựng`);
    await bam("#sau"); await cho("document.querySelector('#viet')", `Bài ${so}: bài tập`);
    await bam("#xongBai"); await cho("document.body.innerText.includes('Giỏi lắm')", `Bài ${so}: xong`);
  }
  console.log("   tổng nút câu Nga:", tongNut);
  assert.equal(await ev("Object.keys(TNGA.tienDo().xong).length"), 48);
  await ev("TNGA.trangChinh()");
  await cho("document.querySelectorAll('.the.xong').length===48", "48 bài đã xong");
  await chup("3-xong-het.png");

  console.log("4. Đọc đoạn: đọc lần lượt các câu Nga, bỏ dấu");
  await ev("__noi.length=0;TNGA.moBai(4,0)");
  await cho("document.querySelector('#nghe')", "nút Cô đọc"); await bam("#nghe");
  await cho("__noi.length>=5", "đọc nhiều câu");
  assert.ok(!(await ev("__noi.some(t=>/\\u0301/.test(t))")), "còn dấu trọng âm trong câu đọc");
  assert.ok(await ev("__noi.includes('Добрый день')"));
  await chup("4-bai-4.png");

  console.log("4b. Từ đơn trong bài đọc bằng giọng thật, câu dài bằng giọng máy");
  await ev("__aud.length=0;__noi.length=0;TNGA.moBai(2,2)");
  await cho("document.querySelector('#dd .en')", "bài 2 đoạn 3");
  await ev("[...document.querySelectorAll('#dd .en')].find(b=>b.dataset.c==='чай').click()");
  await sleep(200);
  if (giong["чай"]) assert.equal(await ev("__aud.length"), 1); else assert.equal(await ev("__noi.includes('чай')"), true);

  const khoaThat = Object.keys(giong)[0];
  if (khoaThat) {
    await ev(`__aud.length=0;__noi.length=0;TNGA_API.noi(${JSON.stringify(khoaThat)})`); await sleep(150);
    assert.equal(await ev("__aud.length"), 1, "từ có giọng thật phải phát file âm thanh");
    const wav = await ev(`fetch('tieng-nga/giong/${giong[khoaThat].f}').then(r=>r.arrayBuffer()).then(b=>[b.byteLength,String.fromCharCode(...new Uint8Array(b.slice(0,4)))])`);
    assert.ok(wav[0] > 5000 && wav[1] === "RIFF", "file giọng thật phải là WAV hợp lệ: " + wav);
    assert.equal(await ev("__noi.length"), 0);
  }

  console.log("6. Thẻ từ vựng: 10 thẻ mới, thẻ 'chưa nhớ' quay lại cuối lượt");
  await ev("localStorage.removeItem('tnga_the');TNGA.trangChinh()");
  await cho("document.querySelector('#theTu')", "nút Thẻ từ vựng"); await bam("#theTu");
  await cho("document.querySelector('#hien')", "thẻ đầu");
  assert.match(await ev("document.querySelector('#thongKe').innerText"), /từ mới hôm nay 10/);
  let thay = 0, daChua = false;
  for (let k = 0; k < 20; k++) {
    if (!(await ev("!!document.querySelector('#hien')"))) break;
    await bam("#hien"); await cho("document.querySelector('#nhoRoi')", "nút Nhớ rồi"); thay++;
    if (!daChua) { daChua = true; await bam("#chua"); } else await bam("#nhoRoi");
    await sleep(30);
  }
  assert.equal(thay, 11, "10 thẻ + 1 thẻ chưa nhớ gặp lại");
  assert.match(await ev("document.querySelector('#theKhung').innerText"), /Xong lượt ôn/);
  assert.equal(await ev("Object.keys(TNGA2.theTienDo()).length"), 10);
  assert.ok(await ev("Object.values(TNGA2.theTienDo()).every(v=>v.due>Date.now()-1000)"));
  await chup("5-the-tu.png");
  await ev("TNGA2.the({cap:'A2',de:'all'})"); await cho("document.querySelector('#hien')", "lọc A2");
  assert.match(await ev("document.querySelector('.theT .nho').innerText"), /^A2/);

  console.log("7. Bảng biến cách: дом đủ 6 cách, tô đuôi, tìm từ, thử tài");
  await ev("TNGA.trangChinh()"); await cho("document.querySelector('#bienCach')", "nút Biến cách"); await bam("#bienCach");
  await cho("document.querySelectorAll('table.bc tr').length===7", "bảng 6 cách");
  assert.match(await ev("document.querySelectorAll('table.bc tr')[6].innerText"), /до́ме/);
  assert.ok(await ev("document.querySelectorAll('table.bc .doi').length>=5"), "phải tô đuôi đã đổi");
  await ev("document.querySelector('#tim').value='water';document.querySelector('#tim').oninput()");
  await cho("document.querySelector('#dsTu .tu')", "kết quả tìm water");
  await ev("[...document.querySelectorAll('#dsTu .tu')].find(b=>b.dataset.t.startsWith('вод')).click()");
  assert.match(await ev("document.querySelector('#bang h2').innerText"), /вода/);
  assert.match(await ev("document.querySelectorAll('table.bc tr')[4].innerText"), /во́ду/, "đối cách của вода là воду");
  await chup("6-bien-cach.png");
  await bam("#thuTai");
  for (let q = 0; q < 10; q++) {
    await cho("document.querySelector('#lc .nut')", "câu " + (q + 1));
    await ev("document.querySelector('#lc .nut').click()"); await cho("document.querySelector('#tiep')", "phản hồi");
    await bam("#tiep");
  }
  assert.match(await ev("document.body.innerText"), /Kết quả: \d+\/10/);

  console.log("8. Góc nghe FSI: 9 băng, 3 sách, file tải được");
  await ev("TNGA.trangChinh()"); await cho("document.querySelector('#gocNghe')", "nút Góc nghe"); await bam("#gocNghe");
  await cho("document.querySelectorAll('audio').length===9", "9 băng");
  assert.equal(await ev("document.querySelectorAll('a[href$=\".pdf\"]').length"), 3);
  for (const f of ["tape-1.mp3", "tape-8.mp3", "supplement.mp3", "lessons-1-5.pdf", "lessons-9-11.pdf"]) {
    const r = await ev(`fetch('tieng-nga/fsi/${f}',{method:'HEAD'}).then(r=>r.status+' '+r.headers.get('content-length'))`);
    assert.ok(/^200 \d{6,}/.test(r), f + ": " + r);
  }

  console.log("8b. Góc nghe người thật: danh sách, bài, văn bản ẩn/hiện, ghi công CC BY");
  await ev("TNGA.trangChinh()"); await cho("document.querySelector('#ngheThat')", "nút Bài nói người thật"); await bam("#ngheThat");
  await cho("document.querySelectorAll('button[data-id]').length>=10", "danh sách bài nghe");
  assert.ok(await ev("document.body.innerText.includes('CC BY 4.0') || document.body.innerText.includes('Creative Commons')"), "thiếu ghi công giấy phép");
  const ids = await ev("[...document.querySelectorAll('button[data-id]')].map(b=>b.dataset.id)");
  for (const id of ids) {
    const r = await ev(`fetch('tieng-nga/nghe/${id}.mp3',{method:'HEAD'}).then(r=>r.status+' '+r.headers.get('content-length'))`);
    assert.ok(/^200 \d{6,}/.test(r), id + ": " + r);
  }
  await ev(`document.querySelector('button[data-id="${ids[0]}"]').click()`);
  await cho("document.querySelector('#au')", "trình phát");
  assert.ok((await ev("document.querySelector('#au').getAttribute('src')")).startsWith("tieng-nga/nghe/"));
  assert.equal(await ev("getComputedStyle(document.getElementById('van')).display"), "none", "văn bản phải ẩn lúc đầu");
  await bam("#hienVan");
  assert.ok((await ev("document.querySelectorAll('#van p').length")) >= 4, "văn bản không hiện");
  assert.ok(await ev("/[а-я]/i.test(document.getElementById('van').innerText)"), "văn bản không phải chữ Nga");
  assert.ok(await ev("document.body.innerText.includes('kremlin.ru')"), "thiếu ghi nguồn");
  await ev("document.querySelector('button[data-v=\"0.75\"]').click()");
  assert.equal(await ev("document.getElementById('au').playbackRate"), 0.75);

  console.log("5. Nút Tiếng Nga trong tòa nhà");
  const idx = fs.readFileSync(path.join(pub, "index.html"), "utf8"), ln = fs.readFileSync(path.join(pub, "lop-nhung.js"), "utf8"), kdt = fs.readFileSync(path.join(pub, "khu-do-thi.js"), "utf8");
  assert.ok(idx.includes('id="tiengNgaBtn"') && idx.includes("LopNhung.LOP.tiengNga"), "index.html thiếu nút");
  assert.ok(ln.includes("tiengNga:") && ln.includes('url: "tieng-nga.html"'), "lop-nhung.js thiếu mục");
  assert.ok(kdt.includes("L.tiengNga"), "bảng chọn lớp tầng 3 thiếu mục");

  assert.deepEqual(loi, [], "không có lỗi trong trang");
  console.log("ĐẠT");
}
main().then(() => { dung(); process.exit(0); }, (e) => { console.error("LỖI:", e.message); dung(); process.exit(1); });
