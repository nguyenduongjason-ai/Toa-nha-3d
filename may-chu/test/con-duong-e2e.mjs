// Mở máy chủ tĩnh ở public, rồi chạy node test/con-duong-e2e.mjs (PORT, DT=1, ANH tùy chọn).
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
const anh = process.env.ANH;
const hoSo = fs.mkdtempSync(path.join(os.tmpdir(), "con-duong-e2e-"));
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
  throw new Error("Hết thời gian chờ Chrome hoặc con đường học", { cause: loiCDP });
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
  const datManHinh = (dt) => send("Emulation.setDeviceMetricsOverride", {
    width: dt ? 360 : 1100, height: dt ? 800 : 850, deviceScaleFactor: dt ? 2 : 1, mobile: dt
  });
  await datManHinh(mobile);
  const url = base + "/tieng-anh-nguoi-lon.html";
  const hop = '[data-qua="b1"]';
  const boSuuTap = () => ev('document.querySelector("#boSuuTap")?.textContent');
  const khongTran = () => ev("document.documentElement.scrollWidth <= document.documentElement.clientWidth");
  const choTrang = () => cho(() => boSuuTap());

  const trangDau = await send("Page.navigate", { url });
  assert.ok(!trangDau.errorText, trangDau.errorText);
  await choTrang();
  await bam(hop);
  assert.equal(await ev('document.querySelector(\'[data-qua="b1"]\').nextElementSibling.textContent'),
    "Xong 4 vòng của bài để mở hộp quà");
  await bam('[data-qua="p1"]');
  assert.equal(await ev('document.querySelector(\'[data-qua="p1"]\').nextElementSibling.textContent'),
    "Qua kiểm tra cuối phần để mở hộp lớn");
  await chay(() => localStorage.setItem("tanl_tien_do", JSON.stringify({
    luyen: Object.fromEntries([1, 2, 3, 4].map((vong) => ["1-" + vong, { tot: 10, tong: 10, lan: 1, gan: 1 }]))
  })));
  const taiLai = async (trangThai) => {
    const lanTaiCu = await ev("performance.timeOrigin");
    await send("Page.reload");
    await cho(() => chay((sel, lop, lanCu) => performance.timeOrigin !== lanCu &&
      document.querySelector(sel)?.classList.contains(lop), hop, trangThai, lanTaiCu));
  };
  await taiLai("san-sang");
  assert.match(await boSuuTap(), /0\/72$/);
  assert.equal(await chay((sel) => getComputedStyle(document.querySelector(sel)).animationName, hop), "lac-qua");
  await chay(() => document.querySelector(".duong-phan").scrollIntoView());
  await chup("con-duong");
  await bam(hop);
  assert.equal(await ev('document.querySelectorAll("#hopQua[open] .duong-hinh-dan .en").length'), 1);
  assert.match(await ev('document.querySelector("#hopQua").textContent'), /Quà để sưu tập, không đổi ra xu\./);
  const tu = await ev('document.querySelector("#hopQua .en").dataset.c');
  assert.ok(tu);
  await bam("#hopQua button[autofocus]", "Tuyệt!");
  await cho(() => chay((sel) => document.activeElement.matches(sel), hop));
  assert.match(await boSuuTap(), /1\/72$/);

  await datManHinh(true);
  assert.ok(await khongTran(), "Con đường tràn ngang ở 360 px");
  assert.ok(await ev(`[...document.querySelectorAll(".duong-nut,.duong-qua,#boSuuTap")]
    .every(b => b.offsetWidth >= 44 && b.offsetHeight >= 44)`));
  await bam("#boSuuTap");
  assert.equal(await ev('document.querySelectorAll("#hopQua[open] .chua-co").length'), 71);
  assert.equal(await ev('document.querySelector("#hopQua[open] .en").dataset.c'), tu);
  assert.ok(await khongTran(), "Bộ sưu tập tràn ngang ở 360 px");
  assert.ok(await ev('document.querySelector("#hopQua").scrollWidth <= document.querySelector("#hopQua").clientWidth'));
  await bam("#hopQua button[autofocus]", "Đóng");

  await taiLai("da-mo");
  assert.match(await boSuuTap(), /1\/72$/);
  await bam(hop);
  assert.equal(await ev('document.querySelector("#hopQua[open] .en").dataset.c'), tu);
  await bam("#hopQua button[autofocus]", "Tuyệt!");
  assert.ok(await khongTran());
  assert.deepEqual(loiTrang, []);
  console.log("Đạt luồng mở hộp, bộ sưu tập, lưu qua tải lại và bố cục 360 px.");

} finally {
  ws?.close();
  if (proc.pid && proc.exitCode === null) spawnSync("taskkill", ["/PID", String(proc.pid), "/T", "/F"], { stdio: "ignore" });
  try {
    const daTao = fs.realpathSync(hoSo);
    if (path.dirname(daTao) === fs.realpathSync(os.tmpdir()) && path.basename(daTao).startsWith("con-duong-e2e-")) {
      fs.rmSync(daTao, { recursive: true, force: true });
    }
  } catch { /* Chrome có thể còn giữ tệp */ }
}
