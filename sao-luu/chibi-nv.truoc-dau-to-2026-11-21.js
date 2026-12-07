"use strict";
// ===== Nhân vật chibi cho tòa nhà (nối từ trang thử thu-nhan-vat-chibi, 2026-11-11) =====
// Nạp SAU avatar.js. Gói makeAvatar(idx, mau, scale, bo, vai): vẫn tạo nhân vật khối (để animatePerson/animFace chạy như cũ)
// rồi giấu nó và gắn một người chibi vào cùng nhóm. Mỗi người chibi là 1 lần vẽ, ~1.500 tam giác.
// Hình dáng lấy từ NHAN_VAT (da, tóc, màu áo, quần, kính) nên mỗi vai vẫn nhận ra được.
// vai = "giaovien" (máy chủ đã xác nhận mã MA_GV): thêm vòng vàng dưới chân + huy hiệu trên ngực (khung tên làm ở index.html).
// Tắt: ?chibi=0 hoặc window.CHIBI_TAT = true. Tự tắt nếu đang thử nhân vật .glb (?nv=1).
(function () {
  const Q = new URLSearchParams(location.search);
  const TAT = Q.get("chibi") === "0" || window.CHIBI_TAT || typeof makeAvatar !== "function" || typeof THREE === "undefined" || (window.NVGLB && !window.NVGLB.tat);
  if (TAT) { window.CHIBI = { tat: true }; return; }
  const T = THREE, PI = Math.PI;
  const SKY = new T.Color(0xbfe6ff);
  const C = h => new T.Color(h);
  // ---------- hình học chibi gộp 1 khối ----------
  // part: 0 đầu(da), 1 tóc, 2 áo/mũ, 3 quần, 4 giày
  // limb: 0 thân, 1 đùi trái, 2 đùi phải, 3 tay trái, 4 tay phải, 5 đầu, 6 cẳng+giày trái, 7 cẳng+giày phải
  // msk: bit s bật = hiện với kiểu tóc s (0 ngắn, 1 búi, 2 hai bím, 3 dài, 4 mũ, 5 xù)
  // Mặt (mắt, mũi, miệng, má hồng, kính) KHÔNG phải hình học: vẽ bằng shader, không tốn tam giác.
  // Dáng NGƯỜI LỚN (2026-11-12, user: "trẻ con quá, làm trưởng thành, lịch sự"): đầu ~1/5 chiều cao, có cổ, tay có bàn tay.
  // Tổng chiều cao vẫn ~1,12 đơn vị như bản chibi cũ (cỡ, camera, bảng tên không đổi). Bé (kid) phóng đầu to lại trong shader.
  const HY = 1.0, HR = 0.12, HK = HR / 0.3;          // tâm đầu, bán kính đầu, hệ số thu từ đầu chibi cũ (0,3)
  function buildChibi(q) {
    const pos = [], nor = [], part = [], limb = [], piv = [], msk = [];
    function add(g, o) {
      g = g.index ? g.toNonIndexed() : g;
      if (o.s) g.scale(o.s[0], o.s[1], o.s[2]);
      if (o.r) { g.rotateX(o.r[0] || 0); g.rotateZ(o.r[1] || 0); }
      g.translate(o.t[0], o.t[1], o.t[2]);
      if (o.l === 5 && !o.moi) { g.translate(0, -0.74, 0); g.scale(HK, HK, HK); g.translate(0, HY, 0); }   // đầu: thu về cỡ người lớn
      const P = g.attributes.position.array, N = g.attributes.normal.array, pv = o.pv || [0, 0, 0];
      for (let i = 0; i < P.length; i += 3) { pos.push(P[i], P[i + 1], P[i + 2]); nor.push(N[i], N[i + 1], N[i + 2]); part.push(o.p); limb.push(o.l || 0); piv.push(pv[0], pv[1], pv[2]); msk.push(o.m === undefined ? 63 : o.m); }
    }
    const s = q ? 6 : 18, s2 = q ? 4 : 13, e = 6, e2 = 4;
    add(new T.SphereGeometry(0.3, s, s2), { p: 0, l: 5, t: [0, 0.74, 0] });                                   // đầu to
    add(new T.SphereGeometry(0.325, s, s2, 0, PI * 2, 0, PI * 0.52), { p: 1, l: 5, t: [0, 0.77, -0.02], r: [-0.25], m: q ? 63 : 15 }); // tóc ngắn (nền)
    if (!q) {
      add(new T.SphereGeometry(0.11, e, e2), { p: 1, l: 5, t: [0, 1.07, -0.03], m: 2 });                       // búi
      for (const sx of [-1, 1]) add(new T.SphereGeometry(0.1, e, e2), { p: 1, l: 5, t: [sx * 0.33, 0.6, -0.04], m: 4 }); // hai bím
      add(new T.SphereGeometry(0.3, e, e2), { p: 1, l: 5, moi: 1, s: [0.43, 0.62, 0.22], t: [0, 0.93, -0.06], m: 8 });    // tóc dài sau lưng
      // mũ (part 5 = màu mũ riêng; msk 1000 + số mũ)
      add(new T.SphereGeometry(0.34, e, e2, 0, PI * 2, 0, PI * 0.5), { p: 5, l: 5, t: [0, 0.83, -0.01], m: 1001 });          // 1 lưỡi trai
      add(new T.BoxGeometry(0.34, 0.03, 0.2), { p: 5, l: 5, t: [0, 0.84, 0.3], m: 1001 });
      add(new T.SphereGeometry(0.355, e, e2, 0, PI * 2, 0, PI * 0.5), { p: 5, l: 5, t: [0, 0.77, -0.01], m: 1002 });         // 2 mũ len + chỏm bông
      add(new T.SphereGeometry(0.07, 5, 4), { p: 5, l: 5, t: [0, 1.13, 0], m: 1002 });
      add(new T.CylinderGeometry(0.58, 0.58, 0.025, 12), { p: 5, l: 5, t: [0, 0.85, 0], m: 1003 });                           // 3 rộng vành
      add(new T.SphereGeometry(0.345, e, e2, 0, PI * 2, 0, PI * 0.5), { p: 5, l: 5, t: [0, 0.84, -0.01], m: 1003 });
      add(new T.CylinderGeometry(0.2, 0.23, 0.08, 10), { p: 5, l: 5, t: [0, 1.08, 0], m: 1004 });                             // 4 vương miện
      for (const [cx, cz] of [[0, 0.2], [0.19, -0.1], [-0.19, -0.1], [0.14, 0.14], [-0.14, 0.14]]) add(new T.ConeGeometry(0.05, 0.11, 4), { p: 5, l: 5, t: [cx, 1.18, cz], m: 1004 });
      add(new T.SphereGeometry(0.35, e, e2), { p: 1, l: 5, t: [0, 0.82, -0.1], m: 32 });                        // tóc xù
    }
    const r8 = q ? 6 : 10;
    add(new T.CylinderGeometry(0.045, 0.058, 0.1, 10), { p: 6, t: [0, 0.9, 0] });                          // cổ (da): hơi loe ở chân cổ cho liền với vai; đầu được nâng 0.06 trong shader để cổ lộ ra
    add(new T.CylinderGeometry(0.12, 0.116, 0.32, r8), { p: 2, t: [0, 0.74, 0] });                          // thân áo (vai hẹp lại gần cổ 2026-11-16; tay áo dịch vào theo)
    add(new T.CylinderGeometry(0.064, 0.121, 0.05, r8, 1), { p: 2, s: [1, 1, 0.85], t: [0, 0.885, 0] });            // dốc vai lên cổ (cơ thang): mềm, không còn mặt phẳng + góc gãy; đỉnh 0.91 nên cổ vẫn lộ
    add(new T.CylinderGeometry(0.118, 0.12, 0.08, r8), { p: 3, t: [0, 0.56, 0] });                           // hông (quần)
    add(new T.CylinderGeometry(0.12, 0.2, 0.36, r8), { p: 3, t: [0, 0.4, 0], m: 64 });                       // váy dài tới gối: chỉ nữ
    for (const sx of [-1, 1]) {
      const ch = sx < 0 ? 1 : 2, ta = sx < 0 ? 3 : 4;
      // chân có đầu gối (khớp ở y=0.30): đùi = limb ch (quay quanh hông), cẳng + giày = limb ch+5 (gập gối rồi quay theo đùi)
      add(new T.BoxGeometry(0.085, 0.27, 0.095), { p: 3, l: ch, pv: [0, 0.55, 0], t: [sx * 0.062, 0.425, 0] });          // đùi
      add(new T.BoxGeometry(0.078, 0.27, 0.088), { p: 3, l: ch + 5, pv: [0, 0.55, 0], t: [sx * 0.062, 0.175, 0] });      // cẳng chân
      add(new T.BoxGeometry(0.09, 0.05, 0.16), { p: 4, l: ch + 5, pv: [0, 0.55, 0], t: [sx * 0.062, 0.025, 0.025] });    // giày
      add(new T.CylinderGeometry(0.031, 0.027, 0.36, 8), { p: 2, l: ta, pv: [sx * 0.153, 0.9, 0], t: [sx * 0.158, 0.72, 0], r: [0, sx * 0.06] });  // tay áo (ống tròn thay hộp vuông cho mềm)
      add(new T.SphereGeometry(0.034, 8, 6), { p: 2, l: ta, pv: [sx * 0.153, 0.9, 0], t: [sx * 0.153, 0.882, 0] });       // mỏm vai tròn: nối thân với tay
      add(new T.BoxGeometry(0.048, 0.07, 0.05), { p: 6, l: ta, pv: [sx * 0.153, 0.9, 0], t: [sx * 0.168, 0.505, 0] });    // bàn tay
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
    const pl = []; for (let i = 0; i < part.length; i++) pl.push(part[i], limb[i], msk[i]);
    g.setAttribute("pl", new T.Float32BufferAttribute(pl, 3));   // part, limb, msk gộp 1 thuộc tính (điện thoại chỉ có 16 khe)
    g.setAttribute("pivot", new T.Float32BufferAttribute(piv, 3));
    return g;
  }
  const gFull = buildChibi(false);
  const VS = `
    attribute vec3 pl; attribute vec3 pivot; attribute vec4 i0; attribute vec4 i1; attribute vec4 i2; attribute vec4 i3; attribute vec4 i4; attribute vec4 i5;
    uniform float uT; varying float vFem; varying float vKid; varying float vPart; varying float vPat; varying float vPh; varying vec3 vC; varying float vL; varying float vFog; varying vec3 vF; varying float vHd; varying float vEx; varying float vGl; varying vec3 vP;
    void main(){
      float part = pl.x, limb = pl.y, msk = pl.z;
      float fem = floor(i0.w / 8.0), sty = i0.w - fem * 8.0;
      float kid = floor(i1.w / 4.0), gl = i1.w - kid * 4.0; float hat = i4.x, pat = i4.y;
      vec3 cSkin = i0.xyz, cHair = i1.xyz, cShirt = i2.xyz, cPants = i3.xyz;
      float on;
      if (msk > 999.5) on = abs(msk - 1000.0 - hat) < 0.5 ? 1.0 : 0.0;
      else { on = mod(floor(msk / exp2(sty)), 2.0); if (msk > 63.5) on = fem; if (hat > 0.5 && (abs(msk - 2.0) < 0.5 || abs(msk - 32.0) < 0.5)) on = 0.0; }
      if (on < 0.5) { vC = vec3(0.0); vL = 0.0; vFog = 0.0; vF = vec3(0.0); vHd = 0.0; vEx = 0.0; vGl = 0.0; vFem = 0.0; vKid = 0.0; vPart = 0.0; vPat = 0.0; vPh = 0.0; gl_Position = vec4(2.0,2.0,2.0,1.0); return; }
      float mv = i3.w; float sit = mv < -0.5 ? 1.0 : 0.0; mv = max(mv, 0.0);   // mv = -1: đang ngồi
      float wv = i4.z; float ph = uT * (6.0 + mv*2.0) + i4.w;
      float sw = sin(ph) * 0.5 * min(mv,1.0);
      float a = 0.0;
      if (limb==1.0 || limb==6.0) a = sw; else if (limb==2.0 || limb==7.0) a = -sw; else if (limb==3.0) a = -sw; else if (limb==4.0) a = wv > 0.5 ? 0.0 : sw;
      // góc gập gối (chỉ cẳng chân limb 6/7): đi thì gập khi chân vung ra trước; ngồi thì cẳng buông thẳng xuống
      float ak = 0.0;
      if (limb > 5.5) { float fw = limb < 6.5 ? -cos(ph) : cos(ph); float mm = min(mv, 1.0); ak = mm * (0.1 + 0.65 * max(fw, 0.0)); }
      if (sit > 0.5) { if ((limb < 2.5 && limb > 0.5) || limb > 5.5) a = -1.5; else if (limb > 2.5 && limb < 4.5) a = -0.6; if (limb > 5.5) ak = 1.5; }   // ngồi: đùi ngang, cẳng buông xuống, tay hơi đưa trước
      vec3 p = position, n = normal;
      if (limb > 4.5 && limb < 5.5) { vec3 nk = vec3(0.0, 0.9, 0.0); p = nk + (p - nk) * mix(1.0, 1.55, kid); p.y += 0.06; }   // bé: đầu to hơn so với thân
      else if (limb > 0.5) {
        if (limb > 5.5) {   // gập gối quanh (x, 0.30, 0) trước, rồi cả chân quay quanh hông bên dưới
          float ck = cos(ak), sk = sin(ak); vec3 dk = p - vec3(0.0, 0.30, 0.0);
          p = vec3(0.0, 0.30, 0.0) + vec3(dk.x, dk.y*ck - dk.z*sk, dk.y*sk + dk.z*ck);
          n = vec3(n.x, n.y*ck - n.z*sk, n.y*sk + n.z*ck);
        }
        float c = cos(a), s = sin(a); vec3 d = p - pivot;
        p = pivot + vec3(d.x, d.y*c - d.z*s, d.y*s + d.z*c);
        n = vec3(n.x, n.y*c - n.z*s, n.y*s + n.z*c);
      }
      if (limb == 4.0 && wv > 0.5) {   // vẫy tay chào
        float a2 = 2.5 + sin(uT * 10.0 + i4.w) * 0.35, c2 = cos(a2), s2 = sin(a2); vec3 sh = vec3(0.153, 0.9, 0.0), d2 = p - sh;
        p = sh + vec3(d2.x * c2 - d2.y * s2, d2.x * s2 + d2.y * c2, d2.z); n = vec3(n.x * c2 - n.y * s2, n.x * s2 + n.y * c2, n.z);
      }
      vPh = i4.w / 6.2832;
      vF = vec3(position.x/0.12, (position.y-1.0)/0.12, position.z/0.12); vP = position;
      vHd = part < 0.5 ? 1.0 : 0.0; vEx = i2.w; vGl = gl; vFem = fem; vKid = kid; vPart = part; vPat = pat;
      p.y += (abs(sin(ph)) * 0.04 * min(mv,1.0)) + sin(uT*2.0+i4.w)*0.006;
      vec3 col = part < 0.5 ? cSkin : part < 1.5 ? cHair : part < 2.5 ? cShirt : part < 3.5 ? cPants : part < 4.5 ? vec3(0.1,0.1,0.14) : part < 5.5 ? i5.xyz : cSkin;
      vec3 wn = normalize(mat3(instanceMatrix) * n);
      float d = dot(wn, normalize(vec3(0.4,0.8,0.5)));
      float l = mix(0.6, 1.0, smoothstep(-0.05, 0.15, d)) * mix(0.75, 1.0, smoothstep(0.0, 0.5, position.y));   // 2 mảng sáng tối kiểu hoạt hình + tối nhẹ ở chân
      float rim = pow(1.0 - clamp((viewMatrix * vec4(wn, 0.0)).z, 0.0, 1.0), 3.0) * 0.3;                      // viền sáng quanh người
      vC = col * l + rim * vec3(1.0, 0.96, 0.9) * 0.6; vL = l;
      vec4 wp = modelMatrix * instanceMatrix * vec4(p,1.0);
      vec4 mvp = viewMatrix * wp;
      vFog = clamp((length(mvp.xyz) - 60.0) / 120.0, 0.0, 1.0);
      gl_Position = projectionMatrix * mvp;
    }`;
  const FS = `
    uniform vec3 uSky; uniform float uFace; uniform float uT; varying float vPh;
    varying vec3 vC; varying float vL; varying float vFog; varying vec3 vF; varying float vHd; varying float vEx; varying float vGl; varying float vFem; varying float vKid; varying float vPart; varying float vPat; varying vec3 vP;
    float el(vec2 p, vec2 c, vec2 r){ return 1.0 - smoothstep(0.8, 1.0, length((p-c)/r)); }
    bool isE(float v){ return abs(vEx - v) < 0.5; }
    void main(){
      vec3 col = vC;
      if (vPat > 0.5 && abs(vPart - 2.0) < 0.5) {            // hoa văn áo
        float y = vF.y * 0.3 + 0.74; vec2 g = vec2(atan(vF.x, vF.z) * 3.0, y * 24.0); float pm = 0.0;
        if (vPat < 1.5) pm = step(0.5, fract(y * 14.0));
        else if (vPat < 2.5) pm = step(length(fract(g) - 0.5), 0.24);
        else pm = abs(step(0.5, fract(g.x * 0.8)) - step(0.5, fract(g.y * 0.8)));
        col = mix(col, vec3(1.0) * vL, pm * 0.6);
      }
      if (abs(vPart - 2.0) < 0.5 && vP.z > 0.0 && vP.y > 0.6 && vKid < 0.5) {   // lịch sự: cổ áo sơ mi trắng chữ V, nam thêm cà vạt
        float v = step(abs(vP.x), (vP.y - 0.8) * 0.45) * step(0.8, vP.y) * step(vP.y, 0.92);
        col = mix(col, vec3(0.97, 0.97, 0.95) * vL, v);
        if (vFem < 0.5) { float tie = step(abs(vP.x), 0.012 + (0.91 - vP.y) * 0.035) * step(0.64, vP.y) * step(vP.y, 0.91);
          col = mix(col, vec3(0.45, 0.08, 0.12) * vL, tie); }
        else col = mix(col, vec3(0.85, 0.7, 0.3) * vL, el(vP.xy, vec2(0.0, 0.82), vec2(0.014)));   // nữ: cúc áo vàng
      }
      if (vHd > 0.5 && uFace > 0.5 && vF.z > 0.12) {
        vec2 f = vF.xy; vec3 dark = vec3(0.12,0.08,0.1) * vL;
        // má hồng
        float bl = max(el(f, vec2(-0.56,-0.17), vec2(0.17,0.1)), el(f, vec2(0.56,-0.17), vec2(0.17,0.1)));
        col = mix(col, vec3(1.0,0.5,0.58) * vL, bl * mix(0.12, 0.45, vKid));   // người lớn: má hồng rất nhẹ
        // mắt
        bool closedL = isE(3.0) || isE(6.0), closedR = closedL || isE(4.0);
        vec2 er = (isE(2.0) ? vec2(0.085,0.11) : vec2(0.085,0.085)) * (1.0 + 0.4 * vKid);   // người lớn: mắt nhỏ, hơi dẹt
        float bk = fract(uT * 0.22 + vPh) < 0.04 ? 0.15 : 1.0; er.y *= bk;   // chớp mắt
        vec2 erl = closedL ? vec2(0.1,0.022) : er, err = closedR ? vec2(0.1,0.022) : er;
        float eL = el(f, vec2(-0.34,0.06), erl), eR = el(f, vec2(0.34,0.06), err);
        col = mix(col, dark, max(eL, eR));
        if (vFem > 0.5) { // mi dài cho nữ
          float lash = max(closedL ? 0.0 : el(f, vec2(-0.45,0.17), vec2(0.055,0.02)), closedR ? 0.0 : el(f, vec2(0.45,0.17), vec2(0.055,0.02)));
          col = mix(col, dark, lash);
        }
        if (vKid < 0.5) { // lông mày người lớn
          float bw = max(el(f, vec2(-0.36,0.27), vec2(0.15,0.028)), el(f, vec2(0.36,0.27), vec2(0.15,0.028)));
          col = mix(col, dark * 1.4, bw * 0.9);
        }
        float hl = max(closedL ? 0.0 : el(f, vec2(-0.32,0.09), vec2(0.02)), closedR ? 0.0 : el(f, vec2(0.36,0.09), vec2(0.02)));
        col = mix(col, vec3(1.0), hl * step(0.5, bk));
        // mũi: chấm nhỏ tối hơn da + chấm sáng
        col = mix(col, vC * 0.75, el(f, vec2(0.0,-0.1), vec2(0.05,0.032)) * 0.85);
        col = mix(col, vec3(1.0,0.95,0.9) * vL, el(f, vec2(0.012,-0.085), vec2(0.014)) * 0.6);
        // miệng
        float m = 0.0; vec3 mc = dark;
        if (isE(1.0)) { // cười toe: miệng mở hình chữ D
          m = el(f, vec2(0.0,-0.31), vec2(0.15, 0.04 + 0.06 * abs(sin(uT * 7.0 + vPh * 6.2832)))) * step(f.y, -0.27); mc = vec3(0.72,0.15,0.2) * vL;
        } else if (isE(2.0)) { // ngạc nhiên: chữ O
          m = el(f, vec2(0.0,-0.33), vec2(0.055,0.075)); mc = vec3(0.6,0.12,0.16) * vL;
        } else if (isE(5.0)) { // bình thường: vạch ngang
          m = (1.0 - smoothstep(0.012,0.024,abs(f.y + 0.31))) * step(abs(f.x), 0.09);
        } else if (isE(3.0)) { // buồn ngủ: chấm nhỏ
          m = el(f, vec2(0.0,-0.31), vec2(0.04,0.03));
        } else { // cười nhẹ (0), nháy mắt (4), vui nhắm mắt (6)
          m = (1.0 - smoothstep(0.016,0.03,abs(f.y - (-0.35 + 2.4*f.x*f.x)))) * step(abs(f.x), 0.17);
        }
        col = mix(col, mc, m);
        // kính: 1 tròn, 2 vuông, 3 râm
        if (vGl > 0.5) {
          vec2 cl = vec2(-0.34, 0.06), cr = vec2(0.34, 0.06); float r1, r2, ln = 0.0;
          if (vGl < 1.5) { r1 = 1.0 - smoothstep(0.0, 0.025, abs(length(f - cl) - 0.19)); r2 = 1.0 - smoothstep(0.0, 0.025, abs(length(f - cr) - 0.19)); }
          else {
            vec2 a = abs(f - cl), b = abs(f - cr); float d1 = max(a.x / 0.2, a.y / 0.15), d2 = max(b.x / 0.2, b.y / 0.15);
            r1 = 1.0 - smoothstep(0.0, 0.14, abs(d1 - 1.0)); r2 = 1.0 - smoothstep(0.0, 0.14, abs(d2 - 1.0));
            if (vGl > 2.5) ln = max(step(d1, 1.0), step(d2, 1.0)) * 0.92;
          }
          float br = (1.0 - smoothstep(0.012, 0.026, abs(f.y - 0.08))) * step(abs(f.x), 0.16);
          col = mix(col, vec3(0.2, 0.15, 0.12) * vL, max(max(max(r1, r2), br), ln));
        }
      }
      gl_FragColor = vec4(mix(col, uSky, vFog), 1.0);
    }`;
  const mat = new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uSky: { value: SKY }, uFace: { value: 1 } }, vertexShader: VS, fragmentShader: FS });

  // ---------- từ NHAN_VAT sang hình dáng chibi ----------
  const KIEU_TOC = { short: 0, undercut: 0, grey: 0, bun: 1, ponytail: 2, long: 3, bob: 3 };   // 0 ngắn, 1 búi, 2 hai bím, 3 dài
  const SC = 1.7, SC_BE = 1.15;                      // chiều cao chibi ~ bằng nhân vật khối cũ (người lớn), bé thấp hơn
  const IA = ["i0", "i1", "i2", "i3", "i4", "i5"];
  function nhinTu(idx, mau) {
    const D = NHAN_VAT[((idx | 0) % NHAN_VAT.length + NHAN_VAT.length) % NHAN_VAT.length];
    let aoM = D.aoM; const alt = (typeof MAU_AO !== "undefined") ? MAU_AO[(mau | 0) % MAU_AO.length] : 0;
    if (alt && D.ao !== "coat" && D.ao !== "shirt") aoM = alt;      // cùng luật đổi màu áo với nhân vật khối
    const kid = !!D.be && D.be < 0.8;
    const L = { fem: D.gt === "f", kid, skin: C(D.da), hair: C(D.toc.c), shirt: C(aoM), pants: C(D.duoiM), hatc: C(0xe53935),
      sty: KIEU_TOC[D.toc.k] || 0, gl: (D.pk || []).indexOf("glasses") >= 0 ? 1 : 0, hat: 0, pat: 0, exp: [0, 5, 0, 0, 5][idx % 5] };   // người lớn: mỉm cười nhẹ hoặc bình thường, không cười toe
    return { L, sc: kid ? SC_BE : SC * (D.be || 1), cao: (kid ? SC_BE : SC * (D.be || 1)) * 1.12 };
  }
  function fill(m, L, ph, mv, ex) {
    const g = m.geometry;
    g.attributes.i0.setXYZW(0, L.skin.r, L.skin.g, L.skin.b, L.sty + (L.fem ? 8 : 0)); g.attributes.i1.setXYZW(0, L.hair.r, L.hair.g, L.hair.b, L.gl + (L.kid ? 4 : 0));
    g.attributes.i2.setXYZW(0, L.shirt.r, L.shirt.g, L.shirt.b, ex); g.attributes.i3.setXYZW(0, L.pants.r, L.pants.g, L.pants.b, mv);
    g.attributes.i4.setXYZW(0, L.hat, L.pat, 0, ph); g.attributes.i5.setXYZW(0, L.hatc.r, L.hatc.g, L.hatc.b, 0);
    for (const k of IA) g.attributes[k].needsUpdate = true;
  }
  // bóng giả dưới chân (1 ảnh dùng chung)
  const shTex = (function () { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"); const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
    gr.addColorStop(0, "rgba(0,0,0,0.45)"); gr.addColorStop(0.6, "rgba(0,0,0,0.22)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const shGeo = new T.PlaneGeometry(2, 2); shGeo.rotateX(-PI / 2);
  const shMat = new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false });
  // dấu hiệu thầy cô: vòng vàng + huy hiệu
  const VANG = 0xf2b705;
  const ringGeo = new T.RingGeometry(0.34, 0.42, 28); ringGeo.rotateX(-PI / 2);
  const ringMat = new T.MeshBasicMaterial({ color: VANG, transparent: true, opacity: 0.95, depthWrite: false, side: T.DoubleSide });
  const badgeGeo = new T.CylinderGeometry(0.075, 0.075, 0.012, 16); badgeGeo.rotateX(PI / 2);
  const badgeMat = new T.MeshBasicMaterial({ color: VANG });
  const badgeGeo2 = new T.CylinderGeometry(0.042, 0.042, 0.014, 5); badgeGeo2.rotateX(PI / 2);
  const badgeMat2 = new T.MeshBasicMaterial({ color: 0xffffff });

  const dsach = new Set();
  const goc_mk = makeAvatar;
  makeAvatar = function (idx, mau, scale, bo, vai) {
    const g = goc_mk(idx, mau, scale);
    try {
      const { L, sc } = nhinTu(idx, mau);
      const kids = g.children.slice(); kids.forEach(c => { c.visible = false; });
      const m = new T.InstancedMesh(gFull.clone(), mat, 1);
      for (const k of IA) m.geometry.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(4), 4));
      m.setMatrixAt(0, new T.Matrix4().makeScale(sc, sc, sc)); m.count = 1; m.frustumCulled = false;
      fill(m, L, Math.random() * 6.28, 0, L.exp);
      const w = new T.Group(); w.add(m);
      const sh = new T.Mesh(shGeo, shMat); sh.scale.setScalar(0.42 * sc); sh.position.y = 0.03; sh.renderOrder = 1; w.add(sh);
      const gv = vai === "giaovien";
      if (gv) {
        const r = new T.Mesh(ringGeo, ringMat); r.scale.setScalar(sc * 1.05); r.position.y = 0.05; r.renderOrder = 2; w.add(r);
        const b = new T.Mesh(badgeGeo, badgeMat), b2 = new T.Mesh(badgeGeo2, badgeMat2);   // huy hiệu tròn vàng, ngôi sao trắng ở giữa
        b.position.set(-0.075 * sc, 0.8 * sc, 0.148 * sc); b2.position.set(-0.075 * sc, 0.8 * sc, 0.156 * sc); b.scale.setScalar(0.6); b2.scale.setScalar(0.6); w.add(b); w.add(b2);
      }
      g.add(w);
      g.userData.chibi = { m, L, sc, mv: 0, ex: L.exp, dd: 0, mat: 0, gv, kids };
      dsach.add(g);
    } catch (e) { console.warn("Chibi lỗi, giữ nhân vật khối:", e && e.message || e); g.children.forEach(c => { c.visible = true; }); }
    return g;
  };

  // biểu cảm theo setBieuCam của avatar.js: 0 cười nhẹ, 1 cười toe (miệng mở), 2 ngạc nhiên, 3 buồn ngủ, 5 bình thường, 6 vui
  const BC = { speaking: 1, laugh: 1, happy: 0, listening: 0, thinking: 5, worried: 2, content: null };
  // Lớp học nhúng (lop-nhung.js) đang phủ kín màn hình: cảnh ngủ, vòng lặp này cũng ngủ; đóng lớp thì dậy.
  let nguTick = false;
  window.addEventListener("lop-dong", () => { if (nguTick) { nguTick = false; requestAnimationFrame(tick); } });
  function tick(now) {
    if (window.LopNhung && LopNhung.dangMo()) { nguTick = true; return; }
    requestAnimationFrame(tick);
    mat.uniforms.uT.value = now / 1000;
    dsach.forEach(g => {
      const c = g.userData.chibi, u = g.userData;
      let k = g; while (k.parent) k = k.parent;
      if (!k.isScene) { if (++c.mat > 300) dsach.delete(g); return; }   // đã rời cảnh lâu thì thôi theo dõi (và giải phóng bộ nhớ)
      c.mat = 0;
      c.dd = Math.max(u.legL ? Math.abs(u.legL.rotation.x) : 0, c.dd * 0.9);   // animatePerson đung đưa chân khối: đọc đó làm tín hiệu "đang đi"
      const mv = u.ngoi ? -1 : c.dd > 0.15 ? 1 : 0;   // -1 = ngồi (xem shader)
      let ex = c.L.exp; const e = u.emo && BC[u.emo.name]; if (e !== undefined && e !== null) ex = e;
      if (mv !== c.mv || ex !== c.ex) { c.mv = mv; c.ex = ex; fill(c.m, c.L, c.m.geometry.attributes.i4.getW(0), mv, ex); }
    });
  }
  requestAnimationFrame(tick);
  // ---------- đám đông chibi: n người trong 1 lần vẽ (khu đô thị dùng) ----------
  // dd = CHIBI.damDong(n); dd.dat(i, {skin, hair, shirt, pants (mã màu), fem, kid, sty, gl, ex}); dd.di(i, true/false); dd.mesh.setMatrixAt(i, ...)
  function damDong(n) {
    const g = gFull.clone(), A = {};
    for (const k of IA) { A[k] = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute(k, A[k]); }
    const mesh = new T.InstancedMesh(g, mat, n); mesh.frustumCulled = false; mesh.castShadow = false;
    const c = new T.Color();
    function dat(i, o) {
      const ph = o.ph !== undefined ? o.ph : Math.random() * 6.28;
      c.set(o.skin); A.i0.setXYZW(i, c.r, c.g, c.b, (o.sty | 0) + (o.fem ? 8 : 0));
      c.set(o.hair); A.i1.setXYZW(i, c.r, c.g, c.b, (o.gl | 0) + (o.kid ? 4 : 0));
      c.set(o.shirt); A.i2.setXYZW(i, c.r, c.g, c.b, o.ex | 0);
      c.set(o.pants); A.i3.setXYZW(i, c.r, c.g, c.b, 0);
      A.i4.setXYZW(i, 0, 0, 0, ph); A.i5.setXYZW(i, 0.9, 0.22, 0.21, 0);
      for (const k of IA) A[k].needsUpdate = true;
    }
    function di(i, on) { const v = on ? 1 : 0; if (A.i3.getW(i) !== v) { A.i3.setW(i, v); A.i3.needsUpdate = true; } }
    return { mesh, dat, di, tiLe: SC };
  }
  window.CHIBI = { tat: false, cao: idx => nhinTu(idx, 0).cao, soDangChay: () => dsach.size, damDong };
})();
