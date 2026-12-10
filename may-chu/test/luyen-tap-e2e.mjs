// Mở máy chủ tĩnh ở public, rồi chạy node test/luyen-tap-e2e.mjs [thư mục ảnh].
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
import { setTimeout as doi } from "node:timers/promises";

const base = `http://127.0.0.1:${process.env.PORT || 8911}`;
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
assert.ok(chrome, "Không tìm thấy Chrome hoặc Edge");
const anh = process.argv[2];
const hoSo = fs.mkdtempSync(path.join(os.tmpdir(), "luyen-tap-e2e-"));
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--no-first-run",
  "--user-data-dir=" + hoSo, "--remote-debugging-port=0", "about:blank"], { stdio: "ignore" });
let ws, loiKhoiDong, loiCDP;
proc.on("error", (e) => { loiKhoiDong = e; });

async function cho(doc) {
  for (let i = 0; i < 60; i++) {
    if (loiKhoiDong) throw loiKhoiDong;
    if (proc.exitCode !== null) throw new Error("Chrome đã thoát: " + proc.exitCode);
    const kq = await doc();
    if (kq) return kq;
    await doi(150);
  }
  throw new Error("Hết thời gian chờ Chrome hoặc trang luyện tập", { cause: loiCDP });
}

try {
  const tepCong = path.join(hoSo, "DevToolsActivePort");
  const trang = await cho(async () => {
    if (!fs.existsSync(tepCong)) return;
    const cong = fs.readFileSync(tepCong, "utf8").split(/\s/)[0];
    try {
      const ds = await (await fetch(`http://127.0.0.1:${cong}/json/list`)).json();
      loiCDP = undefined;
      return ds.find((p) => p.type === "page");
    } catch (e) {
      loiCDP = e;
    }
  });
  ws = new WebSocket(trang.webSocketDebuggerUrl);
  await new Promise((ok, loi) => { ws.onopen = ok; ws.onerror = loi; });
  const dangCho = new Map(), loiTrang = [];
  let id = 0;
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (dangCho.has(m.id)) {
      const { ok, loi, hen } = dangCho.get(m.id);
      dangCho.delete(m.id);
      clearTimeout(hen);
      if (m.error) loi(new Error(m.error.message));
      else ok(m.result);
    } else if (m.method === "Runtime.exceptionThrown") {
      const e = m.params.exceptionDetails;
      loiTrang.push(e.exception?.description || e.text);
    }
  };
  const send = (method, params = {}) => new Promise((ok, loi) => {
    const stt = ++id;
    const hen = setTimeout(() => { dangCho.delete(stt); loi(new Error("Hết thời gian CDP: " + method)); }, 10000);
    dangCho.set(stt, { ok, loi, hen });
    ws.send(JSON.stringify({ id: stt, method, params }));
  });
  const ev = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, returnByValue: true });
    assert.ok(!r.exceptionDetails, r.exceptionDetails?.exception?.description || r.exceptionDetails?.text);
    return r.result.value;
  };
  const chay = (fn, ...args) => ev(`(${fn})(...${JSON.stringify(args)})`);
  const bam = (sel, chu) => chay((s, c) => {
    const b = Array.from(document.querySelectorAll(s)).find((e) => c == null || e.textContent === c);
    if (!b || b.disabled) throw new Error("Không bấm được: " + s + " " + c);
    b.click();
  }, sel, chu);
  const chup = async (ten) => {
    if (!anh) return;
    fs.mkdirSync(anh, { recursive: true });
    const r = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(anh, ten + ".png"), Buffer.from(r.data, "base64"));
  };
  await send("Page.enable");
  await send("Runtime.enable");
  const mobile = process.env.DT === "1";
  await send("Emulation.setDeviceMetricsOverride", { width: mobile ? 390 : 1100,
    height: mobile ? 844 : 800, deviceScaleFactor: mobile ? 2 : 1, mobile });
  const dieuHuong = await send("Page.navigate", { url: base + "/tieng-anh-nguoi-lon.html?bai=1&luyen=1" });
  assert.ok(!dieuHuong.errorText, dieuHuong.errorText);
  const hienTai = () => ev("window.LuyenTap?.hienTai()");
  const dau = await cho(hienTai);
  const cacLoai = new Set();
  const ds = [];
  let tong;
  const enter = async () => {
    await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13 });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13 });
  };
  assert.equal(await ev("document.querySelector('.lt-duoi .chinh').disabled"), true);
  await chup("01-chon-nghia");
  await bam(".lt-phu", "⚑ Báo câu hỏi sai");
  assert.equal(await ev("document.querySelector('.lt-duoi .lt-phu').textContent"), "Đã báo, cảm ơn");
  for (let q = dau; q; q = await hienTai()) {
    assert.ok(ds.length <= 15, "Hàng đợi chỉ thêm một câu");
    if (!tong) tong = await ev("document.querySelector('.lt-tien').max");
    const thu = ds.length;
    ds.push(q.id);
    cacLoai.add(q.loai);
    assert.equal(await ev(`(() => {
      const giua = document.querySelector(".lt-giua"), duoi = document.querySelector(".lt-duoi");
      return giua.scrollWidth <= giua.clientWidth && giua.getBoundingClientRect().bottom <= duoi.getBoundingClientRect().top
        && [...giua.querySelectorAll(".lt-lua")].every(b => b.offsetHeight >= 48);
    })()`), true, q.id);
    if (q.loai === "ghep_cap") {
      await chup("02-ghep-cap");
      await bam(".lt-cap > :first-child button", q.cap[0][0]);
      await bam(".lt-cap > :last-child button", q.cap[1][1]);
      for (const [en, vi] of q.cap) {
        await bam(".lt-cap > :first-child button", en);
        await bam(".lt-cap > :last-child button", vi);
      }
    } else if (q.loai === "noi_theo") {
      await bam(".lt-giua button", "Không nói được lúc này");
    } else {
      if (q.loai === "xep_cau") {
        const tu = q.dung.split(/\s+/);
        await bam(".lt-kho button", tu[0]);
        await bam(".lt-tra-loi button", tu[0]);
        for (const t of tu) await bam(".lt-kho button", t);
      } else if (q.loai === "nghe_go") {
        await chay((a) => {
          const o = document.querySelector(".lt-go");
          o.value = a;
          o.dispatchEvent(new Event("input", { bubbles: true }));
        }, q.dung);
      } else {
        if (q.loai === "nghe_chon") {
          assert.equal(await chay((c) => !document.querySelector(".lt-de") &&
            [...document.querySelectorAll(".lt-giua button:not(.lt-lua)")].every((b) => !b.textContent.includes(c)), q.doc), true);
        }
        await bam(".lt-lua", thu === 0 ? q.chon.find((c) => c !== q.dung) : q.dung);
      }
      if (thu === 0) await enter();
      else await bam(".lt-duoi .chinh", "Kiểm tra");
    }
    const nhan = await ev("document.querySelector('.lt-duoi strong').textContent");
    assert.equal(nhan, thu === 0 ? "Chưa đúng" : q.loai === "noi_theo" ? "Đã bỏ qua câu nói" : "Đúng rồi!", q.id);
    if (thu === 0) {
      assert.equal(await ev("document.querySelector('.lt-tien').value"), 0);
      await enter();
    } else {
      if (thu === tong) {
        assert.equal(q.id, dau.id);
        assert.equal(await ev("document.querySelector('.lt-lam-lai').textContent"), "Làm lại câu sai");
      }
      await bam(".lt-duoi .chinh", "Tiếp tục");
    }
  }
  assert.equal(cacLoai.size, 8);
  assert.equal(ds.length, tong + 1);
  assert.equal(await ev("document.querySelector('.lt h1').textContent"), "Xong phần!");
  assert.match(await ev("document.querySelector('.lt-ket-qua').textContent"), new RegExp(`^${tong - 1}/${tong} câu đúng`));
  await chup("03-xong-phan");
  await bam(".lt-duoi .chinh", "Tiếp tục bài học");
  const td = await ev("JSON.parse(localStorage.getItem('tanl_tien_do')).luyen['1-1']");
  assert.deepEqual({ tot: td.tot, tong: td.tong, lan: td.lan }, { tot: tong - 1, tong, lan: 1 });
  assert.deepEqual(await ev("JSON.parse(localStorage.getItem('tanl_bao_loi'))"), [dau.id]);
  assert.match(await ev("document.getElementById('luyen').textContent"), /Luyện tập phần 1.*✓/);
  await bam("#sau");
  assert.match(await ev("document.getElementById('luyen').textContent"), /Luyện tập phần 2/);
  await bam("#veDs");
  assert.equal(await ev("document.querySelector('.the[data-so=\"1\"] .so-phan').textContent"), "1/4 phần");
  assert.deepEqual(loiTrang, []);
  console.log("Đạt luồng luyện tập đủ 8 kiểu câu trên " + (mobile ? "điện thoại." : "máy tính."));
} finally {
  ws?.close();
  if (proc.pid && proc.exitCode === null) spawnSync("taskkill", ["/PID", String(proc.pid), "/T", "/F"], { stdio: "ignore" });
  try {
    const daTao = fs.realpathSync(hoSo);
    if (path.dirname(daTao) === fs.realpathSync(os.tmpdir()) && path.basename(daTao).startsWith("luyen-tap-e2e-")) {
      fs.rmSync(daTao, { recursive: true, force: true });
    }
  } catch { /* Chrome có thể còn giữ tệp */ }
}
