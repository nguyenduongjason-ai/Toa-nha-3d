// Thử trong Chrome thật (không hiện cửa sổ): đăng nhập xu, đi tới quầy ở tầng 8, bấm E, mua hàng.
// Cần: hệ điểm cổng 8300 (SERVICE_KEY, ADMIN_TOKEN=admin-token-test, dữ liệu MỚI) và tòa nhà cổng 8790 (xem diem-e2e.mjs).
// Chạy: node test/cho-3d-e2e.mjs [ảnh.png]
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";

const HE = "http://127.0.0.1:8300", TN = "http://127.0.0.1:8790", shot = process.argv[2];
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
assert.ok(chrome, "Không tìm thấy Chrome hoặc Edge");
const post = async (p, b, cookie = "") => { const r = await fetch(HE + p, { method: "POST", headers: { "content-type": "application/json", Cookie: cookie }, body: JSON.stringify(b) }); return { j: await r.json(), c: (r.headers.get("set-cookie") || "").split(";")[0] }; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// dữ liệu: người mua có 100 xu, người bán có gian G05 bán "Rau muống" 20 xu
await post("/api/setup", { code: "admin-token-test", password: "matkhau-admin-1" });
const ad = (await post("/api/login", { password: "matkhau-admin-1" })).c;
const mk = async (name, role, mat) => {
  const code = (await post("/api/member", { name, role }, ad)).j.code;
  const tmp = (await post("/api/act/member_password", { code }, ad)).j.password;
  const c = (await post("/api/m/login", { code, password: tmp })).c;
  await post("/api/m/password", { old: tmp, new: mat }, c);
  return { code, c };
};
const mua = await mk("Khách", "ctv", "matkhau-khach-1"), ban = await mk("Cô Lan", "seller", "matkhau-ban-3");
await post("/api/act/mint", { member: mua.code, amount: 100, reason: "Đơn hàng thật số 1" }, ad);
await post("/api/m/khu/claim", { unit: "Đường Hồ Xanh|1" }, ban.c);
await post("/api/m/khu/stall", { slot: "G05", shop: "Rau cô Lan", products: "rau" }, ban.c);
await post("/api/m/khu/product", { name: "Rau muống", price: 20 }, ban.c);

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cho3d-")), port = 9334;
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--user-data-dir=" + dir, "--window-size=1280,720", "--remote-debugging-port=" + port, "about:blank"], { stdio: "ignore" });
const dung = () => { try { spawnSync("taskkill", ["/PID", String(proc.pid), "/T", "/F"], { stdio: "ignore" }); } catch (e) {} try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} };

async function main() {
  let pages;
  for (let i = 0; i < 50; i++) { try { pages = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json(); if (pages.length) break; } catch (e) {} await sleep(300); }
  assert.ok(pages && pages.length, "Chrome không mở được cổng điều khiển");
  const ws = new WebSocket(pages.find((p) => p.type === "page").webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map(), loi = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { const p = pend.get(d.id); pend.delete(d.id); d.error ? p.rej(new Error(JSON.stringify(d.error))) : p.res(d.result); } else if (d.method === "Runtime.exceptionThrown") loi.push(d.params.exceptionDetails.exception ? d.params.exceptionDetails.exception.description : d.params.exceptionDetails.text); };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error("Lỗi trong trang: " + JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
  const waitFor = async (expr, mo, ms = 60000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { const v = await ev(expr); if (v) return v; } catch (e) {} await sleep(250); } throw new Error("Hết giờ chờ: " + mo); };
  const buoc = (s) => console.log("  - " + s);

  await send("Page.enable"); await send("Runtime.enable");
  await send("Page.navigate", { url: TN + "/?floor=8&q=low" });
  console.log("1. Chưa đăng nhập, đứng cạnh quầy 1");
  await waitFor("typeof player!=='undefined' && player.floor===7 && document.getElementById('diemBox').style.display==='block'", "tầng 8 và ô xu hiện");
  await ev("player.pos.set(-8,0,-1.2)");
  await waitFor("/đăng nhập xu/.test(document.getElementById('choHint').textContent)", "gợi ý đăng nhập");
  buoc(await ev("document.getElementById('choHint').textContent"));

  console.log("2. Đăng nhập xu bằng giao diện");
  await ev("document.getElementById('diemBtn').click()");
  await ev(`document.getElementById('diemMa').value=${JSON.stringify(mua.code)};document.getElementById('diemMk').value='matkhau-khach-1';document.getElementById('diemVao').click()`);
  await waitFor("/100 xu/.test(document.getElementById('diemTt').textContent)", "hiện số dư 100 xu");
  buoc(await ev("document.getElementById('diemTt').textContent"));

  console.log("3. Quầy 1 hiện đúng gian, bấm E mở đúng hàng");
  await ev("player.pos.set(-8,0,-3)"); await sleep(300); await ev("player.pos.set(-8,0,-1.2)");
  await waitFor("/Rau cô Lan/.test(document.getElementById('choHint').textContent)", "gợi ý có tên gian");
  buoc(await ev("document.getElementById('choHint').textContent"));
  await ev("dispatchEvent(new KeyboardEvent('keydown',{key:'e'}))");
  await waitFor("document.getElementById('choDlg').style.display==='flex' && /Rau muống/.test(document.getElementById('choDs').textContent)", "bảng chợ mở với Rau muống");
  assert.ok(await ev("document.getElementById('choDs').querySelectorAll('button').length===1"), "chỉ có 1 nút Mua của gian này");

  console.log("4. Mua 1 rau (20 xu)");
  await ev("window.confirm=()=>true;document.querySelector('#choDs button').click()");
  await waitFor("/Số dư của bạn: 80 xu/.test(document.getElementById('choSo').textContent)", "còn 80 xu");
  await waitFor("/Rau muống ×1 = 20 xu · đang giữ xu/.test(document.getElementById('choDon').textContent)", "đơn đang giữ");
  buoc(await ev("document.getElementById('choDon').textContent"));
  if (shot) { const s = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(shot, Buffer.from(s.data, "base64")); buoc("đã lưu ảnh " + shot); }

  console.log("5. Xác nhận đã nhận hàng, người bán nhận xu");
  await ev("document.querySelector('#choDon button').click()");
  await waitFor("/đã nhận hàng/.test(document.getElementById('choDon').textContent)", "đơn hoàn tất");
  const bal = (await (await fetch(HE + "/api/m/me", { headers: { Cookie: ban.c } })).json()).balance;
  assert.equal(bal, 20, "người bán phải nhận 20 xu");

  console.log("6. Đóng bảng, đi xa quầy thì gợi ý biến mất");
  await ev("document.getElementById('choDong').click(); player.pos.set(0,0,12)");
  await waitFor("document.getElementById('choHint').style.display==='none'", "ẩn gợi ý");

  assert.deepEqual(loi, [], "Trang có lỗi JavaScript: " + loi.join(" | "));
  console.log("\nTẤT CẢ ĐẠT. Không có lỗi JavaScript trong trang.");
  ws.close();
}
let ma = 0;
try { await main(); } catch (e) { console.error("\nTHẤT BẠI:", e.message); ma = 1; }
dung();
process.exit(ma);
