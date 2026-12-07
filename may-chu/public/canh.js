"use strict";
// ===== Đồ họa 3D của tòa nhà: ánh sáng, đổ bóng, vật liệu, nội thất từng tầng, nhân vật =====
// Dùng các biến chung của trang: player, colliders (khai báo ở đây), FLOORS (khai báo ở index.html, chỉ dùng khi hàm được gọi).

const canvas=document.getElementById("c");
const _cl=window.CL?CL.p():{muc:"dep",pr:2,khuu:true,bong:true,bongCo:2048};   // mức chất lượng: xem chat-luong.js
const renderer=new THREE.WebGLRenderer({canvas,antialias:_cl.khuu,powerPreference:_cl.muc==="nhe"?"default":"high-performance"});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,_cl.pr));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=_cl.muc==="dep"?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.3;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(48,1,0.1,300);
const hemi=new THREE.HemisphereLight(0xdfe9ff,0x8a7358,0.9);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff1d6,2.3);
sun.position.set(-9,22,10);sun.castShadow=_cl.bong;
sun.shadow.mapSize.set(_cl.bongCo,_cl.bongCo);
{const c=sun.shadow.camera;c.left=-19;c.right=19;c.top=19;c.bottom=-19;c.near=1;c.far=60;}
sun.shadow.bias=-0.0004;sun.shadow.normalBias=0.04;
scene.add(sun);scene.add(sun.target);
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(window.HauKy)HauKy.resize(w,h);}
addEventListener("resize",resize);resize();

const ROOM=12;           // nửa cạnh phòng
const WALL_H=4.2;
let world=new THREE.Group();scene.add(world);
let colliders=[];        // {x,z,hw,hd}
let seats=[];            // chỗ ngồi được: {x,z,ry (hướng nhìn khi ngồi, như rotation.y của người), y (mặt ghế), r (tầm với)}
let npcPos=null,padPos=null;
let anim=[];             // các hàm động theo thời gian: f(t)

// ---------- tiện ích ----------
function cvs(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return c;}
function hex(n){return "#"+n.toString(16).padStart(6,"0");}
function shade(n,f){const r=Math.min(255,Math.round(((n>>16)&255)*f)),g=Math.min(255,Math.round(((n>>8)&255)*f)),b=Math.min(255,Math.round((n&255)*f));return (r<<16)|(g<<8)|b;}
function rng(seed){let s=seed%2147483647;if(s<=0)s+=2147483646;return ()=>{s=s*16807%2147483647;return (s-1)/2147483646;};}
function mkTex(c,rx,ry){const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;}
function texWood(base){const c=cvs(512,512),g=c.getContext("2d"),R=rng(7),n=8,ph=512/n;
  for(let i=0;i<n;i++){g.fillStyle=hex(shade(base,0.86+R()*0.26));g.fillRect(0,i*ph,512,ph);
    for(let k=0;k<26;k++){g.strokeStyle="rgba(60,35,10,"+(0.03+R()*0.06)+")";g.lineWidth=1;g.beginPath();const y=i*ph+R()*ph;g.moveTo(0,y);g.bezierCurveTo(150,y+R()*6-3,350,y+R()*6-3,512,y);g.stroke();}
    g.fillStyle="rgba(40,22,6,.5)";g.fillRect(0,i*ph,512,2);g.fillRect(R()*512,i*ph,2,ph);}
  return c;}
function texTile(a,b){const c=cvs(512,512),g=c.getContext("2d"),R=rng(11),n=4,s=512/n;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){g.fillStyle=hex((i+j)%2?a:b);g.fillRect(i*s,j*s,s,s);
    g.strokeStyle="rgba(255,255,255,.25)";for(let k=0;k<3;k++){g.beginPath();g.moveTo(i*s+R()*s,j*s);g.bezierCurveTo(i*s+R()*s,j*s+s*.3,i*s+R()*s,j*s+s*.6,i*s+R()*s,j*s+s);g.stroke();}}
  g.strokeStyle="rgba(0,0,0,.2)";g.lineWidth=2;for(let i=0;i<=n;i++){g.beginPath();g.moveTo(i*s,0);g.lineTo(i*s,512);g.stroke();g.beginPath();g.moveTo(0,i*s);g.lineTo(512,i*s);g.stroke();}
  return c;}
function texNoise(base,amp,dots){const c=cvs(256,256),g=c.getContext("2d"),R=rng(5);g.fillStyle=hex(base);g.fillRect(0,0,256,256);
  for(let i=0;i<dots;i++){g.fillStyle=hex(shade(base,1-amp+R()*amp*2));g.fillRect(R()*256,R()*256,1+R()*3,1+R()*3);}return c;}
function texWall(base){const c=cvs(256,256),g=c.getContext("2d");g.fillStyle=hex(base);g.fillRect(0,0,256,256);
  for(let i=0;i<8;i++){g.fillStyle="rgba(255,255,255,"+(i%2?0.05:0.0)+")";g.fillRect(i*32,0,32,256);}
  const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,"rgba(255,255,255,.12)");gr.addColorStop(1,"rgba(0,0,0,.12)");g.fillStyle=gr;g.fillRect(0,0,256,256);return c;}
function texStripe(a,b){const c=cvs(256,64),g=c.getContext("2d");for(let i=0;i<8;i++){g.fillStyle=hex(i%2?a:b);g.fillRect(i*32,0,32,64);}return c;}
function texSky(top,bot,w,h){const c=cvs(w||4,h||256),g=c.getContext("2d"),gr=g.createLinearGradient(0,0,0,c.height);gr.addColorStop(0,hex(top));gr.addColorStop(1,hex(bot));g.fillStyle=gr;g.fillRect(0,0,c.width,c.height);return c;}
function texWindow(top,bot){const c=cvs(128,160),g=c.getContext("2d"),gr=g.createLinearGradient(0,0,0,160);gr.addColorStop(0,hex(top));gr.addColorStop(1,hex(bot));g.fillStyle=gr;g.fillRect(0,0,128,160);
  g.fillStyle="rgba(255,255,255,.35)";g.beginPath();g.moveTo(10,0);g.lineTo(46,0);g.lineTo(10,70);g.closePath();g.fill();
  g.strokeStyle="rgba(250,245,235,.95)";g.lineWidth=5;g.strokeRect(2,2,124,156);g.beginPath();g.moveTo(64,0);g.lineTo(64,160);g.moveTo(0,80);g.lineTo(128,80);g.stroke();return c;}
