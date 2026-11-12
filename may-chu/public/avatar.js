"use strict";
// ===== Nhân vật hiện đại: 17 mẫu (8 mẫu công sở + 4 mẫu trẻ + 2 em bé + 2 thiếu niên + 1 cô giáo lớn tuổi, có biểu cảm mặt), tỉ lệ người thật, trang phục và phụ kiện riêng =====
// Chỉ cần THREE. Dùng chung cho tòa nhà (canh.js, index.html) và trang trưng bày (nhan-vat.html).

const NHAN_VAT=[
  {ten:"Giảng viên",vai:"Vest xám, cà vạt xanh",gt:"m",da:0xe8b894,toc:{k:"short",c:0x2a1f1a},ao:"suit",aoM:0x3b4252,somi:0xf4f6f8,caVat:0x1f5fa8,duoi:"trousers",duoiM:0x353b49,giay:"oxford",giayM:0x1c1a1a,pk:["badge"]},
  {ten:"Cố vấn",vai:"Blazer xanh navy, váy bút chì",gt:"f",da:0xf0c8a8,toc:{k:"bun",c:0x1e1612},ao:"blazer",aoM:0x1f3558,somi:0xffffff,duoi:"pencil",duoiM:0x1f3558,giay:"heel",giayM:0x2a1c1c,pk:["badge","necklace"]},
  {ten:"Doanh nhân trẻ",vai:"Sơ mi trắng xắn tay, kính",gt:"m",da:0xd9a37e,toc:{k:"undercut",c:0x16120f},ao:"shirt",aoM:0xffffff,somi:0xffffff,duoi:"trousers",duoiM:0x2c3140,giay:"oxford",giayM:0x5a3a22,pk:["watch","glasses"]},
  {ten:"Chuyên gia sức khỏe",vai:"Áo blouse trắng, ống nghe",gt:"f",da:0xf3cfb2,toc:{k:"ponytail",c:0x3a2418},ao:"coat",aoM:0xf7f9fb,somi:0x4aa8a0,duoi:"trousers",duoiM:0x2f6f78,giay:"sneaker",giayM:0xf0f0f0,pk:["stetho","badge"]},
  {ten:"Nhà thiết kế",vai:"Áo len be, quần jean, túi đeo",gt:"f",da:0xe2b08e,toc:{k:"long",c:0x5a2e1a},ao:"sweater",aoM:0xd8c4a0,somi:0xd8c4a0,duoi:"jeans",duoiM:0x3f5f8a,giay:"sneaker",giayM:0xf4f0e8,pk:["bag"]},
  {ten:"Học viên năng động",vai:"Hoodie xanh ngọc, ba lô",gt:"m",da:0xc98f68,toc:{k:"short",c:0x120e0c},ao:"hoodie",aoM:0x3f9a8a,somi:0x3f9a8a,duoi:"jeans",duoiM:0x2c3445,giay:"sneaker",giayM:0xf0f0f0,pk:["backpack"]},
  {ten:"Mentor",vai:"Polo xanh rêu, tóc bạc, kính",gt:"m",da:0xe6b898,toc:{k:"grey",c:0xc9c9c9},ao:"polo",aoM:0x2f5f4a,somi:0x2f5f4a,duoi:"trousers",duoiM:0xb8a888,giay:"oxford",giayM:0x3a2a1a,pk:["glasses"]},
  {ten:"Áo dài",vai:"Áo dài truyền thống, tóc ngang vai",gt:"f",da:0xf2cdb0,toc:{k:"bob",c:0x1a1210},ao:"aodai",aoM:0x9a2f3f,somi:0x9a2f3f,duoi:"trousers",duoiM:0xf5efe4,giay:"heel",giayM:0xf5efe4,pk:["necklace"]},
  {ten:"Cô gái áo thun",vai:"Áo thun kem, quần jean, tóc đen dài",gt:"f",da:0xeec8a4,toc:{k:"long",c:0x17110e},ao:"tee",aoM:0xf3ebdc,somi:0xf3ebdc,duoi:"jeans",duoiM:0x4f74a0,giay:"sneaker",giayM:0xf4f0e8,pk:[]},
  {ten:"Cô gái váy liền",vai:"Váy liền hồng nhạt, tóc buộc đuôi ngựa",gt:"f",da:0xf0cba8,toc:{k:"ponytail",c:0x1b130f},ao:"dress",aoM:0xd9a6b4,somi:0xd9a6b4,duoi:"skirt",duoiM:0xd9a6b4,giay:"sneaker",giayM:0xf2eee6,pk:["necklace"]},
  {ten:"Chàng trai sơ mi",vai:"Sơ mi xanh nhạt, quần tây xám",gt:"m",da:0xe2b88f,toc:{k:"short",c:0x120d0b},ao:"shirt",aoM:0xdfe7ef,somi:0xdfe7ef,duoi:"trousers",duoiM:0x3c424c,giay:"sneaker",giayM:0xf0f0f0,pk:["watch"]},
  {ten:"Cô gái chân váy",vai:"Áo thun xanh mint, chân váy xanh đậm, tóc bob",gt:"f",da:0xecc6a2,toc:{k:"bob",c:0x15100d},ao:"tee",aoM:0x9ec3b0,somi:0x9ec3b0,duoi:"skirt",duoiM:0x2f3b55,giay:"sneaker",giayM:0xf4f0e8,pk:[]},
  {ten:"Bé gái",vai:"3 tuổi, áo thun, quần jean",gt:"f",da:0xf0cba8,toc:{k:"bob",c:0x17110e},ao:"tee",aoM:0x3f6fb0,somi:0x3f6fb0,duoi:"jeans",duoiM:0x4f74a0,giay:"sneaker",giayM:0xb0502a,pk:[],be:0.56},
  {ten:"Bé trai",vai:"6 tuổi, sơ mi, quần jean",gt:"m",da:0xe2b88f,toc:{k:"short",c:0x120d0b},ao:"shirt",aoM:0x2c3550,somi:0x2c3550,duoi:"jeans",duoiM:0x3f5f8a,giay:"sneaker",giayM:0xb0502a,pk:[],be:0.68},
  {ten:"Thiếu niên nam",vai:"15 tuổi, áo thun, quần jean",gt:"m",da:0xe2b88f,toc:{k:"short",c:0x120d0b},ao:"tee",aoM:0x2f5f8a,somi:0x2f5f8a,duoi:"jeans",duoiM:0x3f5f8a,giay:"sneaker",giayM:0xf0f0f0,pk:[],be:0.95},
  {ten:"Thiếu niên nữ",vai:"15 tuổi, áo thun, quần túi hộp",gt:"f",da:0xf0cba8,toc:{k:"ponytail",c:0x17110e},ao:"tee",aoM:0xf3ebdc,somi:0xf3ebdc,duoi:"jeans",duoiM:0x5a5a48,giay:"sneaker",giayM:0xf4f0e8,pk:[],be:0.93},
  {ten:"Cô giáo lớn tuổi",vai:"Vest đen, chân váy, tóc muối tiêu",gt:"f",da:0xe8c0a0,toc:{k:"bob",c:0x9a9a96},ao:"blazer",aoM:0x1f2430,somi:0xffffff,duoi:"pencil",duoiM:0x1f2430,giay:"heel",giayM:0x1a1414,pk:["necklace"]}
];
// Nhóm: nam, nu, betrai, begai (nhân vật có "be" là bạn nhỏ, gồm cả thiếu niên 15 tuổi)
const NHOM_NV=[{k:"nam",ten:"Nam",bieu:"👨"},{k:"nu",ten:"Nữ",bieu:"👩"},{k:"betrai",ten:"Bạn trai nhỏ",bieu:"👦"},{k:"begai",ten:"Bạn gái nhỏ",bieu:"👧"}];
function nhomCuaNv(i){const D=NHAN_VAT[((i|0)%NHAN_VAT.length+NHAN_VAT.length)%NHAN_VAT.length];return D.be?(D.gt==="m"?"betrai":"begai"):(D.gt==="m"?"nam":"nu");}
function dsNvNhom(k){const r=[];NHAN_VAT.forEach((d,i)=>{if(nhomCuaNv(i)===k)r.push(i);});return r;}
// chọn nhân vật hợp tuổi trong nhóm (bé ≤4 tuổi: 3 tuổi; ≤10: 6 tuổi; lớn hơn: thiếu niên)
function nvHopTuoi(k,tuoi){const ds=dsNvNhom(k);if(k==="nam"||k==="nu")return ds[0];
  ds.sort((a,b)=>NHAN_VAT[a].be-NHAN_VAT[b].be);return tuoi<=4?ds[0]:(tuoi<=10?ds[1]:ds[ds.length-1]);}
