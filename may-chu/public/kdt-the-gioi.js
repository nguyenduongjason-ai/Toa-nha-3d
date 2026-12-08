"use strict";
// ===== Khu đô thị 3D: dựng thế giới tĩnh (đất, hồ, đường, nhà phố, tháp, chợ, hồ bơi, cây, đèn) =====
// Cần THREE (r160, bản three.min.js cục bộ). Xuất biến toàn cục KDT. Đơn vị mét.
// Trục: x = đông, z = nam (z ÂM = phía bắc, xa người xem ảnh phối cảnh), y = lên.
// Bố cục lấy từ ảnh phối cảnh: hàm P(px,py) đổi toạ độ điểm ảnh (1024x572) ra toạ độ mặt đất.
var KDT = (function () {
  const T = THREE, PI = Math.PI;

  // ---------- số ngẫu nhiên có hạt giống (bố cục luôn giống nhau) ----------
  let seed = 20261106;
  function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  const rr = (a, b) => a + (b - a) * rnd();
  const pick = (a) => a[Math.floor(rnd() * a.length)];

  // ---------- đổi điểm ảnh -> mặt đất (máy bay không người lái cao 63 m, chúi 19 độ, góc nhìn dọc 50 độ) ----------
  const CAMP = { F: 613, CX: 512, CY: 286, TH: 19 * PI / 180, H: 63 };
  function P(px, py) {
    const s = Math.sin(CAMP.TH), c = Math.cos(CAMP.TH);
    const yc = (py - CAMP.CY) / CAMP.F, xc = (px - CAMP.CX) / CAMP.F;
    const den = Math.max(0.06, s + yc * c), t = CAMP.H / den;
    let X = xc * t, Z = (c - yc * s) * t;
    if (Z > 330) { const k = (330 + (Z - 330) * 0.45) / Z; X *= k; Z *= k; }   // nén vùng rất xa cho gọn
    return [X, -Z];
  }

  // ---------- ma trận, hình học gộp ----------
  const mT = (x, y, z) => new T.Matrix4().makeTranslation(x, y, z);
  const mRx = (a) => new T.Matrix4().makeRotationX(a), mRy = (a) => new T.Matrix4().makeRotationY(a), mRz = (a) => new T.Matrix4().makeRotationZ(a);
  const mS = (x, y, z) => new T.Matrix4().makeScale(x, y, z);
  const mm = (...a) => a.reduce((p, q) => p.clone().multiply(q));
  const IDM = new T.Matrix4();
  const UBOX = new T.BoxGeometry(1, 1, 1);

  function GB() { this.p = []; this.n = []; this.u = []; this.c = []; }
  GB.prototype.addRaw = function (pos, nor, uv, mat, color) {
    const v = new T.Vector3(), nm = new T.Matrix3().getNormalMatrix(mat), col = new T.Color(color === undefined ? 0xffffff : color);
    for (let i = 0; i < pos.length; i += 3) {
      v.set(pos[i], pos[i + 1], pos[i + 2]).applyMatrix4(mat); this.p.push(v.x, v.y, v.z);
      v.set(nor[i], nor[i + 1], nor[i + 2]).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z);
      this.c.push(col.r, col.g, col.b);
    }
    for (let i = 0; i < uv.length; i++) this.u.push(uv[i]);
  };
  GB.prototype.add = function (geo, mat, color) {
    let g = geo.userData.ni; if (!g) { g = geo.index ? geo.toNonIndexed() : geo; geo.userData.ni = g; }
    const uv = g.attributes.uv ? g.attributes.uv.array : new Float32Array(g.attributes.position.count * 2);
    this.addRaw(g.attributes.position.array, g.attributes.normal.array, uv, mat, color);
  };
  GB.prototype.box = function (x, y, z, w, h, d, ry, color) { this.add(UBOX, mm(mT(x, y, z), mRy(ry || 0), mS(w, h, d)), color); };
  GB.prototype.build = function () {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(this.p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(this.u, 2)); g.setAttribute("color", new T.Float32BufferAttribute(this.c, 3));
    g.computeBoundingSphere(); return g;
  };
  GB.prototype.empty = function () { return this.p.length === 0; };

  // ---------- họa tiết vẽ bằng canvas ----------
  function canvasTex(w, h, draw, rep, noSRGB) {
    const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); draw(g, w, h);
    const t = new T.CanvasTexture(c); if (!noSRGB) t.colorSpace = T.SRGBColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; if (rep) t.repeat.set(rep[0], rep[1]); return t;
  }
  function makeTextures() {
    const X = {};
    X.grass = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#74ad4e"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 3000; i++) { g.fillStyle = rnd() < .5 ? "rgba(40,95,35,.16)" : "rgba(180,220,120,.15)"; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 2 + rnd() * 3); } });
    X.asphalt = canvasTex(128, 256, (g, w, h) => { g.fillStyle = "#4b4f55"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1500; i++) { g.fillStyle = rnd() < .5 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.08)"; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
      g.fillStyle = "#f2f2f2"; g.fillRect(w * .03, 0, 3, h); g.fillRect(w * .97 - 3, 0, 3, h);                      // vạch mép
      for (let y = 0; y < h; y += 64) g.fillRect(w / 2 - 2, y + 8, 4, 30); });                                        // vạch giữa đứt
    X.street = canvasTex(64, 64, (g, w, h) => { g.fillStyle = "#555a60"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 400; i++) { g.fillStyle = rnd() < .5 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.08)"; g.fillRect(rnd() * w, rnd() * h, 2, 2); } });
    X.track = canvasTex(64, 128, (g, w, h) => { g.fillStyle = "#26a69a"; g.fillRect(0, 0, w, h); g.fillStyle = "#d4493a"; g.fillRect(w * .17, 0, w * .66, h);
      for (let i = 0; i < 500; i++) { g.fillStyle = "rgba(0,0,0,.06)"; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
      g.fillStyle = "rgba(255,255,255,.85)"; g.fillRect(w * .5 - 1, 0, 2, h * .55); });
    X.paving = canvasTex(128, 128, (g, w, h) => { g.fillStyle = "#d9d3c4"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(120,110,95,.45)"; g.lineWidth = 1.5;
      for (let i = 0; i <= w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } });
    X.water = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#2fa9bd"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 160; i++) { g.strokeStyle = rnd() < .5 ? "rgba(255,255,255,.16)" : "rgba(10,70,100,.18)"; g.lineWidth = 1 + rnd() * 2; const x = rnd() * w, y = rnd() * h, r = 6 + rnd() * 16; g.beginPath(); g.arc(x, y, r, rnd() * 6, rnd() * 6 + 1.5); g.stroke(); } });
    X.pool = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#3fd0dd"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(255,255,255,.30)"; g.lineWidth = 1.5;
      for (let i = 0; i < w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
      for (let i = 0; i < 40; i++) { g.strokeStyle = "rgba(255,255,255,.22)"; g.lineWidth = 2; const x = rnd() * w, y = rnd() * h; g.beginPath(); g.arc(x, y, 5 + rnd() * 10, 0, 3.3); g.stroke(); } });
    // mặt tiền nhà phố 3 tầng: rộng 6 m cao 10,8 m
    X.facade = canvasTex(256, 448, (g, w, h) => {
      g.fillStyle = "#f6f1e8"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#e6dfd0"; g.fillRect(0, 0, w, 30); g.fillRect(0, 148, w, 8); g.fillRect(0, 262, w, 8);
      const win = (x, y, ww, hh) => { g.fillStyle = "#fdfdfb"; g.fillRect(x - 5, y - 5, ww + 10, hh + 10); const gr = g.createLinearGradient(x, y, x + ww, y + hh); gr.addColorStop(0, "#9fc0d6"); gr.addColorStop(1, "#5f84a0"); g.fillStyle = gr; g.fillRect(x, y, ww, hh); g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.moveTo(x + ww * .15, y + hh); g.lineTo(x + ww * .55, y); g.lineTo(x + ww * .75, y); g.lineTo(x + ww * .35, y + hh); g.fill(); g.fillStyle = "#fdfdfb"; g.fillRect(x + ww / 2 - 2, y, 4, hh); };
      win(36, 52, 68, 76); win(152, 52, 68, 76); win(36, 168, 68, 76); win(152, 168, 68, 76);
      g.fillStyle = "#6b645a"; g.fillRect(24, 232, 208, 5); for (let i = 0; i < 12; i++) g.fillRect(28 + i * 18, 222, 3, 12);   // lan can tầng 2
      g.fillStyle = "#4b5560"; g.fillRect(14, 290, 228, 150);                                                              // cửa hiệu
      const gr = g.createLinearGradient(0, 290, 0, 440); gr.addColorStop(0, "#8fb4cb"); gr.addColorStop(1, "#4b7390"); g.fillStyle = gr; g.fillRect(24, 300, 150, 134);
      g.fillStyle = "#e8e6e0"; g.fillRect(178, 300, 54, 134); g.fillStyle = "#b8b3a8"; for (let y = 304; y < 430; y += 8) g.fillRect(178, y, 54, 2);
      g.fillStyle = "#fdfdfb"; g.fillRect(98, 300, 4, 134);
      g.fillStyle = "#c8c0b0"; g.fillRect(0, 436, w, 12);
    });
    X.roof = canvasTex(128, 128, (g, w, h) => { g.fillStyle = "#f2f2f2"; g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 8) { g.fillStyle = "rgba(0,0,0,.20)"; g.fillRect(0, y, w, 2); g.fillStyle = "rgba(0,0,0,.10)"; for (let x = (y / 8 % 2) * 8; x < w; x += 16) g.fillRect(x, y, 1.5, 8); } });
    // tháp kính: 8 cột x 12 hàng
    const paneTex = (lit) => canvasTex(512, 640, (g, w, h) => {
      const cw = w / 8, rh = h / 10;
      g.fillStyle = lit ? "#000" : "#4a88a6"; g.fillRect(0, 0, w, h);
      for (let r = 0; r < 10; r++) for (let c = 0; c < 8; c++) {
        if (lit) { if (rnd() < .55) { g.fillStyle = rnd() < .8 ? "#ffd48a" : "#bfe3ff"; g.fillRect(c * cw + 5, r * rh + 7, cw - 10, rh - 12); } }
        else { const gr = g.createLinearGradient(c * cw, r * rh, c * cw + cw, r * rh + rh); const k = 0.85 + rnd() * 0.3; gr.addColorStop(0, "rgb(" + (120 * k | 0) + "," + (200 * k | 0) + "," + (225 * k | 0) + ")"); gr.addColorStop(1, "rgb(" + (50 * k | 0) + "," + (130 * k | 0) + "," + (170 * k | 0) + ")"); g.fillStyle = gr; g.fillRect(c * cw + 3, r * rh + 4, cw - 6, rh - 7); g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(c * cw + 3, r * rh + 4, cw - 6, 6); }
      }
      if (!lit) { g.fillStyle = "#bfc9cf"; for (let r = 0; r <= 10; r++) g.fillRect(0, r * rh - 2, w, 4); }
    });
    X.glass = paneTex(false); X.glow = paneTex(true);
    X.shopglass = canvasTex(512, 128, (g, w, h) => { g.fillStyle = "#1f4a60"; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#9ccfe3"); gr.addColorStop(1, "#245a74"); g.fillStyle = gr;
      for (let c = 0; c < 8; c++) g.fillRect(c * 64 + 3, 6, 58, h - 12); g.fillStyle = "rgba(255,255,255,.2)"; for (let c = 0; c < 8; c++) { g.beginPath(); g.moveTo(c * 64 + 10, h - 6); g.lineTo(c * 64 + 34, 6); g.lineTo(c * 64 + 46, 6); g.lineTo(c * 64 + 22, h - 6); g.fill(); } });
    X.shopglow = canvasTex(512, 128, (g, w, h) => { g.fillStyle = "#000"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffd9a0"; for (let c = 0; c < 8; c++) g.fillRect(c * 64 + 3, 6, 58, h - 12); });
    X.metal = canvasTex(256, 64, (g, w, h) => { g.fillStyle = "#d9dde2"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(90,100,110,.55)"; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 2, h); g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(0, 0, w, 6); });
    X.lawn = canvasTex(128, 128, (g, w, h) => { g.fillStyle = "#5e9a42"; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = rnd() < .5 ? "rgba(30,80,30,.18)" : "rgba(170,215,110,.16)"; g.fillRect(rnd() * w, rnd() * h, 1, 3); } });
    return X;
  }

  // ---------- đường (dải theo đường cong) ----------
  function Road(pts, width) {
    const c = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(p[0], 0, p[1])), false, "centripetal", 0.5);
    this.len = c.getLength(); this.n = Math.max(4, Math.ceil(this.len / 3)); this.w = width;
    const sp = c.getSpacedPoints(this.n); this.p = sp.map((v) => [v.x, v.z]); this.t = [];
    for (let i = 0; i <= this.n; i++) { const a = sp[Math.max(0, i - 1)], b = sp[Math.min(this.n, i + 1)]; const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1; this.t.push([dx / l, dz / l]); }
  }
  // s: quãng đường từ đầu; off: lệch ngang (dương = bên trái hướng đi)
  Road.prototype.at = function (s, off) {
    s = Math.max(0, Math.min(this.len, s)); const f = s / this.len * this.n, i = Math.min(this.n - 1, Math.floor(f)), u = f - i;
    const p0 = this.p[i], p1 = this.p[i + 1], t0 = this.t[i], t1 = this.t[i + 1];
    let tx = t0[0] + (t1[0] - t0[0]) * u, tz = t0[1] + (t1[1] - t0[1]) * u; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    const x = p0[0] + (p1[0] - p0[0]) * u, z = p0[1] + (p1[1] - p0[1]) * u;
    return { x: x + tz * (off || 0), z: z - tx * (off || 0), tx: tx, tz: tz };
  };
  // thêm một dải phẳng vào GB; uvLen = số mét ứng với một lần lặp họa tiết theo chiều dài
  Road.prototype.strip = function (gb, off0, off1, y, uvLen, color) {
    const pos = [], nor = [], uv = [];
    const q = (s, o) => this.at(s, o);
    for (let i = 0; i < this.n; i++) {
      const s0 = i * this.len / this.n, s1 = (i + 1) * this.len / this.n;
      const a0 = q(s0, off0), b0 = q(s0, off1), a1 = q(s1, off0), b1 = q(s1, off1), v0 = s0 / uvLen, v1 = s1 / uvLen;
      const tri = [[a0, 0, v0], [a1, 0, v1], [b0, 1, v0], [b0, 1, v0], [a1, 0, v1], [b1, 1, v1]];
      for (const e of tri) { pos.push(e[0].x, y, e[0].z); nor.push(0, 1, 0); uv.push(e[1], e[2]); }
    }
    gb.addRaw(pos, nor, uv, IDM, color);
  };

  // ---------- đa giác ----------
  function smoothPoly(poly, n) { const c = new T.CatmullRomCurve3(poly.map((p) => new T.Vector3(p[0], 0, p[1])), true, "centripetal"); return c.getPoints(n || Math.max(28, poly.length * 6)).map((v) => [v.x, v.z]); }
  function inPoly(x, z, poly) { let r = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; }
  function offsetPoly(poly, d) {
    const n = poly.length; const mk = (sg) => poly.map((p1, i) => { const p0 = poly[(i + n - 1) % n], p2 = poly[(i + 1) % n]; const ex = p2[0] - p0[0], ez = p2[1] - p0[1], l = Math.hypot(ex, ez) || 1; return [p1[0] + sg * ez / l * d, p1[1] - sg * ex / l * d]; });
    let o = mk(1); if (inPoly(o[0][0], o[0][1], poly) !== (d < 0)) o = mk(-1); return o;
  }
  function polyGeo(poly, y) {
    const sh = new T.Shape(poly.map((p) => new T.Vector2(p[0], -p[1]))); const g = new T.ShapeGeometry(sh); g.rotateX(-PI / 2); g.translate(0, y, 0); return g;
  }
  function distToPolyline(x, z, pts) { let m = 1e9; for (let i = 0; i < pts.length; i += 2) { const dx = x - pts[i][0], dz = z - pts[i][1], d = dx * dx + dz * dz; if (d < m) m = d; } return Math.sqrt(m); }

  // ---------- hình khối dùng lại ----------
  function vaultGeo(L, R, hS, segs) {          // vòm hình bán trụ, trục dọc theo x
    const pos = [], nor = [], uv = [];
    for (let i = 0; i < segs; i++) {
      const a0 = PI * i / segs, a1 = PI * (i + 1) / segs;
      const p = (x, a) => [x, Math.sin(a) * R * hS, Math.cos(a) * R], nn = (a) => { const ny = Math.sin(a) / hS, nz = Math.cos(a); const l = Math.hypot(ny, nz); return [0, ny / l, nz / l]; };
      const A = p(-L / 2, a0), B = p(L / 2, a0), C = p(L / 2, a1), D = p(-L / 2, a1);
      const quad = [[A, a0, 0], [B, a0, 1], [C, a1, 1], [A, a0, 0], [C, a1, 1], [D, a1, 0]];
      for (const e of quad) { pos.push(...e[0]); nor.push(...nn(e[1])); uv.push(e[2] * (L / 12), e[1] / PI); }
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); return g;
  }
  function prismGeoRaw(L, D, h) {               // mái dốc hai phía, sống mái dọc theo x, đáy y=0
    const hw = D / 2, a = [-L / 2, 0, hw], b = [L / 2, 0, hw], c = [L / 2, h, 0], d = [-L / 2, h, 0];
    const a2 = [L / 2, 0, -hw], b2 = [-L / 2, 0, -hw], c2 = [-L / 2, h, 0], d2 = [L / 2, h, 0];
    const slope = Math.hypot(hw, h), nz = h / slope, ny = hw / slope;
    const pos = [], nor = [], uv = [];
    const push = (pts, n, uvs) => { pts.forEach((p, i) => { pos.push(...p); nor.push(...n); uv.push(...uvs[i]); }); };
    const u0 = 0, u1 = L / 4, v1 = slope / 3;
    push([a, b, c, a, c, d], [0, ny, nz], [[u0, 0], [u1, 0], [u1, v1], [u0, 0], [u1, v1], [u0, v1]]);
    push([a2, b2, c2, a2, c2, d2], [0, ny, -nz], [[u0, 0], [u1, 0], [u1, v1], [u0, 0], [u1, v1], [u0, v1]]);
    push([b, a2, d2, b, d2, c], [1, 0, 0], [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].map(() => [0, 0]));
    push([b2, a, d, b2, d, c2], [-1, 0, 0], [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].map(() => [0, 0]));
    return { pos, nor, uv };
  }

  // ======================================================================
  const KDT = { P: P, canvasTex: canvasTex, rnd: rnd, GB: GB, Road: Road, inPoly: inPoly };
  KDT.colliders = []; KDT.lakes = []; KDT.zones = []; KDT.glowMats = []; KDT.areas = {}; KDT.lamps = [];

  KDT.build = function (scene, opt) {
    opt = opt || {}; seed = 20261106; KDT.colliders.length = 0; KDT.lakes.length = 0; KDT.zones.length = 0; KDT.glowMats.length = 0; KDT.stalls = [];
    const X = makeTextures(), world = new T.Group(); scene.add(world); KDT.world = world; KDT.tex = X;
    const mats = KDT.mats = {};
    const L = (color, o) => new T.MeshLambertMaterial(Object.assign({ color: color }, o || {}));
    const lay = (m, k) => { m.polygonOffset = true; m.polygonOffsetFactor = -k; m.polygonOffsetUnits = -k; return m; };   // lớp phẳng chồng lên nhau, chống nhấp nháy
    const flatMesh = (geo, mat, order) => { const m = new T.Mesh(geo, mat); m.receiveShadow = true; world.add(m); return m; };
    const colliders = KDT.colliders; const obb = (cx, cz, ang, hx, hz, tag) => colliders.push({ cx: cx, cz: cz, c: Math.cos(ang), s: Math.sin(ang), hx: hx, hz: hz, tag: tag });
    const keepOut = [];            // vùng cấm trồng cây (hình chữ nhật xoay)
    const kout = (cx, cz, ang, hx, hz) => keepOut.push({ cx: cx, cz: cz, c: Math.cos(ang), s: Math.sin(ang), hx: hx, hz: hz });
    const inObb = (x, z, o, pad) => { const dx = x - o.cx, dz = z - o.cz; const lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c; return Math.abs(lx) < o.hx + pad && Math.abs(lz) < o.hz + pad; };

    // ---- đất ----
    X.grass.repeat.set(280, 280);
    const gg = new T.RingGeometry(0, 2400, 72, 40); gg.rotateX(-PI / 2);
    const gc = []; const gp = gg.attributes.position; for (let i = 0; i < gp.count; i++) { const k = 0.9 + rnd() * 0.16; gc.push(k, k * (0.97 + rnd() * 0.06), k * 0.95); }
    gg.setAttribute("color", new T.Float32BufferAttribute(gc, 3));
    const ground = new T.Mesh(gg, L(0xffffff, { map: X.grass, vertexColors: true })); ground.receiveShadow = true; world.add(ground); mats.ground = ground.material;

    // ---- núi phía xa (hai lớp) ----
    [[2350, 1, 0x5f8ea6, 0x34664f], [2750, 1.5, 0x8fb3c6, 0x5b8a9c]].forEach((cfg) => {
      const R = cfg[0], seg = 220, pos = [], col = [], idx = [], cb = new T.Color(cfg[2]), ct = new T.Color(cfg[3]);
      for (let i = 0; i <= seg; i++) {
        const th = i / seg * 2 * PI, nrth = 0.5 + 0.5 * Math.cos(th - 0.25);
        const h = (35 + 130 * nrth + (Math.sin(th * 7 + R) * 0.5 + 0.5) * 70 + (Math.sin(th * 19 + 2) * 0.5 + 0.5) * 26 + (Math.sin(th * 41) * 0.5 + 0.5) * 9) * cfg[1];
        pos.push(R * Math.sin(th), -20, -R * Math.cos(th), R * Math.sin(th), h, -R * Math.cos(th)); col.push(cb.r, cb.g, cb.b, ct.r, ct.g, ct.b);
      }
      for (let i = 0; i < seg; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
      const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: true })); m.frustumCulled = false; world.add(m);
    });

    // ---- trời ----
    const skyMat = new T.ShaderMaterial({
      uniforms: { top: { value: new T.Color(0x4f93dc) }, hor: { value: new T.Color(0xd2e8f5) }, bot: { value: new T.Color(0xa9bba6) }, sunDir: { value: new T.Vector3(-0.6, 0.55, -0.55).normalize() }, sunCol: { value: new T.Color(0xfff0c0) }, night: { value: 0 } },
      vertexShader: "varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
      fragmentShader: "uniform vec3 top,hor,bot,sunDir,sunCol; uniform float night; varying vec3 vD;" +
        "void main(){ float h=vD.y; vec3 c=h>0.0?mix(hor,top,pow(h,0.55)):mix(hor,bot,pow(-h,0.5)); float s=max(dot(vD,normalize(sunDir)),0.0); c+=sunCol*(pow(s,900.0)*2.0+pow(s,40.0)*0.35+pow(s,6.0)*0.12);" +
        "vec3 q=floor(vD*170.0); float st=step(0.9965,fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5453))*night*step(0.02,h); c+=vec3(st);" +
        "gl_FragColor=vec4(c,1.0); }",
      side: T.BackSide, depthWrite: false, fog: false
    });
    const sky = new T.Mesh(new T.SphereGeometry(3400, 24, 14), skyMat); sky.frustumCulled = false; sky.renderOrder = -10; world.add(sky); KDT.sky = sky; KDT.skyMat = skyMat;

    // ---- hồ ----
    const lakePx = {
      giua: [[160, 335], [185, 312], [240, 296], [320, 289], [395, 284], [455, 279], [492, 292], [478, 318], [440, 335], [405, 355], [370, 372], [320, 380], [270, 372], [230, 362], [190, 355]],
      trai: [[0, 150], [60, 146], [120, 154], [138, 176], [112, 198], [62, 216], [20, 226], [0, 238]],
      ao: [[95, 300], [125, 288], [152, 300], [147, 326], [116, 336], [95, 322]],
      sau: [[600, 132], [700, 120], [790, 119], [865, 128], [842, 144], [760, 150], [680, 148], [620, 142]],
      kenh: [[318, 158], [332, 152], [348, 172], [347, 214], [336, 236], [322, 216], [318, 182]],
      nho: [[480, 172], [522, 166], [538, 186], [506, 201], [482, 190]]
    };
    const waterPolys = [];
    for (const k in lakePx) { const poly = smoothPoly(lakePx[k].map((p) => P(p[0], p[1])), 44); waterPolys.push({ id: k, poly: poly }); KDT.lakes.push(poly); }
    X.water.repeat.set(0.07, 0.07); const waterMat = lay(new T.MeshPhongMaterial({ color: 0xffffff, map: X.water, specular: 0x6fa6bd, shininess: 45 }), 3); mats.water = waterMat;
    const rimMat = lay(L(0xcdbf9c), 1), bankMat = lay(L(0x7f9a5c), 0);
    waterPolys.forEach((w) => {
      flatMesh(polyGeo(offsetPoly(w.poly, 3.2), 0.06), rimMat);
      flatMesh(polyGeo(w.poly, 0.14), waterMat);
    });

    // ---- đường chính (vòng chạy bộ) và đường phụ ----
    const loopPx = [[150, 160], [110, 215], [60, 290], [50, 360], [100, 430], [200, 478], [330, 500], [470, 495], [590, 470], [690, 430], [770, 380], [830, 300], [880, 230], [950, 170], [1010, 130]];
    const loop = new Road(loopPx.map((p) => P(p[0], p[1])), 12); KDT.loop = loop;
    const roads = [loop];
    const r2 = new Road([P(560, 515), P(700, 478), P(880, 470), P(1040, 530)], 10); roads.push(r2); KDT.r2 = r2;
    const r3 = new Road([P(880, 470), P(960, 430), P(1040, 390)], 8); roads.push(r3);
    const asphalt = new GB(), sidewalk = new GB(), trackGB = new GB(), minorGB = new GB();
    loop.strip(sidewalk, -9, 14, 0.07, 6, 0xffffff);                    // vỉa hè cả hai bên
    loop.strip(asphalt, -6, 6, 0.1, 18, 0xffffff);                      // nhựa
    loop.strip(trackGB, 6.4, 11.6, 0.12, 8, 0xffffff);                  // làn chạy bộ (bên trong vòng)
    [r2, r3].forEach((r) => { r.strip(sidewalk, -r.w / 2 - 3, r.w / 2 + 3, 0.07, 6, 0xffffff); r.strip(minorGB, -r.w / 2, r.w / 2, 0.1, 10, 0xffffff); });
    mats.asphalt = lay(L(0xffffff, { map: X.asphalt, vertexColors: true, side: T.DoubleSide }), 4);
    mats.street = lay(L(0xffffff, { map: X.street, vertexColors: true, side: T.DoubleSide }), 3);        // thấp hơn đường chính để không nhấp nháy ở ngã tư
    mats.sidewalk = lay(L(0xffffff, { map: X.paving, vertexColors: true, side: T.DoubleSide }), 2);
    mats.track = lay(L(0xffffff, { map: X.track, vertexColors: true, side: T.DoubleSide }), 5);
    X.paving.repeat.set(4, 1);                                                                    // vỉa hè: ô gạch khoảng 3-6 m

    // ---- hàng nhà phố ----
    const wallGB = new GB(), roofGB = new GB();
    const WALLS = [0xffffff, 0xfff3dc, 0xf7e4c8, 0xf3ddd0, 0xfdf6ea, 0xeef2f0];
    const ROOF_R = [0xd9603f, 0xcf5a3c, 0xe06a46], ROOF_D = [0x8a929c, 0x7d858f, 0x9aa1aa];
    const HW = 6.0, HD = 13, HH = 10.8, ROOFH = 2.8;
    mats.wall = L(0xffffff, { map: X.facade, vertexColors: true });
    mats.roof = L(0xffffff, { map: X.roof, vertexColors: true, side: T.DoubleSide });
    const addGB = (gb, mat, shadow) => { if (gb.empty()) return null; const m = new T.Mesh(gb.build(), mat); m.castShadow = !!shadow; m.receiveShadow = true; world.add(m); return m; };
    let houseCount = 0, rowNo = 0;
    // tên đường MẪU (chưa phải tên thật của dự án), thay khi có quy hoạch chính thức
    const STREETS = ["Hồ Xanh", "Ven Hồ", "Cọ Xanh", "Sen Hồng", "Hoa Sữa", "Phượng Vĩ", "Bằng Lăng", "Liễu Rủ", "Trúc Xanh", "Mai Vàng", "Dừa Nước", "Bình Minh", "Hoàng Yến", "Lục Bình"];
    KDT.addr = []; KDT.streets = {};
    // một dãy nhà: a,b là hai đầu đường mặt tiền (thế giới); f=+1 mặt tiền quay về bên trái hướng a->b; dbl = thêm dãy lưng sát lưng; tự chia thành các khối tối đa 8 nhà
    function buildRow(r) {
      const dx = r.b[0] - r.a[0], dz = r.b[1] - r.a[1], len = Math.hypot(dx, dz); if (len < 14) return;
      const d = [dx / len, dz / len], fl1 = [d[1] * r.f, -d[0] * r.f];
      const ri = rowNo++, stName = "Đường " + STREETS[ri % STREETS.length] + (ri >= STREETS.length ? " " + (Math.floor(ri / STREETS.length) + 1) : ""); if (!KDT.streets[stName]) KDT.streets[stName] = null;
      const gap = 5, segMax = 8 * HW, k = Math.max(1, Math.ceil((len + gap) / (segMax + gap))), segLen = (len - (k - 1) * gap) / k, phi = Math.atan2(-d[1], d[0]);
      [1, 2].forEach((side) => {
        if (side === 2 && !r.dbl) return;
        const fl = side === 1 ? fl1 : [-fl1[0], -fl1[1]];
        const org = side === 1 ? [r.a[0], r.a[1]] : [r.a[0] - fl1[0] * 2 * HD, r.a[1] - fl1[1] * 2 * HD];   // hàng 2 lưng sát lưng hàng 1
        const th = Math.atan2(fl[0], fl[1]); let cnt = 0;
        for (let j = 0; j < k; j++) {
          const s0 = j * (segLen + gap), n = Math.max(2, Math.round(segLen / HW)), w = segLen / n;
          for (let i = 0; i < n; i++) {
            const t = s0 + (i + 0.5) * w, cx = org[0] + d[0] * t - fl[0] * HD / 2, cz = org[1] + d[1] * t - fl[1] * HD / 2;
            wallGB.add(UBOX, mm(mT(cx, HH / 2 + 0.05, cz), mRy(th), mS(w - 0.06, HH, HD)), pick(WALLS)); houseCount++;
            const no = 2 * cnt++ + (side === 1 ? 1 : 2), fx = cx + fl[0] * (HD / 2 + 5), fz = cz + fl[1] * (HD / 2 + 5);     // địa chỉ mẫu: lẻ một bên, chẵn một bên
            KDT.addr.push({ x: fx, z: fz, hx: cx, hz: cz, fx: fl[0], fz: fl[1], st: stName, no: no }); if (!KDT.streets[stName]) KDT.streets[stName] = KDT.addr[KDT.addr.length - 1];
          }
          const tm = s0 + segLen / 2, cx = org[0] + d[0] * tm - fl[0] * HD / 2, cz = org[1] + d[1] * tm - fl[1] * HD / 2;
          const pr = prismGeoRaw(segLen + 0.4, HD + 1.4, ROOFH);
          roofGB.addRaw(pr.pos, pr.nor, pr.uv, mm(mT(cx, HH + 0.05, cz), mRy(phi)), pick(r.roof === "r" ? ROOF_R : ROOF_D));
          obb(cx, cz, phi, segLen / 2, HD / 2, "nha"); kout(cx, cz, phi, segLen / 2, HD / 2);
        }
        if (r.sw > 0) {                                           // đường nhỏ liền mạch trước mặt tiền
          const e = 6, off = r.sw / 2 + 3;
          const p0 = [org[0] + fl[0] * off - d[0] * e, org[1] + fl[1] * off - d[1] * e], p1 = [org[0] + fl[0] * off + d[0] * (len + e), org[1] + fl[1] * off + d[1] * (len + e)];
          const st = new Road([p0, p1], r.sw); st.strip(sidewalk, -r.sw / 2 - 3, r.sw / 2 + 3, 0.07, 6, 0xffffff); st.strip(minorGB, -r.sw / 2, r.sw / 2, 0.1, 10, 0xffffff); roads.push(st);
        }
      });
    }
    // các dãy dựng theo ảnh phối cảnh (toạ độ điểm ảnh)
    const px = (x0, y0, x1, y1, roof, f, dbl) => buildRow({ a: P(x0, y0), b: P(x1, y1), roof: roof, f: f, dbl: dbl, sw: 7 });
    px(208, 148, 186, 218, "r", 1, true); px(176, 224, 160, 292, "d", 1, true); px(238, 216, 224, 288, "d", -1, false);   // cột nhà phía tây, chạy bắc nam
    px(262, 145, 268, 238, "r", 1, true); px(300, 150, 328, 256, "d", -1, true);
    px(352, 218, 428, 240, "r", -1, false); px(445, 196, 600, 226, "r", -1, true);                                       // dãy biệt thự nhìn ra hồ giữa
    px(392, 138, 545, 150, "r", -1, true); px(560, 150, 700, 168, "r", 1, true);                                          // các dãy phía sau
    px(716, 176, 790, 188, "d", -1, true); px(800, 190, 905, 214, "d", -1, true);                                         // dãy mái xám bên phải
    KDT.explicitHouses = houseCount;

    // ---- khu trung tâm: hồ bơi, câu lạc bộ ----
    const pc = [-23, -117], pAng = -31 * PI / 180, pu = [Math.cos(pAng), Math.sin(pAng)], pn = [-pu[1], pu[0]];   // trục hồ bơi hướng đông bắc; pn hướng đông nam
    const POOL = { cx: pc[0], cz: pc[1], ang: pAng, L: 52, W: 19, pu: pu, pn: pn }; KDT.pool = POOL;
    const pw = (lx, lz) => [pc[0] + lx * pu[0] + lz * pn[0], pc[1] + lx * pu[1] + lz * pn[1]];     // toạ độ cục bộ hồ bơi -> thế giới
    KDT.poolW = pw;
    const flatRect = (cx, cz, w, d, ang, y, mat) => { const g = new T.PlaneGeometry(w, d); g.rotateX(-PI / 2); const m = new T.Mesh(g, mat); m.position.set(cx, y, cz); m.rotation.y = -ang; m.receiveShadow = true; world.add(m); return m; };
    const mkPaving = (rx, rz) => { const t = X.paving.clone(); t.needsUpdate = true; t.repeat.set(rx, rz); return lay(L(0xffffff, { map: t }), 2); };
    flatRect(pc[0], pc[1], POOL.L + 18, POOL.W + 18, pAng, 0.08, mkPaving(12, 6)); kout(pc[0], pc[1], -pAng, (POOL.L + 18) / 2, (POOL.W + 18) / 2);
    flatRect(pc[0], pc[1], POOL.L + 2, POOL.W + 2, pAng, 0.12, lay(L(0xf4f4f0), 3));
    const poolTex = X.pool.clone(); poolTex.needsUpdate = true; poolTex.repeat.set(POOL.L / 8, POOL.W / 8);
    const poolMat = lay(new T.MeshPhongMaterial({ color: 0xffffff, map: poolTex, specular: 0x5f93a6, shininess: 40 }), 5); mats.pool = poolMat;
    flatRect(pc[0], pc[1], POOL.L, POOL.W, pAng, 0.16, poolMat);
    const kidP = pw(-(POOL.L / 2 + 2), 4);                       // hồ tròn nhỏ ở đầu tây nam
    const rg = new T.CircleGeometry(9, 28); rg.rotateX(-PI / 2);
    const rim2 = new T.Mesh(rg, lay(L(0xf4f4f0), 3)); rim2.position.set(kidP[0], 0.13, kidP[1]); rim2.scale.set(1.12, 1, 1.12); world.add(rim2);
    const kidTex = X.pool.clone(); kidTex.needsUpdate = true; kidTex.repeat.set(0.12, 0.12);
    const kidMat = lay(new T.MeshPhongMaterial({ color: 0xffffff, map: kidTex, specular: 0x5f93a6, shininess: 40 }), 5); mats.kid = kidMat;
    const wp = new T.Mesh(rg, kidMat); wp.position.set(kidP[0], 0.17, kidP[1]); world.add(wp);
    POOL.kid = { x: kidP[0], z: kidP[1], r: 9 };
    KDT.inPool = (x, z) => { const dx = x - pc[0], dz = z - pc[1]; const lx = dx * pu[0] + dz * pu[1], lz = dx * pn[0] + dz * pn[1]; if (Math.abs(lx) < POOL.L / 2 && Math.abs(lz) < POOL.W / 2) return true; return Math.hypot(x - kidP[0], z - kidP[1]) < 9; };
    // ghế nằm và dù che nắng quanh hồ bơi
    const od = new T.Object3D();
    const lg = new GB(); lg.box(0, 0.28, 0, 0.78, 0.12, 1.9, 0, 0xf4f1ea); lg.add(UBOX, mm(mT(0, 0.55, -0.75), mRx(0.9), mS(0.78, 0.1, 0.9)), 0xf4f1ea); lg.box(0, 0.36, 0.1, 0.7, 0.06, 1.4, 0, 0x4aa8c8);
    const loungerList = [];
    for (let i = 0; i < 10; i++) [1, -1].forEach((sd) => {
      if (rnd() < 0.15) return; const p = pw(-POOL.L / 2 + 4 + i * 4.9, sd * (POOL.W / 2 + 3.4));
      loungerList.push({ x: p[0], z: p[1], y: 0.08, ry: sd > 0 ? PI - pAng : -pAng, sd: sd, lx: -POOL.L / 2 + 4 + i * 4.9 });
    });
    KDT.loungers = loungerList;
    const lm = new T.InstancedMesh(lg.build(), L(0xffffff, { vertexColors: true }), Math.max(1, loungerList.length));
    loungerList.forEach((o, i) => { od.position.set(o.x, o.y, o.z); od.rotation.set(0, o.ry, 0); od.scale.set(1, 1, 1); od.updateMatrix(); lm.setMatrixAt(i, od.matrix); });
    lm.castShadow = true; lm.receiveShadow = true; world.add(lm);
    const ug = new GB(); ug.add(new T.CylinderGeometry(0.05, 0.05, 2.6, 6), mT(0, 1.3, 0), 0xdddddd); ug.add(new T.ConeGeometry(1.9, 0.7, 10), mT(0, 2.75, 0), 0xffffff);
    const umb = new T.InstancedMesh(ug.build(), L(0xffffff, { vertexColors: true }), 6); const ucols = [0xffffff, 0xf7e3a1, 0x9fd8e8, 0xffffff, 0xf2b5a7, 0xffffff];
    for (let i = 0; i < 6; i++) { const p = pw(-POOL.L / 2 + 8 + i * 7.5, (i % 2 ? 1 : -1) * (POOL.W / 2 + 7.2)); od.position.set(p[0], 0.08, p[1]); od.rotation.set(0, rnd() * 6, 0); od.updateMatrix(); umb.setMatrixAt(i, od.matrix); umb.setColorAt(i, new T.Color(ucols[i])); }
    umb.castShadow = true; world.add(umb);

    // câu lạc bộ: tầng trệt kính, tầng trên trắng nhô ra
    const clubP = pw(POOL.L / 2 + 22, 3), clubC = clubP, clubAng = pAng + 0.08;
    const club = new T.Group(); club.position.set(clubC[0], 0, clubC[1]); club.rotation.y = -clubAng; world.add(club);
    mats.clubGlass = new T.MeshPhongMaterial({ color: 0xffffff, map: X.shopglass, emissive: 0xffffff, emissiveMap: X.shopglow, emissiveIntensity: 0, specular: 0x99ccee, shininess: 70 }); KDT.glowMats.push(mats.clubGlass);
    const cb1 = new T.Mesh(UBOX, mats.clubGlass); cb1.scale.set(36, 4.6, 21); cb1.position.set(0, 2.3, 0); cb1.castShadow = true; club.add(cb1);
    const cb2 = new T.Mesh(UBOX, L(0xf3f4f5)); cb2.scale.set(38, 5.4, 23); cb2.position.set(0, 7.3, 0); cb2.castShadow = true; cb2.receiveShadow = true; club.add(cb2);
    const cb3 = new T.Mesh(UBOX, L(0xb6bcc2)); cb3.scale.set(38.6, 0.5, 23.6); cb3.position.set(0, 10.2, 0); club.add(cb3);
    const cbw = new T.Mesh(UBOX, mats.clubGlass); cbw.scale.set(30, 2.2, 0.3); cbw.position.set(0, 7.5, 11.7); club.add(cbw);
    obb(clubC[0], clubC[1], -clubAng, 19, 11.5, "cau-lac-bo"); kout(clubC[0], clubC[1], -clubAng, 24, 16);
    KDT.club = { x: clubC[0], z: clubC[1], ang: clubAng };

    // ---- tháp kính 10 tầng ----
    const towC = [92, -118], towF = [-0.62, 0.78], towTh = Math.atan2(towF[0], towF[1]);
    mats.tower = new T.MeshPhongMaterial({ color: 0xffffff, map: X.glass, emissive: 0xffffff, emissiveMap: X.glow, emissiveIntensity: 0, specular: 0xaad4ee, shininess: 90 }); KDT.glowMats.push(mats.tower);
    const tow = new T.Group(); tow.position.set(towC[0], 0, towC[1]); tow.rotation.y = towTh; world.add(tow);
    const pod = new T.Mesh(UBOX, L(0x9a7752)); pod.scale.set(30, 6.5, 24); pod.position.set(0, 3.25, 0); pod.castShadow = true; pod.receiveShadow = true; tow.add(pod);
    const podG = new T.Mesh(UBOX, mats.clubGlass); podG.scale.set(24, 3.8, 0.4); podG.position.set(0, 2.6, 12.1); tow.add(podG);
    const tb = new T.Mesh(UBOX, mats.tower); tb.scale.set(22, 32, 18); tb.position.set(0, 6.5 + 16, 0); tb.castShadow = true; tb.receiveShadow = true; tow.add(tb);
    const cap = new T.Mesh(UBOX, L(0xcfd5da)); cap.scale.set(22.6, 0.8, 18.6); cap.position.set(0, 38.9, 0); tow.add(cap);
    const mech = new T.Mesh(UBOX, L(0xbfc6cc)); mech.scale.set(10, 2.6, 7); mech.position.set(2, 40.6, 0); tow.add(mech);
    const canopy = new T.Mesh(UBOX, L(0xe9e6df)); canopy.scale.set(14, 0.5, 6.5); canopy.position.set(0, 4.6, 15.4); canopy.castShadow = true; tow.add(canopy);
    [-6.2, 6.2].forEach((x) => { const pl = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, 4.6, 8), L(0xd9d5cc)); pl.position.set(x, 2.3, 18.4); tow.add(pl); });
    obb(towC[0], towC[1], towTh, 15, 12, "thap"); kout(towC[0], towC[1], towTh, 21, 17);
    KDT.tower = { x: towC[0], z: towC[1], door: [towC[0] + towF[0] * 22, towC[1] + towF[1] * 22], f: towF, h: 41 };
    flatRect(towC[0] + towF[0] * 15, towC[1] + towF[1] * 15, 42, 34, -towTh, 0.08, mkPaving(8, 6));     // quảng trường trước tháp

    // ---- chợ mái vòm + dãy mái che nhiều màu ----
    const hallC = [82, -240], hallAng = -8 * PI / 180, hc = Math.cos(hallAng), hs = Math.sin(hallAng);
    const W2 = (a, b) => [hc * a - hs * b, hs * a + hc * b];                   // vectơ cục bộ của chợ -> thế giới
    const H2W = (lx, lz) => { const v = W2(lx, lz); return [hallC[0] + v[0], hallC[1] + v[1]]; };
    KDT.H2W = H2W;
    // (2026-11-14: đã bỏ sảnh mái vòm theo yêu cầu; chỉ còn sân chợ và các dãy sạp)
    const deckC = H2W(0, 20); flatRect(deckC[0], deckC[1], 100, 84, hallAng, 0.08, mkPaving(18, 15));     // sân chợ
    const stallGB = new GB(), awnCols = [0xe53935, 0xff9800, 0xfdd835, 0x43a047, 0x1e88e5, 0x8e24aa, 0xec407a, 0x26c6da];
    let colorI = 0;
    // một dãy mái che: S,E là toạ độ cục bộ của chợ; f=+1 mở về bên trái hướng đi S->E
    // ---- đường vòng cắt ngang chợ: gian nào nằm trên đường (kể cả vỉa hè và làn chạy) thì dời vào khoảng trống giữa chợ ----
    function onRoad(x, z) {
      const lp = KDT_LOOP_P(), pts = lp.p, tt = lp.t; let m = 1e9, j = 0;
      for (let q = 0; q < pts.length; q++) { const e = Math.hypot(pts[q][0] - x, pts[q][1] - z); if (e < m) { m = e; j = q; } }
      if (m > 40) return false; const t = tt[j], off = (x - pts[j][0]) * t[1] - (z - pts[j][1]) * t[0];
      return off > -12.5 && off < 17;                      // vỉa hè -9..14 cộng nửa bề sâu mái che
    }
    function KDT_LOOP_P() { return KDT.loop; }
    let slotNo = 0; const moved = [];
    // dựng một gian: w0 = tâm gian (thế giới), wd = hướng dọc dãy, wf = hướng mở (thế giới), th = góc quay, ww = bề rộng
    function buildStall(w0, wd, wf, th, ww, col, slot, gcols, idx) {
      const cc = [w0[0] - wf[0] * 0.4, w0[1] - wf[1] * 0.4];                                 // tâm mái che
      stallGB.add(UBOX, mm(mT(cc[0], 3.4, cc[1]), mRy(th), mRx(0.16), mS(ww - 0.12, 0.16, 5.4)), col);
      stallGB.add(UBOX, mm(mT(cc[0] + wf[0] * 2.6, 3.0, cc[1] + wf[1] * 2.6), mRy(th), mS(ww - 0.12, 0.45, 0.1)), 0xffffff);        // diềm vải phía trước
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach((c) => stallGB.box(cc[0] + wd[0] * c[0] * (ww / 2 - 0.25) + wf[0] * c[1] * 2.4, 1.5, cc[1] + wd[1] * c[0] * (ww / 2 - 0.25) + wf[1] * c[1] * 2.4, 0.12, 3, 0.12, 0, 0x90959b));
      KDT.stalls.push({ slot: slot, x: w0[0] - wf[0] * 3.0, z: w0[1] - wf[1] * 3.0, yaw: th });                // chỗ người bán đứng
      const bx = w0[0] - wf[0] * 2.2, bz = w0[1] - wf[1] * 2.2;
      stallGB.add(UBOX, mm(mT(bx, 0.55, bz), mRy(th), mS(ww - 0.5, 1.1, 1.1)), 0xf1ece0);                                            // quầy
      for (let k = 0; k < 4; k++) { const o = (k - 1.5) * (ww - 1.2) / 4; stallGB.box(bx + wd[0] * o, 1.28, bz + wd[1] * o, 0.5, 0.36, 0.5, th, gcols[k]); }   // hàng hóa
      // ---- nội thất gian (KHÔNG dùng rnd/pick để không đổi bố cục nhà và địa chỉ) ----
      const at = (a, b) => [w0[0] + wd[0] * a + wf[0] * b, w0[1] + wd[1] * a + wf[1] * b];    // a dọc dãy, b về phía mở (+) / phía sau (-)
      const put = (a, b, y, sx, sy, sz, c) => { const p = at(a, b); stallGB.box(p[0], y, p[1], sx, sy, sz, th, c); };
      const wood = 0x9a6b3f, dark = 0x5a4631, cream = 0xf6f1e4;
      put(0, 0.2, 0.02, ww - 0.3, 0.04, 4.6, col);                                           // thảm sàn cùng màu mái
      put(0, -2.2, 1.13, ww - 0.4, 0.07, 1.25, wood);                                        // mặt quầy gỗ
      put(0, -1.6, 0.5, ww - 0.5, 0.9, 0.05, col);                                           // dải màu mặt trước quầy
      put(0, -3.9, 1.3, ww - 0.3, 2.6, 0.1, cream);                                          // vách lưng gian
      for (let s = 0; s < 3; s++) {                                                          // kệ 3 tầng + hàng hóa trên kệ
        const y = 0.8 + s * 0.62;
        put(0, -3.68, y, ww - 0.5, 0.05, 0.42, wood);
        for (let k = 0; k < 4; k++) put((k - 1.5) * (ww - 1.1) / 4, -3.68, y + 0.2, 0.5, 0.34, 0.3, awnCols[(idx * 3 + s * 2 + k * 5) % awnCols.length]);
      }
      put(-ww / 2 + 0.3, -3.68, 0.7, 0.06, 1.4, 0.42, dark); put(ww / 2 - 0.3, -3.68, 0.7, 0.06, 1.4, 0.42, dark);       // hai cột kệ
      put(ww / 2 - 0.9, -2.2, 1.27, 0.34, 0.22, 0.3, 0x2f3338); put(ww / 2 - 0.9, -2.22, 1.42, 0.3, 0.1, 0.04, 0x9fd8ef);  // máy tính tiền
      put(-ww / 2 + 0.9, -1.95, 1.24, 0.5, 0.1, 0.3, cream);                                 // bảng giá đặt trên quầy
      put(0, -3.0, 0.22, 0.4, 0.44, 0.4, dark);                                              // ghế đẩu cho người bán
      put(-ww / 2 + 0.55, -0.9, 0.2, 0.55, 0.4, 0.45, wood); put(-ww / 2 + 0.55, -0.9, 0.58, 0.45, 0.36, 0.38, wood);       // thùng hàng xếp chồng
      put(ww / 2 - 0.55, 0.4, 0.55, 0.9, 0.06, 0.9, wood); put(ww / 2 - 0.55, 0.4, 0.27, 0.8, 0.5, 0.8, dark);             // bàn trưng bày nhỏ phía khách
      for (let k = 0; k < 5; k++) put((k - 2) * ww / 6, 1.9, 2.95 - (k % 2) * 0.35, 0.05, 0.4 + (k % 2) * 0.35, 0.05, 0xffffff);   // dây treo hàng dưới diềm mái
      for (let k = 0; k < 5; k++) put((k - 2) * ww / 6, 1.9, 2.55 - (k % 2) * 0.35, 0.28, 0.34, 0.1, awnCols[(idx + k * 3) % awnCols.length]);
      put(-ww / 2 + 0.4, 1.0, 2.9, 0.16, 0.16, 0.16, 0xfff3c4); put(ww / 2 - 0.4, 1.0, 2.9, 0.16, 0.16, 0.16, 0xfff3c4); // bóng đèn dưới mái

      const bcx = w0[0] - wf[0] * 2.2, bcz = w0[1] - wf[1] * 2.2, ang = Math.atan2(-wd[1], wd[0]);
      obb(bcx, bcz, ang, ww / 2, 0.8, "quay"); kout(bcx, bcz, ang, ww / 2, 3);
      obb(w0[0] - wf[0] * 3.9, w0[1] - wf[1] * 3.9, ang, ww / 2, 0.3, "vach-gian");
    }
    // một dãy mái che: S,E là toạ độ cục bộ của chợ; f=+1 mở về bên trái hướng đi S->E; list = các gian đã dời tới đây
    function stallStrip(S, E, f, w, list, whole) {
      const dx = E[0] - S[0], dz = E[1] - S[1], len = Math.hypot(dx, dz), n = list ? list.length : Math.max(1, Math.round(len / w)), ww = len / n, d = [dx / len, dz / len], fl = [d[1] * f, -d[0] * f];
      const wd = W2(d[0], d[1]), wf = W2(fl[0], fl[1]), th = Math.atan2(wf[0], wf[1]);
      let all = false; if (whole && !list) for (let i = 0; i < n; i++) { const q = H2W(S[0] + d[0] * (i + .5) * ww, S[1] + d[1] * (i + .5) * ww); if (onRoad(q[0], q[1])) all = true; }   // dãy bị cắt: dời cả dãy để khỏi còn gian lẻ loi
      for (let i = 0; i < n; i++) {
        const w0 = H2W(S[0] + d[0] * (i + .5) * ww, S[1] + d[1] * (i + .5) * ww);
        let col, slot, gcols;
        if (list) { col = list[i].col; slot = list[i].slot; gcols = list[i].gcols; }
        else {
          col = awnCols[colorI++ % awnCols.length]; slot = "G" + String(++slotNo).padStart(2, "0"); gcols = [pick(awnCols), pick(awnCols), pick(awnCols), pick(awnCols)];   // rnd gọi đủ như cũ dù gian có bị dời hay không
          if (all || onRoad(w0[0], w0[1])) { moved.push({ slot: slot, col: col, gcols: gcols }); continue; }
        }
        buildStall(w0, wd, wf, th, ww, col, slot, gcols, list ? i + 20 : i);
      }
    }
    stallStrip([-26, 25], [26, 25], 1, 4.6);        // dãy trước sảnh, mở về phía vòm
    stallStrip([-26, 33], [26, 33], -1, 4.6);       // dãy lưng, mở ra phía trước
    stallStrip([-30, 9], [-54, 33], 1, 4.6);        // cánh trái
    stallStrip([32, 8], [56, 30], -1, 4.6, null, true);         // cánh phải (đường cắt qua nên dời cả cánh)
    if (moved.length) { const hw = moved.length * 4.6 / 2; stallStrip([-hw, 12], [hw, 12], -1, 4.6, moved); }     // các gian bị đường cắt: dời vào chỗ trống giữa chợ (nơi từng có vòm)
    KDT.stalls.sort((a, b) => (a.slot < b.slot ? -1 : 1));
    mats.stall = L(0xffffff, { vertexColors: true, side: T.DoubleSide }); addGB(stallGB, mats.stall, true);
    KDT.areas.market = [{ c: H2W(0, 18), ang: hallAng, rx: 22, rz: 4 }, { c: H2W(0, 41), ang: hallAng, rx: 24, rz: 3.5 }];
    // bãi đỗ xe
    const parkC = [-8, -212], parkAng = 0.12;
    flatRect(parkC[0], parkC[1], 44, 24, parkAng, 0.1, lay(L(0xffffff, { map: X.street }), 4));
    const pg = new GB(); for (let i = 0; i <= 11; i++) pg.box(-22 + i * 4, 0, 0, 0.12, 0.02, 5, 0, 0xffffff);
    const plines = new T.Mesh(pg.build(), L(0xffffff, { vertexColors: true })); plines.position.set(parkC[0], 0.13, parkC[1] - 6); plines.rotation.y = -parkAng; world.add(plines);
    const pl2 = plines.clone(); pl2.position.set(parkC[0], 0.13, parkC[1] + 6); world.add(pl2);
    KDT.parking = { x: parkC[0], z: parkC[1], ang: parkAng }; kout(parkC[0], parkC[1], -parkAng, 24, 14);
    // vòng xoay trang trí
    const rb = P(705, 320); const rbm = new T.Mesh(new T.CylinderGeometry(9, 9.4, 0.5, 28), L(0xe9e5da)); rbm.position.set(rb[0], 0.25, rb[1]); world.add(rbm);
    const rbg = new T.Mesh(new T.CylinderGeometry(7.4, 7.4, 0.6, 28), L(0xffffff, { map: X.lawn })); rbg.position.set(rb[0], 0.3, rb[1]); world.add(rbg); kout(rb[0], rb[1], 0, 11, 11); obb(rb[0], rb[1], 0, 8, 8, "vong-xoay");
    KDT.roundabout = { x: rb[0], z: rb[1] };

    // ---- Tòa nhà Amway (hệ thống 7Well), file kdt-amway.js; không dùng rnd nên không đổi bố cục nhà ----
    // 2026-12-08: ẩn Tòa nhà Amway theo yêu cầu của chủ dự án. Muốn hiện lại thì đổi AN_AMWAY thành false.
    const AN_AMWAY = true;
    if (!AN_AMWAY && KDT.buildAmway) KDT.buildAmway({ T: T, world: world, L: L, lay: lay, canvasTex: canvasTex, flatRect: flatRect, obb: obb, kout: kout, mkPaving: mkPaving, glowMats: KDT.glowMats, mats: mats });
    else { const f = [-0.78, 0.62], l = Math.hypot(f[0], f[1]); f[0] /= l; f[1] /= l; const th = Math.atan2(f[0], f[1]); kout(185, -128, th, 22, 17); kout(185 + f[0] * 25, -128 + f[1] * 25, th, 25, 17); }   // giữ trống lô đất cũ, không đổi bố cục phần còn lại
    // ---- Sở thú của bé (kdt-so-thu.js): phía nam đường vòng, ngoài vùng nhà phố, không dùng rnd ----
    if (KDT.buildHouse) KDT.buildHouse({ T: T, world: world, canvasTex: canvasTex });      // nội thất nhà phố (không dùng rnd)
    if (KDT.buildZoo) KDT.buildZoo({ T: T, world: world, L: L, lay: lay, canvasTex: canvasTex, obb: obb, kout: kout, mats: mats });
    if (KDT.buildCafe) KDT.buildCafe({ T: T, world: world, L: L, lay: lay, canvasTex: canvasTex, obb: obb, kout: kout, mats: mats });   // quán cà phê (không dùng rnd)

    // ---- lấp đầy các khối nhà phố còn trống (các cặp dãy lưng sát lưng, cách nhau 39 m, chung một con đường) ----
    kout(deckC[0], deckC[1], -hallAng, 52, 44); kout(towC[0] + towF[0] * 15, towC[1] + towF[1] * 15, towTh, 23, 19);
    const lakeBig = waterPolys.map((w) => offsetPoly(w.poly, 8)), mainRoads = roads.slice(0, 3);
    const nearMain = (x, z, dd) => { for (const r of mainRoads) for (let i = 0; i < r.p.length; i += 3) { const dx = x - r.p[i][0], dz = z - r.p[i][1]; if (dx * dx + dz * dz < dd * dd) return true; } return false; };
    const freeSpot = (x, z) => { for (const lp of lakeBig) if (inPoly(x, z, lp)) return false; for (const o of keepOut) if (inObb(x, z, o, 2)) return false; return !nearMain(x, z, 24); };
    const zEnd = -560;                                   // cố định cho mọi thiết bị: địa chỉ nhà phải giống nhau ở khắp nơi
    for (let zc = -222, pi = 0; zc > zEnd; zc -= 39, pi++) {
      for (let x0 = -330, sj = 0; x0 < 330; x0 += 54, sj++) {
        let ok = true;
        for (let sx = 0; sx <= 48 && ok; sx += 8) for (const sz of [-1, -9, -17, -25]) if (!freeSpot(x0 + sx, zc + sz)) { ok = false; break; }
        if (ok) buildRow({ a: [x0, zc], b: [x0 + 48, zc], roof: ((pi + sj) % 3 === 2) ? "d" : "r", f: -1, dbl: true, sw: 7 });
      }
    }
    KDT.houseCount = houseCount;
    addGB(sidewalk, mats.sidewalk); addGB(minorGB, mats.street); addGB(asphalt, mats.asphalt); addGB(trackGB, mats.track);
    addGB(wallGB, mats.wall, true); addGB(roofGB, mats.roof, true);
    KDT.roads = roads;

    // ---- cây (instanced) ----
    // cây chuyên nghiệp hơn: chân loe + cành, tán gồm nhiều cụm méo nhẹ (low-poly có mặt phẳng), màu tối ở trong/dưới, sáng ở trên
    const hsh = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
    function blob(g, cx, cy, cz, rx, ry, rz, color, seed) {
      const geo = new T.IcosahedronGeometry(1, 1).toNonIndexed(), p = geo.attributes.position.array;
      for (let i = 0; i < p.length; i += 3) { const k = 0.82 + 0.36 * hsh(Math.round(p[i] * 50) + seed, Math.round(p[i + 1] * 50), Math.round(p[i + 2] * 50)); p[i] *= k; p[i + 1] *= k * 0.9; p[i + 2] *= k; }
      geo.computeVertexNormals();
      g.add(geo, mm(mT(cx, cy, cz), mS(rx, ry, rz)), color);
    }
    function shadeCanopy(geo, y0, y1) { // tán: dưới/gần thân tối hơn, đỉnh sáng hơn
      const p = geo.attributes.position.array, c = geo.attributes.color.array;
      for (let i = 0; i < p.length; i += 3) { if (p[i + 1] < y0) continue; const t = Math.min(1, Math.max(0, (p[i + 1] - y0) / (y1 - y0))); const f = 0.62 + 0.55 * t; c[i] = Math.min(1, c[i] * f); c[i + 1] = Math.min(1, c[i + 1] * f); c[i + 2] = Math.min(1, c[i + 2] * f * (0.92 + 0.1 * t)); }
      geo.attributes.color.needsUpdate = true; return geo;
    }
    function trunk(g, h) { // thân thon, chân loe, 3 cành đỡ tán
      g.add(new T.CylinderGeometry(0.15, 0.3, h, 7), mT(0, h / 2, 0), 0x5e4129);
      g.add(new T.CylinderGeometry(0.3, 0.55, 0.5, 7), mT(0, 0.25, 0), 0x57391f);
      for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.4; g.add(new T.CylinderGeometry(0.05, 0.12, 1.7, 5), mm(mT(0, h - 0.7, 0), mRy(a), mRz(0.7), mT(0, 0.8, 0)), 0x5e4129); }
    }
    function treeGeo() { // cây lá rộng
      const g = new GB(); trunk(g, 3.4);
      blob(g, 0, 5.0, 0, 2.2, 1.8, 2.2, 0x4f9a43, 1);
      blob(g, 1.3, 4.2, 0.5, 1.5, 1.2, 1.4, 0x3f8838, 2); blob(g, -1.2, 4.3, -0.6, 1.5, 1.25, 1.45, 0x428c3a, 3);
      blob(g, 0.3, 4.0, -1.4, 1.3, 1.1, 1.3, 0x3a7f34, 4); blob(g, -0.4, 4.1, 1.4, 1.3, 1.1, 1.3, 0x448f3c, 5);
      blob(g, -0.3, 6.1, 0.3, 1.5, 1.1, 1.5, 0x6bb856, 6); blob(g, 0.9, 5.8, -0.4, 1.0, 0.8, 1.0, 0x62ae4f, 7);
      return shadeCanopy(g.build(), 3.0, 7.0);
    }
    function pineGeo() { // cây lá kim / tùng
      const g = new GB(); trunk(g, 2.4);
      [[2.0, 3.0, 2.4, 0x2f7a3e], [1.7, 2.8, 4.1, 0x2c7339], [1.35, 2.6, 5.7, 0x2f7d3f], [0.95, 2.4, 7.2, 0x3a8c48], [0.55, 2.0, 8.5, 0x4a9d54]].forEach((c, i) => g.add(new T.ConeGeometry(c[0], c[1], 8 + (i % 2)), mm(mT(0, c[2], 0), mRy(i * 0.5)), c[3]));
      return shadeCanopy(g.build(), 2.0, 9.5);
    }
    function palmGeo() { const g = new GB(); g.add(new T.CylinderGeometry(0.13, 0.22, 7, 7), mT(0, 3.5, 0), 0x8a6b4a);
      for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI; g.add(new T.ConeGeometry(0.55, 4.4, 4), mm(mT(0, 7, 0), mRy(a), mRz(-1.2), mT(0, 2.1, 0), mS(1, 1, 0.28)), i % 2 ? 0x3d8f3a : 0x4aa243); }
      g.add(new T.SphereGeometry(0.35, 6, 5), mT(0, 7, 0), 0x6b5a2a); return g.build(); }
    const treeMat = L(0xffffff, { vertexColors: true });
    const trees = [], palms = [];
    const roadPts = []; roads.forEach((r) => { const stepI = Math.max(1, Math.round(5 / (r.len / r.n))); for (let i = 0; i <= r.n; i += stepI) roadPts.push([r.p[i][0], r.p[i][1], r.w / 2 + (r === loop ? 14 : 4)]); });
    const wpolyBig = waterPolys.map((w) => offsetPoly(w.poly, 4));
    const blockedFast = (x, z, pad) => { for (let i = 0; i < wpolyBig.length; i++) if (inPoly(x, z, wpolyBig[i])) return true; for (const o of keepOut) if (inObb(x, z, o, pad)) return true; for (const p of roadPts) { const dx = x - p[0], dz = z - p[1], r = p[2] + 2 + pad; if (dx * dx + dz * dz < r * r) return true; } return false; };
    const NT = opt.low ? 1700 : opt.touch ? 2800 : 4200;
    for (let i = 0, tries = 0; i < NT && tries < NT * 8; tries++) {
      const x = rr(-620, 640), z = rr(150, -560);
      if (blockedFast(x, z, 1.5)) continue;
      // cây dày hơn quanh hồ và ven đường lớn; thưa ở xa
      const near = Math.hypot(x, z + 200) < 360; if (!near && rnd() < 0.55) continue;
      trees.push({ x: x, y: 0, z: z, ry: rnd() * 6, s: rr(1.0, 1.9) }); i++;
    }
    // cây ven đường chính
    for (let s = 14; s < loop.len; s += 16) [-9.2, 14.7].forEach((off) => { const q = loop.at(s, off); trees.push({ x: q.x, y: 0, z: q.z, ry: rnd() * 6, s: rr(0.85, 1.1) }); });
    // cây dọc đường nhà phố
    roads.forEach((r) => { if (r === loop || r === r2 || r === roads[2]) return; for (let s = 6; s < r.len; s += 13) { const q = r.at(s, r.w / 2 + 3.5); trees.push({ x: q.x, y: 0, z: q.z, ry: rnd() * 6, s: rr(0.7, 0.95) }); } });
    // cọ quanh hồ bơi và hồ giữa
    for (let i = 0; i < 16; i++) { const lx = -POOL.L / 2 - 4 + i * (POOL.L + 8) / 15, sd = i % 2 ? 1 : -1, lz = sd * (POOL.W / 2 + 10.5 + rnd() * 2); palms.push({ x: POOL.cx + lx * Math.cos(pAng) - lz * Math.sin(pAng), y: 0, z: POOL.cz + lx * Math.sin(pAng) + lz * Math.cos(pAng), ry: rnd() * 6, s: rr(0.9, 1.25) }); }
    const lk = waterPolys[0].poly; for (let i = 0; i < lk.length; i += 3) { const p = lk[i]; if (rnd() < 0.5) { const o = offsetPoly([p, lk[(i + 1) % lk.length], lk[(i + 2) % lk.length]], 7)[0]; palms.push({ x: o[0], y: 0, z: o[1], ry: rnd() * 6, s: rr(0.8, 1.2) }); } }
    const tcol = [new T.Color(0xffffff), new T.Color(0xe8f5e0), new T.Color(0xf4ffe9), new T.Color(0xd8ebc8), new T.Color(0xeaf0d0), new T.Color(0xf2f5b8), new T.Color(0xc9e0d0), new T.Color(0xffe9b0)];
    // chia 78% lá rộng, 22% lá kim; mỗi cây tỉ lệ cao/rộng hơi khác nhau
    const treesB = [], treesP = []; trees.forEach((o, i) => (hsh(o.x, o.z, i) < 0.22 ? treesP : treesB).push(o));
    const dummy = new T.Object3D();
    function plant(list, geo) {
      const m = new T.InstancedMesh(geo, treeMat, list.length);
      list.forEach((o, i) => { const w = 0.85 + 0.3 * hsh(o.z, o.x, 3), h = 0.9 + 0.3 * hsh(o.x, o.z, 9); dummy.position.set(o.x, 0, o.z); dummy.rotation.set(0, o.ry, 0); dummy.scale.set(o.s * w, o.s * h, o.s * w); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); m.setColorAt(i, tcol[i % tcol.length]); });
      m.castShadow = !opt.low && !opt.touch; m.receiveShadow = false; world.add(m); return m;
    }
    const trm = plant(treesB, treeGeo()), pnm = plant(treesP, pineGeo()); KDT.treeMesh = trm; KDT.treeCount = trees.length;
    KDT.cay = { rong: trm, kim: pnm, mat: treeMat, opt: opt };   // kdt-cay.js dùng để chia cây 3 cấp xa-gần (2026-11-21)
    const plm = new T.InstancedMesh(palmGeo(), treeMat, palms.length);
    palms.forEach((o, i) => { dummy.position.set(o.x, 0, o.z); dummy.rotation.set(0, o.ry, 0); dummy.scale.setScalar(o.s); dummy.updateMatrix(); plm.setMatrixAt(i, dummy.matrix); });
    plm.castShadow = !opt.low && !opt.touch; world.add(plm);
    // ---- cho sinh động: bụi cây, bồn hoa, ghế đá, thùng rác (đều là instanced, nhẹ) ----
    const bushes = [], flowers = [], benches = [], bins = [];
    // bụi cây quanh gốc ~40% cây
    trees.forEach((o, i) => { if (hsh(o.x, o.z, 21) > 0.4) return; const n = 1 + (i % 2); for (let k = 0; k < n; k++) { const a = hsh(o.x, o.z, k) * 6.28, d = 1.6 + hsh(o.z, o.x, k) * 1.4, x = o.x + Math.cos(a) * d, z = o.z + Math.sin(a) * d; if (blockedFast(x, z, 0)) continue; bushes.push({ x: x, z: z, ry: a, sx: 0.8 + hsh(x, z, 1) * 0.7, sy: 0.7 + hsh(z, x, 2) * 0.6 }); } });
    // bồn hoa / bụi hoa ven đường chính
    for (let s = 20; s < loop.len; s += 38) { const q = loop.at(s, 12.4); bushes.push({ x: q.x, z: q.z, ry: 0, sx: 1.5, sy: 0.55 }); for (let k = 0; k < 7; k++) flowers.push({ x: q.x + (hsh(s, k, 1) - 0.5) * 2.4, z: q.z + (hsh(s, k, 2) - 0.5) * 2.4, y: 0.5 + hsh(s, k, 3) * 0.25 }); }
    // vườn hoa trong công viên
    for (let i = 0; i < 16; i++) { const lx = (hsh(i, 1, 5) - 0.5) * 38, lz = (hsh(i, 2, 5) - 0.5) * 18, x = parkC[0] + lx * Math.cos(parkAng) - lz * Math.sin(parkAng), z = parkC[1] + lx * Math.sin(parkAng) + lz * Math.cos(parkAng); bushes.push({ x: x, z: z, ry: i, sx: 1.2, sy: 0.5 }); for (let k = 0; k < 14; k++) flowers.push({ x: x + (hsh(i, k, 6) - 0.5) * 2.2, z: z + (hsh(i, k, 7) - 0.5) * 2.2, y: 0.45 + hsh(i, k, 8) * 0.2 }); }
    // ghế đá + thùng rác dọc đường chính và công viên
    for (let s = 40; s < loop.len; s += 76) { const q = loop.at(s, 12.9), ang = Math.atan2(-q.tz, q.tx); benches.push({ x: q.x, z: q.z, ry: ang }); const q2 = loop.at(s + 4, 12.9); bins.push({ x: q2.x, z: q2.z }); }
    for (let i = 0; i < 6; i++) { const lx = -16 + i * 6.4, lz = (i % 2 ? 1 : -1) * 8; benches.push({ x: parkC[0] + lx * Math.cos(parkAng) - lz * Math.sin(parkAng), z: parkC[1] + lx * Math.sin(parkAng) + lz * Math.cos(parkAng), ry: parkAng + (i % 2 ? PI : 0) }); }
    function bushGeo() { const g = new GB(); blob(g, 0, 0.55, 0, 0.9, 0.7, 0.9, 0x3f8f3a, 11); blob(g, 0.6, 0.45, 0.3, 0.6, 0.5, 0.6, 0x4a9d42, 12); blob(g, -0.55, 0.45, -0.25, 0.6, 0.5, 0.6, 0x37822f, 13); return shadeCanopy(g.build(), 0.0, 1.2); }
    function flowerGeo() { const g = new GB(); g.add(new T.IcosahedronGeometry(0.14, 0), mT(0, 0, 0), 0xffffff); return g.build(); }
    function benchGeo() { const g = new GB(); g.box(0, 0.5, 0, 1.8, 0.08, 0.5, 0, 0x8a5a33); g.box(0, 0.85, -0.22, 1.8, 0.4, 0.06, 0, 0x8a5a33); g.box(-0.8, 0.25, 0, 0.08, 0.5, 0.45, 0, 0x2f3338); g.box(0.8, 0.25, 0, 0.08, 0.5, 0.45, 0, 0x2f3338); return g.build(); }
    function binGeo() { const g = new GB(); g.add(new T.CylinderGeometry(0.28, 0.24, 0.85, 8), mT(0, 0.43, 0), 0x2f6b46); g.add(new T.CylinderGeometry(0.3, 0.3, 0.06, 8), mT(0, 0.88, 0), 0x244f35); return g.build(); }
    function scatter(list, geo, colorFn, scaleFn) {
      if (!list.length) return; const m = new T.InstancedMesh(geo, treeMat, list.length);
      list.forEach((o, i) => { const sc = scaleFn ? scaleFn(o) : [1, 1, 1]; dummy.position.set(o.x, o.y || 0, o.z); dummy.rotation.set(0, o.ry || 0, 0); dummy.scale.set(sc[0], sc[1], sc[2]); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); if (colorFn) m.setColorAt(i, colorFn(i)); });
      m.castShadow = false; m.receiveShadow = false; world.add(m);
    }
    const fcol = [0xff5a7a, 0xffd23f, 0xffffff, 0xff8a3d, 0xb266ff, 0xff3b3b].map((c) => new T.Color(c));
    scatter(bushes, bushGeo(), null, (o) => [o.sx, o.sy, o.sx]);
    scatter(flowers, flowerGeo(), (i) => fcol[i % fcol.length], () => [0.7, 0.7, 0.7]);
    scatter(benches, benchGeo(), null); scatter(bins, binGeo(), null);
    // thân cây cũng cản đường người đi bộ: dùng vòng tròn nhỏ cho cây gần đường đi? (bỏ qua để nhẹ)

    // ---- đèn đường ----
    const poleG = new GB(); poleG.add(new T.CylinderGeometry(0.07, 0.1, 6.2, 6), mT(0, 3.1, 0), 0x5b6168); poleG.add(UBOX, mm(mT(0.5, 6.2, 0), mS(1.2, 0.1, 0.1)), 0x5b6168);
    const lampPos = []; for (let s = 10; s < loop.len; s += 34) { [14.2, -8.6].forEach((off, k) => { const q = loop.at(s + k * 17, off); lampPos.push({ x: q.x, z: q.z, ry: Math.atan2(-q.tz, q.tx) + (off > 0 ? 0 : PI) }); }); }
    for (let i = 0; i < 6; i++) { const lx = -POOL.L / 2 + 4 + i * 9; const lz = (i % 2 ? 1 : -1) * (POOL.W / 2 + 5); lampPos.push({ x: POOL.cx + lx * Math.cos(pAng) - lz * Math.sin(pAng), z: POOL.cz + lx * Math.sin(pAng) + lz * Math.cos(pAng), ry: 0 }); }
    const poles = new T.InstancedMesh(poleG.build(), L(0xffffff, { vertexColors: true }), lampPos.length); const heads = new T.InstancedMesh(new T.SphereGeometry(0.28, 8, 6), mats.lampHead = new T.MeshBasicMaterial({ color: 0xe8e4d8 }), lampPos.length);
    lampPos.forEach((o, i) => { dummy.position.set(o.x, 0, o.z); dummy.rotation.set(0, o.ry, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); poles.setMatrixAt(i, dummy.matrix);
      dummy.position.set(o.x + Math.cos(o.ry) * 1.1, 6.1, o.z - Math.sin(o.ry) * 1.1); dummy.updateMatrix(); heads.setMatrixAt(i, dummy.matrix); });
    poles.castShadow = true; world.add(poles); world.add(heads); KDT.lamps = lampPos;

    // ---- toạ độ để NPC và xe dùng ----
    KDT.areas.pool = { cx: POOL.cx, cz: POOL.cz, ang: pAng, L: POOL.L, W: POOL.W, pu: pu, pn: pn };
    KDT.areas.towerPlaza = { c: [towC[0] + towF[0] * 20, towC[1] + towF[1] * 20], ang: -towTh, rx: 22, rz: 12 };
    KDT.areas.clubFront = { c: [clubC[0] - pn[0] * 14, clubC[1] - pn[1] * 14], ang: pAng, rx: 14, rz: 5 };

    // ---- các điểm tham quan ----
    const Z = KDT.zones;
    const lake = waterPolys[0].poly; let lcx = 0, lcz = 0; lake.forEach((p) => { lcx += p[0]; lcz += p[1]; }); lcx /= lake.length; lcz /= lake.length;
    // đài phun nước giữa hồ + thuyền chạy vòng quanh hồ
    const fg = new T.Group(); fg.position.set(lcx, 0, lcz); world.add(fg);
    const jm = new T.MeshBasicMaterial({ color: 0xeafcff, transparent: true, opacity: 0.55, depthWrite: false }), jets = [];
    for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI, r = i ? 3.4 : 0, m = new T.Mesh(new T.ConeGeometry(0.55, 1, 8, 1, true), jm); m.position.set(Math.cos(a) * r, 0.5, Math.sin(a) * r); m.userData = { ph: i * 0.9, h: i ? 5 : 10 }; fg.add(m); jets.push(m); }
    const fbase = new T.Mesh(new T.CylinderGeometry(5, 5.5, 0.5, 20), L(0xe9e5da)); fbase.position.y = 0.3; fg.add(fbase);
    let rx = 26, rz = 10; const okEll = () => { for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI; if (!inPoly(lcx + Math.cos(a) * (rx + 4), lcz + Math.sin(a) * (rz + 4), lake)) return false; } return true; };
    while (!okEll() && rx > 8) { rx -= 2; rz -= 0.8; }
    const boats = [], bcol = [0xe53935, 0x1e88e5, 0xfdd835];
    for (let i = 0; i < 3; i++) { const g = new T.Group(); const h = new T.Mesh(UBOX, L(0xf7f7f7)); h.scale.set(3.4, 0.6, 1.4); h.position.y = 0.35; g.add(h); const c = new T.Mesh(UBOX, L(bcol[i])); c.scale.set(1.6, 0.12, 1.5); c.position.set(-0.2, 1.7, 0); g.add(c); [-0.7, 0.3].forEach((x) => { const p = new T.Mesh(UBOX, L(0xcccccc)); p.scale.set(0.08, 1.2, 0.08); p.position.set(x, 1.0, 0); g.add(p); }); g.castShadow = true; world.add(g); boats.push({ g: g, ph: i * 2.1, sp: 0.1 + i * 0.015, cx: lcx, cz: lcz, rx: rx, rz: rz }); }
    KDT.fx = { jets: jets, boats: boats };
    const nhaM = [(P(208, 148)[0] + P(186, 218)[0]) / 2 + 20, (P(208, 148)[1] + P(186, 218)[1]) / 2 + 40];
    const trackPt = loop.at(loop.len * 0.34, 8.5);
    Z.push({ id: "toan-canh", ten: "Toàn cảnh", gan: "Nhìn từ trên cao như ảnh phối cảnh.", mota: "Toàn khu: hồ giữa, hồ bơi và câu lạc bộ ở trung tâm, chợ phía đông bắc, tháp kính 10 tầng bên phải, các dãy nhà phố mái đỏ và mái xám xung quanh, đường chạy đỏ xanh uốn quanh khu.", target: [0, 0, -183], dist: 195, yaw: 0, pitch: 19, spawn: [loop.at(loop.len * 0.46, 15).x, loop.at(loop.len * 0.46, 15).z, 0] });
    Z.push({ id: "ho-boi", ten: "Hồ bơi", gan: "Hồ bơi dài và hồ trẻ em.", mota: "Hồ bơi dài khoảng 52 m cùng hồ tròn nhỏ cho trẻ em. Quanh hồ có ghế nằm, dù che nắng và hàng cọ. Bạn có thể bước xuống hồ và bơi.", target: [POOL.cx, 0, POOL.cz], dist: 62, yaw: 24, pitch: 30, spawn: [pw(-6, 14.5)[0], pw(-6, 14.5)[1], Math.atan2(-pn[0], -pn[1])] });
    Z.push({ id: "cau-lac-bo", ten: "Câu lạc bộ", gan: "Nhà kính hai tầng cạnh hồ bơi.", mota: "Nhà câu lạc bộ hai tầng: tầng trệt kính nhìn ra hồ bơi, tầng trên trắng nhô ra, mái bằng. Chỗ sinh hoạt chung của cư dân.", target: [clubC[0], 4, clubC[1]], dist: 70, yaw: 30, pitch: 20, spawn: [clubC[0] - pn[0] * 22, clubC[1] - pn[1] * 22, 0] });
    Z.push({ id: "thap", ten: "Nơi học tập", gan: "Tòa nhà tri thức: tháp kính xanh 10 tầng.", mota: "NƠI HỌC TẬP của khu là Tòa nhà tri thức, tháp kính xanh 10 tầng ở phía đông, cạnh đường vòng và gần câu lạc bộ. Đứng trước cửa rồi bấm “Vào Tòa nhà tri thức” để vào bản 3D bên trong 10 tầng (học, sức khỏe, sắc đẹp, quan hệ, tài chính, nội tâm, chợ…).", target: [towC[0], 20, towC[1]], dist: 118, yaw: 38, pitch: 14, spawn: [KDT.tower.door[0] + towF[0] * 4, KDT.tower.door[1] + towF[1] * 4, Math.atan2(-towF[0], -towF[1])], link: "index.html" });
    if (KDT.amway) { const A = KDT.amway; Z.push({ id: "amway", ten: "Tòa nhà Amway", gan: "Tòa nhà 10 tầng của hệ thống 7Well.", mota: KDT.AMWAY_INFO.mota, target: [A.x, 22, A.z], dist: 120, yaw: 40, pitch: 15, spawn: [A.door[0] + A.f[0] * 4, A.door[1] + A.f[1] * 4, Math.atan2(-A.f[0], A.f[1])] }); }
    if (KDT.zoo) Z.push(KDT.zoo.zone);
    if (KDT.cafe) Z.push(KDT.cafe.zone);
    Z.push({ id: "cho", ten: "Chợ", gan: "Dãy sạp mái che nhiều màu có nội thất.", mota: "Các dãy sạp mái che đỏ, cam, vàng, xanh, mỗi gian có quầy, kệ hàng và đèn. Bãi đỗ xe ở phía trước. Người bán và người mua đang đi lại.", target: [hallC[0] + 2, 3, hallC[1] + 20], dist: 88, yaw: -8, pitch: 26, spawn: [H2W(0, 20)[0], H2W(0, 20)[1], 0] });
    Z.push({ id: "duong-chay", ten: "Đường chạy bộ", gan: "Làn đỏ xanh uốn quanh khu.", mota: "Đường vòng quanh khu có làn chạy bộ đỏ viền xanh, vỉa hè hai bên và đèn đường. Có người chạy bộ và đi dạo suốt ngày.", target: [trackPt.x, 0, trackPt.z], dist: 62, yaw: 20, pitch: 26, spawn: [trackPt.x, trackPt.z, Math.atan2(trackPt.tx, -trackPt.tz)] });
    Z.push({ id: "ho-giua", ten: "Hồ trung tâm", gan: "Hồ cong, đường dạo và cọ.", mota: "Hồ cảnh quan ở giữa khu, viền đá sáng, quanh hồ trồng cọ và cây xanh. Hai bên là các dãy nhà phố nhìn ra mặt nước.", target: [lcx, 0, lcz], dist: 100, yaw: -22, pitch: 24, spawn: [lcx + 34, lcz + 38, 0] });
    Z.push({ id: "nha-pho", ten: "Nhà phố", gan: "Dãy nhà liền kề 3 tầng.", mota: "Nhà phố liền kề 3 tầng, tầng trệt kinh doanh, mái ngói đỏ và mái xám xen kẽ, đường nội khu rộng có cây xanh hai bên.", target: [nhaM[0], 4, nhaM[1]], dist: 90, yaw: 62, pitch: 22, spawn: [nhaM[0] + 16, nhaM[1] + 20, 0] });
    Z.push({ id: "ban-do", ten: "Bản đồ", gan: "Nhìn thẳng từ trên xuống.", mota: "Nhìn thẳng từ trên xuống để thấy cách bố trí toàn khu.", target: [20, 0, -230], dist: 820, yaw: 0, pitch: 84, spawn: [loop.at(loop.len * 0.46, 15).x, loop.at(loop.len * 0.46, 15).z, 0] });
    Z.forEach((z) => { z.x = z.spawn[0]; z.z = z.spawn[1]; });

    // các điểm đặt hướng dẫn viên (8 nhân vật có sẵn)
    KDT.guides = [
      { av: 0, ten: "Giảng viên", x: KDT.tower.door[0] + towF[0] * 8 - towF[1] * 4, z: KDT.tower.door[1] + towF[1] * 8 + towF[0] * 4, ry: Math.atan2(towF[0], towF[1]), zone: "thap", loi: "Chào bạn, mời bạn vào Tòa nhà tri thức để học." },
      { av: 3, ten: "Chuyên gia sức khỏe", x: POOL.cx - pn[0] * 14 + pu[0] * 6, z: POOL.cz - pn[1] * 14 + pu[1] * 6, ry: Math.atan2(pn[0], pn[1]) * 1 + PI, zone: "ho-boi", loi: "Bơi đều đặn mỗi ngày rất tốt cho tim mạch và khớp." },
      { av: 10, ten: "Bạn trẻ ở chợ", x: H2W(-6, 20)[0], z: H2W(-6, 20)[1], ry: 0, zone: "cho", loi: "Chợ có đủ thứ, bạn cứ đi dạo xem nhé!" },
      { av: 7, ten: "Chị Hoa", x: lcx + 30, z: lcz + 42, ry: 0.5, zone: "ho-giua", loi: "Hồ này buổi chiều đẹp nhất, nên ra dạo bộ." },
      { av: 2, ten: "Doanh nhân trẻ", x: clubC[0] - pn[0] * 21 + pu[0] * 4, z: clubC[1] - pn[1] * 21 + pu[1] * 4, ry: PI, zone: "cau-lac-bo", loi: "Câu lạc bộ có phòng họp và quán cà phê nhìn ra hồ bơi." },
      { av: 6, ten: "Mentor", x: nhaM[0] + 16, z: nhaM[1] + 16, ry: 1, zone: "nha-pho", loi: "Khu nhà phố này yên tĩnh, hàng xóm thân thiện." },
      { av: 9, ten: "Cô gái váy liền", x: trackPt.x - trackPt.tz * 14, z: trackPt.z + trackPt.tx * 14, ry: 0, zone: "duong-chay", loi: "Làn đỏ xanh này là điểm nhấn của khu, chụp ảnh rất đẹp." },
      { av: 1, ten: "Cố vấn", x: KDT.tower.door[0] - towF[1] * 6, z: KDT.tower.door[1] + towF[0] * 6, ry: Math.atan2(towF[0], towF[1]), zone: "thap", loi: "Tôi là cố vấn của tòa nhà. Bạn cần hỏi gì thì cứ nói." }
    ];
    if (KDT.amwayGuides) KDT.guides.push.apply(KDT.guides, KDT.amwayGuides);
    if (KDT.zoo) KDT.guides.push(KDT.zoo.guide);
    if (KDT.cafe) KDT.guides.push(KDT.cafe.guide);
    KDT.houseRows = KDT.houseCount;

    // chỉnh vật liệu cho thời gian trong ngày
    mats.stall.needsUpdate = true;
    return KDT;
  };

  // ánh sáng cửa sổ ban đêm, màu đèn đường
  KDT.setGlow = function (g, lampColor) { KDT.glowMats.forEach((m) => { m.emissiveIntensity = g; }); if (KDT.mats.lampHead) KDT.mats.lampHead.color.set(lampColor); };

  // nước chuyển động nhẹ
  KDT.update = function (t) {
    if (KDT.mats && KDT.mats.water) { KDT.mats.water.map.offset.set(t * 0.004, t * 0.0025); }
    if (KDT.mats && KDT.mats.pool) { KDT.mats.pool.map.offset.set(t * 0.012, -t * 0.006); }
    if (KDT.mats && KDT.mats.kid) { KDT.mats.kid.map.offset.set(t * 0.004, -t * 0.002); }
    if (KDT.fx) {
      KDT.fx.jets.forEach((m) => { const u = m.userData, s = u.h * (0.75 + 0.25 * Math.sin(t * 2.2 + u.ph)); m.scale.set(1, s, 1); m.position.y = 0.5 + s / 2; });
      KDT.fx.boats.forEach((b) => { const a = t * b.sp + b.ph, dx = -Math.sin(a) * b.rx, dz = Math.cos(a) * b.rz; b.g.position.set(b.cx + Math.cos(a) * b.rx, 0.1 + Math.sin(t * 1.5 + b.ph) * 0.04, b.cz + Math.sin(a) * b.rz); b.g.rotation.y = -Math.atan2(dz, dx); });
    }
  };

  // va chạm: đẩy một điểm (bán kính r) ra khỏi các khối; trả về [x,z] mới
  KDT.collide = function (x, z, r) {
    for (let i = 0; i < KDT.colliders.length; i++) {
      const o = KDT.colliders[i], dx = x - o.cx, dz = z - o.cz, rad = o.hx + o.hz + r;
      if (dx * dx + dz * dz > rad * rad) continue;
      const lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c;
      const px = o.hx + r - Math.abs(lx), pz = o.hz + r - Math.abs(lz);
      if (px > 0 && pz > 0) {
        if (px < pz) { const nl = (o.hx + r) * (lx >= 0 ? 1 : -1); x = o.cx + nl * o.c + lz * o.s; z = o.cz - nl * o.s + lz * o.c; }
        else { const nz = (o.hz + r) * (lz >= 0 ? 1 : -1); x = o.cx + lx * o.c + nz * o.s; z = o.cz - lx * o.s + nz * o.c; }
      }
    }
    return [x, z];
  };
  KDT.inLake = function (x, z) { for (let i = 0; i < KDT.lakes.length; i++) if (inPoly(x, z, KDT.lakes[i])) return true; return false; };
  return KDT;
})();