function texChart(){const c=cvs(512,256),g=c.getContext("2d");g.fillStyle="#10263d";g.fillRect(0,0,512,256);
  g.strokeStyle="rgba(255,255,255,.12)";for(let i=1;i<6;i++){g.beginPath();g.moveTo(0,i*42);g.lineTo(512,i*42);g.stroke();}
  const hs=[60,80,75,110,130,125,170,200];hs.forEach((h,i)=>{g.fillStyle=i%2?"#4fb3e8":"#3f9bd1";g.fillRect(30+i*58,240-h,38,h);});
  g.strokeStyle="#ffd34d";g.lineWidth=5;g.beginPath();hs.forEach((h,i)=>{const x=49+i*58,y=225-h;i?g.lineTo(x,y):g.moveTo(x,y);});g.stroke();
  g.fillStyle="#ffd34d";g.font="bold 26px 'Times New Roman',serif";g.fillText("Tài sản tăng đều mỗi tháng",24,34);return c;}
function texCert(){const c=cvs(256,180),g=c.getContext("2d");g.fillStyle="#fbf3dc";g.fillRect(0,0,256,180);
  g.strokeStyle="#b8862b";g.lineWidth=6;g.strokeRect(8,8,240,164);g.lineWidth=1.5;g.strokeRect(16,16,224,148);
  g.fillStyle="#7a5a1a";g.textAlign="center";g.font="bold 24px 'Times New Roman',serif";g.fillText("CHỨNG NHẬN",128,60);
  g.font="16px 'Times New Roman',serif";g.fillText("Đã hoàn thành khóa học",128,92);g.fillText("Mã xác thực: TNTT-0001",128,118);
  g.fillStyle="#b8862b";g.beginPath();g.arc(128,146,12,0,6.3);g.fill();return c;}
function plate(text,w,h,bg,fg,x,y,z,ry,o){o=o||{};
  const c=cvs(512,Math.max(64,Math.round(512*h/w))),g=c.getContext("2d"),r=Math.min(28,c.height/3);
  g.fillStyle=bg;g.beginPath();g.moveTo(r,0);g.arcTo(512,0,512,c.height,r);g.arcTo(512,c.height,0,c.height,r);g.arcTo(0,c.height,0,0,r);g.arcTo(0,0,512,0,r);g.closePath();g.fill();
  if(o.border){g.strokeStyle=o.border;g.lineWidth=6;g.stroke();}
  g.fillStyle=fg;let fs=Math.round(c.height*0.5);g.font="bold "+fs+"px 'Times New Roman',serif";
  while(g.measureText(text).width>480&&fs>14){fs-=2;g.font="bold "+fs+"px 'Times New Roman',serif";}
  g.textAlign="center";g.textBaseline="middle";g.fillText(text,256,c.height/2+2);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}));
  m.position.set(x,y,z);m.rotation.y=ry||0;world.add(m);return m;}
function picture(canv,w,h,x,y,z,ry,emissive){
  const t=new THREE.CanvasTexture(canv);t.colorSpace=THREE.SRGBColorSpace;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),emissive?new THREE.MeshBasicMaterial({map:t,toneMapped:false}):new THREE.MeshStandardMaterial({map:t,roughness:.8}));
  m.position.set(x,y,z);m.rotation.y=ry||0;world.add(m);return m;}

function M(c,o){o=o||{};return new THREE.MeshStandardMaterial({color:c,roughness:o.r!==undefined?o.r:0.7,metalness:(o.m||0)*0.3,map:o.map||null,normalMap:o.nm||null,roughnessMap:o.rm||null,emissive:o.e||0x000000,emissiveIntensity:o.ei!==undefined?o.ei:1,transparent:!!o.t,opacity:o.op!==undefined?o.op:1,flatShading:!!o.flat});}
function put(m,x,y,z,o){m.position.set(x,y,z);if(o&&o.ry)m.rotation.y=o.ry;if(o&&o.rx)m.rotation.x=o.rx;if(o&&o.rz)m.rotation.z=o.rz;m.castShadow=!(o&&o.ns);m.receiveShadow=true;((o&&o.p)||world).add(m);return m;}
function box(w,h,d,c,x,y,z,solid,o){const m=put(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c,o)),x,y,z,o);
  if(solid){const sw=o&&o.ry&&Math.abs(Math.sin(o.ry))>0.7;colliders.push({x,z,hw:(sw?d:w)/2+0.35,hd:(sw?w:d)/2+0.35});}return m;}
function cyl(rt,rb,h,c,x,y,z,solid,o){const m=put(new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,(o&&o.seg)||24),M(c,o)),x,y,z,o);
  if(solid)colliders.push({x,z,hw:Math.max(rt,rb)+0.35,hd:Math.max(rt,rb)+0.35});return m;}
function sph(r,c,x,y,z,o){const m=put(new THREE.Mesh(new THREE.SphereGeometry(r,20,14),M(c,o)),x,y,z,o);if(o&&o.sy)m.scale.y=o.sy;return m;}
function grp(x,z,ry){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry||0;world.add(g);return g;}
function glight(color,intensity,dist,x,y,z){const l=new THREE.PointLight(color,intensity,dist,2);l.position.set(x,y,z);world.add(l);return l;}

// ---------- đồ nội thất ----------
function plant(x,z,s,solid){s=s||1;
  cyl(0.38*s,0.3*s,0.55*s,0xb8704a,x,0.28*s,z,solid,{r:.8});
  cyl(0.34*s,0.34*s,0.04*s,0x4a3320,x,0.55*s,z,false,{ns:true});
  for(let i=0;i<7;i++){const a=i/7*6.283,l=put(new THREE.Mesh(new THREE.ConeGeometry(0.16*s,1.1*s,8),M(i%2?0x3f9a47:0x58b45a,{r:.8,flat:true})),x+Math.cos(a)*0.16*s,0.55*s+0.5*s,z+Math.sin(a)*0.16*s);
    l.rotation.z=-Math.cos(a)*0.45;l.rotation.x=Math.sin(a)*0.45;}}
function tree(x,z,s){s=s||1;cyl(0.22*s,0.32*s,1.8*s,0x6b4a2a,x,0.9*s,z,true,{r:.9});
  [[0,2.3,1.3,0x3d8a3a],[0.5,2.9,0.95,0x4aa043],[-0.4,3.2,0.8,0x58b45a]].forEach(a=>{const m=sph(a[2]*s,a[3],x+a[0]*s,a[1]*s,z,{r:.9,flat:true});m.geometry=new THREE.IcosahedronGeometry(a[2]*s,1);});}
