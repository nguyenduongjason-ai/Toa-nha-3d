// Phòng tĩnh tâm (tầng 7): Chrome thật bấm qua chặng 2-7 (chặng 1 có sẵn từ trước).
// Mỗi chặng: vào thẳng bằng ?chang=N, giải từng hoạt động (qua window.NoiTamGiai), kiểm tra "Điều cần nhớ" hiện + nút Tiếp mở,
// rồi 3 câu hỏi (bấm sai trước, đúng sau), tới màn "Ngọn đèn thứ N đã sáng" và đèn được lưu.
// Chạy: node test/noi-tam-e2e.mjs [cổng-máy-chủ-tĩnh] [thư-mục-ảnh]   (tự mở máy chủ tĩnh python nếu không thấy cổng)
import { spawn } from "node:child_process";
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { fileURLToPath } from "node:url";
const port = process.argv[2] || "8853", shotDir = process.argv[3], cdp = 9353;
const pub = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public");
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nt-e2e-"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? "OK   " : "LỖI ") + m); if (!c) fails++; };
let srv = null;
try { await fetch("http://127.0.0.1:" + port + "/noi-tam.html"); } catch { srv = spawn("python", ["-m", "http.server", port, "--bind", "127.0.0.1"], { cwd: pub, stdio: "ignore" }); await sleep(1500); }
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--user-data-dir=" + dir, "--window-size=900,900", "--remote-debugging-port=" + cdp, "about:blank"], { stdio: "ignore" });
async function tab(url) {
  const t = await (await fetch("http://127.0.0.1:" + cdp + "/json/new?about:blank", { method: "PUT" })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const w = new Map(), loi = [];
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && w.has(m.id)) { w.get(m.id)(m); w.delete(m.id); } if (m.method === "Runtime.exceptionThrown") loi.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); };
  const call = (method, params = {}) => new Promise((r) => { const i = ++id; w.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await call("Runtime.enable"); await call("Page.enable"); await call("Page.navigate", { url });
  const ev = async (e) => { const r = await call("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true }); return r.result?.result?.value; };
  const until = async (e, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await ev(e)) return true; } catch {} await sleep(100); } return false; };
  const shot = async (ten) => { if (!shotDir) return; fs.mkdirSync(shotDir, { recursive: true }); const r = await call("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path.join(shotDir, ten), Buffer.from(r.result.data, "base64")); };
  return { ev, until, shot, loi, close: () => ws.close() };
}
try {
  for (let i = 0; i < 50; i++) { try { const l = await (await fetch("http://127.0.0.1:" + cdp + "/json/list")).json(); if (l.length) break; } catch {} await sleep(300); }
  const U = "http://127.0.0.1:" + port + "/noi-tam.html";
  const soThe = [0, 5, 5, 5, 4, 5, 6, 5];   // chỉ để in; số thẻ thật lấy từ trang
  for (let c = 2; c <= 7; c++) {
    const T = await tab(U + "?mo=1&chang=" + c);
    ok(await T.until("document.querySelector('.the-lon h3')"), "chặng " + c + ": vào được thẻ đầu");
    let the = 0, hetThe = false;
    while (!hetThe && the < 12) {
      const tieu = await T.ev("document.querySelector('.the-lon h3')?.textContent");
      ok(await T.until("typeof window.NoiTamGiai==='function'", 4000), "chặng " + c + " thẻ " + (the + 1) + " (" + tieu + "): hoạt động đã sẵn sàng");
      await T.ev("window.NoiTamGiai()");
      ok(await T.until("document.querySelector('.nho-lai')&&getComputedStyle(document.querySelector('.nho-lai')).display!=='none'", 4000), "  làm xong thì hiện \"Điều cần nhớ\"");
      ok(await T.ev("document.querySelectorAll('.the-lon > .hang .nut')[1].disabled===false"), "  nút Tiếp đã mở");
      if (the === 0 && c === 2) await T.shot("c2-the1-xong.png");
      await T.ev("document.querySelectorAll('.the-lon > .hang .nut')[1].click()");
      the++;
      await sleep(150);
      hetThe = await T.ev("/Câu hỏi 1\\//.test(document.querySelector('.the-lon h3')?.textContent||'')");
    }
    for (let q = 1; q <= 3; q++) {
      ok(await T.until("new RegExp('Câu hỏi " + q + "/3').test(document.querySelector('.the-lon h3')?.textContent||'')", 4000), "chặng " + c + ": câu hỏi " + q + "/3");
      const nutSo = await T.ev("document.querySelectorAll('.dap button').length");
      ok(nutSo === 3, "  có 3 đáp án");
      // bấm lần lượt cho tới khi có đáp án đúng (đáp án sai bị khoá + báo "Chưa đúng")
      const thuSo = await T.ev("(()=>{const bs=[...document.querySelectorAll('.dap button')];let n=0;for(const b of bs){b.click();n++;if(document.querySelector('.dap button.dung'))break;}return n;})()");
      ok(await T.ev("!!document.querySelector('.dap button.dung')"), "  tìm ra đáp án đúng (thử " + thuSo + " lần)");
      ok(await T.ev("document.querySelectorAll('.the-lon > .hang .nut')[0].disabled===false"), "  nút kế đã mở");
      await T.ev("document.querySelectorAll('.the-lon > .hang .nut')[0].click()");
      await sleep(120);
    }
    ok(await T.until("/Ngọn đèn thứ " + c + " đã sáng/.test(document.querySelector('.the-lon h3')?.textContent||'')", 4000), "chặng " + c + ": ngọn đèn thứ " + c + " đã sáng");
    ok(await T.ev("JSON.parse(localStorage.getItem('nt_xong')||'{}')[" + (c - 1) + "]===1"), "  tiến độ được lưu");
    if (c === 7) await T.shot("c7-ket.png");
    ok(T.loi.length === 0, "chặng " + c + ": không lỗi JS" + (T.loi.length ? " - " + T.loi[0] : ""));
    T.close();
  }
  // trang chính: chặng 2-7 không còn "Sắp có" và mở theo thứ tự khi không dùng ?mo=1
  const M = await tab(U + "?thu=1");
  await M.until("document.querySelector('.luoi .o')");
  await M.ev("localStorage.removeItem('nt_xong'); location.reload()");   // các lượt trên đã lưu đèn: xoá để thử đúng trạng thái mới
  await sleep(800);
  ok(await M.until("document.querySelector('.luoi .o')"), "trang chính hiện danh sách chặng");
  ok(await M.ev("![...document.querySelectorAll('.luoi .o small')].some(s=>/Sắp có/.test(s.textContent))"), "không còn chặng nào ghi \"Sắp có\"");
  ok(await M.ev("document.querySelectorAll('.luoi .o:not(:disabled)').length===2"), "chặng 1 đã xong thì chặng 2 mở, chặng 3-7 còn khoá");
  await M.shot("trang-chinh.png");
  ok(M.loi.length === 0, "trang chính không lỗi JS");
  M.close();
} catch (e) { console.log("LỖI chạy bài thử: " + e.message); fails++; }
finally { try { proc.kill(); } catch {} if (srv) try { srv.kill(); } catch {} }
console.log(fails ? "\n" + fails + " mục LỖI" : "\nTẤT CẢ ĐẠT");
process.exit(fails ? 1 : 0);