// 5 bảng màu cho áo chính: 0 = màu gốc của mẫu
const MAU_AO=[null,0x1f3558,0x7a2f3a,0x2f5f4a,0x5a4a8a];

const _mc=new Map(),_gc=new Map();
function _mat(c,r,m,two){const k=c+"/"+(r===undefined?0.7:r)+"/"+(m||0)+"/"+(two?1:0);let x=_mc.get(k);
  if(!x){x=new THREE.MeshStandardMaterial({color:c,roughness:r===undefined?0.7:r,metalness:(m||0)*0.3,side:two?THREE.DoubleSide:THREE.FrontSide});_mc.set(k,x);}return x;}
function _geo(k,fn){let g=_gc.get(k);if(!g){g=fn();_gc.set(k,g);}return g;}
const _S=()=>_geo("s",()=>new THREE.SphereGeometry(1,22,16));
const _B=()=>_geo("b",()=>new THREE.BoxGeometry(1,1,1));
const _C=()=>_geo("c",()=>new THREE.CylinderGeometry(1,1,1,20));
function _add(p,geo,mat,x,y,z,sx,sy,sz,rx,ry,rz){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);
  if(rx||ry||rz)m.rotation.set(rx||0,ry||0,rz||0);m.castShadow=true;m.receiveShadow=true;p.add(m);return m;}
