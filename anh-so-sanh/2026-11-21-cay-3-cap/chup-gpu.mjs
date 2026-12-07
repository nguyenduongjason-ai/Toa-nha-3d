// node chup.mjs "<query>" out.png "<js chạy sau khi dựng>" [chờ ms]
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const [,, query, out, js = "", waitMs = "3500"] = process.argv;
const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const url = "file:///F:/TRITHUC_DUONG/toa-nha-3d/may-chu/public/khu-do-thi.html?nohelp=1&" + query;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9671; const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kch-"));
const proc = spawn(chrome, ["--headless=new","--use-angle=d3d11","--ignore-gpu-blocklist","--enable-gpu","--allow-file-access-from-files","--user-data-dir="+dir,"--window-size=1280,720","--remote-debugging-port="+port,"about:blank"],{stdio:"ignore"});
try {
let pages; for (let i=0;i<60;i++){try{pages=await (await fetch("http://127.0.0.1:"+port+"/json/list")).json(); if(pages.length)break;}catch(e){} await sleep(300);}
const ws = new WebSocket(pages.find(p=>p.type==="page").webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
let id=0; const pend=new Map(), loi=[]; ws.onmessage=(m)=>{const d=JSON.parse(m.data); if(d.id&&pend.has(d.id)){pend.get(d.id)(d.result);pend.delete(d.id);} else if (d.method==="Runtime.exceptionThrown") loi.push(d.params.exceptionDetails.exception?d.params.exceptionDetails.exception.description:d.params.exceptionDetails.text); else if (d.method==="Runtime.consoleAPICalled"&&(d.params.type==="error"||d.params.type==="warning")) loi.push(d.params.args.map(a=>a.value||a.description||"").join(" "));};
const send=(method,params={})=>new Promise(res=>{const i=++id;pend.set(i,res);ws.send(JSON.stringify({id:i,method,params}));});
const ev=async(e)=>{const r=await send("Runtime.evaluate",{expression:e,returnByValue:true,awaitPromise:true}); return r.result&&r.result.value;};
await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride",{width:1280,height:720,deviceScaleFactor:1,mobile:false});
await send("Page.navigate",{url});
for(let i=0;i<120;i++){ if(await ev("!!(window.KDT_APP&&KDT_APP.frames>30)")) break; await sleep(500);}
await sleep(1500);
if (js) console.log("js:", JSON.stringify(await ev("(async()=>{"+js+"})()")));
await sleep(+waitMs);
console.log("info:", JSON.stringify(await ev("KDT_APP.info()")));
const shot = await send("Page.captureScreenshot",{format:"png"}); fs.writeFileSync(out, Buffer.from(shot.data,"base64"));
if (loi.length) console.log("LOI:", loi.slice(0,5));
ws.close();
} finally { spawnSync("taskkill",["/PID",String(proc.pid),"/T","/F"],{stdio:"ignore"}); try{fs.rmSync(dir,{recursive:true,force:true})}catch(e){} }