function lamp(x,z,color){cyl(0.05,0.05,2.2,0x3a3a3a,x,1.1,z,false,{m:.6,r:.4});cyl(0.18,0.42,0.55,0xfff0c8,x,2.35,z,false,{e:color||0xffd58a,ei:1.4,r:.5,ns:true});cyl(0.3,0.3,0.06,0x3a3a3a,x,0.03,z,false,{ns:true});}
function sofa(x,z,ry,c,vl){const g=grp(x,z,ry),o=(a)=>Object.assign({p:g,r:.85},vl||{},a||{});
  box(2.5,0.5,1.05,c,0,0.4,0,false,o());box(2.5,0.75,0.28,shade(c,0.88),0,0.95,-0.45,false,o());
  box(0.3,0.7,1.05,shade(c,0.85),-1.1,0.7,0,false,o());box(0.3,0.7,1.05,shade(c,0.85),1.1,0.7,0,false,o());
  box(0.95,0.18,0.85,shade(c,1.12),-0.45,0.73,0.05,false,o());box(0.95,0.18,0.85,shade(c,1.12),0.45,0.73,0.05,false,o());
  [[-1.1,-0.4],[1.1,-0.4],[-1.1,0.4],[1.1,0.4]].forEach(a=>box(0.1,0.15,0.1,0x3a2a1a,a[0],0.07,a[1],false,o({ns:true})));
  const sw=Math.abs(Math.sin(ry||0))>0.7;colliders.push({x,z,hw:(sw?1.05:2.5)/2+0.35,hd:(sw?2.5:1.05)/2+0.35});
  // 2 chỗ ngồi (hai đệm ngồi), quay mặt theo hướng ghế
  const cs=Math.cos(ry||0),sn=Math.sin(ry||0);[-0.45,0.45].forEach(lx=>seats.push({x:x+lx*cs+0.05*sn,z:z-lx*sn+0.05*cs,ry:ry||0,y:0.82,r:1.7}));}
function table(x,z,w,d,c,h){h=h||0.8;box(w,0.1,d,c,x,h,z,true,{r:.55});[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>box(0.1,h,0.1,shade(c,0.7),x+a[0]*(w/2-0.15),h/2,z+a[1]*(d/2-0.15),false,{ns:true}));}
function shelf(x,z,ry,w,rows){w=w||2.6;rows=rows||4;const g=grp(x,z,ry),o=(a)=>Object.assign({p:g,r:.8},a||{});
  box(w,rows*0.55+0.1,0.5,0x7a5230,0,(rows*0.55+0.1)/2,0,false,o());
  const R=rng(Math.floor(x*13+z*7)+99),cols=[0xc9453a,0x3f6fb5,0x3f9a5c,0xe0a526,0x7a4ab5,0xe8e0cc];
  for(let r=0;r<rows;r++){let px=-w/2+0.12;while(px<w/2-0.18){const bw=0.07+R()*0.09,bh=0.3+R()*0.18;box(bw,bh,0.32,cols[Math.floor(R()*cols.length)],px+bw/2,0.12+r*0.55+bh/2+0.02,0.1,false,o({ns:true}));px+=bw+0.012;}
    box(w-0.1,0.04,0.46,0x5e3d22,0,0.1+r*0.55,0.02,false,o({ns:true}));}
  const sw=Math.abs(Math.sin(ry||0))>0.7;colliders.push({x,z,hw:(sw?0.5:w)/2+0.35,hd:(sw?w:0.5)/2+0.35});}
function cushion(x,z,c,r,ry){sph(r||0.5,c,x,(r||0.5)*0.35,z,{sy:0.45,r:.9});seats.push({x,z,ry:ry||0,y:0.8*(r||0.5),r:0.9});}
function rug(x,z,w,d,c,round){const m=round?cyl(w/2,w/2,0.03,c,x,0.02,z,false,{r:1,ns:true,seg:40}):box(w,0.03,d,c,x,0.02,z,false,{r:1,ns:true});m.castShadow=false;
  if(round){cyl(w/2-0.45,w/2-0.45,0.035,shade(c,1.25),x,0.025,z,false,{r:1,ns:true,seg:40});}
  else box(w-0.7,0.035,d-0.7,shade(c,1.25),x,0.025,z,false,{r:1,ns:true});}
function picFrame(c,w,h,x,y,z,ry){const g=grp(x,z,ry);box(w+0.16,h+0.16,0.08,0x5e3d22,0,y,0,false,{p:g});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.8}));m.position.set(0,y,0.045);g.add(m);}
function flower(x,z,c){cyl(0.12,0.1,0.35,0xe8e0cc,x,0.18,z,false,{r:.3});for(let i=0;i<3;i++)sph(0.1,i%2?c:shade(c,0.85),x+(i-1)*0.1,0.5+i*0.06,z+(i%2)*0.06,{r:.7});}
function awning(x,z,w,col1,col2){const m=box(w,0.1,2.5,0xffffff,x,2.55,z,false,{map:mkTex(texStripe(col1,col2),1,1),r:.85});m.rotation.x=-0.22;
  [[-1,-1],[1,-1]].forEach(a=>cyl(0.06,0.06,2.5,0x5a4326,x+a[0]*(w/2-0.1),1.25,z-0.9,false,{r:.8}));}
function animatePerson(g,t,speed){const u=g.userData;if(!u||!u.legL)return;
  if(u.ngoi){u.legL.rotation.x=u.legR.rotation.x=-1.45;u.armL.rotation.x=u.armR.rotation.x=-0.5;u.body.position.y=0;   // ngồi: đùi ngang, tay đặt hơi trước
    if(u.face&&typeof animFace==="function")animFace(g);return;}
  const s=Math.min(1,speed),w=t*10+u.phase;
  u.legL.rotation.x=Math.sin(w)*0.75*s;u.legR.rotation.x=-Math.sin(w)*0.75*s;
  u.armL.rotation.x=-Math.sin(w)*0.6*s;u.armR.rotation.x=Math.sin(w)*0.6*s;
  u.body.position.y=Math.abs(Math.sin(w))*0.07*s+Math.sin(t*2+u.phase)*0.012*(1-s);
  if(u.face&&typeof animFace==="function")animFace(g);}

// mỗi loại tầng có cố vấn là một mẫu nhân vật riêng
const NPC_AV={lobby:8,hall:0,health:3,beauty:9,relation:7,finance:2,inner:6,market:10,museum:8,garden:11};

