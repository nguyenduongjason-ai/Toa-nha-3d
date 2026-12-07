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
    const s = q ? 6 : 16, s2 = q ? 4 : 12, e = 6, e2 = 4;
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
      // Dáng đầu to (2026-11-21, user chọn phương án C): chân/tay là ống tròn mảnh, tay chân là viên bi tròn, có mũ hoodie sau gáy
      add(new T.CylinderGeometry(0.045, 0.04, 0.27, 6), { p: 3, l: ch, pv: [0, 0.55, 0], t: [sx * 0.062, 0.425, 0] });          // đùi
      add(new T.CylinderGeometry(0.038, 0.034, 0.27, 6), { p: 3, l: ch + 5, pv: [0, 0.55, 0], t: [sx * 0.062, 0.175, 0] });      // cẳng chân
      add(new T.SphereGeometry(1, 6, 4), { p: 4, l: ch + 5, pv: [0, 0.55, 0], s: [0.055, 0.032, 0.09], t: [sx * 0.062, 0.03, 0.03] });    // giày bầu
      add(new T.CylinderGeometry(0.031, 0.027, 0.36, 8), { p: 2, l: ta, pv: [sx * 0.153, 0.9, 0], t: [sx * 0.158, 0.72, 0], r: [0, sx * 0.06] });  // tay áo (ống tròn thay hộp vuông cho mềm)
      add(new T.SphereGeometry(0.034, 8, 6), { p: 2, l: ta, pv: [sx * 0.153, 0.9, 0], t: [sx * 0.153, 0.882, 0] });       // mỏm vai tròn: nối thân với tay
      add(new T.SphereGeometry(0.042, 8, 5), { p: 6, l: ta, pv: [sx * 0.153, 0.9, 0], t: [sx * 0.168, 0.5, 0] });    // bàn tay: viên bi tròn
    }
    add(new T.SphereGeometry(0.1, 6, 4), { p: 2, s: [1.1, 0.55, 0.6], t: [0, 0.9, -0.085] });                 // mũ hoodie trùm sau gáy
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
    const pl = []; for (let i = 0; i < part.length; i++) pl.push(part[i], limb[i], msk[i]);
    g.setAttribute("pl", new T.Float32BufferAttribute(pl, 3));   // part, limb, msk gộp 1 thuộc tính (điện thoại chỉ có 16 khe)
    g.setAttribute("pivot", new T.Float32BufferAttribute(piv, 3));
    // pháp tuyến "mịn" riêng cho viền đen: trung bình các pháp tuyến của mọi đỉnh trùng vị trí (tránh gai nhọn ở mép khối/cổ/vai khi đẩy viền ra)
    const mp = new Map(), key = i => Math.round(pos[i * 3] * 2e3) + "," + Math.round(pos[i * 3 + 1] * 2e3) + "," + Math.round(pos[i * 3 + 2] * 2e3);
    for (let i = 0; i < pos.length / 3; i++) { const k = key(i), a = mp.get(k) || [0, 0, 0]; a[0] += nor[i * 3]; a[1] += nor[i * 3 + 1]; a[2] += nor[i * 3 + 2]; mp.set(k, a); }
    const on = new Float32Array(pos.length);
    for (let i = 0; i < pos.length / 3; i++) { const a = mp.get(key(i)), l = Math.hypot(a[0], a[1], a[2]) || 1; on[i * 3] = a[0] / l; on[i * 3 + 1] = a[1] / l; on[i * 3 + 2] = a[2] / l; }
    g.setAttribute("onor", new T.BufferAttribute(on, 3));
    return g;
  }
  const gFull = buildChibi(false);
  const VS = `
    attribute vec3 pl; attribute vec3 pivot; attribute vec4 i0; attribute vec4 i1; attribute vec4 i2; attribute vec4 i3; attribute vec4 i4; attribute vec4 i5;
    uniform float uT; varying vec3 vVN; varying vec3 vVP; varying float vFem; varying float vKid; varying float vPart; varying float vPat; varying float vPh; varying vec3 vC; varying float vL; varying float vFog; varying vec3 vF; varying float vHd; varying float vEx; varying float vGl; varying vec3 vP;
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
      if (limb > 4.5 && limb < 5.5) { vec3 nk = vec3(0.0, 0.9, 0.0); p = nk + (p - nk) * mix(1.67, 1.85, kid); p.y += 0.06; }   // dáng đầu to: đầu ~ 40% chiều cao (bé còn to hơn)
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
      if ((limb == 4.0 && wv > 0.5) || (limb == 3.0 && wv > 1.5)) {   // wv=1 vẫy tay chào (tay phải); wv=2 giơ HAI tay ăn mừng
        float sg = limb == 3.0 ? -1.0 : 1.0;
        float a2 = sg * ((wv > 1.5 ? 2.3 : 2.5) + sin(uT * (wv > 1.5 ? 12.0 : 10.0) + i4.w) * 0.3), c2 = cos(a2), s2 = sin(a2); vec3 sh = vec3(sg * 0.153, 0.9, 0.0), d2 = p - sh;
        p = sh + vec3(d2.x * c2 - d2.y * s2, d2.x * s2 + d2.y * c2, d2.z); n = vec3(n.x * c2 - n.y * s2, n.x * s2 + n.y * c2, n.z);
      }
      vPh = i4.w / 6.2832;
      vF = vec3(position.x/0.12, (position.y-1.0)/0.12, position.z/0.12); vP = position;
      vHd = part < 0.5 ? 1.0 : 0.0; vEx = i2.w; vGl = gl; vFem = fem; vKid = kid; vPart = part; vPat = pat;
      p.y += (abs(sin(ph)) * 0.04 * min(mv,1.0)) + sin(uT*2.0+i4.w)*0.006;
      vec3 col = part < 0.5 ? cSkin : part < 1.5 ? cHair : part < 2.5 ? max(cShirt, vec3(0.17, 0.18, 0.25)) : part < 3.5 ? cPants : part < 4.5 ? vec3(0.1,0.1,0.14) : part < 5.5 ? i5.xyz : cSkin;   // áo không tối hơn xám xanh đậm để còn thấy dây rút/túi
      vec3 wn = normalize(mat3(instanceMatrix) * n);
      float d = dot(wn, normalize(vec3(0.4,0.8,0.5)));
      float l = mix(0.6, 1.0, smoothstep(-0.05, 0.15, d)) * mix(0.75, 1.0, smoothstep(0.0, 0.5, position.y));   // 2 mảng sáng tối kiểu hoạt hình + tối nhẹ ở chân
      float rim = pow(1.0 - clamp((viewMatrix * vec4(wn, 0.0)).z, 0.0, 1.0), 3.0) * 0.3;                      // viền sáng quanh người
      vC = col * l + rim * vec3(1.0, 0.96, 0.9) * 0.6; vL = l;
      vec4 wp = modelMatrix * instanceMatrix * vec4(p,1.0);
      vec4 mvp = viewMatrix * wp;
      vVP = mvp.xyz; vVN = (viewMatrix * vec4(wn, 0.0)).xyz;   // cho viền một lần vẽ (Fresnel)
      vFog = clamp((length(mvp.xyz) - 60.0) / 120.0, 0.0, 1.0);
      gl_Position = projectionMatrix * mvp;
    }`;
  const FS = `
    uniform vec3 uSky; uniform float uFace; uniform float uT; uniform float uFr; varying vec3 vVN; varying vec3 vVP; varying float vPh;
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
      if (abs(vPart - 2.0) < 0.5 && vP.z > 0.03 && vP.y > 0.55 && vP.y < 0.9) {   // hoodie: túi bụng sẫm hơn + 2 dây rút trắng
        float pk = step(abs(vP.x), 0.072) * step(0.6, vP.y) * step(vP.y, 0.69);
        col = mix(col, col * 0.78, pk);
        float st = max(step(abs(vP.x - 0.028), 0.0055), step(abs(vP.x + 0.028), 0.0055)) * step(0.755, vP.y) * step(vP.y, 0.865);
        col = mix(col, vec3(0.96) * vL, st);
      }
      if (abs(vPart - 1.0) < 0.5) {   // tóc: dải sáng bóng cong trên đỉnh đầu + sẫm dần xuống gáy cho có khối
        float sh = smoothstep(0.3, 0.0, abs(vF.y - 0.85 + 0.35 * vF.x * vF.x)) * smoothstep(-0.3, 0.5, vF.z);
        col = col * mix(1.0, 0.75, smoothstep(0.3, -0.8, vF.y)) + vec3(0.2, 0.19, 0.22) * sh * vL;
      }
      if (vHd > 0.5 && uFace > 0.5 && vF.z > 0.12) {
        vec2 f = vF.xy; vec3 dark = vec3(0.12,0.08,0.1) * vL;
        // má hồng
        float bl = max(el(f, vec2(-0.56,-0.17), vec2(0.17,0.1)), el(f, vec2(0.56,-0.17), vec2(0.17,0.1)));
        col = mix(col, vec3(1.0,0.5,0.58) * vL, bl * mix(0.3, 0.5, vKid));   // má hồng
        // mắt
        bool happy6 = isE(6.0);   // mắt cười "^^"
        bool closedL = isE(3.0) || happy6, closedR = closedL || isE(4.0);
        vec2 er = (isE(2.0) ? vec2(0.1,0.13) : vec2(0.09,0.09)) * (1.0 + 0.3 * vKid);   // mắt chấm tròn, to vừa
        float bk = fract(uT * 0.22 + vPh) < 0.04 ? 0.15 : 1.0; er.y *= bk;   // chớp mắt
        if (isE(7.0)) er.y *= 0.55;   // tự đắc: mắt lim dim
        vec2 erl = closedL ? vec2(0.1,0.022) : er, err = closedR ? vec2(0.1,0.022) : er;
        float eL = el(f, vec2(-0.34,0.06), erl), eR = el(f, vec2(0.34,0.06), err);
        if (happy6) {   // "^ ^": hai vòng cung úp
          vec2 dl = f - vec2(-0.34, 0.06), dr = f - vec2(0.34, 0.06);
          eL = (1.0 - smoothstep(0.022, 0.048, abs(dl.y - (0.07 - 3.2 * dl.x * dl.x)))) * step(abs(dl.x), 0.12);
          eR = (1.0 - smoothstep(0.022, 0.048, abs(dr.y - (0.07 - 3.2 * dr.x * dr.x)))) * step(abs(dr.x), 0.12);
        }
        col = mix(col, dark, max(eL, eR));
        if (vFem > 0.5) { // mi dài cho nữ
          float lash = max(closedL ? 0.0 : el(f, vec2(-0.45,0.17), vec2(0.055,0.02)), closedR ? 0.0 : el(f, vec2(0.45,0.17), vec2(0.055,0.02)));
          col = mix(col, dark, lash);
        }
        { // lông mày: thể hiện cảm xúc. by = độ cao, tl > 0: đầu trong nhướng lên (lo lắng), tl < 0: đầu trong hạ xuống (tự đắc), rR = nhướng thêm lông mày phải
          float by = 0.245, tl = 0.0, rR = 0.0;   // thấp hơn đường tóc mái (~0.3) để còn thấy
          if (isE(1.0)) by = 0.275; else if (isE(2.0)) { by = 0.3; tl = 0.1; } else if (isE(3.0)) { by = 0.2; tl = -0.12; }
          else if (isE(7.0)) { by = 0.24; tl = -0.2; rR = 0.05; } else if (isE(8.0)) { by = 0.24; tl = 0.5; }
          vec2 dl = f - vec2(-0.34, by), dr = f - vec2(0.34, by + rR);
          float bwL = (1.0 - smoothstep(0.022, 0.045, abs(dl.y - tl * dl.x))) * step(abs(dl.x), 0.14);
          float bwR = (1.0 - smoothstep(0.022, 0.045, abs(dr.y + tl * dr.x))) * step(abs(dr.x), 0.14);
          col = mix(col, vec3(0.07, 0.05, 0.06) * vL, max(bwL, bwR) * 0.95);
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
        } else if (isE(8.0)) { // lo lắng: miệng cong xuống
          m = (1.0 - smoothstep(0.016,0.03,abs(f.y - (-0.37 - 2.4*f.x*f.x)))) * step(abs(f.x), 0.12);
        } else { // cười nhẹ (0), nháy mắt (4), vui nhắm mắt (6), tự đắc (7)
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
      if (uFr > 0.5) {   // viền MỘT LẦN VẼ: chỗ bề mặt quay ngang so với mắt nhìn (mép hình cầu/ống) thì tô đen. Không vẽ lại hình, gần như không tốn thêm.
        float ndv = abs(dot(normalize(vVN), normalize(-vVP)));
        col = mix(col, vec3(0.06, 0.04, 0.08), 1.0 - smoothstep(0.24, 0.42, ndv));
      }
      gl_FragColor = vec4(mix(col, uSky, vFog), 1.0);
    }`;
  const mat = new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uSky: { value: SKY }, uFace: { value: 1 }, uFr: { value: 0 } }, vertexShader: VS, fragmentShader: FS });
  // Viền đen kiểu hoạt hình: vẽ lại cùng hình, đẩy ra theo pháp tuyến, chỉ hiện mặt sau, tô đen. Dùng chung dữ liệu với nhân vật (không tốn bộ nhớ thêm).
  const VS_OL = VS.replace("uniform float uT;", "uniform float uT; uniform float uOl; attribute vec3 onor;").replace("vec3 p = position, n = normal;", "vec3 p = position + onor * uOl * ((pl.y > 4.5 && pl.y < 5.5) ? 0.6 : 1.0), n = normal;");   // đầu bị phóng 1,67 lần sau đó nên đẩy viền ít lại cho bằng thân
  const FS_OL = `uniform vec3 uSky; varying float vFog; void main(){ gl_FragColor = vec4(mix(vec3(0.06,0.04,0.08), uSky, vFog), 1.0); }`;
  const matOl = new T.ShaderMaterial({ uniforms: { uT: mat.uniforms.uT, uSky: { value: SKY }, uOl: { value: 0.012 } }, vertexShader: VS_OL, fragmentShader: FS_OL, side: T.BackSide });
  // ?vien=fresnel (MẶC ĐỊNH từ 2026-11-21, user chọn: viền trong lần vẽ chính, gần như không tốn) | hull (vẽ lại lần 2, viền dày hơn nhưng nặng gấp ~2) | 0 (không viền).
  // Máy yếu (?q=low, chế độ Nhẹ, khu đô thị nhẹ): tự chuyển hull -> fresnel.
  const KIEU_VIEN = Q.get("vien") || "fresnel";
  let vienBat = KIEU_VIEN === "hull" && !(Q.get("q") === "low" || window.__KDT_LOW);
  const capFr = () => { mat.uniforms.uFr.value = (!vienBat && KIEU_VIEN !== "0") ? 1 : 0; };
  capFr();   // máy yếu (?q=low hoặc khu đô thị chế độ nhẹ): bỏ viền = giảm một nửa tải nhân vật
  const dsVien = [];   // viền của đám đông (nhân vật đơn tự cập nhật trong tick)
  const VIEN_TOI_DA = 500;   // đám đông lớn hơn số này thì bỏ viền cho nhẹ máy (viền nhân đôi số lần vẽ; kiểm thử 2026-11-21: 1500 người có viền ~7 triệu tam giác)

  // ---------- từ NHAN_VAT sang hình dáng chibi ----------
  const KIEU_TOC = { short: 0, undercut: 0, grey: 0, bun: 1, ponytail: 2, long: 3, bob: 3 };   // 0 ngắn, 1 búi, 2 hai bím, 3 dài
  const SC = 1.7, SC_BE = 1.15;                      // chiều cao chibi ~ bằng nhân vật khối cũ (người lớn), bé thấp hơn
  const IA = ["i0", "i1", "i2", "i3", "i4", "i5"];
  // Màu hoodie riêng từng vai (2026-11-21, dáng đầu to): mỗi vai một tông khác hẳn để nhìn từ xa phân biệt được.
  // Thứ tự theo NHAN_VAT: 0 giảng viên, 1 cố vấn, 2 doanh nhân trẻ, 3 chuyên gia sức khỏe, 4 nhà thiết kế, 5 học viên, 6 mentor, 7 áo dài,
  // 8 cô gái áo thun, 9 váy liền, 10 chàng trai sơ mi, 11 cô gái chân váy, 12 bé gái, 13 bé trai, 14 thiếu niên nam, 15 thiếu niên nữ, 16 cô giáo lớn tuổi
  const HOODIE = [0x2e6bd6, 0x7e57c2, 0xf07a2a, 0x2fb7a4, 0xe8a33d, 0x35b36b, 0x5b7f3a, 0xd23f57, 0xf4a6c0, 0xe86fa8, 0x59b4e8, 0x8fd1a6, 0xff7a7a, 0xffc93c, 0xe5533d, 0xb68be0, 0x3a4a6b];
  // Màu tóc riêng từng vai (cùng thứ tự với HOODIE): nâu, nâu đỏ, vàng mật, đỏ sẫm... để từ xa không chỉ thấy một màu đen. Mentor (6) và cô giáo (16) giữ tóc bạc.
  const TOC = [0x3a2a20, 0x1c1517, 0x5a3a22, 0x8a4b2a, 0xc9a24a, 0x1a1412, 0xc9c9c9, 0x241418, 0x7a3f2e, 0xd9a441, 0x2b2b30, 0x7a1f2a, 0x3a2418, 0xc27a3a, 0x2a1a14, 0x9a5a34, 0x9a9a96];
  function nhinTu(idx, mau) {
    const ii = ((idx | 0) % NHAN_VAT.length + NHAN_VAT.length) % NHAN_VAT.length, D = NHAN_VAT[ii];
    let aoM = HOODIE[ii] !== undefined ? HOODIE[ii] : D.aoM; const alt = (typeof MAU_AO !== "undefined") ? MAU_AO[(mau | 0) % MAU_AO.length] : 0;
    if (alt) aoM = C(alt).lerp(C(0xffffff), 0.3).getHex();      // đổi bộ (mau > 0): màu phụ nhưng nhạt bớt cho hợp hoodie
    const kid = !!D.be && D.be < 0.8;
    const L = { fem: D.gt === "f", kid, skin: C(D.da), hair: C(TOC[ii] !== undefined ? TOC[ii] : D.toc.c), shirt: C(aoM), pants: C(D.duoiM), hatc: C(0xe53935),
      sty: KIEU_TOC[D.toc.k] || 0, gl: (D.pk || []).indexOf("glasses") >= 0 ? 1 : 0, hat: 0, pat: 0, exp: [0, 5, 0, 0, 5][idx % 5] };   // người lớn: mỉm cười nhẹ hoặc bình thường, không cười toe
    return { L, sc: kid ? SC_BE : SC * (D.be || 1), cao: (kid ? SC_BE : SC * (D.be || 1)) * 1.42 };   // dáng đầu to cao ~1,33 đơn vị (+ mũ): bảng tên nằm trên đầu
  }
  function fill(m, L, ph, mv, ex, wv) {
    const g = m.geometry;
    g.attributes.i0.setXYZW(0, L.skin.r, L.skin.g, L.skin.b, L.sty + (L.fem ? 8 : 0)); g.attributes.i1.setXYZW(0, L.hair.r, L.hair.g, L.hair.b, L.gl + (L.kid ? 4 : 0));
    g.attributes.i2.setXYZW(0, L.shirt.r, L.shirt.g, L.shirt.b, ex); g.attributes.i3.setXYZW(0, L.pants.r, L.pants.g, L.pants.b, mv);
    g.attributes.i4.setXYZW(0, L.hat, L.pat, wv || 0, ph); g.attributes.i5.setXYZW(0, L.hatc.r, L.hatc.g, L.hatc.b, 0);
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
      let ol = null; if (KIEU_VIEN === "hull") { ol = new T.InstancedMesh(m.geometry, matOl, 1); ol.setMatrixAt(0, new T.Matrix4().makeScale(sc, sc, sc)); ol.count = 1; ol.frustumCulled = false; ol.visible = vienBat; w.add(ol); }   // chỉ tạo lớp vẽ lại khi chọn ?vien=hull
      const sh = new T.Mesh(shGeo, shMat); sh.scale.setScalar(0.42 * sc); sh.position.y = 0.03; sh.renderOrder = 1; w.add(sh);
      const gv = vai === "giaovien";
      if (gv) {
        const r = new T.Mesh(ringGeo, ringMat); r.scale.setScalar(sc * 1.05); r.position.y = 0.05; r.renderOrder = 2; w.add(r);
        const b = new T.Mesh(badgeGeo, badgeMat), b2 = new T.Mesh(badgeGeo2, badgeMat2);   // huy hiệu tròn vàng, ngôi sao trắng ở giữa
        b.position.set(-0.075 * sc, 0.8 * sc, 0.148 * sc); b2.position.set(-0.075 * sc, 0.8 * sc, 0.156 * sc); b.scale.setScalar(0.6); b2.scale.setScalar(0.6); w.add(b); w.add(b2);
      }
      g.add(w);
      g.userData.chibi = { ol, m, L, sc, mv: 0, ex: L.exp, dd: 0, mat: 0, gv, kids };
      dsach.add(g);
    } catch (e) { console.warn("Chibi lỗi, giữ nhân vật khối:", e && e.message || e); g.children.forEach(c => { c.visible = true; }); }
    return g;
  };

  // biểu cảm theo setBieuCam của avatar.js: 0 cười nhẹ, 1 cười toe (miệng mở), 2 ngạc nhiên, 3 buồn ngủ, 5 bình thường, 6 vui
  // laugh = mắt cười "^^" + giơ hai tay ăn mừng (wv=2); worried = lông mày lo lắng + miệng cong xuống
  const BC = { speaking: 1, laugh: 6, happy: 0, listening: 0, thinking: 5, worried: 8, content: null };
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
      c.mat = 0; if (c.ol && c.ol.visible !== vienBat) c.ol.visible = vienBat;
      c.dd = Math.max(u.legL ? Math.abs(u.legL.rotation.x) : 0, c.dd * 0.9);   // animatePerson đung đưa chân khối: đọc đó làm tín hiệu "đang đi"
      const mv = u.ngoi ? -1 : c.dd > 0.15 ? 1 : 0;   // -1 = ngồi (xem shader)
      let ex = c.L.exp; const e = u.emo && BC[u.emo.name]; if (e !== undefined && e !== null) ex = e;
      const wv = (u.emo && u.emo.name === "laugh" && mv >= 0) ? 2 : 0;   // đang cười to và không ngồi: giơ hai tay
      if (mv !== c.mv || ex !== c.ex || wv !== c.wv) { c.mv = mv; c.ex = ex; c.wv = wv; fill(c.m, c.L, c.m.geometry.attributes.i4.getW(0), mv, ex, wv); }
    });
  }
  requestAnimationFrame(tick);
  // ---------- đám đông chibi: n người trong 1 lần vẽ (khu đô thị dùng) ----------
  // dd = CHIBI.damDong(n); dd.dat(i, {skin, hair, shirt, pants (mã màu), fem, kid, sty, gl, ex}); dd.di(i, true/false); dd.mesh.setMatrixAt(i, ...)
  function damDong(n) {
    const g = gFull.clone(), A = {};
    for (const k of IA) { A[k] = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute(k, A[k]); }
    const mesh = new T.InstancedMesh(g, mat, n); mesh.frustumCulled = false; mesh.castShadow = false;
    if (KIEU_VIEN === "hull" && n <= VIEN_TOI_DA && !window.__KDT_LOW) { const ol = new T.InstancedMesh(g, matOl, n); ol.instanceMatrix = mesh.instanceMatrix; ol.frustumCulled = false; ol.visible = vienBat; mesh.add(ol); dsVien.push(ol); }   // viền dùng chung ma trận với người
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
  window.CHIBI = { tat: false, vien: on => { vienBat = !!on && KIEU_VIEN === "hull"; dsVien.forEach(o => { o.visible = vienBat; }); capFr(); }, cao: idx => nhinTu(idx, 0).cao, soDangChay: () => dsach.size, damDong };
})();
