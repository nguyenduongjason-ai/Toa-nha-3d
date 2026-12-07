// Mở 1 trang bằng Chrome không cửa sổ, báo lỗi console/shader và đếm lần vẽ + tam giác mỗi khung.
// Chạy: node quet-trang.mjs "<url>" ảnh.png [chờ-giây] [cổng-debug]
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const url = process.argv[2], out = process.argv[3], wait = +(process.argv[4] || 15), port = +(process.argv[5] || 9731);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kt-quet-"));
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist", "--user-data-dir=" + dir, "--window-size=1100,650", "--remote-debugging-port=" + port, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function dung() { try { spawnSync("taskkill", ["/PID", String(proc.pid), "/T", "/F"], { stdio: "ignore" }); } catch (e) {} try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} }
const INJ = `(function(){var S=window.__kt={calls:0,tris:0,frames:0,shaderErr:[]};
function wrap(P){if(!P)return;var dA=P.drawArrays,dE=P.drawElements;
P.drawArrays=function(m,f,c){S.calls++;S.tris+=(m==4?c/3:0);return dA.apply(this,arguments)};
P.drawElements=function(m,c){S.calls++;S.tris+=(m==4?c/3:0);return dE.apply(this,arguments)};
var gA=P.drawArraysInstanced,gE=P.drawElementsInstanced;
if(gA)P.drawArraysInstanced=function(m,f,c,n){S.calls++;S.tris+=(m==4?c/3*n:0);return gA.apply(this,arguments)};
if(gE)P.drawElementsInstanced=function(m,c,t,o,n){S.calls++;S.tris+=(m==4?c/3*n:0);return gE.apply(this,arguments)};
var li=P.linkProgram;P.linkProgram=function(p){var r=li.apply(this,arguments);if(!this.getProgramParameter(p,this.LINK_STATUS))S.shaderErr.push('LINK '+this.getProgramInfoLog(p));return r};
var cs=P.compileShader;P.compileShader=function(s){var r=cs.apply(this,arguments);if(!this.getShaderParameter(s,this.COMPILE_STATUS))S.shaderErr.push('COMPILE '+(this.getShaderInfoLog(s)||'').slice(0,300));return r};}
wrap(window.WebGLRenderingContext&&WebGLRenderingContext.prototype);wrap(window.WebGL2RenderingContext&&WebGL2RenderingContext.prototype);
(function f(){S.frames++;requestAnimationFrame(f)})();
window.__ktDo=function(ms){var a={c:S.calls,t:S.tris,f:S.frames};return new Promise(function(r){setTimeout(function(){var f=S.frames-a.f||1;r({khung:f,lanVeMoiKhung:Math.round((S.calls-a.c)/f),tamGiacMoiKhung:Math.round((S.tris-a.t)/f)})},ms)})}})();`;
const loi = [];
try {
  let pages; for (let i = 0; i < 60; i++) { try { pages = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json(); if (pages.length) break; } catch (e) {} await sleep(300); }
  const ws = new WebSocket(pages.find((p) => p.type === "page").webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data);
    if (d.id && pend.has(d.id)) { const p = pend.get(d.id); pend.delete(d.id); d.error ? p.rej(new Error(JSON.stringify(d.error))) : p.res(d.result); }
    else if (d.method === "Runtime.exceptionThrown") loi.push("NGOẠI LỆ: " + (d.params.exceptionDetails.exception ? d.params.exceptionDetails.exception.description : d.params.exceptionDetails.text));
    else if (d.method === "Runtime.consoleAPICalled" && (d.params.type === "error" || d.params.type === "warning")) loi.push(d.params.type + ": " + d.params.args.map((a) => a.value || a.description || "").join(" ").slice(0, 300));
    else if (d.method === "Log.entryAdded" && d.params.entry.level === "error") loi.push("log: " + d.params.entry.text.slice(0, 200) + " " + (d.params.entry.url || "")); };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (e) => (await send("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true, userGesture: true })).result.value;
  await send("Page.enable"); await send("Runtime.enable"); await send("Log.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", { source: INJ });
  await send("Emulation.setDeviceMetricsOverride", { width: 1100, height: 650, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url });
  await sleep(wait * 1000);
  if (process.env.EVAL) { const r = await ev(process.env.EVAL); console.log("EVAL:", JSON.stringify(r)); await sleep(1500); }
  const dem = await ev("window.__ktDo(4000)");
  const info = await ev("JSON.stringify({chibi:window.CHIBI?{tat:window.CHIBI.tat,dangChay:window.CHIBI.soDangChay&&window.CHIBI.soDangChay()}:null,shader:window.__kt.shaderErr})");
  const shot = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(out, Buffer.from(shot.data, "base64"));
  console.log(url + "\n  đếm: " + JSON.stringify(dem) + "\n  " + info + "\n  lỗi: " + (loi.length ? "\n    " + [...new Set(loi)].join("\n    ") : "không"));
} finally { dung(); }
process.exit(0);