// ---------- phong cách từng loại tầng ----------
const STYLE={
  lobby:{fl:["wood",0xb98a55],wall:0xe8dcc3,trim:0x8a5a2b,acc:0xd9a441,sky:[0x1b2a4a,0xf6b878],pl:0xffd9a0},
  hall:{fl:["carpet",0x5a3d78],wall:0x4b3a6e,trim:0x241a3a,acc:0xe0b44a,sky:[0x120f2b,0x5a3d78],pl:0xffc98a},
  health:{fl:["wood",0xc9a46a],wall:0xe2efdf,trim:0x6e9a63,acc:0x5cb85c,sky:[0x7ec8e3,0xe8f6d8],pl:0xfff0c8},
  beauty:{fl:["tile",0xf7e1e8,0xffeef3],wall:0xf7d6e0,trim:0xc4567a,acc:0xe8799c,sky:[0xe8a7c1,0xffe6ee],pl:0xffd0e0},
  relation:{fl:["wood",0xc08a5b],wall:0xf4dcc2,trim:0xb4642e,acc:0xd1763a,sky:[0xf0a36a,0xffe0b5],pl:0xffc890},
  finance:{fl:["tile",0xd5dde6,0xb8c4d0],wall:0xdbe6f1,trim:0x2f6a9a,acc:0x3f8fd1,sky:[0x2f5f8f,0xbfdcf5],pl:0xe8f2ff},
  inner:{fl:["carpet",0x7c6aa8],wall:0xe3ddf0,trim:0x6a5a9a,acc:0x9a7ad8,sky:[0x2a2150,0x8f7ac8],pl:0xd0baff},
  market:{fl:["wood",0xd2a35c],wall:0xf3e1ae,trim:0xb2842a,acc:0xe0a526,sky:[0xf4a64a,0xffe9b8],pl:0xffe0a0},
  museum:{fl:["tile",0xe8e6e1,0xcfcac2],wall:0xf1efea,trim:0x6e6e6e,acc:0xc9a24a,sky:[0x2b2b3a,0x6e6e82],pl:0xffffff},
  garden:{fl:["grass",0x5a9a48],wall:0x4a8a3a,trim:0x3a7a2e,acc:0xf0c040,sky:[0x2d4a78,0xffc58a],pl:0xfff0c8}
};

function disposeWorld(){
  scene.remove(world);
  world.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(m.map)m.map.dispose();m.dispose();});}});
}

