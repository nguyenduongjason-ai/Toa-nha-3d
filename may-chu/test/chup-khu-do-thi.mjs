// Chụp ảnh khu đô thị 3D bằng Chrome không cửa sổ.
// Chạy: node test/chup-khu-do-thi.mjs "<tham-số-địa-chỉ>" ảnh.png [chờ-khung-hình] [rộng] [cao]
// Ví dụ: node test/chup-khu-do-thi.mjs "view=1&zone=amway" a.png
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
const pub = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "khu-do-thi.html");
const query = process.argv[2] || "", out = process.argv[3] || "chup.png", wait = +(process.argv[4] || 12), W = +(process.argv[5] || 1280), H = +(process.argv[6] || 720);
const url = pathToFileURL(pub).href + "?q=low&nohelp=1&" + query, port = 9622;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kdt-shot-"));
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist", "--allow-file-access-from-files", "--user-data-dir=" + dir, "--window-size=" + W + "," + H, "--remote-debugging-port=" + port, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function dung() { try { spawnSync("taskkill", ["/PID", String(proc.pid), "/T", "/F"], { stdio: "ignore" }); } catch (e) {} try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} }
try {
  let pages; for (let i = 0; i < 60; i++) { try { pages = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json(); if (pages.length) break; } catch (e) {} await sleep(300); }
  const ws = new WebSocket(pages.find((p) => p.type === "page").webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map(), loi = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data);
    if (d.id && pend.has(d.id)) { const p = pend.get(d.id); pend.delete(d.id); d.error ? p.rej(new Error(JSON.stringify(d.error))) : p.res(d.result); }
    else if (d.method === "Runtime.exceptionThrown") loi.push(d.params.exceptionDetails.exception ? d.params.exceptionDetails.exception.description : d.params.exceptionDetails.text);
    else if (d.method === "Runtime.consoleAPICalled" && d.params.type === "error") loi.push(d.params.args.map((a) => a.value || a.description || "").join(" ")); };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => (await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true, userGesture: true })).result.value;
  await send("Page.enable"); await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url });
  for (let i = 0; i < 240; i++) { try { if (await ev("window.KDT_APP && KDT_APP.ready && KDT_APP.frames>=3")) break; } catch (e) {} await sleep(250); }
  let evOut; if (process.env.EVAL) evOut = await ev(process.env.EVAL);
  const f0 = await ev("KDT_APP.frames"); for (let i = 0; i < 240; i++) { if ((await ev("KDT_APP.frames")) >= f0 + wait) break; await sleep(250); }
  if (process.env.EVAL2) { evOut = await ev(process.env.EVAL2); const f1 = await ev("KDT_APP.frames"); for (let i = 0; i < 240; i++) { if ((await ev("KDT_APP.frames")) >= f1 + 6) break; await sleep(250); } }
  if (process.env.EVAL) console.log("EVAL:", JSON.stringify(evOut));
  const shot = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(out, Buffer.from(shot.data, "base64"));
  console.log("Đã lưu " + out + (loi.length ? "\nLỖI TRONG TRANG:\n" + loi.join("\n") : "\n(không có lỗi trong trang)"));
} finally { dung(); }
process.exit(0);