// tiện tay: ellipsoid / box / cylinder (bán kính trên, dưới tuỳ biến bằng tỉ lệ)
const E=(p,mat,x,y,z,a,b,c,rx,ry,rz)=>_add(p,_S(),mat,x,y,z,a,b,c,rx,ry,rz);
const X=(p,mat,x,y,z,w,h,d,rx,ry,rz)=>_add(p,_B(),mat,x,y,z,w,h,d,rx,ry,rz);
function Y(p,mat,x,y,z,r,h,rx,ry,rz){return _add(p,_C(),mat,x,y,z,r,h,r,rx,ry,rz);}
function taper(p,mat,x,y,z,rt,rb,h,rx,ry,rz){const g=_geo("t"+rt+"/"+rb,()=>new THREE.CylinderGeometry(rt,rb,1,20));return _add(p,g,mat,x,y,z,1,h,1,rx,ry,rz);}
function lathe(pts,key){return _geo("l"+key,()=>new THREE.LatheGeometry(pts.map(a=>new THREE.Vector2(a[0],a[1])),28));}

const _TORSO={
  m:[[0.16,0.9],[0.17,1.0],[0.178,1.1],[0.2,1.24],[0.222,1.36],[0.19,1.46],[0.08,1.52]],
  f:[[0.158,0.9],[0.145,1.0],[0.135,1.1],[0.15,1.22],[0.18,1.34],[0.165,1.45],[0.07,1.5]]
};

