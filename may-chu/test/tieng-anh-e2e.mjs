// Kiểm tra Lớp tiếng Anh cho bé trong Chrome thật (không hiện cửa sổ), với máy chủ chạy thử trên máy.
// Chạy: npx wrangler dev --local --port 8799  rồi  node test/tieng-anh-e2e.mjs [ảnh-chụp.png]
// Kiểm: tạo tài khoản gia đình 2 bé, chọn bé 6 tuổi học trọn bài "Con vật" (học từ, nghe chạm, đọc chọn, nói theo, mẫu câu),
//       sao lưu lên máy chủ, đăng nhập lại thấy sao; bé 3 tuổi chỉ thấy 8 bài và 3 lựa chọn; Hỏi cô; cổng bố mẹ; giọng mp3 tải được.
// KHÔNG kiểm: micro thật (bấm "Bỏ qua"), âm thanh có nghe rõ không (phải nghe bằng tai), điện thoại thật.
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";

const PORT = process.env.PORT || 8799;
const BASE = `http://127.0.0.1:${PORT}`;
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
assert.ok(chrome, "Không tìm thấy Chrome hoặc Edge");
const shot = process.argv[2], cdp = 9623;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ta-e2e-"));
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--autoplay-policy=no-user-gesture-required", "--user-data-dir=" + dir, "--window-size=1280,800", "--remote-debugging-port=" + cdp, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function dung() { try { spawnSync("taskkill", ["/PID", String(proc.pid), "/T", "/F"], { stdio: "ignore" }); } catch {} try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} }