function buildFloor(i){
  disposeWorld();
  window.manChieu=null;world=new THREE.Group();scene.add(world);colliders=[];seats=[];anim=[];
  if(window.SanhDep)SanhDep.datLai();   // sanh-dep.js: đưa ánh sáng về mặc định
  const F=FLOORS[i],S=STYLE[F.type],T=F.type,garden=T==="garden",H=garden?1.5:WALL_H;
  // trời và sương mù
  if(scene.background&&scene.background.dispose)scene.background.dispose();
  const bg=new THREE.CanvasTexture(texSky(S.sky[0],S.sky[1]));bg.colorSpace=THREE.SRGBColorSpace;scene.background=bg;
  scene.fog=new THREE.Fog(S.sky[1],45,110);
  hemi.color.setHex(S.sky[1]===0xffe9b8?0xfff2d0:0xdfe9ff);
  // nền ngoài, bệ tòa nhà
  const out=put(new THREE.Mesh(new THREE.PlaneGeometry(260,260),M(shade(S.wall,garden?0.7:0.28),{r:1})),0,-0.9,0);out.rotation.x=-Math.PI/2;out.castShadow=false;
  box(ROOM*2+3.2,0.9,ROOM*2+3.2,shade(S.trim,0.7),0,-0.47,0,false,{r:.8});
  // sàn
  let ft;
  if(S.fl[0]==="wood")ft=mkTex(texWood(S.fl[1]),6,6);
  else if(S.fl[0]==="tile")ft=mkTex(texTile(S.fl[1],S.fl[2]),3,3);
  else if(S.fl[0]==="grass")ft=mkTex(texNoise(S.fl[1],0.18,900),8,8);
  else ft=mkTex(texNoise(S.fl[1],0.1,1500),6,6);
  const floor=world.userData.san=put(new THREE.Mesh(new THREE.PlaneGeometry(ROOM*2,ROOM*2),M(0xffffff,{map:ft,r:S.fl[0]==="tile"?0.25:0.75})),0,0,0,{ns:true});floor.rotation.x=-Math.PI/2;
  // tường: bắc, tây, đông cao; nam thấp để không che tầm nhìn
  const wt=0.6,wm=garden?{r:.95,flat:true}:{r:.9,map:mkTex(texWall(S.wall),6,1)};
  const wallCol=garden?S.wall:0xffffff;
  world.userData.tuong=[box(ROOM*2+wt*2,H,wt,wallCol,0,H/2,-ROOM-wt/2,false,wm),
    box(wt,H,ROOM*2,wallCol,-ROOM-wt/2,H/2,0,false,wm),box(wt,H,ROOM*2,wallCol,ROOM+wt/2,H/2,0,false,wm)];
  box(ROOM*2+wt*2,0.55,wt,S.trim,0,0.275,ROOM+wt/2,false,{r:.6});
  if(!garden){
    // chân tường, đường gờ trên cùng
    box(ROOM*2,0.28,0.12,S.trim,0,0.14,-ROOM+0.06,false,{r:.6,ns:true});
    box(0.12,0.28,ROOM*2,S.trim,-ROOM+0.06,0.14,0,false,{r:.6,ns:true});
    box(0.12,0.28,ROOM*2,S.trim,ROOM-0.06,0.14,0,false,{r:.6,ns:true});
    box(ROOM*2+wt*2,0.2,wt+0.2,S.trim,0,H+0.1,-ROOM-wt/2,false,{r:.6});
    box(wt+0.2,0.2,ROOM*2,S.trim,-ROOM-wt/2,H+0.1,0,false,{r:.6});
    box(wt+0.2,0.2,ROOM*2,S.trim,ROOM+wt/2,H+0.1,0,false,{r:.6});
    // cửa sổ
    const wtex=new THREE.CanvasTexture(texWindow(S.sky[0],S.sky[1]));wtex.colorSpace=THREE.SRGBColorSpace;
    const win=(x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(2.1,2.1*1.25),new THREE.MeshBasicMaterial({map:wtex,toneMapped:false}));m.position.set(x,y,z);m.rotation.y=ry;world.add(m);
      box(2.3,0.12,0.14,S.trim,x,y-1.37,z,false,{ry,ns:true,r:.6});};
    if(T!=="hall"){[-9.4,-6.6,6.6,9.4].forEach(x=>win(x,2.05,-ROOM+0.04,0));}
    [-6,0,6].forEach(z=>{if(!(T==="health"||T==="beauty"||T==="relation"))win(-ROOM+0.04,2.05,z,Math.PI/2);win(ROOM-0.04,2.05,z,-Math.PI/2);});
    // đèn tường
    [-9,-3,3,9].forEach(z=>{[-1,1].forEach(sd=>sph(0.16,0xfff0c8,sd*(ROOM-0.35),3.1,z,{e:S.pl,ei:2.2,ns:true,r:.4}));});
  }
  // biển tên tầng
  if(garden){cyl(0.07,0.07,2.7,0x6b4a2a,-3.4,1.35,-ROOM+1.0,false,{r:.9});cyl(0.07,0.07,2.7,0x6b4a2a,3.4,1.35,-ROOM+1.0,false,{r:.9});
    plate("Tầng "+F.n+" · "+F.name,7,0.9,"#5a3d22","#ffe9b0",0,2.35,-ROOM+1.0,0,{border:"#d9a441"});}
  else plate("Tầng "+F.n+" · "+F.name,T==="hall"?9:7.5,0.85,"#fbf3dc",hex(shade(S.trim,0.85)),0,H-0.55,-ROOM+0.06,0,{border:hex(S.acc)});
  // ánh sáng ấm
  glight(S.pl,38,22,-6,3.4,-4);glight(S.pl,38,22,6,3.4,-4);glight(S.pl,34,22,0,3.4,6);
  // thang máy: cửa kim loại trên tường đông, vòng sáng trên sàn
  padPos={x:ROOM-2.6,z:ROOM-3.4};
  if(!garden){
    box(0.3,3.1,3.0,0x8d96a1,ROOM-0.15,1.55,ROOM-3.4,false,{m:.7,r:.35});
    box(0.1,2.7,1.2,0xc9ced6,ROOM-0.34,1.4,ROOM-4.0,false,{m:.85,r:.25,ns:true});box(0.1,2.7,1.2,0xc9ced6,ROOM-0.34,1.4,ROOM-2.8,false,{m:.85,r:.25,ns:true});
    plate("↕",0.9,0.5,"#10161f","#ffd34d",ROOM-0.4,3.25,ROOM-3.4,-Math.PI/2);
  }
  cyl(1.7,1.7,0.04,0x3a4252,padPos.x,0.02,padPos.z,false,{m:.5,r:.4,ns:true,seg:40});
  const ring=put(new THREE.Mesh(new THREE.RingGeometry(1.2,1.5,48),new THREE.MeshBasicMaterial({color:0xffd34d,side:THREE.DoubleSide,transparent:true,toneMapped:false})),padPos.x,0.06,padPos.z,{ns:true});ring.rotation.x=-Math.PI/2;
  const ring2=put(new THREE.Mesh(new THREE.RingGeometry(1.0,1.08,48),new THREE.MeshBasicMaterial({color:0xffe9a0,side:THREE.DoubleSide,transparent:true,toneMapped:false})),padPos.x,0.07,padPos.z,{ns:true});ring2.rotation.x=-Math.PI/2;
  plate("Thang máy",2.4,0.5,"#10161f","#ffd34d",padPos.x,0.012,padPos.z+2.2,0,{border:"#ffd34d"}).rotation.x=-Math.PI/2;
  anim.push(t=>{const k=(t*0.8)%1;ring.material.opacity=0.65+0.35*Math.sin(t*3);ring2.scale.setScalar(1+k*0.5);ring2.material.opacity=0.8*(1-k);});
  // cố vấn
  npcPos={x:-ROOM+4,z:-ROOM+6};
  const npc=makeAvatar(NPC_AV[T]||1,0,1.3);npc.position.set(npcPos.x,0,npcPos.z);npc.rotation.y=0.5;world.add(npc);if(window.VrmCoVan)VrmCoVan.gan(npc,T);
  colliders.push({x:npcPos.x,z:npcPos.z,hw:0.8,hd:0.8});
  const mk=put(new THREE.Mesh(new THREE.OctahedronGeometry(0.2,0),M(0xffd34d,{e:0xffc233,ei:1.6,r:.3})),npcPos.x,3.4,npcPos.z,{ns:true});
  plate("Cố vấn",1.7,0.5,"#10161f","#fbf3dc",npcPos.x,3.0,npcPos.z,0,{border:hex(S.acc)});
  anim.push(t=>{animatePerson(npc,t,0);mk.rotation.y=t*1.5;mk.position.y=3.4+Math.sin(t*2)*0.1;if(window.TT)TT.npcAnim(npc,mk,t);});
  if(window.TT)TT.npc(npc,mk);   // tuong-tac.js: nói chuyện bằng micro, bong bóng chữ
  // lớp đồ vật riêng từng tầng
  furnish(T,S,F);
  // bụi sáng bay trong phòng
  const N=130,pa=new Float32Array(N*3),R=rng(31+i);
  for(let k=0;k<N;k++){pa[k*3]=(R()*2-1)*ROOM;pa[k*3+1]=0.4+R()*3.6;pa[k*3+2]=(R()*2-1)*ROOM;}
  const pg=new THREE.BufferGeometry();pg.setAttribute("position",new THREE.BufferAttribute(pa,3));
  const pts=new THREE.Points(pg,new THREE.PointsMaterial({color:S.pl,size:0.09,transparent:true,opacity:0.55,depthWrite:false,blending:THREE.AdditiveBlending}));
  world.add(pts);anim.push(t=>{pts.rotation.y=Math.sin(t*0.05)*0.1;pts.position.y=Math.sin(t*0.4)*0.15;});
  // mỗi người xuất hiện lệch nhau một chút quanh cửa thang, để người vào cùng lúc không đứng chồng lên nhau
  player.pos.set(0,0,ROOM-5);
  for(let k=0;k<12;k++){
    const sx=(Math.random()*2-1)*3,sz=ROOM-5+(Math.random()*2-1)*1.5;
    if(typeof blocked!=="function"||!blocked(sx,sz)){player.pos.set(sx,0,sz);break;}
  }
  document.getElementById("fname").textContent="Tầng "+F.n+" · "+F.name;
  document.getElementById("fdesc").textContent=F.desc;
  document.getElementById("talk").style.display="none";
}

function animateWorld(t){for(const f of anim)f(t);}

// ---------- nội thất riêng ----------
function lectern(){ // bàn bài học chung cho các tầng học
  box(1.5,1.1,0.9,0x7a5230,0,0.55,-ROOM+6,true,{r:.6});box(1.7,0.08,1.1,0xa6784a,0,1.12,-ROOM+6,false,{r:.5});
  box(0.75,0.06,0.5,0xf4ecd6,0,1.18,-ROOM+6,false,{r:.8,rx:-0.35,ns:true});
  plate("Bài học",1.4,0.42,"#fbf3dc","#5e3d22",0,0.75,-ROOM+6.46,0,{border:"#b8862b"});}

