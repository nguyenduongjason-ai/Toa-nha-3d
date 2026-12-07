"use strict";
// ===== Cây 3 cấp xa-gần (2026-11-21) =====
// Trước đây ~4.800 cây đều vẽ đủ 676 tam giác dù ở xa 500 m: cây chiếm ~80% sức vẽ của cả khu.
// Nay mỗi cây tự chọn 1 trong 3 cấp theo khoảng cách tới máy ảnh:
//   GẦN  (dưới R1): tán nhiều cụm + lớp lá thật (tấm lá có lỗ thủng, ~1.000 tam giác) → đứng dưới gốc thấy lá.
//   VỪA  (R1..R2):  tán khối đơn giản (~200 tam giác), đổ bóng như cũ.
//   XA   (trên R2): một tấm ảnh chụp sẵn của chính cây đó, luôn quay mặt về người xem (2 tam giác, không đổ bóng).
// Ảnh cây xa và ảnh lá đều VẼ NGAY TRÊN MÁY người xem (canvas + chụp một lần), không tải thêm tệp nào.
// Cần kdt-the-gioi.js đặt KDT.cay = { rong, kim, mat, opt }. Tắt để so trước/sau: ?cay=0
// Gọi mỗi khung: KDT.cayLod.update(camera.position, renderer). kdt-dep.js gọi KDT.cayLod.forBake(true/false) quanh lúc nướng AO.
(function () {
  const K = window.KDT; if (!K) return;
  const T = THREE, Q = new URLSearchParams(location.search);
  if (Q.get("cay") === "0") return;
  const MAY = window.KDT_MAY || {};

  // bán kính đổi cấp (m) theo mức hình; nhẹ = không có cấp GẦN (lá thật tốn nhất trên điện thoại yếu)
  const R = { nhe: [0, 130], vua: [50, 170], dep: [75, 240] };
  const HYS = 4;   // vùng đệm để cây không nhấp nháy đổi cấp khi đứng đúng ranh giới

  // ---------- tiện ích ----------
  let seed = 9173; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const hsh = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
  const mT = (x, y, z) => new T.Matrix4().makeTranslation(x, y, z), mS = (x, y, z) => new T.Matrix4().makeScale(x, y, z);
  const mRy = (a) => new T.Matrix4().makeRotationY(a), mRz = (a) => new T.Matrix4().makeRotationZ(a), mRx = (a) => new T.Matrix4().makeRotationX(a);
  const mm = (...a) => a.reduce((p, q) => p.clone().multiply(q));

  function blob(g, cx, cy, cz, rx, ry, rz, color, sd, detail) {
    const geo = new T.IcosahedronGeometry(1, detail).toNonIndexed(), p = geo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) { const k = 0.82 + 0.36 * hsh(Math.round(p[i] * 50) + sd, Math.round(p[i + 1] * 50), Math.round(p[i + 2] * 50)); p[i] *= k; p[i + 1] *= k * 0.9; p[i + 2] *= k; }
    geo.computeVertexNormals();
    g.add(geo, mm(mT(cx, cy, cz), mS(rx, ry, rz)), color);
  }
  function shade(geo, y0, y1) {   // dưới tối, đỉnh sáng (giống kdt-the-gioi.js)
    const p = geo.attributes.position.array, c = geo.attributes.color.array;
    for (let i = 0; i < p.length; i += 3) { if (p[i + 1] < y0) continue; const t = Math.min(1, Math.max(0, (p[i + 1] - y0) / (y1 - y0))); const f = 0.62 + 0.55 * t; c[i] = Math.min(1, c[i] * f); c[i + 1] = Math.min(1, c[i + 1] * f); c[i + 2] = Math.min(1, c[i + 2] * f * (0.92 + 0.1 * t)); }
    geo.attributes.color.needsUpdate = true; return geo;
  }
  // tán cây lá rộng: cùng vị trí/màu các cụm như cây cũ để nhìn từ xa không đổi dáng
  const CUM = [[0, 5.0, 0, 2.2, 1.8, 2.2, 0x4f9a43, 1], [1.3, 4.2, 0.5, 1.5, 1.2, 1.4, 0x3f8838, 2], [-1.2, 4.3, -0.6, 1.5, 1.25, 1.45, 0x428c3a, 3],
    [0.3, 4.0, -1.4, 1.3, 1.1, 1.3, 0x3a7f34, 4], [-0.4, 4.1, 1.4, 1.3, 1.1, 1.3, 0x448f3c, 5], [-0.3, 6.1, 0.3, 1.5, 1.1, 1.5, 0x6bb856, 6], [0.9, 5.8, -0.4, 1.0, 0.8, 1.0, 0x62ae4f, 7]];
  const TANG = [[2.0, 3.0, 2.4, 0x2f7a3e], [1.7, 2.8, 4.1, 0x2c7339], [1.35, 2.6, 5.7, 0x2f7d3f], [0.95, 2.4, 7.2, 0x3a8c48], [0.55, 2.0, 8.5, 0x4a9d54]];
  function than(g, h, seg, canh) {
    g.add(new T.CylinderGeometry(0.15, 0.3, h, seg), mT(0, h / 2, 0), 0x5e4129);
    if (!canh) return;
    g.add(new T.CylinderGeometry(0.3, 0.55, 0.5, seg), mT(0, 0.25, 0), 0x57391f);
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.4; g.add(new T.CylinderGeometry(0.05, 0.12, 1.7, 5), mm(mT(0, h - 0.7, 0), mRy(a), mRz(0.7), mT(0, 0.8, 0)), 0x5e4129); }
  }

  // ---------- họa tiết lá (vẽ bằng canvas) ----------
  function texLa(kim) {
    const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
    seed = kim ? 4411 : 2207;
    if (!kim) {   // chùm lá rộng: ~40 lá hình thoi bo tròn có gân, sáng tối khác nhau
      for (let k = 0; k < 42; k++) {
        const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 92, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r;
        const len = 30 + rnd() * 22, w = len * (0.38 + rnd() * 0.14), ang = a + (rnd() - 0.5) * 1.4;
        const L = 62 + rnd() * 26, S = 30 + rnd() * 25, H = 88 + rnd() * 30;
        g.save(); g.translate(x, y); g.rotate(ang);
        g.fillStyle = "hsl(" + H + "," + S + "%," + L + "%)";
        g.beginPath(); g.moveTo(-len / 2, 0); g.quadraticCurveTo(0, -w, len / 2, 0); g.quadraticCurveTo(0, w, -len / 2, 0); g.fill();
        g.strokeStyle = "hsla(" + H + "," + S + "%," + Math.min(95, L + 14) + "%,0.8)"; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(-len / 2, 0); g.lineTo(len / 2 - 3, 0); g.stroke();
        g.restore();
      }
    } else {      // cành lá kim: cọng giữa + lá kim xiên hai bên, rủ xuống
      for (let b = 0; b < 3; b++) {
        const x0 = 70 + b * 58 + (rnd() - 0.5) * 14;
        g.strokeStyle = "hsl(30,30%,40%)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, 10); g.lineTo(x0 + (rnd() - 0.5) * 10, 246); g.stroke();
        for (let y = 14; y < 244; y += 3.2) {
          const t = 1 - Math.abs(y - 128) / 140, len = 18 + 26 * t + rnd() * 6;
          [-1, 1].forEach((sd) => { const L = 55 + rnd() * 28; g.strokeStyle = "hsl(" + (110 + rnd() * 25) + "," + (30 + rnd() * 20) + "%," + L + "%)"; g.lineWidth = 1.6;
            g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + sd * len, y + len * 0.55); g.stroke(); });
        }
      }
    }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }

  // tấm lá: mặt phẳng đặt trên mặt cụm tán, quay ra ngoài, xoay ngẫu nhiên
  const PL = new T.PlaneGeometry(1, 1), _q = new T.Quaternion(), _n = new T.Vector3(), _z = new T.Vector3(0, 0, 1), _p = new T.Vector3();
  function tamLa(g, p, n, size, roll, color) {
    _q.setFromUnitVectors(_z, n);
    const m = new T.Matrix4().compose(p, _q, new T.Vector3(size, size, size)).multiply(new T.Matrix4().makeRotationZ(roll));
    g.add(PL, m, color);
  }

  // ---------- 3 cấp hình cho mỗi loại cây ----------
  function hinhRong() {
    const GB = K.GB;
    // GẦN: thân có cành + tán khối (thu nhỏ 16% cho lá phủ ra ngoài) + ~260 tấm lá
    const gN = new GB(); than(gN, 3.4, 8, true);
    CUM.forEach((c) => blob(gN, c[0], c[1], c[2], c[3] * 0.84, c[4] * 0.84, c[5] * 0.84, c[6], c[7], 1));
    const lN = new GB(); seed = 77;
    CUM.forEach((c) => {
      const n = Math.round(c[3] * c[5] * 17);
      for (let k = 0; k < n; k++) {
        const u = rnd() * 2 - 1, a = rnd() * 6.283, s = Math.sqrt(1 - u * u); _n.set(s * Math.cos(a), u, s * Math.sin(a));
        if (_n.y < -0.65 && rnd() < 0.7) continue;           // bớt lá ở mặt dưới tán (ít ai thấy)
        const rr = 0.86 + rnd() * 0.2;
        _p.set(c[0] + _n.x * c[3] * rr, c[1] + _n.y * c[4] * 0.9 * rr, c[2] + _n.z * c[5] * rr);
        const col = new T.Color(c[6]).multiplyScalar(1.2 + rnd() * 0.25);
        tamLa(lN, _p, _n.clone().lerp(new T.Vector3(0, 1, 0), 0.25).normalize(), 1.35 + rnd() * 0.7, rnd() * 6.283, col.getHex());
      }
    });
    // VỪA: thân trơn 5 cạnh + cụm tán 20 mặt
    const gM = new GB(); than(gM, 3.4, 5, false);
    CUM.forEach((c) => blob(gM, c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7], 0));
    return { gan: shade(gN.build(), 3.0, 7.0), la: shade(lN.build(), 3.0, 7.0), vua: shade(gM.build(), 3.0, 7.0), cao: 7.4, rong: 5.2 };
  }
  function hinhKim() {
    const GB = K.GB;
    const gN = new GB(); than(gN, 2.4, 8, true);
    TANG.forEach((c, i) => gN.add(new T.ConeGeometry(c[0] * 0.92, c[1], 12), mm(mT(0, c[2], 0), mRy(i * 0.5)), c[3]));
    const lN = new GB(); seed = 131;
    TANG.forEach((c, i) => {   // cành lá kim rủ quanh mỗi tầng
      const n = Math.round(6 + c[0] * 5);
      for (let k = 0; k < n; k++) {
        const a = k / n * 6.283 + i * 0.4 + rnd() * 0.3, r = c[0] * 0.62, w = 0.75 + c[0] * 0.35, h = c[1] * 0.75;
        const m = mm(mT(Math.cos(a) * r, c[2] - c[1] * 0.18, Math.sin(a) * r), mRy(-a + Math.PI / 2), mRx(-0.55 - rnd() * 0.25), mS(w, h, 1));
        lN.add(PL, m, new T.Color(c[3]).multiplyScalar(1.15 + rnd() * 0.2).getHex());
      }
    });
    const gM = new GB(); than(gM, 2.4, 5, false);
    TANG.forEach((c, i) => gM.add(new T.ConeGeometry(c[0], c[1], 6), mm(mT(0, c[2], 0), mRy(i * 0.5)), c[3]));
    return { gan: shade(gN.build(), 2.0, 9.5), la: shade(lN.build(), 2.0, 9.5), vua: shade(gM.build(), 2.0, 9.5), cao: 9.8, rong: 4.4 };
  }

  // ---------- chụp ảnh cây cho cấp XA ----------
  // chụp hình GẦN (có lá) từ bên cạnh, nền trong suốt, ánh sáng phẳng: màu nền + tối/sáng theo chiều cao đã có sẵn trong màu đỉnh
  function chupAnh(renderer, h, laTex) {
    const S = 256, rt = new T.WebGLRenderTarget(S, S, { minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true });
    const sc = new T.Scene();
    const mThan = new T.MeshBasicMaterial({ vertexColors: true }), mLa = new T.MeshBasicMaterial({ vertexColors: true, map: laTex, alphaTest: 0.45, side: T.DoubleSide });
    sc.add(new T.Mesh(h.gan, mThan)); sc.add(new T.Mesh(h.la, mLa));
    const half = Math.max(h.cao, h.rong) / 2 + 0.2;
    const cam = new T.OrthographicCamera(-half, half, half * 2 - 0.2, -0.2, 0.1, 50); cam.position.set(0, 0, 20); cam.lookAt(0, 0, 0);
    // khung ảnh: rộng 2*half, cao 2*half, đáy ở y=-0.2 → tấm cây xa: rộng 2*half, cao 2*half, chân lùi xuống 0,2 m
    const st = { rt: renderer.getRenderTarget(), cc: renderer.getClearColor(new T.Color()), ca: renderer.getClearAlpha(), au: renderer.shadowMap.autoUpdate };
    renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(rt); renderer.setClearColor(0x3f7a34, 0); renderer.clear(); renderer.render(sc, cam);
    renderer.setRenderTarget(st.rt); renderer.setClearColor(st.cc, st.ca); renderer.shadowMap.autoUpdate = st.au;
    mThan.dispose(); mLa.dispose();
    return { tex: rt.texture, w: half * 2, h: half * 2, y0: -0.2 };
  }
  // tấm ảnh luôn quay mặt về máy ảnh (giữ tỉ lệ cao/rộng của từng cây), pháp tuyến hướng lên để nắng/đêm vẫn tác động
  function vatLieuXa(tex) {
    const m = new T.MeshLambertMaterial({ map: tex, alphaTest: 0.5, color: 0xd8d8d8 });
    m.userData.dep = "bo-qua";   // kdt-dep.js không vá AO cho tấm này
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace("#include <project_vertex>",
        "vec3 goc = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;\n" +
        "float sx = length(instanceMatrix[0].xyz), sy = length(instanceMatrix[1].xyz);\n" +
        "vec4 mvPosition = modelViewMatrix * vec4(goc, 1.0);\n" +
        "mvPosition.xy += vec2(transformed.x * sx, transformed.y * sy);\n" +
        "gl_Position = projectionMatrix * mvPosition;");
    };
    m.customProgramCacheKey = () => "cay-xa";
    return m;
  }

  // ---------- dựng ----------
  let ready = false, failed = false, sets = [], R1 = 0, R2 = 0, last = new T.Vector3(1e9, 0, 0), lastT = 0, forced = true, bake = false;
  const muc = MAY.muc || "dep";

  function init(renderer) {
    const C = K.cay; if (!C || !C.rong || !C.kim) { failed = true; return; }
    const rr = R[muc] || R.dep; R1 = rr[0]; R2 = rr[1];
    const opt = C.opt || {}, bong = !opt.low && !opt.touch;
    const loai = [[C.rong, hinhRong(), texLa(false)], [C.kim, hinhKim(), texLa(true)]];
    loai.forEach((l) => {
      const src = l[0], h = l[1], laTex = l[2], n = src.count, world = src.parent;
      const mat = src.instanceMatrix.array.slice(0), col = src.instanceColor ? src.instanceColor.array.slice(0) : null;
      const anh = chupAnh(renderer, h, laTex);
      const mk = (geo, material, shadow) => { const m = new T.InstancedMesh(geo, material, n); m.count = 0; m.frustumCulled = false; m.castShadow = shadow; m.receiveShadow = false; if (col) m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3); world.add(m); return m; };
      const gan = R1 > 0 ? mk(h.gan, C.mat, bong) : null;
      let la = null;
      if (gan) {
        const mLa = new T.MeshLambertMaterial({ vertexColors: true, map: laTex, alphaTest: 0.45, side: T.DoubleSide });
        la = new T.InstancedMesh(h.la, mLa, n); la.count = 0; la.frustumCulled = false; la.castShadow = bong; la.receiveShadow = false;
        la.instanceMatrix = gan.instanceMatrix; if (col) la.instanceColor = gan.instanceColor; world.add(la);
      }
      const vua = mk(h.vua, C.mat, bong);
      const qg = new T.PlaneGeometry(anh.w, anh.h); qg.translate(0, anh.h / 2 + anh.y0, 0);
      const nr = qg.attributes.normal.array; for (let i = 0; i < nr.length; i += 3) { nr[i] = 0; nr[i + 1] = 1; nr[i + 2] = 0; }
      const xa = mk(qg, vatLieuXa(anh.tex), false);
      // bỏ lưới cây cũ (giữ hình học cho chắc nhưng không vẽ)
      world.remove(src);
      const pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = mat[i * 16 + 12]; pos[i * 3 + 1] = mat[i * 16 + 13]; pos[i * 3 + 2] = mat[i * 16 + 14]; }
      sets.push({ n: n, mat: mat, col: col, pos: pos, lv: new Uint8Array(n).fill(1), gan: gan, la: la, vua: vua, xa: xa, tris: { gan: triCount(h.gan) + triCount(h.la), vua: triCount(h.vua), xa: 2 } });
    });
    if (K.cay.rong === K.treeMesh) K.treeMesh = sets[0].vua;
    ready = true;
  }
  function triCount(g) { return (g.index ? g.index.count : g.attributes.position.count) / 3; }

  function phanCap(cp) {
    const r1a = (R1 + HYS) * (R1 + HYS), r1b = Math.max(0, R1 - HYS) ** 2, r2a = (R2 + HYS) * (R2 + HYS), r2b = (R2 - HYS) * (R2 - HYS);
    const dem = { gan: 0, vua: 0, xa: 0 };
    sets.forEach((s) => {
      const out = [s.gan, s.vua, s.xa], cnt = [0, 0, 0];
      for (let i = 0; i < s.n; i++) {
        const dx = s.pos[i * 3] - cp.x, dy = s.pos[i * 3 + 1] - cp.y, dz = s.pos[i * 3 + 2] - cp.z, d2 = dx * dx + dy * dy + dz * dz;
        let lv = s.lv[i];
        if (bake) lv = 1;
        else if (lv === 0) { if (d2 > r1a) lv = d2 > r2a ? 2 : 1; }
        else if (lv === 1) { if (R1 > 0 && d2 < r1b) lv = 0; else if (d2 > r2a) lv = 2; }
        else { if (d2 < r2b) lv = R1 > 0 && d2 < r1b ? 0 : 1; }
        if (lv === 0 && !s.gan) lv = 1;
        s.lv[i] = lv;
        const m = out[lv], k = cnt[lv]++;
        m.instanceMatrix.array.set(s.mat.subarray(i * 16, i * 16 + 16), k * 16);
        if (s.col) m.instanceColor.array.set(s.col.subarray(i * 3, i * 3 + 3), k * 3);
      }
      out.forEach((m, j) => { if (!m) return; m.count = cnt[j]; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
      if (s.la) s.la.count = cnt[0];
      dem.gan += cnt[0]; dem.vua += cnt[1]; dem.xa += cnt[2];
    });
    API.dem = dem;
  }

  const API = K.cayLod = {
    dem: null,
    get R() { return [R1, R2]; },
    update(cp, renderer) {
      if (failed) return;
      if (!ready) { if (!renderer) return; try { init(renderer); } catch (e) { failed = true; API.loi = String(e && e.message || e); console.warn("kdt-cay:", e); return; } }
      const now = performance.now();
      if (!forced && (now - lastT < 250 || cp.distanceToSquared(last) < 4)) return;
      forced = false; lastT = now; last.copy(cp); phanCap(cp);
    },
    // kdt-dep.js nướng bản đồ độ cao từ trên xuống: lúc đó mọi cây phải là khối thật (cấp VỪA), không phải tấm ảnh
    forBake(on) { bake = !!on; if (ready) phanCap(last.x > 1e8 ? new T.Vector3() : last); forced = true; },
    tamGiac() { let t = 0; sets.forEach((s) => { t += (s.gan ? s.gan.count * s.tris.gan : 0) + s.vua.count * s.tris.vua + s.xa.count * 2; }); return t; }
  };
})();