function makeAvatar(idx,colorIdx,scale){
  const D=NHAN_VAT[((idx|0)%NHAN_VAT.length+NHAN_VAT.length)%NHAN_VAT.length];
  const nam=D.gt==="m";
  let aoM=D.aoM;const alt=MAU_AO[(colorIdx|0)%MAU_AO.length];
  if(alt&&D.ao!=="coat"&&D.ao!=="shirt")aoM=alt;
  const skin=_mat(D.da,0.55),hair=_mat(D.toc.c,0.8),dark=_mat(0x15110f,0.5);
  const g=new THREE.Group(),body=new THREE.Group();g.add(body);
  const ao=_mat(aoM,0.55,0,true),somi=_mat(D.somi,0.6,0,true),duoi=_mat(D.duoiM,0.7);
  const sx=nam?0.94:0.85;                      // bề ngang vai
  // ---- chân và giày ----
  const lg=D.duoi==="skirt"?skin:duoi;
  const mkLeg=(s)=>{const p=new THREE.Group();p.position.set(s*(nam?0.09:0.078),0.9,0);g.add(p);
    if(D.duoi==="pencil")taper(p,_mat(0x2a2124,0.5),0,-0.43,0,0.056,0.04,0.84);
    else taper(p,lg,0,-0.42,0,nam?0.075:0.066,nam?0.052:0.044,0.84);
    if(D.duoi!=="pencil")Y(p,lg,0,-0.84,0,nam?0.056:0.05,0.04);
    const sh=_mat(D.giayM,D.giay==="oxford"||D.giay==="heel"?0.35:0.7);
    if(D.giay==="heel"){E(p,sh,0,-0.862,0.035,0.045,0.03,0.095);X(p,sh,0,-0.84,-0.02,0.04,0.07,0.03);}
    else if(D.giay==="sneaker"){E(p,sh,0,-0.855,0.04,0.058,0.04,0.115);X(p,_mat(0xe8e8e8,0.8),0,-0.884,0.04,0.11,0.02,0.24);}
    else E(p,sh,0,-0.858,0.04,0.056,0.038,0.12);
    return p;};
  const legL=mkLeg(-1),legR=mkLeg(1);
  // ---- váy bút chì / áo dài (che chân, gắn vào thân dưới) ----
  if(D.duoi==="pencil"){const sk=taper(g,duoi,0,0.68,0,0.172,0.145,0.52);sk.scale.z=0.82;}
  if(D.duoi==="skirt"){const sk=taper(g,duoi,0,0.76,0,0.15,0.26,0.4);sk.scale.z=0.85;}   // chân váy / váy liền
  // ---- thân ----
  const torsoPts=_TORSO[D.gt];
  const bodyShape=(m,k,sc,yo)=>{const t=new THREE.Mesh(lathe(torsoPts,D.gt),m);t.scale.set(sc*1.12*sx,1,sc*0.7);t.position.y=yo||0;t.castShadow=true;t.receiveShadow=true;body.add(t);return t;};
  const formal=D.ao==="suit"||D.ao==="blazer"||D.ao==="coat";
  const tw=nam?0.2:0.165;                    // bán kính ngực để đặt chi tiết mặt trước
  const front=tw*0.7+0.004;
  E(body,duoi,0,0.93,0,0.15*sx,0.085,0.1);                 // hông
  if(formal){
    bodyShape(somi,0,0.97);
    const jk=bodyShape(ao,1,1.07);
    if(D.ao==="coat"){ // áo blouse dài tới đầu gối
      const lc=taper(body,ao,0,0.78,0,0.17*sx*1.08,0.2*sx*1.1,0.62);lc.scale.z=0.74;
      X(body,somi,0,1.27,front+0.03,0.1,0.36,0.012);
      [-1,1].forEach(s=>X(body,_mat(0xeaf0f4,0.6),s*0.065,1.3,front+0.04,0.05,0.4,0.012,0,0,s*0.18));
    }else{
      X(body,somi,0,1.29,front+0.032,0.1,0.34,0.012);                   // dải áo sơ mi giữa ngực
      [-1,1].forEach(s=>X(body,_mat(aoM,0.5),s*0.066,1.3,front+0.036,0.06,0.38,0.012,0,0,s*0.2));
      if(D.caVat){X(body,_mat(D.caVat,0.4),0,1.24,front+0.048,0.036,0.24,0.01);X(body,_mat(D.caVat,0.4),0,1.4,front+0.05,0.04,0.045,0.014);}
      if(D.ao==="blazer")[0,1].forEach(k=>E(body,_mat(0xd8c7a0,0.3,1),0,1.13-k*0.1,front+0.03,0.012,0.012,0.008));
    }
    // cổ áo
    [-1,1].forEach(s=>X(body,somi,s*0.032,1.5,0.04,0.045,0.03,0.04,0.3,0,s*0.25));
  }else if(D.ao==="shirt"){
    bodyShape(somi,0,1.0);
    [-1,1].forEach(s=>X(body,somi,s*0.03,1.5,0.045,0.05,0.03,0.04,0.3,0,s*0.3));
    X(body,_mat(0xdcdfe4,0.6),0,1.28,front+0.012,0.012,0.4,0.008);
  }else if(D.ao==="sweater"){
    bodyShape(ao,0,1.06);E(body,ao,0,1.5,0,0.075,0.04,0.075);
    taper(body,ao,0,0.94,0,0.178*sx*1.1,0.17*sx*1.1,0.1).scale.z=0.72;
  }else if(D.ao==="hoodie"){
    bodyShape(ao,0,1.1);
    E(body,ao,0,1.5,-0.06,0.1,0.07,0.085);                             // mũ trùm sau cổ
    X(body,_mat(shadeHex(aoM,0.85),0.7),0,1.02,front+0.032,0.24,0.1,0.02);   // túi bụng
    [-1,1].forEach(s=>Y(body,_mat(0xf4f4f4,0.7),s*0.035,1.4,front+0.02,0.006,0.1));
    taper(body,ao,0,0.93,0,0.186*sx*1.1,0.18*sx*1.1,0.1).scale.z=0.72;
  }else if(D.ao==="polo"){
    bodyShape(ao,0,1.04);
    [-1,1].forEach(s=>X(body,ao,s*0.036,1.5,0.045,0.052,0.03,0.04,0.3,0,s*0.35));
    X(body,_mat(0xe8e0cc,0.6),0,1.4,front+0.002,0.018,0.1,0.006);
  }else if(D.ao==="tee"||D.ao==="dress"){
    bodyShape(ao,0,1.03);
    X(body,_mat(shadeHex(aoM,0.86),0.7),0,1.505,0.04,0.075,0.014,0.05,0.35,0,0);   // cổ tròn
    if(D.ao==="tee")X(body,_mat(0xffffff,0.6),0,1.27,front+0.004,0.08,0.05,0.004);     // hình in trước ngực
    if(D.ao==="dress")taper(body,ao,0,0.99,0,0.166*sx*1.1,0.2*sx*1.1,0.1).scale.z=0.72; // đai váy
  }else if(D.ao==="aodai"){
    bodyShape(ao,0,1.04);
    [-1,1].forEach(s=>X(body,ao,s*0.02,1.5,0.05,0.045,0.04,0.045,0.2,0,s*0.2));  // cổ áo dài
    const L=0.9,w=0.25;                                                   // hai tà áo dài (trước và sau), xẻ hai bên
    [1,-1].forEach(s=>{const t=X(g,ao,0,0.54,s*0.088,w,L,0.014);t.rotation.x=s*0.04;});
    X(g,_mat(0xf2d9a8,0.4,1),0,1.32,front+0.01,0.03,0.18,0.008,0,0,0);   // hàng khuy
    X(g,_mat(0xe0b34a,0.35,1),0,0.96,0.0,0.35*sx,0.025,0.2);             // eo
  }
  // ---- cổ và đầu ----
  Y(body,skin,0,1.535,0,0.042,0.1);
  const head=new THREE.Group();head.position.set(0,1.64,0);body.add(head);
  E(head,skin,0,-0.004,0,0.09,0.118,0.098);                                   // sọ
  const face={eyes:[],brows:[],blush:[],mouth:null,mouthO:null};
  const lashM=_mat(0x14100e,0.5);
  [-1,1].forEach(s=>{E(head,skin,s*0.093,0,0,0.014,0.026,0.015);        // tai
    const eg=new THREE.Group();eg.position.set(s*0.037,0.012,0.092);eg.rotation.z=s*0.12;head.add(eg);   // mắt hạnh nhân, đuôi mắt hơi xếch
    E(eg,_mat(0xf4f4f4,0.4),0,0,0,0.014,0.01,0.006);                  // lòng trắng
    E(eg,dark,0,0,0.005,0.008,0.009,0.004);                           // tròng đen
    X(eg,lashM,0,0.0095,0.003,0.031,0.003,0.004);                     // viền mi trên
    face.eyes.push(eg);
    const br=X(head,hair,s*0.037,0.04,0.095,0.034,0.007,0.006,0,0,-s*0.06);br.userData.s=s;face.brows.push(br);   // lông mày
    const bl=new THREE.Mesh(_S(),new THREE.MeshBasicMaterial({color:0xff6f8a,transparent:true,opacity:0,depthWrite:false}));
    bl.scale.set(0.018,0.011,0.006);bl.position.set(s*0.06,-0.022,0.086);bl.rotation.y=s*0.5;head.add(bl);face.blush.push(bl);});
  E(head,_mat(shadeHex(D.da,0.93),0.55),0,-0.012,0.1,0.014,0.016,0.014); // mũi
  face.mouth=new THREE.Mesh(_geo("mouth",()=>new THREE.TorusGeometry(0.02,0.0035,6,14,Math.PI)),new THREE.MeshBasicMaterial({color:nam?0x9a5a50:0xc0505a,side:THREE.DoubleSide}));
  face.mouth.position.set(0,-0.047,0.094);head.add(face.mouth);
  face.mouthO=E(head,_mat(0x4a1414,0.5),0,-0.052,0.092,0.012,0.003,0.006);face.mouthO.visible=false;
  // ---- tóc ----
  const hc=new THREE.Mesh(_geo("hair",()=>new THREE.SphereGeometry(1,24,16,0,6.2832,0,1.6)),hair);
  hc.scale.set(0.099,0.123,0.107);hc.position.set(0,0.012,-0.008);hc.rotation.x=-0.32;hc.castShadow=true;head.add(hc);
  const k=D.toc.k;
  if(k==="short"||k==="grey"){X(head,hair,0.0,0.118,0.035,0.088,0.032,0.07,0.25,0,0);}
  else if(k==="undercut"){X(head,hair,0,0.125,0.015,0.082,0.05,0.12,0.12,0,0);}
  else if(k==="bun"){E(head,hair,0,0.125,-0.075,0.045,0.045,0.045);X(head,hair,-0.03,0.1,0.075,0.07,0.02,0.04,0.2,0,0.25);}
  else if(k==="ponytail"){E(head,hair,0,0.05,-0.1,0.04,0.05,0.035);taper(head,hair,0,-0.07,-0.125,0.03,0.015,0.24,0.35,0,0);}
  else if(k==="long"){E(head,hair,0,-0.1,-0.075,0.1,0.2,0.05);[-1,1].forEach(s=>X(head,hair,s*0.095,-0.06,0.01,0.025,0.19,0.07));}
  else if(k==="bob"){E(head,hair,0,-0.045,-0.04,0.108,0.1,0.092);[-1,1].forEach(s=>X(head,hair,s*0.098,-0.045,0.02,0.026,0.12,0.075));X(head,hair,0.03,0.1,0.08,0.08,0.02,0.035,0.1,0,0.3);}
  // ---- tay ----
  const dai=D.ao==="shirt"?0.27:(D.ao==="polo"?0.22:((D.ao==="tee"||D.ao==="dress")?0.17:0.62));              // độ dài tay áo
  const mkArm=(s)=>{const p=new THREE.Group();p.position.set(s*(nam?0.232:0.192),1.4,0);p.rotation.z=s*0.04;body.add(p);
    taper(p,skin,0,-0.31,0,0.043,0.034,0.62);
    const sl=Math.min(dai,0.62),smat=D.ao==="shirt"||D.ao==="polo"||D.ao==="sweater"||D.ao==="hoodie"||D.ao==="aodai"||D.ao==="tee"||D.ao==="dress"?ao:(D.ao==="coat"?ao:ao);
    taper(p,D.ao==="shirt"?somi:smat,0,-sl/2+0.03,0,0.056,0.047,sl).scale.z=1;
    E(p,skin,0,-0.645,0,0.038,0.048,0.03);
    if(D.pk.indexOf("watch")>=0&&s>0){Y(p,_mat(0x9aa4b0,0.3,1),0,-0.58,0,0.043,0.03);}
    return p;};
  const armL=mkArm(-1),armR=mkArm(1);
  if(formal||D.ao==="coat")[-1,1].forEach(s=>E(body,ao,s*(nam?0.222:0.185),1.39,0,0.05,0.046,0.05)); // vai áo
  // ---- phụ kiện ----
  const has=(n)=>D.pk.indexOf(n)>=0;
  if(has("glasses")){const gm=_mat(D.ao==="shirt"?0x222222:0x8a6a3a,0.3,1);
    [-1,1].forEach(s=>{const r=new THREE.Mesh(_geo("ring",()=>new THREE.TorusGeometry(0.03,0.0045,8,22)),gm);r.position.set(s*0.038,0.012,0.102);r.castShadow=true;head.add(r);});
    X(head,gm,0,0.014,0.104,0.02,0.005,0.005);}
  if(has("badge")){X(body,_mat(0x2f5f9a,0.6),-0.045,1.38,front-0.005,0.012,0.22,0.004,0,0,0.0);
    X(body,_mat(0xffffff,0.5),-0.045,1.2,front+0.012,0.05,0.07,0.006);X(body,_mat(0x3f8fd1,0.5),-0.045,1.225,front+0.016,0.05,0.016,0.004);}
  if(has("necklace")){const nk=new THREE.Mesh(_geo("neck",()=>new THREE.TorusGeometry(0.055,0.004,8,24,Math.PI)),_mat(0xe0b34a,0.3,1));nk.rotation.set(Math.PI/2+0.3,0,Math.PI);nk.position.set(0,1.495,0.045);body.add(nk);E(body,_mat(0xe0b34a,0.3,1),0,1.435,front+0.012,0.012,0.012,0.008);}
  if(has("stetho")){const st=new THREE.Mesh(_geo("steth",()=>new THREE.TorusGeometry(0.085,0.007,8,24,Math.PI*1.2)),_mat(0x1f2430,0.5));st.rotation.set(0.15,0,Math.PI+0.3);st.position.set(0,1.46,0.03);st.scale.z=0.7;body.add(st);
    Y(body,_mat(0xaab4c0,0.3,1),-0.06,1.3,front+0.02,0.02,0.012,Math.PI/2,0,0);}
  if(has("bag")){X(body,_mat(0x8a5a3a,0.6),0,1.2,0.0,0.026,0.72,0.012,0,0,0.0).rotation.set(0,0,0.55);
    X(body,_mat(0x8a5a3a,0.6),-0.215,0.92,0.02,0.07,0.17,0.2);}
  if(has("backpack")){X(body,_mat(0x2b3b52,0.7),0,1.2,-0.15,0.28,0.38,0.13);X(body,_mat(0x1f2c3e,0.7),0,1.14,-0.22,0.2,0.16,0.04);
    [-1,1].forEach(s=>X(body,_mat(0x1f2c3e,0.7),s*0.1,1.33,0.01,0.04,0.28,0.2).rotation.x=0.0);}
  head.scale.setScalar(D.be?1.3:1.1);g.scale.setScalar((scale||1.13)*(D.be||1));   // D.be: em bé thu nhỏ cả người
  g.userData={body,armL,armR,legL,legR,phase:Math.random()*6.28,idx:D===NHAN_VAT[0]?0:NHAN_VAT.indexOf(D),face,emo:{name:"content",until:0,cur:Object.assign({},BIEUCAM.content)},blinkT:0,blinkUntil:0,faceT:0};
  _applyFace(g.userData,BIEUCAM.content.open);
  return g;
}

