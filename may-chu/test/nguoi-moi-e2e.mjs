// Trang quản trị "Sổ ai mời ai" (public/quan-tri-nguoi-moi.html) trong Chrome thật, với MÃ MÁY CHỦ THẬT (src/cay-moi.js)
// chạy trên máy chủ thử có kho nhớ giả. Không cần npm run dev, không đụng dữ liệu thật.
// Chạy: node test/nguoi-moi-e2e.mjs [thư-mục-ảnh]
import http from "node:http";
import { spawn } from "node:child_process";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
import { fileURLToPath } from "node:url";
import { CayMoi, xuLyQuanTriCayMoi, ghiKhiDangKy } from "../src/cay-moi.js";

const shotDir = process.argv[2], PORT = 8797, cdp = 9353, KHOA = "quan-tri-thu-1234567";
const goc = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public");
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? "OK   " : "LỖI ") + m); if (!c) fails++; };

// ---- máy chủ thử ----
const m = new Map();
const storage = {
  get: async (k) => (Array.isArray(k) ? new Map(k.filter((x) => m.has(x)).map((x) => [x, structuredClone(m.get(x))])) : structuredClone(m.get(k))),
  put: async (k, v) => { m.set(k, structuredClone(v)); }, delete: async (k) => m.delete(k),
  list: async ({ prefix = "", limit = Infinity, startAfter = "", reverse = false } = {}) => {
    let ks = [...m.keys()].filter((k) => k.startsWith(prefix) && (!startAfter || k > startAfter)).sort();
    if (reverse) ks.reverse();
    return new Map(ks.slice(0, limit).map((k) => [k, structuredClone(m.get(k))]));
  },
};
const doi = new CayMoi({ storage }, {});
const env = { QUAN_TRI_KEY: KHOA, CAY_MOI: { idFromName: () => "cay", get: () => ({ fetch: (u, init) => doi.fetch(new Request(u, init)) }) } };
for (const [t, c, ten] of [["duong.nguyen", null, "Dương"], ["lan.anh", "duong.nguyen", "Lan Anh"], ["minh.tuan", "duong.nguyen", "Minh Tuấn"],
  ["hoa.le", "lan.anh", "Hoa"], ["khang", "hoa.le", "Khang"], ["thu.ha", "hoa.le", "Thu Hà"], ["bao.ngoc", "khang", "Bảo Ngọc"], ["quoc.viet", "minh.tuan", "Quốc Việt"]]) {
  await ghiKhiDangKy(env, t, ten, c);
}
const may = http.createServer(async (rq, rs) => {
  const u = new URL(rq.url, "http://" + rq.headers.host);
  if (u.pathname === "/api/quan-tri/nguoi-moi") {
    const chunks = []; for await (const c of rq) chunks.push(c);
    const r = await xuLyQuanTriCayMoi(new Request(u, { method: rq.method, headers: rq.headers, body: rq.method === "POST" ? Buffer.concat(chunks) : undefined }), env, u);
    rs.writeHead(r.status, Object.fromEntries(r.headers)); return rs.end(await r.text());
  }
  const f = path.join(goc, path.normalize(u.pathname));
  if (!f.startsWith(goc) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rs.writeHead(404); return rs.end("404"); }
  rs.writeHead(200, { "content-type": "text/html; charset=utf-8" }); rs.end(fs.readFileSync(f));
});
await new Promise((r) => may.listen(PORT, "127.0.0.1", r));

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nm-e2e-"));
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--user-data-dir=" + dir, "--remote-debugging-port=" + cdp, "about:blank"], { stdio: "ignore" });
try {
  for (let i = 0; i < 50; i++) { try { const l = await (await fetch("http://127.0.0.1:" + cdp + "/json/list")).json(); if (l.length) break; } catch {} await sleep(200); }
  const t = await (await fetch("http://127.0.0.1:" + cdp + "/json/new?about:blank", { method: "PUT" })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const w = new Map(), loi = [];
  ws.onmessage = (e) => { const x = JSON.parse(e.data); if (x.id && w.has(x.id)) { w.get(x.id)(x); w.delete(x.id); } if (x.method === "Runtime.exceptionThrown") loi.push(x.params.exceptionDetails.exception?.description || x.params.exceptionDetails.text); };
  const call = (method, params = {}) => new Promise((r) => { const i = ++id; w.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await call("Runtime.enable"); await call("Page.enable");
  await call("Emulation.setDeviceMetricsOverride", { width: 420, height: 1100, deviceScaleFactor: 1, mobile: true });
  const ev = async (e) => (await call("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true })).result?.result?.value;
  const until = async (e, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await ev(e)) return true; } catch {} await sleep(150); } return false; };
  const shot = async (ten) => { if (!shotDir) return; fs.mkdirSync(shotDir, { recursive: true }); const r = await call("Page.captureScreenshot", { format: "png", captureBeyondViewport: true }); fs.writeFileSync(path.join(shotDir, ten), Buffer.from(r.result.data, "base64")); };
  const dien = (i, v) => ev(`document.getElementById(${JSON.stringify(i)}).value=${JSON.stringify(v)}`);
  const bam = (i) => ev(`document.getElementById(${JSON.stringify(i)}).click()`);

  await call("Page.navigate", { url: `http://127.0.0.1:${PORT}/quan-tri-nguoi-moi.html` }); await sleep(500);
  await dien("khoa", "sai-khoa-xxxxxxxxxxx"); await dien("ten", "hoa.le"); await bam("xem");
  ok(await until(`document.querySelector('#bao .loi')?.textContent.includes('Khóa quản trị không đúng')`), "sai khóa thì báo lỗi");

  await dien("khoa", KHOA); await bam("xem");
  ok(await until(`document.body.innerText.includes('Tuyến trên (2 tầng)')`), "hoa.le: tuyến trên 2 tầng");
  ok(await ev(`document.querySelector('.chuoi').innerText.replace(/\\s+/g,' ').includes('duong.nguyen → lan.anh → hoa.le')`), "chuỗi tuyến trên đúng thứ tự");
  ok(await ev(`document.body.innerText.includes('Tuyến dưới: 3 người')`), "tuyến dưới 3 người");
  ok(await ev(`[...document.querySelectorAll('ul.cay li')].length === 3`), "cây chi tiết có 3 người");
  await shot("1-hoa-le.png");

  await ev(`[...document.querySelectorAll('a.nguoi')].find(a=>a.dataset.t==='duong.nguyen').click()`);
  ok(await until(`document.body.innerText.includes('Người gốc (không ai mời)') && document.body.innerText.includes('Tuyến dưới: 7 người')`), "bấm tên để đi lên người gốc: 7 người bên dưới");
  await shot("2-goc.png");

  // sửa người mời: chuyển nhánh hoa.le sang minh.tuan
  await dien("ten", "hoa.le"); await bam("xem");
  await until(`document.getElementById('cha-moi')?.value==='lan.anh'`);
  await dien("cha-moi", "minh.tuan"); await dien("ly-do", "nhập nhầm"); await bam("sua");
  ok(await until(`document.querySelector('.chuoi')?.innerText.replace(/\\s+/g,' ').includes('duong.nguyen → minh.tuan → hoa.le')`), "sửa người mời: cả nhánh đi theo");
  await dien("cha-moi", "bao.ngoc"); await bam("sua");
  ok(await until(`document.querySelector('#bao .loi')?.textContent.includes('Không thể chọn')`), "chặn vòng (chọn người do mình mời)");

  await bam("nhatky");
  ok(await until(`document.body.innerText.includes('nhập nhầm')`), "nhật ký có lần sửa");
  await shot("3-nhat-ky.png");
  ok(loi.length === 0, "không có lỗi JavaScript" + (loi.length ? ": " + loi.join(" | ") : ""));
  ws.close();
} finally {
  proc.kill(); may.close();
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch {}
}
console.log(fails ? `\n${fails} LỖI` : "\nTẤT CẢ ĐẠT");
process.exit(fails ? 1 : 0);
