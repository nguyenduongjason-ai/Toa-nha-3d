import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const base = "file:///F:/TRITHUC_DUONG/toa-nha-3d/may-chu/public/khu-do-thi.html";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (const q of ["nhe","vua","dep"]) {
  const port = 9650 + q.length; const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kdo-"));
  const proc = spawn(chrome, ["--headless=new","--use-angle=d3d11","--ignore-gpu-blocklist","--enable-gpu","--allow-file-access-from-files","--user-data-dir="+dir,"--window-size=1280,720","--remote-debugging-port="+port,"about:blank"],{stdio:"ignore"});
  let pages; for (let i=0;i<60;i++){try{pages=await (await fetch("http://127.0.0.1:"+port+"/json/list")).json(); if(pages.length)break;}catch(e){} await sleep(300);}
  const ws = new WebSocket(pages.find(p=>p.type==="page").webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
  let id=0; const pend=new Map(); ws.onmessage=(m)=>{const d=JSON.parse(m.data); if(d.id&&pend.has(d.id)){pend.get(d.id)(d.result);pend.delete(d.id);}};
  const send=(method,params={})=>new Promise(res=>{const i=++id;pend.set(i,res);ws.send(JSON.stringify({id:i,method,params}));});
  const ev=async(e)=>{const r=await send("Runtime.evaluate",{expression:e,returnByValue:true,awaitPromise:true}); return r.result&&r.result.value;};
  await send("Page.enable"); await send("Page.navigate",{url:base+"?q="+q+"&nohelp=1"});
  for(let i=0;i<120;i++){ if(await ev("!!(window.KDT_APP&&KDT_APP.frames>30)")) break; await sleep(500);}
  await sleep(2000);
  const r = await ev(`(async()=>{const f0=KDT_APP.frames,t0=performance.now(); await new Promise(r=>setTimeout(r,4000)); const fps=(KDT_APP.frames-f0)/((performance.now()-t0)/1000);
   const tri=(g)=>g?((g.index?g.index.count:g.attributes.position.count)/3):0;
   let treeTri=0, carTri=0; try{treeTri=tri(KDT.treeMesh.geometry);}catch(e){} try{carTri=tri(KDN.carMesh.geometry);}catch(e){}
   return {info:KDT_APP.info(), lod:KDT.cayLod&&{R:KDT.cayLod.R,loi:KDT.cayLod.loi}, dep:window.KDT_DEP&&{baked:KDT_DEP.baked,failed:KDT_DEP.failed}, fps:Math.round(fps), treeTri, carTri, gpu:(window.KDT_MAY||{}).gpu};})()`);
  console.log(q, JSON.stringify(r));
  ws.close(); spawnSync("taskkill",["/PID",String(proc.pid),"/T","/F"],{stdio:"ignore"}); try{fs.rmSync(dir,{recursive:true,force:true})}catch(e){}
}