function furnish(T,S,F){
  const acc=S.acc;
  if(T==="lobby"){
    const SD=window.SanhDep;   // sanh-dep.js: vật liệu thật + nắng (tắt bằng ?dep=0)
    if(SD)SD.tham(0,0.5,9);else rug(0,0.5,9,9,0x8a2f3a,true);
    box(6,1.15,1.3,0x7a5230,0,0.58,-8.6,true,{r:.55});box(6.3,0.1,1.6,SD?0xffffff:0xe8dcc3,0,1.2,-8.6,false,SD?SD.vl("marble_01",2,0.5,{r:.35}):{r:.35});
    box(5.4,0.8,0.05,shade(0x7a5230,1.25),0,0.6,-7.93,false,{r:.6,ns:true});
    plate("Chào mừng đến Tòa nhà tri thức",5.2,0.8,"#10161f","#ffd34d",0,2.6,-ROOM+0.1,0,{border:"#ffd34d"});
    const nhung=SD?SD.vl("velour_velvet",1.5,1,{r:1}):null;sofa(-7,2,Math.PI/2,0x3f6a8a,nhung);sofa(-7,6.5,Math.PI/2,0x3f6a8a,nhung);table(-4.6,4.2,1.1,2.4,0x8a6a3a,0.45);
    plant(-10.4,10,1.3,true);plant(10.4,-10,1.3,true);plant(10.4,-3,1,true);plant(-10.4,-1,1.1,true);
    lamp(-10,-3);lamp(10,6);
    box(1.0,1.5,0.5,0x2a3040,6.5,0.75,-2,true,{m:.4,r:.4});plate("Gợi ý",0.8,0.7,"#10161f","#9fe8ff",6.5,1.1,-1.74,0,{border:"#4fb3e8"});
    if(SD)SD.lam(S);
  }else if(T==="hall"){
    // sân khấu
    box(11,0.5,3.4,0x5e3d22,0,0.25,-10.2,true,{r:.5});box(11.2,0.08,3.6,0xa6784a,0,0.52,-10.2,false,{r:.4,ns:true});
    [-1,1].forEach(s=>{box(1.4,3.6,0.5,0x8a1f2f,s*6.2,1.8,-11.2,false,{r:.9});box(0.7,3.6,0.6,0x6e1624,s*5.4,1.8,-11.1,false,{r:.9});});
    window.manChieu=picture(((()=>{const c=cvs(512,256),g=c.getContext("2d");const gr=g.createLinearGradient(0,0,512,256);gr.addColorStop(0,"#1c1440");gr.addColorStop(1,"#4a2f7a");g.fillStyle=gr;g.fillRect(0,0,512,256);g.fillStyle="#ffd34d";g.textAlign="center";g.font="bold 46px 'Times New Roman',serif";g.fillText("BUỔI GIẢNG TRỰC TIẾP",256,115);g.fillStyle="#fbf3dc";g.font="30px 'Times New Roman',serif";g.fillText("Hôm nay 19:30",256,168);return c;})()),6.4,2.4,0,1.95,-ROOM+0.1,0,true);
    box(1.2,1.1,0.8,0x7a5230,3.6,1.05,-9.8,false,{r:.5});box(0.4,0.1,0.3,0xffd34d,3.6,1.68,-9.8,false,{e:0xffc233,ei:1.2,ns:true});
    [-4.5,4.5].forEach(x=>cyl(0.5,0.5,0.1,0xffe9a0,x,0.62,-10.3,false,{e:0xffd58a,ei:1.2,ns:true}));
    // ghế (200 chỗ) dùng InstancedMesh cho nhẹ
    const spots=[];
    for(let r=0;r<10;r++)for(let c=0;c<20;c++){const x=-10.2+c+(c>=10?1.4:0),z=-6.2+r*1.2;if(Math.abs(x-npcPos.x)<1.7&&Math.abs(z-npcPos.z)<1.7)continue;spots.push([x,z,r]);}
    const n=spots.length,mk=(g,col)=>{const m=new THREE.InstancedMesh(g,M(0xffffff,{r:.8}),n);m.castShadow=true;m.receiveShadow=true;world.add(m);return m;};
    const seat=mk(new THREE.BoxGeometry(0.66,0.12,0.6)),back=mk(new THREE.BoxGeometry(0.66,0.6,0.1)),leg=mk(new THREE.CylinderGeometry(0.06,0.08,0.4,8));
    const d=new THREE.Object3D(),col=new THREE.Color();
    spots.forEach((s,k)=>{const base=s[2]===0?0xc9a24a:(s[2]%2?0x7a5ab8:0x9674d4);col.setHex(base);
      d.position.set(s[0],0.5,s[1]);d.updateMatrix();seat.setMatrixAt(k,d.matrix);seat.setColorAt(k,col);
      d.position.set(s[0],0.82,s[1]+0.28);d.updateMatrix();back.setMatrixAt(k,d.matrix);back.setColorAt(k,col);
      d.position.set(s[0],0.2,s[1]);d.updateMatrix();leg.setMatrixAt(k,d.matrix);leg.setColorAt(k,new THREE.Color(0x2a2030));
      seats.push({x:s[0],z:s[1],ry:Math.PI,y:0.56,r:0.7});});   // ngồi quay mặt về sân khấu (phía -z)
    // lối đi sáng
    box(1.6,0.02,12.5,0xe0b44a,0,0.02,0.4,false,{r:.9,ns:true,e:0x6a4a10,ei:0.6});
  }else if(T==="market"){
    const cols=[[0xd9534f,0xfbf3dc],[0x5cb85c,0xfbf3dc],[0x4aa8d0,0xfbf3dc],[0xf0a030,0xfbf3dc],[0x8e5bd9,0xfbf3dc],[0xe96aa0,0xfbf3dc]];
    const goods=[[0xd9342f,0xf0a030,0x6ab04c],[0xf0a030,0xf4d03f,0xd9534f],[0x6ab04c,0x4aa8d0,0xf4d03f],[0xe8d8b0,0xc9a070,0x8a6a3a],[0xe96aa0,0xfbf3dc,0xb090e0],[0xc8e0f0,0xe8c8e8,0xf0e8c8]];
    for(let k=0;k<6;k++){const x=-8+(k%3)*8,z=-3+Math.floor(k/3)*8;
      box(4,1,1.4,0x8a5e30,x,0.5,z,true,{r:.6});box(4.2,0.1,1.6,0xc9985a,x,1.04,z,false,{r:.5});
      box(3.6,0.7,0.05,shade(0x8a5e30,1.2),x,0.5,z+0.72,false,{ns:true,r:.6});
      awning(x,z,4.6,cols[k][0],cols[k][1]);
      goods[k].forEach((c,j)=>{for(let q=0;q<4;q++)sph(0.2,c,x-1.4+j*1.2+(q%2)*0.3,1.3+(q>1?0.25:0),z-0.2+(q%2)*0.25,{r:.55});box(0.9,0.12,0.7,0xb89560,x-1.1+j*1.1,1.12,z,false,{ns:true,r:.7});});
      plate("Gian "+(k+1),1.8,0.5,"#fbf3dc",hex(shade(cols[k][0],0.75)),x,2.9,z-0.95,0,{border:hex(cols[k][0])});
      box(0.8,0.7,0.8,0x9a6e3a,x+2.9,0.35,z+0.3,true,{r:.8});sph(0.22,0xd9534f,x+2.9,0.88,z+0.3,{r:.5});sph(0.22,0xf0a030,x+2.7,0.88,z+0.3,{r:.5});
    }
    for(let k=0;k<7;k++){const x=-10+k*3.3;sph(0.13,0xffe9a0,x,3.55,-3.9+(k%2)*0.3,{e:0xffd58a,ei:2.2,ns:true});}
    lamp(-10.5,9);plant(-10.4,-10,1.2,true);
  }else if(T==="museum"){
    rug(0,0,3,23.4,0x8a1f2f,false);
    for(let k=0;k<5;k++){const x=-9+k*4.5;picFrame(texCert(),2.6,1.8,x,2.1,-ROOM+0.12,0);glight(0xffffff,12,7,x,3.6,-ROOM+2.5);}
    [[-6,-2],[6,-2],[-6,4],[6,4],[0,-2]].forEach((p,k)=>{
      box(1.6,0.9,1.6,0xdad6cf,p[0],0.45,p[1],true,{r:.4});box(1.7,0.08,1.7,0xc9a24a,p[0],0.92,p[1],false,{m:.6,r:.3,ns:true});
      box(1.4,1.1,1.4,0xbfe6ff,p[0],1.5,p[1],false,{t:true,op:0.22,r:.05,m:.2,ns:true});
      picture(texCert(),0.9,0.64,p[0],1.35,p[1],0,false).rotation.x=-0.25;
      cyl(0.22,0.22,0.02,0xffffff,p[0],0.97,p[1],false,{e:0xffffff,ei:0.5,ns:true});
    });
    [-1,1].forEach(s=>{cyl(0.28,0.3,2.4,0xdad6cf,s*9.8,1.2,-9,true,{r:.5});cyl(0.34,0.34,0.2,0xc9a24a,s*9.8,2.5,-9,false,{m:.6,r:.3});});
    lamp(-10.5,9);plant(10.4,-4,1.2,true);
  }else if(T==="garden"){
    // lối đá, ao sen, cây, tre, đèn lồng
    for(let k=0;k<9;k++)cyl(0.55,0.6,0.1,0xb8b2a4,-0.3+Math.sin(k*0.7)*1.6,0.05,ROOM-4-k*1.7,false,{r:.9,seg:12});
    cyl(3.4,3.4,0.08,0x8a8478,5.2,0.04,-2.6,false,{r:.9,seg:40});cyl(3.1,3.1,0.1,0x3aa0c9,5.2,0.06,-2.6,false,{m:.3,r:.08,seg:40,e:0x0a3a55,ei:0.6});
    [[3.9,-1.6],[6.4,-3.4],[5.2,-0.9],[4.2,-3.9]].forEach((p,k)=>{cyl(0.5,0.5,0.03,0x3f9a47,p[0],0.12,p[1],false,{ns:true,r:.8});const f=sph(0.2,0xf59ac0,p[0],0.25,p[1],{sy:0.7,r:.6});anim.push(t=>{f.position.y=0.25+Math.sin(t*1.2+k)*0.02;});});
    [[-10,-9],[10,-9],[-10.4,3],[10.4,3],[-5,-9.5]].forEach(p=>tree(p[0],p[1],p[0]<0?1.1:1.25));
    for(let k=0;k<7;k++)cyl(0.07,0.09,3.2+((k*7)%5)*0.2,0x8ab04a,-11+(k%3)*0.35,1.7,-1+Math.floor(k/3)*0.5+k*0.2,false,{r:.6});
    cyl(2.2,2.3,0.35,0xb8b2a4,-4.5,0.18,3.5,true,{r:.9,seg:30});cushion(-4.5,3.5,0xc9453a,0.7);
    [[-2.2,-4],[2.4,-5],[0,1]].forEach(p=>{cyl(0.1,0.12,1.7,0x4a3a2a,p[0],0.85,p[1],true,{r:.8});box(0.5,0.5,0.5,0xfff0c8,p[0],1.95,p[1],false,{e:0xffd58a,ei:1.6,ns:true});glight(0xffd58a,10,6,p[0],2,p[1]);});
    box(2.2,0.12,0.7,0x8a5e30,6.2,0.55,4.6,true,{r:.7});box(2.2,0.5,0.1,0x8a5e30,6.2,0.9,4.95,false,{r:.7});
  }else{
    lectern();
    if(T==="health"){
      [[-6,2,0xe0584a],[-3,2,0x5cb85c],[0,2,0xe0a526],[3,2,0x4aa8d0]].forEach(m=>{box(0.9,0.05,2.1,m[2],m[0],0.04,m[1],false,{r:.85,ns:true});cushion(m[0],m[1]-1.4,shade(m[2],1.1),0.4);});
      table(6.2,-3,3.2,1.3,0xa6784a,0.85);
      [0xd9342f,0xf0a030,0xf4d03f,0x4a9a3a,0x7a3a8a].forEach((c,k)=>{cyl(0.28,0.22,0.05,0xf4ecd6,4.9+k*0.65,0.92,-3,false,{ns:true});sph(0.2,c,4.9+k*0.65,1.15,-3,{r:.5});});
      plate("Ăn năm màu",2.3,0.5,"#fbf3dc","#3e6a38",0,2.3,-ROOM+0.12,0,{border:"#5cb85c"});
      shelf(-ROOM+0.55,-1,Math.PI/2,2.8,3);plant(-10.4,10,1.4,true);plant(10.4,-10,1.4,true);plant(10.4,1.5,1.1,true);plant(-10.4,5,1.1,true);
    }else if(T==="beauty"){
      rug(0,4,6,3.5,0xe8799c,false);
      [-3,1.5,6].forEach(z=>{box(2.0,0.85,0.8,0xf4e4ea,-ROOM+1.0,0.43,z,true,{r:.35});box(2.0,0.06,0.9,0xffffff,-ROOM+1.0,0.88,z,false,{r:.2,ns:true});
        const mir=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.9),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture((()=>{const c=cvs(64,128),g=c.getContext("2d"),gr=g.createLinearGradient(0,0,64,128);gr.addColorStop(0,"#eaf6ff");gr.addColorStop(.5,"#bfdcef");gr.addColorStop(1,"#f6fbff");g.fillStyle=gr;g.fillRect(0,0,64,128);return c;})()),toneMapped:false}));
        mir.position.set(-ROOM+0.1,2.05,z);mir.rotation.y=Math.PI/2;world.add(mir);box(0.08,2.1,1.7,0xc9a24a,-ROOM+0.06,2.05,z,false,{m:.5,r:.3,ns:true});
        cyl(0.4,0.4,0.45,0xe8799c,-ROOM+2.1,0.23,z,false,{r:.8});flower(-ROOM+0.9,z+0.2,0xf59ac0);});
      sofa(5,-1,0,0xe8799c);table(5,2.2,1.6,0.9,0xf4ecd6,0.45);flower(5,2.2,0xff8fb0);
      plate("Mỗi ngày một thói quen đẹp",3.6,0.5,"#fbf3dc","#c4567a",3,2.3,-ROOM+0.12,0,{border:"#e8799c"});
      plant(10.4,-10,1.3,true);plant(-10.4,10,1.2,true);lamp(10,3,0xffc0d8);
    }else if(T==="relation"){
      rug(3,-1,8,8,0xa8512a,true);cyl(1.3,1.3,0.12,0xa6784a,3,0.75,-1,true,{r:.5});cyl(0.12,0.12,0.75,0x6b4a2a,3,0.38,-1,false,{ns:true});
      sofa(3,-4.3,0,0xd1763a);sofa(6.8,-1,-Math.PI/2,0xb4642e);sofa(-0.8,-1,Math.PI/2,0xb4642e);sofa(3,2.3,Math.PI,0xd1763a);
      flower(3,-1,0xff8fb0);
      for(let k=0;k<4;k++){const c=cvs(128,96),g=c.getContext("2d");g.fillStyle="#f4e4c8";g.fillRect(0,0,128,96);g.fillStyle=["#d1763a","#5cb85c","#4aa8d0","#e8799c"][k];g.beginPath();g.arc(64,44,26,0,6.3);g.fill();picFrame(c,1.1,0.85,-ROOM+0.14,2.1,-7+k*3.5,Math.PI/2);}
      plate("Lắng nghe để hiểu nhau",3.6,0.5,"#fbf3dc","#8a4a1a",0,2.4,-ROOM+0.12,0,{border:"#d1763a"});
      lamp(-10.5,-6);lamp(10.5,5);plant(-10.4,10,1.3,true);plant(10.4,-10,1.3,true);
    }else if(T==="finance"){
      box(8.2,2.6,0.2,0x10263d,0,1.85,-ROOM+0.12,false,{r:.5,ns:true});picture(texChart(),7.8,2.3,0,1.85,-ROOM+0.24,0,true);
      table(5.5,-2,3.6,1.6,0x6a7a8a,0.85);for(let k=0;k<5;k++){for(let q=0;q<=k;q++)cyl(0.22,0.22,0.06,0xe0b034,4.2+k*0.55,0.92+q*0.065,-2,false,{m:.8,r:.25,ns:true});}
      sph(0.5,0xf59ac0,6.8,1.3,-2,{sy:0.85,r:.55});sph(0.14,0xf59ac0,6.5,1.78,-1.9,{r:.5});sph(0.14,0xf59ac0,7.1,1.78,-1.9,{r:.5});[-0.25,0.25].forEach(a=>cyl(0.07,0.07,0.25,0xf59ac0,6.8+a,0.97,-1.8,false,{ns:true}));
      table(-4,3,3.4,1.5,0xa6a08a,0.8);[-1,1].forEach(s=>{[0,1].forEach(q=>box(0.7,0.55,0.7,0x3f6a8a,-4+s*1.0,0.28,3+(q?1.4:-1.4),true,{r:.6}));});
      plant(-10.4,10,1.2,true);plant(10.4,-10,1.2,true);lamp(10.5,5,0xcfe8ff);
    }else if(T==="inner"){
      rug(-2,2,10,10,0x5a4a8a,true);
      for(let k=0;k<8;k++){const a=k/8*6.283;cushion(-2+Math.cos(a)*3.1,2+Math.sin(a)*3.1,[0x9a7ad8,0xd8a0c8,0x7ab0d8,0xe0b86a][k%4],0.55,Math.atan2(-Math.cos(a),-Math.sin(a)));}
      cyl(0.4,0.4,0.3,0x6a5a9a,-2,0.15,2,true,{r:.6});
      [[-2.4,1.6],[-1.6,2.5],[-2.3,2.5]].forEach((p,k)=>{cyl(0.07,0.07,0.28,0xf4ecd6,p[0],0.44,p[1],false,{r:.7,ns:true});const fl=sph(0.07,0xffd58a,p[0],0.64,p[1],{e:0xffb347,ei:3,sy:1.6,ns:true});anim.push(t=>{fl.scale.y=1.5+Math.sin(t*9+k*2)*0.25;});});
      const cl=glight(0xffb86a,14,10,-2,1.2,2);anim.push(t=>{cl.intensity=14+Math.sin(t*7)*2.5;});
      [[-9,-1],[-9,5],[5,-6],[5,8]].forEach((p,k)=>{cyl(0.02,0.02,1.2,0x888888,p[0],3.5,p[1],false,{ns:true});sph(0.34,0xfff0c8,p[0],2.9,p[1],{e:[0xffb0d0,0xb0d0ff,0xffe0a0,0xd0b0ff][k],ei:1.8,ns:true,r:.4});});
      plate("Ngồi yên, theo hơi thở",3.4,0.5,"#2a2150","#e0d0ff",-3,2.4,-ROOM+0.12,0,{border:"#9a7ad8"});
      cyl(1.0,1.0,0.1,0x3a8fb0,8.2,0.06,-1,false,{m:.3,r:.08,e:0x0a3a55,ei:0.5});plant(10.4,-10,1.3,true);plant(-10.4,10,1.3,true);
    }
  }
}
