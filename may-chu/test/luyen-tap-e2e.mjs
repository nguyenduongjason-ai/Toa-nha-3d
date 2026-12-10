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
  const url = base + "/tieng-anh-nguoi-lon.html";
  const hienTai = () => ev("window.LuyenTap?.hienTai()");
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  const moDuong = async (canMo) => {
    const r = await send("Page.navigate", { url: url + "?e2e=" + canMo });
    assert.ok(!r.errorText, r.errorText);
    await cho(() => chay((id) => document.querySelector(".duong-nut.tiep")?.id === id, canMo));
  };
  await moDuong("vong-1-1");
  assert.deepEqual(await ev("[...document.querySelectorAll('.duong-nut:not(.khoa)')].map(b => b.id)"), ["vong-1-1"]);
  assert.equal(await ev("document.documentElement.scrollWidth <= innerWidth"), true);
  assert.equal(await ev("[...document.querySelectorAll('.duong-nut')].every(b => b.offsetWidth >= 56 && b.offsetHeight >= 56)"), true);
  await chay(() => document.querySelector(".duong-phan").scrollIntoView());
  await chup("00a-con-duong-moi");
  await bam("#vong-1-2");
  assert.match(await ev("document.querySelector('#nhac-1').textContent"), /Làm xong vòng trước/);
  await bam("#vong-1-1");
  await bam("#luyen");
  await cho(hienTai);
  await bam(".lt-tren button");
  assert.equal(await ev("document.activeElement.id"), "vong-1-1");
  await ev(`localStorage.setItem("tanl_tien_do", JSON.stringify({
    luyen: Object.fromEntries(Array.from({ length: 16 }, (_, i) =>
      [Math.floor(i / 4) + 1 + "-" + (i % 4 + 1), { tot: 10, tong: 10, lan: 1, gan: 1 }]))
  }))`);
  await moDuong("vong-k1");
  assert.equal(await ev("document.querySelector('.duong-nut.tiep').id"), "vong-k1");
  assert.equal(await ev("document.querySelector('#hocTiep').textContent"), "Kiểm tra cuối phần 1");
  await bam("#nhay-2");
  let soCauNhay = 0;
  for (let q = await cho(hienTai); q; q = await hienTai()) {
    assert.ok(++soCauNhay <= 20, "Đề nhảy cóc chỉ có 20 câu");
    if (q.loai === "ghep_cap") {
      for (const [en, vi] of q.cap) {
        await bam(".lt-cap > :first-child button", en);
        await bam(".lt-cap > :last-child button", vi);
      }
    } else {
      if (q.loai === "xep_cau") {
        for (const tu of q.dung.split(/\s+/)) await bam(".lt-kho button", tu);
      } else if (q.loai === "nghe_go") {
        await chay((a) => {
          const o = document.querySelector(".lt-go");
          o.value = a;
          o.dispatchEvent(new Event("input", { bubbles: true }));
        }, q.dung);
      } else await bam(".lt-lua", q.dung);
      await bam(".lt-duoi .chinh", "Kiểm tra");
    }
    assert.equal(await ev("document.querySelector('.lt-duoi strong').textContent"), "Đúng rồi!", q.id);
    await bam(".lt-duoi .chinh", "Tiếp tục");
  }
  assert.equal(soCauNhay, 20);
  await bam(".lt-duoi .chinh", "Về con đường");
  assert.equal(await ev("TANL.tienDo().mo_phan"), 2);
  assert.equal(await ev("JSON.parse(localStorage.getItem('tanl_tien_do')).mo_phan"), 2);
  assert.equal(await ev("document.querySelector('.duong-nut.tiep').id"), "vong-5-1");
  assert.match(await ev("document.querySelector('#duongKetQua').textContent"), /20\/20.*Đã mở Phần 2!/);
  assert.equal(await ev("Number(document.querySelector('#diemHomNay').textContent)"), soCauNhay + 5);
  assert.match(await ev("document.querySelector('#duongDiem').textContent"), /Đạt mục tiêu hôm nay! Chuỗi: 1 ngày/);
  assert.equal(await ev("document.documentElement.scrollWidth <= innerWidth"), true);
  await chup("00b-sau-nhay-coc");
  await ev("localStorage.removeItem('tanl_tien_do')");
  console.log("Đạt luồng con đường bài học và bố cục 390 px.");

  const mobile = process.env.DT === "1";
  await send("Emulation.setDeviceMetricsOverride", { width: mobile ? 390 : 1100,
    height: mobile ? 844 : 800, deviceScaleFactor: mobile ? 2 : 1, mobile });
  const lichBaiHoc = { "1-1-mau": { m: 2, h: "2099-01-01", t: 1 } };
  await chay((on) => localStorage.setItem("tanl_tien_do", JSON.stringify({ on })), lichBaiHoc);
  await moDuong("vong-1-1");
  await cho(() => ev("document.querySelector('#khoTuThuoc')?.textContent.includes(' / ')"));
  await bam('[data-moi="5"]');
  assert.match(await ev("document.querySelector('#khoTuHomNay').textContent"), /còn 5 từ mới/);
  await bam("#khoTu");
  await cho(() => ev("document.querySelector('#khoTuMoi')?.textContent === 'Từ mới hôm nay'"));
  assert.equal(await ev("document.querySelectorAll('.kho-tu-tu').length"), 5);
  assert.match(await ev("document.querySelector('.kho-tu .nguon').textContent"), /New General Service List|NGSL/i);
  const khoVuaManHinh = () => ev(`document.documentElement.scrollWidth <= innerWidth &&
    [...document.querySelectorAll('.kho-tu button')].every(b => b.offsetHeight >= 44)`);
  assert.equal(await khoVuaManHinh(), true);
  await chup("kho-tu-tu-moi");
  await bam("#batDauKho");
  let soCauKho = 0;
  for (let q = await cho(hienTai); q; q = await hienTai()) {
    assert.ok(++soCauKho <= 11);
    if (q.loai === "ghep_cap") {
      for (const [en, vi] of q.cap) {
        await bam(".lt-cap > :first-child button", en);
        await bam(".lt-cap > :last-child button", vi);
      }
    } else {
      await bam(".lt-lua", q.dung);
      await bam(".lt-duoi .chinh", "Kiểm tra");
    }
    assert.equal(await ev("document.querySelector('.lt-duoi strong').textContent"), "Đúng rồi!", q.id);
    await bam(".lt-duoi .chinh", "Tiếp tục");
  }
  await bam(".lt-duoi .chinh", "Về con đường");
  const kiemKhoTu = async () => {
    await cho(() => ev("document.querySelector('#khoTuThuoc')?.textContent.includes(' / ')"));
    assert.match(await ev("document.querySelector('#khoTuThuoc').textContent"), /^Đã thuộc 0 \/ \d+ từ$/);
    assert.equal(await ev("document.querySelector('#khoTuSoLieu .nho').textContent"), "Đã học 5 từ");
    assert.match(await ev("document.querySelector('#khoTuHomNay').textContent"), /còn 0 từ mới · 0 từ cần ôn/);
    assert.equal(await ev("document.querySelector('[data-moi=\"5\"]').getAttribute('aria-pressed')"), "true");
    assert.deepEqual(await ev("JSON.parse(localStorage.getItem('tanl_tien_do')).on"), lichBaiHoc);
    assert.equal(await ev("Number(document.querySelector('#diemHomNay').textContent)"), soCauKho + 5);
    assert.equal(await khoVuaManHinh(), true);
  };
  await kiemKhoTu();
  await chay(() => document.querySelector(".kho-tu").scrollIntoView({ block: "center" }));
  await chup("kho-tu-con-duong");
  await moDuong("vong-1-1");
  await kiemKhoTu();
  await bam("#khoTu");
  await cho(() => ev("document.querySelector('#khoTuThongBao')?.textContent === 'Hôm nay đã học xong Kho từ. Mai quay lại nhé!'"));
  await ev("localStorage.removeItem('tanl_tien_do')");
  const dieuHuong = await send("Page.navigate", { url: url + "?bai=1&luyen=1" });
  assert.ok(!dieuHuong.errorText, dieuHuong.errorText);
  const dau = await cho(hienTai);
  const cacLoai = new Set();
  const ds = [];
  const maOn = new Set();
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
    if (q.loai !== "noi_theo") maOn.add(q.id);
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
  // Câu nói theo được bỏ qua (không có micro) nên không tính đúng; câu sai ở lần đầu được làm lại đúng.
  const soNoi = tong - maOn.size;
  assert.match(await ev("document.querySelector('.lt-ket-qua').textContent"), new RegExp(`^${tong - soNoi}/${tong} câu đúng`));
  await chup("03-xong-phan");
  await bam(".lt-duoi .chinh", "Tiếp tục bài học");
  const td = await ev("JSON.parse(localStorage.getItem('tanl_tien_do')).luyen['1-1']");
  assert.deepEqual({ tot: td.tot, tong: td.tong, lan: td.lan }, { tot: tong - soNoi, tong, lan: 1 });
  assert.deepEqual(await ev("JSON.parse(localStorage.getItem('tanl_bao_loi'))"), [dau.id]);
  assert.match(await ev("document.getElementById('luyen').textContent"), /Luyện tập phần 1.*✓/);
  await bam("#sau");
  assert.match(await ev("document.getElementById('luyen').textContent"), /Luyện tập phần 2/);
  await bam("#veDs");
  assert.equal(await ev("document.querySelector('.the[data-so=\"1\"] .so-phan').textContent"), "1/4 phần");
  assert.equal(await ev("Number(document.querySelector('#diemHomNay').textContent)"), td.tot + 5);
  assert.match(await ev("document.querySelector('#duongDiem').textContent"), new RegExp("^\\+" + (td.tot + 5) + " điểm hôm nay"));
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await chay((ids) => {
    const key = "tanl_tien_do", td = JSON.parse(localStorage.getItem(key));
    td.on = Object.fromEntries(ids.map((id) => [id, { m: 0, h: "2000-01-01", t: 1 }]));
    localStorage.setItem(key, JSON.stringify(td));
  }, [...maOn].slice(0, 2));
  await moDuong("vong-1-2");
  await cho(() => ev("document.querySelector('#xepHangTuan')?.textContent.includes('chưa mở ở máy chủ này')"));
  assert.equal(await ev("document.querySelector('#onTap').textContent"), "🔁 Ôn tập hôm nay (2 câu)");
  assert.equal(await ev("document.documentElement.scrollWidth <= innerWidth"), true);
  await bam("#onTap");
  assert.ok(maOn.has((await cho(hienTai)).id));
  assert.equal(await ev("document.querySelector('.lt-tien').max"), 2);
  assert.equal(await ev("document.documentElement.scrollWidth <= innerWidth"), true);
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