// ===== Biểu cảm khuôn mặt =====
// setBieuCam(g,"happy",3) đổi nét mặt (3 giây rồi về "content"; bỏ số giây thì giữ mãi). animFace(g) gọi mỗi khung hình để chuyển mượt và chớp mắt.
const BIEUCAM={
  content:{smile:0.45,brow:0,eye:0.9,open:0,blush:0.15},
  happy:{smile:0.85,brow:0,eye:1,open:0.1,blush:0.25},
  laugh:{smile:1,brow:-0.1,eye:0.5,open:0.55,blush:0.35},
  sad:{smile:-0.8,brow:0.9,eye:0.8,open:0,blush:0},
  angry:{smile:-0.65,brow:-1,eye:0.85,open:0.05,blush:0},
  worried:{smile:-0.25,brow:0.7,eye:1,open:0.12,blush:0},
  sleepy:{smile:0,brow:0.2,eye:0.3,open:0,blush:0},
  speaking:{smile:0.6,brow:0,eye:1,open:0.3,blush:0.2},
  thinking:{smile:-0.05,brow:0.4,eye:0.95,open:0,blush:0},
  listening:{smile:0.5,brow:0.2,eye:1,open:0,blush:0.2}
};
function setBieuCam(g,name,sec){const u=g&&g.userData;if(!u||!u.emo||!BIEUCAM[name])return;u.emo.name=name;u.emo.until=sec?performance.now()/1000+sec:0;}
function _applyFace(u,open){
  const f=u.face,c=u.emo.cur,blink=u.blinkUntil>performance.now()/1000;
  f.eyes.forEach(e=>{e.scale.y=Math.max(0.12,c.eye*(blink?0.1:1));});
  f.brows.forEach(b=>{b.rotation.z=-b.userData.s*(0.06+0.4*c.brow);b.position.y=0.04+0.004*c.brow;});
  const m=f.mouth;m.scale.set(0.9+0.25*Math.max(c.smile,0),(c.smile>=0?-1:1)*Math.max(Math.abs(c.smile),0.08),1);m.position.y=-0.047+0.007*c.smile;m.visible=open<0.35;
  f.mouthO.visible=open>0.08;f.mouthO.scale.set(0.012+0.004*open,0.003+0.014*open,0.006);f.mouthO.position.y=-0.052-open*0.006;
  f.blush.forEach(b=>{b.material.opacity=c.blush*0.6;});
}
function animFace(g){
  const u=g&&g.userData;if(!u||!u.face)return;
  const now=performance.now()/1000,dt=Math.min(0.1,u.faceT?now-u.faceT:0.016);u.faceT=now;
  if(u.emo.until&&now>u.emo.until){u.emo.name="content";u.emo.until=0;}
  const tg=BIEUCAM[u.emo.name]||BIEUCAM.content,k=Math.min(1,dt*8),c=u.emo.cur;
  for(const key in tg)if(key!=="open")c[key]+=(tg[key]-c[key])*k;
  let open=tg.open;
  if(u.emo.name==="speaking")open=0.2+0.3*Math.abs(Math.sin(now*11));else if(u.emo.name==="laugh")open=0.3+0.25*Math.abs(Math.sin(now*14));
  if(!u.blinkT)u.blinkT=now+2+Math.random()*3;
  if(now>u.blinkT){u.blinkUntil=now+0.13;u.blinkT=now+2.5+Math.random()*3;}
  _applyFace(u,open);
}
function shadeHex(n,f){const r=Math.min(255,Math.round(((n>>16)&255)*f)),g=Math.min(255,Math.round(((n>>8)&255)*f)),b=Math.min(255,Math.round((n&255)*f));return (r<<16)|(g<<8)|b;}