async function main() {
  let pages; for (let i = 0; i < 60; i++) { try { pages = await (await fetch(`http://127.0.0.1:${cdp}/json/list`)).json(); if (pages.length) break; } catch {} await sleep(300); }
  const ws = new WebSocket(pages.find((p) => p.type === "page").webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map(), loi = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data);
    if (d.id && pend.has(d.id)) { const p = pend.get(d.id); pend.delete(d.id); d.error ? p.rej(new Error(JSON.stringify(d.error))) : p.res(d.result); }
    else if (d.method === "Runtime.exceptionThrown") loi.push(d.params.exceptionDetails.exception ? d.params.exceptionDetails.exception.description : d.params.exceptionDetails.text);
    else if (d.method === "Runtime.consoleAPICalled" && d.params.type === "error") loi.push(d.params.args.map((a) => a.value || a.description || "").join(" ")); };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error("Lỗi trong trang: " + (r.exceptionDetails.exception ? r.exceptionDetails.exception.description : r.exceptionDetails.text)); return r.result.value; };
  const cho = async (expr, mo, ms = 20000) => { const t0 = Date.now(); let v; while (Date.now() - t0 < ms) { try { v = await ev(expr); if (v) return v; } catch {} await sleep(150); } throw new Error("Hết giờ chờ: " + mo + " (giá trị cuối: " + JSON.stringify(v) + ")"); };
  const bam = (sel) => ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)throw new Error("không thấy ${sel.replace(/"/g, "'")}");e.click();return true})()`);
  // phát âm thanh "tức thì" để phép thử chạy nhanh (âm thanh thật đã kiểm riêng bằng việc tải mp3)
  const nhanh = "window.__da=[];HTMLMediaElement.prototype.play=function(){__da.push(this.src.split('?')[0]);setTimeout(()=>this.onended&&this.onended(),20);return Promise.resolve()};";

  await send("Page.enable"); await send("Runtime.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", { source: nhanh });
  // GIA_AZURE=1: giả lập máy chủ đã có khóa Azure (trả mp3 giả cho câu có tên bé)
  if (process.env.GIA_AZURE) await send("Page.addScriptToEvaluateOnNewDocument", { source: "window.__giong=[];const _f=window.fetch;window.fetch=function(u,o){try{const b=JSON.parse(o&&o.body||'{}');if(b.viec==='giong'||b.viec==='giong-thu'){__giong.push(b.khoa);return Promise.resolve(new Response(new Uint8Array(1200),{headers:{'content-type':'audio/mpeg'}}))}}catch(e){}return _f.apply(this,arguments)};" });
  // mặc định: giả lập máy KHÔNG có giọng đọc nào (chỉ dùng mp3), để kết quả không phụ thuộc giọng cài trong máy
  if (!process.env.MAY) await send("Page.addScriptToEvaluateOnNewDocument", { source: "try{Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[],speak(u){setTimeout(()=>u.onend&&u.onend(),10)},cancel(){},addEventListener(){}}})}catch(e){}" });
  // MAY=1: giả lập máy có giọng Jenny/HoaiMy Natural (như trình duyệt Edge), ghi lại các câu máy đọc
  if (process.env.MAY) await send("Page.addScriptToEvaluateOnNewDocument", { source: "window.__noi=[];const V=[{name:'Microsoft David - English (United States)',lang:'en-US'},{name:'Microsoft Jenny Online (Natural) - English (United States)',lang:'en-US'},{name:'Microsoft HoaiMy Online (Natural) - Vietnamese (Vietnam)',lang:'vi-VN'}];window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};const ss={getVoices:()=>V,speak(u){__noi.push((u.voice&&u.voice.name.split(' ')[1])+'|'+u.text);setTimeout(()=>u.onend&&u.onend(),20)},cancel(){},addEventListener(){}};Object.defineProperty(window,'speechSynthesis',{value:ss});" });
  if (process.env.DT) await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });   // DT=1: thử khổ điện thoại
  await send("Page.navigate", { url: BASE + "/tieng-anh.html" });

  console.log("1. Trang mở, 3D dựng được, giọng mp3 tải được");
  await cho("document.querySelector('#fVao')", "màn đăng nhập");
  assert.ok(await ev("!!document.querySelector('#canh3d canvas')"), "phải có cảnh 3D");
  const am = await ev("fetch('tieng-anh/am.json').then(r=>r.json())");
  assert.ok(Object.keys(am).length >= 370, "phải có đủ giọng đọc");
  const mp3 = await ev(`fetch('tieng-anh/am/'+${JSON.stringify(am["en:cat"])}).then(r=>r.headers.get('content-type')+'|'+r.status)`);
  assert.match(mp3, /audio\/mpeg\|200/);

  console.log("2. Tạo tài khoản gia đình 2 bé");
  const gd = "e2e_" + Date.now().toString(36);
  await bam("#nTao"); await cho("document.querySelector('#fTao')", "form tạo");
  await ev(`(()=>{const q=s=>document.querySelector(s);q('#gd').value=${JSON.stringify(gd)};q('#mk').value='matkhau123';q('#mk2').value='matkhau123';
    const d=document.querySelectorAll('#dsBe .dong[data-i]');d[0].querySelector('.bTen').value='Bé Na';d[1].querySelector('.bTen').value='Bin';
    const t=new Date();d[0].querySelector('.bGoi').value='Na';d[0].querySelector('.bNgay').value=String(t.getDate());d[0].querySelector('.bThang').value=String(t.getMonth()+1);
    d[0].querySelector('.bCv').value='cat';d[1].querySelector('.bCv').value='dog';d[1].querySelector('.bMau').value='pink';
    q('#fTao').requestSubmit();})()`);
  await cho("document.querySelectorAll('#man .o').length===2", "màn chọn bé có 2 bé");

  if (process.env.MAY) {
    console.log("3. (giọng máy Jenny/HoaiMy) cô đọc trọn câu có tên bé");
    await ev("document.querySelector('#man .o[data-i=\"0\"]').click()");
    await cho("__noi.some(x=>x==='HoaiMy|Na ơi, con chọn một bài học nhé.')", "chào bằng tiếng Việt có tên");
    const noi = await ev("__noi");
    assert.ok(noi.includes("Jenny|Hello, Na! Nice to see you!"), "chào tiếng Anh có tên: " + JSON.stringify(noi));
    assert.ok(noi.includes("Jenny|Happy birthday, Na!"));
    assert.deepEqual(await ev("__ta.coTen(['co:dung-1','co:hoc-tu','en:cat'])"), ["may:dung-1", "may:hoc-tu", "en:cat"]);
    await bam('#man .o[data-id="con-vat"]');
    await cho("__noi.includes('HoaiMy|Na ơi, mình học từ mới nhé. Con nghe cô đọc, rồi đọc theo cô.')", "lời dặn có tên");
    assert.deepEqual(loi, []); console.log("ĐẠT"); return;
  }
  if (process.env.GIA_AZURE) {
    console.log("3. (giả lập Azure) câu có tên bé lấy từ máy chủ");
    await ev("__da.length=0;document.querySelector('#man .o[data-i=\"0\"]').click()");
    await cho("__giong.length>=29", "xin đủ 29 câu có tên");
    await cho("__da.filter(s=>s.startsWith('blob:')).length>=3", "phát câu có tên (chào, sinh nhật, chọn bài)");
    assert.deepEqual(await ev("__ta.coTen(['co:dung-1','co:hoc-tu','co:good-try','en:cat'])"), ["rieng:dung-1", "rieng:hoc-tu", "rieng:good-try", "en:cat"]);
    assert.ok(!(await ev(`__da.some(s=>s.endsWith("/"+${JSON.stringify(am["co:hello-pre"])}))`)), "không dùng cách gọi tên dự phòng");
    assert.deepEqual(loi, []); console.log("ĐẠT"); return;
  }
  console.log("3. Cô chào riêng: bé lớn sinh nhật hôm nay");
  const coTenThu = !!am["coten:hello-name:na"];
  const r501 = await ev("fetch('/api/be',{method:'POST',body:JSON.stringify({gd:'khongco_x',viec:'giong',khoa:'zzz'})}).then(r=>r.status)");
  assert.equal(r501, 400, "khóa câu lạ bị từ chối");   // thêm Na và Bin vào ten-be.txt + TaoGiongTiengAnh.bat để thử phần câu có tên
  if (!coTenThu) console.log("  (chưa thu giọng tên thử Na/Bin: chỉ kiểm câu không tên)");
  const K = (id, ten) => (coTenThu ? `coten:${id}:${ten}` : `co:${id}`);
  const daPhat = (k) => { assert.ok(am[k], "thiếu giọng " + k); return `__da.some(s=>s.endsWith("/"+${JSON.stringify(am[k])}))`; };
  await ev("__da.length=0;document.querySelector('#man .o[data-i=\"0\"]').click()");
  await cho("document.querySelectorAll('#man .o[data-id]').length===28", "bé 6 tuổi thấy 16 bài sách + 12 chủ đề");
  assert.ok(await ev("document.querySelector('#hocTiep').innerText.includes('Unit 1')"), "lần đầu: Học tiếp = Unit 1");
  await cho(daPhat(K("chon-bai", "na")), "cô chào xong, gọi tên Na");
  for (const k of [coTenThu ? K("hello-name", "na") : "co:hello-pre", K("happy-bday", "na"), K("sn-vi", "na"), K("lan-dau", "na")]) assert.ok(await ev(daPhat(k)), "phải phát " + k);
  assert.ok(!(await ev(daPhat("co:thich-cv"))), "ngày sinh nhật không nhắc con vật");
  console.log("  Bé 6 tuổi học trọn bài Con vật");
  await bam('#man .o[data-id="con-vat"]');
  let soBuoc = 0;
  for (let n = 0; n < 200; n++) {
    const tt = await cho(`(()=>{const m=document.querySelector('#man');
      if(m.innerText.includes('Hoan hô'))return 'xong';
      if(document.querySelector('#tiep'))return 'tiep';
      if(document.querySelector('#boQua'))return 'noi';
      const o=document.querySelectorAll('#man .o:not(.mo)');if(o.length&&!document.querySelector('#man .o.dung'))return 'chon';return '';})()`, "bước tiếp theo");
    if (tt === "xong") break;
    soBuoc++;
    if (tt === "tiep") await bam("#tiep");
    else if (tt === "noi") await bam("#boQua");
    else await ev(`(()=>{const k=__ta.S.dich;const o=document.querySelector('#man .o[data-k="'+k+'"],#man .o[data-c="'+k+'"]');o.click();})()`);
    await sleep(60);
  }
  assert.ok(await ev("document.querySelector('#man').innerText.includes('Hoan hô')"), "phải tới màn hoàn thành");
  await cho(daPhat("co:mo-qua"), "cuối bài: khen rồi mời mở quà");
  assert.ok(await ev(daPhat(K("xong-3", "na"))), "khen 3 sao có tên");
  for (const k of [K("hoc-tu", "na"), K("nghe-cham", "na"), K("doc-chon", "na"), K("noi-theo", "na"), K("mau-cau", "na"), K("your-turn", "na")]) assert.ok(await ev(daPhat(k)), "lời dặn có tên: " + k);
  assert.ok(await ev(["dung-1", "dung-2", "dung-3", "dung-4"].map((x) => daPhat(K(x, "na"))).join("||")), "lời khen có tên");
  if (coTenThu) assert.ok(!(await ev(daPhat("co:dung-1"))) && !(await ev(daPhat("co:hoc-tu"))), "không phát bản không tên khi đã có bản có tên");
  // tên chưa thu giọng: câu thường + gọi tên ngay sau
  if (coTenThu) assert.deepEqual(await ev("(()=>{const b=__ta.S.be,g=b.goi;b.goi='Zed';const r=__ta.coTen(['co:dung-1','co:hoc-tu','en:cat']);b.goi=g;return r})()"), ["co:dung-1", "ten:Zed", K("hoc-tu", "na"), "en:cat"]);
  const sao = await ev("__ta.S.be.tienDo.sao");
  assert.ok(sao >= 14, "trả lời đúng hết phải có nhiều sao, có " + sao);
  assert.equal(await ev("__ta.S.be.tienDo.bai['con-vat']"), 3);
  console.log("  - " + soBuoc + " lần bấm, " + sao + " sao, 3 sao cho bài");
  assert.ok(await ev("document.querySelector('#tiepBai').innerText.includes('Unit 1')"), "xong bài: nút Bài tiếp = Unit 1");
  assert.ok(await ev("!!document.querySelector('#tv')"), "có nút hát bài về chủ đề con vật");
  console.log("  Hộp quà -> hình dán có tên tiếng Anh");
  await cho("document.querySelector('#qua .hop-qua')", "hộp quà");
  await ev("__da.length=0"); await bam("#qua");
  await cho("document.querySelector('#qua .dan-moi')&&document.querySelector('#qua .en').innerText.length>0", "hình dán bật ra, có tên");
  const tenDan = await ev("document.querySelector('#qua .en').innerText");
  await cho(daPhat("co:dan-la"), "cô nói Your new sticker is...");
  await cho(daPhat(K("xong-bai", "na")), "mở quà xong: khen Na được hình dán mới");
  assert.ok(await ev("document.querySelector('#ai').innerText.includes('📒 1')"), "tiêu đề đếm 1 hình dán");
  console.log("  - hình dán: " + tenDan);

  console.log("  Bài tiếp theo: Unit 1 (sách Tiếng Anh 1), có bước âm B");
  await bam("#tiepBai");
  let coAm = false;
  for (let n = 0; n < 200; n++) {
    const tt = await cho(`(()=>{const m=document.querySelector('#man');
      if(m.innerText.includes('Hoan hô'))return 'xong';
      if(document.querySelector('#tiep'))return 'tiep';
      if(document.querySelector('#boQua'))return 'noi';
      const o=document.querySelectorAll('#man .o:not(.mo)');if(o.length&&!document.querySelector('#man .o.dung'))return 'chon';return '';})()`, "bước tiếp theo (Unit 1)");
    if (tt === "xong") break;
    if (!coAm) coAm = await ev("document.querySelector('#man').innerText.includes('Âm B')");
    if (tt === "tiep") await bam("#tiep");
    else if (tt === "noi") await bam("#boQua");
    else await ev(`(()=>{const k=__ta.S.dich;const o=document.querySelector('#man .o[data-k="'+k+'"],#man .o[data-c="'+k+'"]');o.click();})()`);
    await sleep(60);
  }
  assert.ok(coAm, "Unit 1 có bước Âm B");
  assert.equal(await ev("__ta.S.be.tienDo.bai['gs1-u1']"), 3);
  assert.ok(await ev("document.querySelector('#tiepBai').innerText.includes('Unit 2')"), "sau Unit 1 là Unit 2");
  await bam("#khac");
  await cho("document.querySelector('#hocTiep')&&document.querySelector('#hocTiep').innerText.includes('Unit 2')&&document.querySelector('#hocTiep').innerText.includes('Lần trước con học: Unit 1')", "màn chọn bài: Học tiếp Unit 2, lần trước Unit 1");

  console.log("  Góc TV");
  await bam("#gocTv");
  await cho("document.querySelectorAll('#man .o[data-c]').length===12", "12 chủ đề bài hát");
  await bam('#man .o[data-c="con-vat"]');
  await cho("document.querySelectorAll('#man .vid').length===4", "4 bài hát con vật");
  await bam("#man .vid");
  await cho("(document.querySelector('.manTv iframe')||{}).src.startsWith('https://www.youtube-nocookie.com/embed/')", "mở video nhúng");
  await bam("#dongTv");
  assert.ok(!(await ev("!!document.querySelector('.manTv')")), "đóng video");
  await bam("#ve"); await bam("#ve"); await cho("document.querySelector('#hocTiep')", "về màn chọn bài");

  console.log("4. Sao đã lên máy chủ (đăng nhập lại từ đầu)");
  await sleep(1800);
  const r = await (await fetch(BASE + "/api/be", { method: "POST", body: JSON.stringify({ gd, viec: "vao", mk: "matkhau123" }) })).json();
  assert.ok(r.ok);
  assert.equal(r.con[0].tienDo.sao, await ev("__ta.S.be.tienDo.sao"));
  assert.equal(r.con[1].tienDo.sao, 0, "bé 3 tuổi chưa có sao");
  assert.equal(r.con[0].tienDo.dan.length, 2, "có 2 hình dán");
  assert.ok(r.con[0].tienDo.gan["gs1-u1"] >= r.con[0].tienDo.gan["con-vat"] && r.con[0].tienDo.gan["con-vat"] > 0, "máy chủ nhớ bài học gần nhất");
  assert.equal(r.con[0].goi, "Na"); assert.equal(r.con[0].thich.cv, "cat"); assert.match(r.con[0].sn, /^\d+\/\d+$/);
  assert.deepEqual(r.con[1].thich, { cv: "dog", mau: "pink" });

  console.log("5. Bé 3 tuổi: 8 bài, 3 lựa chọn mỗi câu");
  await bam("#nutDoiBe"); await cho("document.querySelectorAll('#man .o').length===2", "màn chọn bé");
  await ev("__da.length=0;document.querySelector('#man .o[data-i=\"1\"]').click()");
  await cho("document.querySelectorAll('#man .o[data-id]').length===8", "bé 3 tuổi thấy 8 bài");
  await cho(daPhat(K("chon-bai", "bin")), "cô chào bé nhỏ xong, gọi tên Bin");
  if (coTenThu) assert.ok(await ev(daPhat(K("hello-name", "bin"))) && await ev(daPhat(K("lan-dau", "bin"))));
  assert.ok((await ev(daPhat("co:thich-cv"))) || (await ev(daPhat("co:thich-mau"))), "phải nhắc thứ bé thích");
  assert.ok(await ev("document.querySelector('#loiCo').innerText.length>0"));
  await bam('#man .o[data-id="mau-sac"]');
  for (let i = 0; i < 6; i++) { await cho("document.querySelector('#tiep')", "thẻ học"); await bam("#tiep"); await sleep(40); }
  await cho("document.querySelectorAll('#man .o').length===3", "câu nghe chạm có 3 hình");

  console.log("6. Hỏi cô giáo");
  await bam("#veBai"); await cho("document.querySelector('#hoiCo')", "màn chọn bài");
  await bam("#hoiCo");
  for (const [hoi, dap] of [["con voi", "elephant"], ["màu đỏ", "red"], ["meo", "cat"], ["con muốn biết quả chuối", "banana"], ["dog", "dog"], ["máy giặt", null]])
    assert.equal(await ev(`__ta.traTu(${JSON.stringify(hoi)})`), dap, hoi);
  await ev("document.querySelector('#hoi').value='con voi';document.querySelector('#fHoi').requestSubmit()");
  await cho("document.querySelector('#dap').innerText.includes('elephant')", "trả lời elephant");

  console.log("7. Chấm phát âm (nhận giọng)");
  assert.ok(await ev("__ta.noiDung(['a cat'],'cat')"));
  assert.ok(await ev("__ta.noiDung(['elefant'],'elephant')"));
  assert.ok(!(await ev("__ta.noiDung(['banana'],'cat')")));

  console.log("8. Cổng bố mẹ + bảng theo dõi");
  await bam("#nutBoMe"); await cho("document.querySelector('#fCong')", "cổng bố mẹ");
  await ev("document.querySelector('#kq').value='1';document.querySelector('#fCong').requestSubmit()");
  assert.equal(await ev("document.querySelector('#loi').innerText"), "Chưa đúng.");
  const pt = await ev("document.querySelector('#fCong b').innerText"); const [a, b] = pt.match(/\d+/g).map(Number);
  await ev(`document.querySelector('#kq').value='${a * b}';document.querySelector('#fCong').requestSubmit()`);
  await cho("document.querySelectorAll('#man table tr').length===3", "bảng 2 bé");
  if (shot) {
    await bam("#veBe"); await cho("document.querySelectorAll('#man .o').length===2", "chọn bé");
    await ev("document.querySelector('#man .o[data-i=\"0\"]').click()"); await cho("document.querySelector('#hoiCo')", "chọn bài");
    await sleep(800);
    const img = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(shot, Buffer.from(img.data, "base64")); console.log("  - ảnh: " + shot);
  }
  assert.deepEqual(loi, [], "không có lỗi trong trang");
  console.log("ĐẠT");
}
main().then(() => { dung(); process.exit(0); }, (e) => { console.error("LỖI:", e.message); dung(); process.exit(1); });
