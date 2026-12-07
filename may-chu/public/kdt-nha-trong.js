"use strict";
// ===== Nội thất nhà phố: nhiều kiểu nhà, cầu thang đi bộ thật, nội thất theo cư dân =====
// Nạp sau kdt-amway-trong.js, trước khu-do-thi.js. KDT.buildHouse được gọi trong KDT.build (kdt-the-gioi.js).
// Nội thất dựng lại mỗi lần vào một căn (KDT.houseSet(cfg)); đặt xa ngoài khu tại (BX,BZ). KHÔNG dùng rnd của khu đô thị.
// Toạ độ cục bộ: x ngang (-HX..HX), z sâu (-HZ..HZ), +z là mặt tiền có cửa. P.in = 101, 102, 103 (tầng 1, 2, 3).
// Cầu thang: một cột ở sát tường trái (rộng SW), bậc đi lên về phía sau (từ ZS ra ZT); hai tầng cầu thang xếp chồng song song.
// Lên tới đầu cầu thang (sát vách sau) thì bước ngang sang lối đi bên cạnh và đi ngược ra trước để tới chân cầu thang tầng trên.
(function () {
  const PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const HX = 2.85, HZ = 6.2, BX = 0, BZ = -1600, FLOORH = 3.6, CEIL = 3.2;
  const SW = 1.05, ZS = -0.9, ZT = -5.4, ZH = -2.4, SLOPE = FLOORH / (ZS - ZT);      // chân thang ở z=ZS, đỉnh ở z=ZT; giếng trời (lỗ sàn) z từ ZT tới ZH
  KDT.HOUSE_FLOORS = [
    { n: 101, ten: "Phòng khách và bếp ăn", mau: "#c0762b" },
    { n: 102, ten: "Phòng ngủ chính", mau: "#4a7fa8" },
    { n: 103, ten: "Phòng học, phòng thờ và phòng bé", mau: "#6f9a4f" }
  ];
  const KIND_NAME = { o: "Nhà ở", tap: "Nhà kinh doanh · tạp hóa", cf: "Nhà kinh doanh · quán cà phê", vp: "Nhà kinh doanh · văn phòng" };
  // loại nhà theo số thứ tự căn (cố định, không đổi giữa các lần mở): 60% nhà ở, 40% nhà kinh doanh tầng trệt
  KDT.houseKind = function (i) { const h = (Math.imul(i + 7, 2654435761) >>> 0) % 10; return h < 6 ? "o" : h < 8 ? "tap" : h < 9 ? "cf" : "vp"; };
  KDT.HOUSE_KIND_NAME = KIND_NAME;

  KDT.buildHouse = function (c) {
    const T = c.T, world = c.world, FL = KDT.HOUSE_FLOORS;
    const grp = new T.Group(); grp.position.set(BX, 0, BZ); grp.visible = false; world.add(grp);
    const OBS = { 101: [], 102: [], 103: [] }; let curCfg = null;
    KDT.house = { BX: BX, BZ: BZ, HX: HX, HZ: HZ, SW: SW, ZS: ZS, ZT: ZT, fl: {} };
    FL.forEach((f, i) => { KDT.house.fl[f.n] = { elev: i * FLOORH, ceil: i * FLOORH + CEIL, hx: HX, hz: HZ }; });

    // ---------- gộp hộp: màu đỉnh đã nướng sáng tối theo mặt nên không cần đèn, đêm vẫn thấy ----------
    function Batch() { this.p = []; this.c = []; this.i = []; }
    Batch.prototype.box = function (w, h, d, x, y, z, ry, col) {
      const cc = new T.Color(col), cr = cos(ry), sr = sin(ry), hw = w / 2, hd = d / 2, P = this.p, C = this.c, I = this.i;
      const L = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]], W = L.map((q) => [x + q[0] * cr + q[1] * sr, z - q[0] * sr + q[1] * cr]);
      const quad = (pts, sh) => { const b = P.length / 3; pts.forEach((q) => { P.push(q[0], q[1], q[2]); C.push(cc.r * sh, cc.g * sh, cc.b * sh); }); I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
      quad(W.map((q) => [q[0], y + h, q[1]]), 1);
      quad(W.map((q) => [q[0], y, q[1]]), 0.8);
      const N = [[0, -1], [1, 0], [0, 1], [-1, 0]];
      for (let k = 0; k < 4; k++) {
        const a = W[k], b2 = W[(k + 1) % 4], nx = N[k][0] * cr + N[k][1] * sr, nz = -N[k][0] * sr + N[k][1] * cr, sh = 0.76 + 0.22 * (0.5 + 0.5 * (nx * 0.5 + nz * 0.86));
        quad([[a[0], y, a[1]], [b2[0], y, b2[1]], [b2[0], y + h, b2[1]], [a[0], y + h, a[1]]], sh);
      }
    };
    Batch.prototype.mesh = function () {
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(this.p, 3)); g.setAttribute("color", new T.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i);
      return new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
    };

    // ---------- họa tiết dùng chung ----------
    const woodTex = c.canvasTex(256, 256, (q, w, h) => { for (let i = 0; i < 8; i++) { q.fillStyle = ["#c9ae80", "#bf9f6f", "#d2b98d", "#c4a577"][i % 4]; q.fillRect(0, i * 32, w, 32); q.fillStyle = "rgba(90,60,30,.35)"; q.fillRect(0, i * 32, w, 2); q.fillRect(((i * 97) % 200) + 20, i * 32, 2, 32); } }, [1, 1]);
    const tileTex = c.canvasTex(128, 128, (q, w, h) => { q.fillStyle = "#e9e3d4"; q.fillRect(0, 0, w, h); q.strokeStyle = "rgba(120,110,95,.5)"; q.lineWidth = 2; q.strokeRect(1, 1, 62, 62); q.strokeRect(65, 65, 62, 62); q.strokeRect(1, 65, 62, 62); q.strokeRect(65, 1, 62, 62); }, [1, 1]);
    const winTex = c.canvasTex(256, 320, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#86bde4"); gr.addColorStop(1, "#e6f2f6"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = "rgba(255,255,255,.75)"; [[70, 90, 40], [170, 130, 30], [110, 200, 34]].forEach((q) => { g.beginPath(); g.arc(q[0], q[1], q[2], 0, 6.3); g.arc(q[0] + q[2] * 0.8, q[1] + 4, q[2] * 0.7, 0, 6.3); g.fill(); });
      g.strokeStyle = "#f4f1ea"; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); g.lineWidth = 8; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h * 0.42); g.lineTo(w, h * 0.42); g.stroke();
      g.fillStyle = "rgba(228,176,150,.92)"; g.fillRect(0, 0, 36, h); g.fillRect(w - 36, 0, 36, h);
    }, [1, 1]);
    const shared = new Set([woodTex, tileTex, winTex]);
    function labelTex(text, bg, fg, w, h, size) {
      return c.canvasTex(w, h, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; let s = size; g.font = "bold " + s + "px 'Times New Roman',serif"; while (g.measureText(text).width > W - 20 && s > 14) { s -= 2; g.font = "bold " + s + "px 'Times New Roman',serif"; } g.fillText(text, W / 2, H / 2 + 2); }, [1, 1]);
    }
    function menuTex() {
      return c.canvasTex(512, 640, (g, W, H) => {
        g.fillStyle = "#2b2420"; g.fillRect(0, 0, W, H); g.fillStyle = "#f4c95d"; g.textAlign = "center"; g.font = "bold 64px 'Times New Roman',serif"; g.fillText("MENU", W / 2, 80);
        g.textAlign = "left"; g.fillStyle = "#f4efe2"; g.font = "36px 'Times New Roman',serif";
        [["Cà phê đen", "20"], ["Cà phê sữa", "25"], ["Bạc xỉu", "27"], ["Trà đào", "30"], ["Trà sen vàng", "32"], ["Sinh tố bơ", "38"], ["Nước cam", "30"], ["Bánh ngọt", "25"]].forEach((r, i) => { g.fillText(r[0], 40, 160 + i * 58); g.textAlign = "right"; g.fillText(r[1] + "k", W - 40, 160 + i * 58); g.textAlign = "left"; });
      }, [1, 1]);
    }

    // ---------- dựng một tầng (idx = 0,1,2) theo cấu hình căn nhà ----------
    function make(idx, cfg) {
      const n = 101 + idx, y0 = idx * FLOORH, g = new T.Group(), obs = OBS[n], B = new Batch(), kind = cfg.kind, pal = cfg.pal;
      const nres = cfg.known === false ? 2 : cfg.n;                // số cư dân (chưa biết thì giả định 2)
      const wallCol = [[0xf4ecdc, 0xdfe9ef, 0xe9efdc], [0xf6e9d2, 0xe6e4f0, 0xf1e3e3], [0xeaf0e4, 0xf0ead8, 0xdfeaf0]][pal][idx];
      const accent = [0x5f7f8f, 0xb85c4a, 0x7a8f5f][pal], quiltC = [0x7ea1bb, 0xd98b8b, 0x8fbf8f][pal];
      const box = (w, h, d, x, z, col, o) => { o = o || {}; B.box(w, h, d, x, y0 + (o.y || 0), z, o.ry || 0, col); if (o.solid) obs.push({ x: x, z: z, hx: w / 2 + 0.03, hz: d / 2 + 0.03 }); };
      const at = (x, z, ry, fn, sw, sd) => {
        const cr = cos(ry), sr = sin(ry);
        fn((w, h, d, lx, lz, col, o) => { o = o || {}; B.box(w, h, d, x + lx * cr + lz * sr, y0 + (o.y || 0), z - lx * sr + lz * cr, ry + (o.ry || 0), col); });
        if (sw) obs.push({ x: x, z: z, hx: Math.abs(cr) * sw / 2 + Math.abs(sr) * sd / 2, hz: Math.abs(sr) * sw / 2 + Math.abs(cr) * sd / 2 });
      };
      const plane = (tex, w, h, x, y, z, ry) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide })); m.position.set(x, y0 + y, z); m.rotation.y = ry || 0; g.add(m); return m; };
      const wp = (tex, x0, x1, z0, z1, y, rep) => {          // sàn phẳng có họa tiết, bỏ qua nếu rỗng
        if (x1 - x0 < 0.01 || z1 - z0 < 0.01) return; const w = x1 - x0, d = z1 - z0, geo = new T.PlaneGeometry(w, d), uv = geo.attributes.uv;
        for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * w / rep, uv.getY(k) * d / rep);
        const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: tex })); m.rotation.x = -PI / 2; m.position.set((x0 + x1) / 2, y0 + y, (z0 + z1) / 2); g.add(m);
      };
      // --- đồ dùng ---
      const sofa = (len, col) => (b) => { b(len, 0.4, 0.92, 0, 0, col, { y: 0.1 }); b(len, 0.55, 0.22, 0, -0.35, col, { y: 0.4 }); [-1, 1].forEach((s) => b(0.2, 0.3, 0.92, s * (len / 2 - 0.1), 0, col, { y: 0.4 })); b(len * 0.4, 0.16, 0.5, -len * 0.22, 0.05, 0xf0e2c8, { y: 0.5 }); b(len * 0.4, 0.16, 0.5, len * 0.22, 0.05, 0xf0e2c8, { y: 0.5 }); };
      const armchair = (col) => (b) => { b(0.85, 0.35, 0.8, 0, 0, col, { y: 0.15 }); b(0.85, 0.5, 0.18, 0, -0.32, col, { y: 0.4 }); [-1, 1].forEach((s) => b(0.14, 0.28, 0.8, s * 0.36, 0, col, { y: 0.4 })); [-1, 1].forEach((s) => b(0.06, 0.15, 0.06, s * 0.36, 0.3, 0x4a3524)); };
      const ctable = (w, d, h, col) => (b) => { b(w, 0.06, d, 0, 0, col, { y: h }); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach((s) => b(0.06, h, 0.06, s[0] * (w / 2 - 0.06), s[1] * (d / 2 - 0.06), 0x5b4a3a)); };
      const chair = (col) => (b) => { b(0.42, 0.06, 0.42, 0, 0, col, { y: 0.45 }); b(0.42, 0.5, 0.06, 0, -0.2, col, { y: 0.5 }); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach((s) => b(0.05, 0.45, 0.05, s[0] * 0.17, s[1] * 0.17, 0x5b4a3a)); };
      const plant = (s) => (b) => { b(0.34 * s, 0.4 * s, 0.34 * s, 0, 0, 0xb5784a); b(0.5 * s, 0.5 * s, 0.5 * s, 0, 0, 0x3f9a4a, { y: 0.4 * s }); b(0.5 * s, 0.5 * s, 0.5 * s, 0, 0, 0x4fae58, { y: 0.4 * s, ry: 0.785 }); b(0.32 * s, 0.4 * s, 0.32 * s, 0, 0, 0x5cc062, { y: 0.8 * s, ry: 0.4 }); };
      const lamp = () => (b) => { b(0.3, 0.04, 0.3, 0, 0, 0x444444); b(0.04, 1.4, 0.04, 0, 0, 0x555555); b(0.34, 0.3, 0.34, 0, 0, 0xfff1c0, { y: 1.4 }); };
      const bed = (matt, quilt) => (b) => { b(1.7, 0.3, 2.1, 0, 0, 0x7a5232, { y: 0.1 }); b(1.62, 0.22, 2.0, 0, 0, 0xffffff, { y: 0.4 }); b(1.64, 0.2, 1.1, 0, 0.45, quilt, { y: 0.5 }); b(0.6, 0.14, 0.38, -0.4, -0.78, 0xfdfdfd, { y: 0.6 }); b(0.6, 0.14, 0.38, 0.4, -0.78, 0xfdfdfd, { y: 0.6 }); b(1.8, 1.0, 0.1, 0, -1.08, 0x6a4529, { y: 0.1 }); b(1.62, 0.02, 2.0, 0, 0, matt, { y: 0.62 }); };
      const single = (quilt) => (b) => { b(0.9, 0.3, 2.0, 0, 0, 0x8a5d37, { y: 0.1 }); b(0.84, 0.18, 1.92, 0, 0, 0xfdfdfd, { y: 0.4 }); b(0.84, 0.05, 1.0, 0, 0.45, quilt, { y: 0.58 }); b(0.5, 0.1, 0.34, 0, -0.75, 0xffffff, { y: 0.58 }); b(0.96, 0.7, 0.07, 0, -1.0, 0x8a5d37, { y: 0.1 }); };
      const bunk = () => (b) => {
        [[-0.42, -0.95], [0.42, -0.95], [-0.42, 0.95], [0.42, 0.95]].forEach((q) => b(0.07, 1.9, 0.07, q[0], q[1], 0x8a5d37));
        b(0.9, 0.12, 2.0, 0, 0, 0x8a5d37, { y: 0.3 }); b(0.84, 0.16, 1.92, 0, 0, 0xfdfdfd, { y: 0.42 }); b(0.5, 0.1, 0.34, 0, -0.75, 0xffffff, { y: 0.58 });
        b(0.9, 0.12, 2.0, 0, 0, 0x8a5d37, { y: 1.3 }); b(0.84, 0.16, 1.92, 0, 0, 0x7fb5d9, { y: 1.42 }); b(0.5, 0.1, 0.34, 0, -0.75, 0xffffff, { y: 1.58 });
        for (let i = 0; i < 5; i++) b(0.5, 0.04, 0.05, 0, 1.0, 0x8a5d37, { y: 0.15 + i * 0.28 });
      };
      const wardrobe = (len, h) => (b) => { b(len, h, 0.6, 0, 0, 0xb98d5e); const k = Math.round(len / 0.6); for (let i = 1; i < k; i++) b(0.03, h - 0.1, 0.02, -len / 2 + i * len / k, 0.31, 0x7a5232, { y: 0.05 }); for (let i = 0; i < k; i++) b(0.04, 0.3, 0.03, -len / 2 + (i + 0.5) * len / k + 0.1, 0.32, 0xd9b44a, { y: h * 0.45 }); };
      const desk = (w) => (b) => { b(w, 0.05, 0.6, 0, 0, 0xe7dcc6, { y: 0.74 }); [-1, 1].forEach((s) => b(0.05, 0.74, 0.55, s * (w / 2 - 0.05), 0, 0x6b6f73)); b(0.62, 0.4, 0.04, 0, -0.15, 0x1c2630, { y: 0.82 }); b(0.1, 0.1, 0.04, 0, -0.15, 0x555b61, { y: 0.8 }); b(0.5, 0.02, 0.18, 0, 0.12, 0x2b2f33, { y: 0.79 }); };
      const shelfFrame = (b, len, h, deep, col) => { b(len, h, 0.04, 0, -deep / 2 + 0.02, col); b(0.04, h, deep, -len / 2 + 0.02, 0, col); b(0.04, h, deep, len / 2 - 0.02, 0, col); b(len, 0.04, deep, 0, 0, col, { y: h - 0.04 }); };
      const bookshelf = (len, h, seed) => (b) => { shelfFrame(b, len, h, 0.34, 0x8a5d37); const rows = Math.floor((h - 0.1) / 0.45); const cols = [0xc0392b, 0x2e86c1, 0x27ae60, 0xf1c40f, 0x8e44ad, 0xecf0f1, 0xe67e22]; for (let r = 0; r < rows; r++) { b(len - 0.08, 0.03, 0.34, 0, 0, 0x6a4529, { y: 0.08 + r * 0.45 }); const cnt = Math.floor((len - 0.2) / 0.11); for (let k = 0; k < cnt; k++) b(0.08, 0.3 + ((k + r) % 3) * 0.04, 0.22, -len / 2 + 0.12 + k * 0.11, 0.02, cols[(k * 3 + r * 2 + seed) % cols.length], { y: 0.11 + r * 0.45 }); } };
      const goods = [0xe74c3c, 0xf1c40f, 0x2e86c1, 0x27ae60, 0xecf0f1, 0xe67e22, 0x8e44ad, 0xf5b7b1];
      const goodsShelf = (len, h, seed, deep) => (b) => { deep = deep || 0.4; shelfFrame(b, len, h, deep, 0xd8d2c4); const rows = Math.floor((h - 0.1) / 0.4); for (let r = 0; r < rows; r++) { b(len - 0.04, 0.03, deep, 0, 0, 0x9a948a, { y: 0.1 + r * 0.4 }); const cnt = Math.floor((len - 0.1) / 0.2); for (let k = 0; k < cnt; k++) b(0.15, 0.2 + ((k + r) % 3) * 0.05, 0.16, -len / 2 + 0.12 + k * 0.2, 0.03, goods[(k * 3 + r * 2 + seed) % goods.length], { y: 0.14 + r * 0.4 }); } };
      const counter = (len, col) => (b) => { b(len, 0.95, 0.6, 0, 0, col); b(len + 0.1, 0.05, 0.68, 0, 0, 0xe9e3d6, { y: 0.95 }); };
      const fridgeGlass = (len) => (b) => { shelfFrame(b, len, 2.0, 0.7, 0xdfe5ea); b(len, 0.2, 0.7, 0, 0, 0xdfe5ea); for (let r = 0; r < 4; r++) { b(len - 0.08, 0.03, 0.66, 0, 0, 0xbfc6cc, { y: 0.3 + r * 0.4 }); for (let k = 0; k < Math.floor(len / 0.22); k++) b(0.12, 0.28, 0.12, -len / 2 + 0.17 + k * 0.22, 0.12, goods[(k + r) % goods.length], { y: 0.33 + r * 0.4 }); } b(len, 0.06, 0.04, 0, 0.33, 0x8d98a0, { y: 1.0 }); };
      const art = (x, y, z, ry, w, h, c1, c2) => at(x, z, ry, (b) => { b(w, h, 0.04, 0, 0, 0x3b2a1e, { y: y }); b(w - 0.1, h - 0.1, 0.05, 0, 0, c1, { y: y + 0.05 }); b(w * 0.5, h * 0.4, 0.06, 0, 0, c2, { y: y + h * 0.3 }); });
      const dnames = cfg.shop || (kind === "tap" ? "TẠP HÓA" : kind === "cf" ? "QUÁN CÀ PHÊ" : "VĂN PHÒNG");

      // --- khung phòng ---
      const t = 0.12;
      B.box(HX * 2 + 0.3, CEIL, t, 0, y0, HZ + t / 2, 0, wallCol); B.box(HX * 2 + 0.3, CEIL, t, 0, y0, -HZ - t / 2, 0, wallCol);
      B.box(t, CEIL, HZ * 2, -HX - t / 2, y0, 0, 0, wallCol); B.box(t, CEIL, HZ * 2, HX + t / 2, y0, 0, 0, wallCol);
      // trần: tầng 1 và 2 có giếng cầu thang (lỗ) ở cột sát tường trái, từ ZT tới ZH
      const slab = (x0, x1, z0, z1) => { if (x1 - x0 > 0.01 && z1 - z0 > 0.01) B.box(x1 - x0, 0.25, z1 - z0, (x0 + x1) / 2, y0 + CEIL, (z0 + z1) / 2, 0, 0xfffaf0); };
      if (idx < 2) { slab(-HX - 0.15, -HX + SW, -HZ - 0.15, ZT); slab(-HX - 0.15, -HX + SW, ZH, HZ + 0.15); slab(-HX + SW, HX + 0.15, -HZ - 0.15, HZ + 0.15); }
      else slab(-HX - 0.15, HX + 0.15, -HZ - 0.15, HZ + 0.15);
      B.box(HX * 2, 0.1, 0.04, 0, y0, HZ - 0.02, 0, 0xfffaf0); B.box(HX * 2, 0.1, 0.04, 0, y0, -HZ + 0.02, 0, 0xfffaf0);
      B.box(0.04, 0.1, HZ * 2, -HX + 0.02, y0, 0, 0, 0xfffaf0); B.box(0.04, 0.1, HZ * 2, HX - 0.02, y0, 0, 0, 0xfffaf0);
      for (let k = 0; k < 3; k++) B.box(0.9, 0.05, 0.5, 0.4, y0 + CEIL - 0.05, -4 + k * 4, 0, 0xfffbe6);                  // đèn ốp trần
      // sàn: tầng 2 và 3 có lỗ ở chỗ cầu thang bên dưới nhô lên
      const fl = idx === 0 && kind !== "o" ? tileTex : woodTex;
      if (idx === 0) wp(fl, -HX, HX, -HZ, HZ, 0.02, 4);
      else { wp(woodTex, -HX + SW, HX, -HZ, HZ, 0.02, 4); wp(woodTex, -HX, -HX + SW, -HZ, ZT, 0.02, 4); wp(woodTex, -HX, -HX + SW, ZH, HZ, 0.02, 4); }
      if (idx > 0) {                                                                                                         // lan can quanh giếng thang
        box(0.05, 0.06, ZH - ZT, -HX + SW, (ZT + ZH) / 2, 0x8a5d37, { y: 0.95 });
        [ZT, (ZT + ZH) / 2, ZH].forEach((z) => box(0.05, 0.95, 0.05, -HX + SW, z, 0x8a5d37));
      }
      // --- cửa sổ ---
      if (idx === 0) { plane(winTex, 1.5, 1.7, -1.9, 1.55, HZ - 0.07, PI); plane(winTex, 1.5, 1.7, 1.9, 1.55, HZ - 0.07, PI); }
      else { plane(winTex, 1.5, 1.8, -1.85, 1.5, HZ - 0.07, PI); plane(winTex, 1.5, 1.8, 0, 1.5, HZ - 0.07, PI); plane(winTex, 1.5, 1.8, 1.85, 1.5, HZ - 0.07, PI); }
      plane(winTex, 1.1, 1.0, 1.0, 1.9, -HZ + 0.07, 0);

      // --- cầu thang tầng này lên tầng trên (tầng 1 và 2) ---
      if (idx < 2) {
        for (let i = 0; i < 18; i++) {
          const z = ZS - 0.125 - i * 0.25, h = 0.2 * (i + 1);
          B.box(SW, h, 0.25, -HX + SW / 2, y0, z, 0, i % 2 ? 0xd7b98e : 0xcaa67a);
          if (i % 3 === 0) B.box(0.04, 0.9, 0.04, -HX + SW - 0.03, y0 + h, z, 0, 0x5b4a3a);
          B.box(0.04, 0.05, 0.27, -HX + SW - 0.03, y0 + h + 0.9, z, 0, 0x5b4a3a);
        }
      }
      // --- bố trí riêng từng tầng ---
      if (idx === 0) {
        box(1.1, 2.1, 0.06, 0, HZ - 0.1, 0x7a4f2d); box(0.06, 0.2, 0.08, 0.4, HZ - 0.12, 0xd9b44a, { y: 1.0 }); box(1.1, 0.02, 0.6, 0, HZ - 0.5, 0x5a3d2b, { y: 0.02 });   // cửa + thảm chùi chân
        const kitchen = (tableN) => {                                                                                       // bếp và bàn ăn phía sau (dùng cho mọi kiểu nhà)
          box(3.4, 0.9, 0.62, 0.2, -5.85, 0xf2ece0, { solid: true }); box(3.5, 0.05, 0.66, 0.2, -5.85, 0xd9d3c6, { y: 0.9 });
          box(3.4, 0.7, 0.36, 0.2, -6.0, 0xe4c9a0, { y: 1.6 }); box(1.0, 0.25, 0.5, 1.1, -5.9, 0xbfc6cc, { y: 1.3 });
          box(0.62, 0.03, 0.4, -0.5, -5.85, 0x8d98a0, { y: 0.95 }); box(0.06, 0.2, 0.06, -0.5, -6.0, 0xaab3ba, { y: 0.98 });
          [[0.85, -5.7], [1.35, -5.7], [0.85, -5.95], [1.35, -5.95]].forEach((p) => box(0.22, 0.02, 0.22, p[0], p[1], 0x1f2326, { y: 0.95 }));
          box(0.7, 1.85, 0.68, 2.45, -5.85, 0xdfe5ea, { solid: true }); box(0.04, 0.5, 0.04, 2.15, -5.5, 0x8d98a0, { y: 0.9 });
          at(0.35, -2.5, 0, ctable(1.6, 0.9, 0.74, 0xe9dfca), 1.6, 0.9);
          const seats = [[-0.35, -3.35, 0], [0.35, -3.35, 0], [-0.35, -1.65, PI], [0.35, -1.65, PI], [1.1, -2.5, -PI / 2], [-1.1, -2.5, PI / 2]];
          seats.slice(0, tableN).forEach((s) => at(0.35 + s[0], s[1], s[2], chair(0x7a8f5f), 0.45, 0.45));
          box(0.34, 0.2, 0.34, 0.35, -2.5, 0xf4efe2, { y: 0.8 }); box(0.04, 0.6, 0.04, 0.35, -2.5, 0x555555, { y: 2.4 }); box(0.34, 0.26, 0.34, 0.35, -2.5, 0xffe9a8, { y: 2.15 });
        };
        if (kind === "o") {                                       // ===== nhà ở =====
          box(3.1, 0.02, 2.2, 0.1, 3.3, 0xb85c4a, { y: 0.03 }); box(2.7, 0.025, 1.8, 0.1, 3.3, 0xd98b6a, { y: 0.03 });
          at(-2.25, 3.3, PI / 2, sofa(2.3, accent), 2.3, 0.95); at(-0.9, 3.3, PI / 2, ctable(1.0, 0.6, 0.4, 0xe9dfca), 1.0, 0.6);
          at(2.5, 3.3, -PI / 2, (b) => { b(1.9, 0.5, 0.4, 0, 0, 0x5b3a22); b(1.3, 0.72, 0.05, 0, 0, 0x14181c, { y: 0.95 }); b(1.22, 0.64, 0.02, 0, 0.03, 0x203a52, { y: 0.99 }); b(0.3, 0.06, 0.2, 0, 0, 0x444444, { y: 0.5 }); }, 1.9, 0.4);
          at(0.4, 5.1, PI, armchair(0xb85c4a), 0.9, 0.85);
          at(-2.4, 5.5, 0, lamp(), 0.4, 0.4); at(2.35, 5.65, 0, plant(1.2), 0.5, 0.5); at(-2.45, 1.4, 0, plant(1.0), 0.5, 0.5);
          art(-HX + 0.03, 1.5, 3.3, PI / 2, 1.3, 0.8, 0xe8c9a0, 0x6fa4c8); art(-HX + 0.03, 1.55, 1.4, PI / 2, 0.55, 0.7, 0xcfe3b5, 0xc0762b);
          kitchen(nres >= 5 ? 6 : 4);
          art(HX - 0.03, 1.5, -2.5, -PI / 2, 1.0, 0.7, 0xf0d9a8, 0x7fae6a);
        } else if (kind === "tap") {                              // ===== tạp hóa =====
          at(-2.55, 4.2, PI / 2, goodsShelf(3.0, 2.0, 0), 3.0, 0.4); at(2.55, 3.0, -PI / 2, goodsShelf(2.2, 2.0, 3), 2.2, 0.4);
          at(2.45, 5.1, -PI / 2, fridgeGlass(1.3), 1.3, 0.7);
          at(0.1, 3.5, PI / 2, goodsShelf(2.4, 1.3, 5, 0.5), 2.4, 0.5);
          at(0.5, 0.9, 0, counter(2.0, 0x8a5d37), 2.0, 0.6); box(0.34, 0.22, 0.3, 0.1, 0.9, 0x2f3338, { y: 1.0 }); box(0.3, 0.1, 0.04, 0.1, 0.86, 0x9fd8ef, { y: 1.18 });
          at(0.5, 0.2, 0, chair(0x5b4a3a), 0.45, 0.45);
          plane(labelTex(dnames, "#c0392b", "#ffffff", 512, 96, 52), 2.6, 0.5, -HX + 0.06, 2.55, 3.0, PI / 2);
          at(-2.4, 5.6, 0, plant(1.0), 0.5, 0.5); box(1.1, 0.02, 0.6, 0, HZ - 0.5, 0x5a3d2b, { y: 0.02 });
          kitchen(2);
        } else if (kind === "cf") {                               // ===== quán cà phê =====
          [[-1.7, 5.0], [1.7, 5.0], [-1.7, 2.9], [1.7, 2.9]].forEach((p, i) => { at(p[0], p[1], 0, ctable(0.7, 0.7, 0.72, i % 2 ? 0xe9dfca : 0xc9a98a), 0.8, 0.8); at(p[0] - 0.55, p[1], PI / 2, chair(accent), 0.45, 0.45); at(p[0] + 0.55, p[1], -PI / 2, chair(accent), 0.45, 0.45); box(0.2, 0.2, 0.2, p[0], p[1], 0xe85d4a, { y: 0.78 }); });
          at(0.3, 0.8, 0, counter(2.8, 0x5b3a22), 2.8, 0.6); box(0.5, 0.45, 0.4, 0.9, 0.8, 0x2f3338, { y: 1.0 }); box(0.3, 0.18, 0.3, -0.2, 0.8, 0xf4efe2, { y: 1.0 });
          at(0.3, -0.1, 0, goodsShelf(2.6, 1.7, 2, 0.3), 2.6, 0.3);
          plane(menuTex(), 1.0, 1.25, -HX + 0.06, 1.6, 2.0, PI / 2); plane(labelTex(dnames, "#2b2420", "#f4c95d", 512, 96, 52), 2.6, 0.5, HX - 0.06, 2.55, 3.4, -PI / 2);
          at(-2.4, 0.6, 0, plant(1.0), 0.5, 0.5); at(2.4, 6.0, 0, plant(1.1), 0.5, 0.5);
          kitchen(2);
        } else {                                                  // ===== văn phòng =====
          at(-2.1, 4.9, PI / 2, sofa(1.8, accent), 1.8, 0.9); at(-1.1, 4.9, PI / 2, ctable(0.9, 0.5, 0.4, 0xe9dfca), 0.9, 0.5);
          [[1.0, 3.9], [1.0, 2.2]].forEach((p) => { at(p[0], p[1], 0, desk(1.4), 1.4, 0.6); at(p[0], p[1] + 0.8, PI, chair(0x2f8fa5), 0.45, 0.45); });
          at(-1.9, 2.6, 0, desk(1.2), 1.2, 0.6); at(-1.9, 3.4, PI, chair(0x2f8fa5), 0.45, 0.45);
          at(2.5, 5.2, -PI / 2, (b) => { b(1.3, 1.5, 0.5, 0, 0, 0x9aa7b0); for (let k = 0; k < 3; k++) b(1.2, 0.03, 0.02, 0, 0.26, 0x6f7d86, { y: 0.45 + k * 0.45 }); }, 1.3, 0.5);
          at(0.5, 0.6, 0, counter(2.2, 0x546e7a), 2.2, 0.6); box(0.5, 0.4, 0.04, 0.5, 0.6, 0x1c2630, { y: 1.05 });
          plane(labelTex(dnames, "#0d3b57", "#f4c95d", 512, 96, 52), 2.6, 0.5, HX - 0.06, 2.55, 2.0, -PI / 2);
          at(-2.4, 6.0, 0, plant(1.1), 0.5, 0.5);
          kitchen(2);
        }
        // biển thông tin căn nhà trên vách cửa
        if (cfg.mine) plane(labelTex("Nhà của " + (cfg.name || "bạn"), "#0d3b57", "#f4c95d", 512, 96, 48), 2.4, 0.45, 0, 2.55, HZ - 0.07, PI);
        else if (cfg.known !== false && cfg.n === 0) plane(labelTex("NHÀ MẪU · chưa có cư dân", "#7a6a50", "#ffffff", 512, 96, 42), 2.4, 0.45, 0, 2.55, HZ - 0.07, PI);
        else plane(labelTex("Số " + cfg.no + " · " + cfg.st, "#4a6a5a", "#ffffff", 512, 96, 40), 2.4, 0.45, 0, 2.55, HZ - 0.07, PI);
        // giày dép của cư dân: mỗi người hai đôi
        at(-1.95, 5.85, 0, (b) => { b(0.9, 0.55, 0.3, 0, 0, 0x8a6a45); b(0.9, 0.03, 0.3, 0, 0, 0x6a4529, { y: 0.55 }); for (let k = 0; k < Math.min(8, nres * 2); k++) b(0.14, 0.1, 0.24, -0.36 + (k % 4) * 0.24, 0, [0x2f3338, 0xb85c4a, 0x2e86c1, 0xf1c40f][k % 4], { y: k < 4 ? 0.58 : 0.12 + 0.0 }); }, 0.9, 0.3);
      } else if (idx === 1) {                                     // ===== tầng 2: phòng ngủ chính + vệ sinh =====
        box(2.5, 0.02, 2.5, -1.2, 2.8, 0x8fb2c8, { y: 0.03 });
        at(-1.78, 2.8, PI / 2, bed(0xe9eef2, quiltC), 1.7, 2.1);
        [-1, 1].forEach((s) => at(-2.55, 2.8 + s * 1.2, PI / 2, (b) => { b(0.5, 0.5, 0.45, 0, 0, 0x8a6a45); b(0.18, 0.28, 0.18, 0, 0, 0xfff1c0, { y: 0.5 }); }, 0.5, 0.45));
        at(2.5, 3.1, -PI / 2, wardrobe(2.2, 2.3), 2.2, 0.6);
        at(2.55, 5.4, -PI / 2, (b) => { b(1.1, 0.74, 0.45, 0, 0, 0xe7dcc6); b(0.9, 1.0, 0.04, 0, -0.2, 0xb9d6e8, { y: 0.9 }); }, 1.1, 0.45);
        at(1.75, 5.4, -PI / 2, chair(0xb85c4a), 0.45, 0.45);
        at(0.6, 0.0, PI, armchair(0x7a8f5f), 0.9, 0.85); at(1.9, 0.2, 0, plant(1.2), 0.5, 0.5);
        for (let k = 0; k < Math.min(6, Math.max(1, nres)); k++) art(-HX + 0.03, 1.5 + (k % 2) * 0.35, 1.2 + k * 0.5 + (k > 2 ? 0.3 : 0), PI / 2, 0.38, 0.5, [0xd9c6e8, 0xe8c9a0, 0xcfe3b5, 0xf0d9a8, 0xb9d6e8, 0xf0b9c6][k], 0xc0762b);   // ảnh gia đình: mỗi người một khung
        art(HX - 0.03, 1.6, -0.9, -PI / 2, 0.8, 0.6, 0xf0d9a8, 0xc0762b);
        box(2.45, 0.02, 2.4, 1.625, -5.0, 0xdfe9ee, { y: 0.03 });
        box(0.1, CEIL, 2.4, 0.4, -5.0, 0xf1f4f6, { solid: true }); box(1.55, CEIL, 0.1, 2.075, -3.8, 0xf1f4f6, { solid: true });
        box(0.9, 2.0, 0.05, 0.85, -3.8, 0xa86f3c);
        at(2.35, -5.55, 0, (b) => { b(0.42, 0.4, 0.55, 0, 0, 0xfdfdfd); b(0.4, 0.35, 0.18, 0, -0.3, 0xf2f2f2, { y: 0.4 }); b(0.4, 0.05, 0.5, 0, 0.02, 0xe9e9e9, { y: 0.4 }); }, 0.45, 0.6);
        at(1.0, -5.95, 0, (b) => { b(0.18, 0.7, 0.18, 0, 0, 0xfdfdfd); b(0.6, 0.12, 0.4, 0, 0.05, 0xf4f4f4, { y: 0.8 }); b(0.5, 0.8, 0.04, 0, -0.17, 0xb9d6e8, { y: 1.1 }); }, 0.6, 0.4);
        box(0.9, 0.05, 0.9, 1.0, -4.45, 0xe3edf1, { y: 0.03 }); box(0.9, 1.9, 0.03, 1.0, -3.95, 0xcfe8f2); box(0.04, 0.12, 0.04, 0.6, -4.85, 0xaab3ba, { y: 1.8 });
        plane(labelTex("WC", "#2f6f8a", "#ffffff", 128, 64, 36), 0.35, 0.18, 0.85, 2.15, -3.74, 0);
      } else {                                                    // ===== tầng 3: phòng học, phòng thờ, phòng bé =====
        box(2.4, 0.02, 1.7, 0.1, 0.2, 0xd96a4f, { y: 0.03 }); box(2.4, 0.02, 0.5, 0.1, 0.2, 0xf2c14e, { y: 0.04 }); box(2.4, 0.02, 0.5, 0.1, 0.65, 0x4fa3d9, { y: 0.04 });
        [[-0.5, 0.0, 0xe74c3c], [-0.2, 0.15, 0x2e86c1], [0.1, -0.1, 0xf1c40f], [0.35, 0.2, 0x27ae60]].forEach((q) => box(0.2, 0.2, 0.2, q[0], q[1], q[2], { y: 0.05 }));
        at(2.52, 3.9, -PI / 2, bookshelf(3.0, 2.2, 0), 3.0, 0.34);
        [4.8, 3.0].slice(0, nres >= 2 || nres === 0 ? 2 : 1).forEach((z) => { at(-2.45, z, PI / 2, desk(1.3), 1.3, 0.6); at(-1.65, z, -PI / 2, chair(0x2f8fa5), 0.45, 0.45); box(0.3, 0.02, 0.2, -2.3, z + 0.25, 0xf4efe2, { y: 0.8 }); });
        at(-2.45, 1.4, 0, plant(1.0), 0.5, 0.5);
        const kids = nres === 0 ? 2 : nres;                    // phòng bé: nhà càng đông người thì càng nhiều giường
        if (kids >= 3) at(2.28, -5.0, 0, bunk(), 0.95, 2.05); else at(2.28, -5.0, 0, single(0x7fb5d9), 0.95, 2.05);
        if (kids >= 5) at(1.15, -5.0, 0, single(0xf08fa0), 0.95, 2.05); else at(1.15, -5.3, 0, bookshelf(0.9, 1.5, 3), 0.9, 0.34);
        box(2.4, 0.02, 1.6, 1.7, -5.0, 0x9fc7a0, { y: 0.03 });
        at(2.58, 0.0, -PI / 2, (b) => { b(1.5, 0.95, 0.5, 0, 0, 0x5b3a22); b(1.4, 0.05, 0.46, 0, 0, 0x7a4f2d, { y: 0.95 }); b(1.4, 1.1, 0.04, 0, -0.22, 0xa0522d, { y: 1.0 }); b(1.0, 0.7, 0.03, 0, -0.19, 0xc0392b, { y: 1.15 });
          b(0.22, 0.12, 0.22, 0, 0.02, 0xd9b44a, { y: 1.0 }); [-0.45, 0.45].forEach((s) => { b(0.07, 0.3, 0.07, s, 0.02, 0xc0392b, { y: 1.0 }); b(0.04, 0.05, 0.04, s, 0.02, 0xffd54f, { y: 1.3 }); }); b(0.4, 0.06, 0.26, 0.27, 0.12, 0xe88c3a, { y: 1.0 }); b(0.26, 0.34, 0.03, -0.27, -0.1, 0xdad3c4, { y: 1.02 }); }, 1.5, 0.5);
        art(-HX + 0.03, 1.55, 0.6, PI / 2, 0.7, 0.5, 0xcfe3b5, 0xc0762b);
        at(0.3, -0.9, 0, lamp(), 0.4, 0.4);
      }
      g.add(B.mesh()); return g;
    }

    // ---------- giao diện cho khu-do-thi.js ----------
    function clear() {
      while (grp.children.length) { const o = grp.children[0]; grp.remove(o); o.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material) { if (m.material.map && !shared.has(m.material.map)) m.material.map.dispose(); m.material.dispose(); } }); }
      FL.forEach((f) => { OBS[f.n].length = 0; });
    }
    // dựng lại cả 3 tầng theo cấu hình căn: { kind, n (số cư dân), pal, mine, name, shop, no, st }
    KDT.houseSet = function (cfg) {
      clear(); curCfg = cfg;
      for (let i = 0; i < 3; i++) grp.add(make(i, cfg));
    };
    KDT.houseShow = function (n) { grp.visible = n > 0; };
    const cl = (v, a, b) => Math.max(a, Math.min(b, v));
    KDT.houseClamp = function (x, z, n, pad) { return [BX + cl(x - BX, -HX + pad, HX - pad), BZ + cl(z - BZ, -HZ + pad, HZ - pad)]; };
    KDT.houseCollide = function (x, z, n, r) {
      let px = cl(x - BX, -HX + r, HX - r), pz = cl(z - BZ, -HZ + r, HZ - r);
      const list = (OBS[n] || []).concat([{ x: -HX + SW / 2, z: (ZT + ZS) / 2, hx: SW / 2, hz: (ZS - ZT) / 2 }]);        // khối cầu thang + giếng thang: chỉ vào được từ chân thang
      list.forEach((o) => {
        const dx = px - o.x, dz = pz - o.z, ex = o.hx + r - Math.abs(dx), ez = o.hz + r - Math.abs(dz);
        if (ex > 0 && ez > 0) { if (ex < ez) px = o.x + (dx >= 0 ? 1 : -1) * (o.hx + r); else pz = o.z + (dz >= 0 ? 1 : -1) * (o.hz + r); }
      });
      return [BX + px, BZ + pz];
    };
    // một bước đi trong nhà: đi lên/xuống cầu thang thật. Trả về true nếu vừa đổi tầng.
    KDT.houseStep = function (P, nx, nz) {
      const lvl = (k) => k * FLOORH, inA = (x) => x > -HX + 0.1 && x < -HX + SW - 0.1;
      let px = nx - BX, pz = nz - BZ, k = P.in - 101, changed = false; const oldIn = P.in;
      if (P.stair >= 0) {                                         // đang ở trên cầu thang s
        const s = P.stair; px = cl(px, -HX + 0.2, -HX + SW - 0.2);
        if (pz > ZS + 0.35) { P.stair = -1; P.y = lvl(s); P.in = 101 + s; changed = P.in !== oldIn; k = s; pz = Math.max(pz, ZS + 0.4); }
        else if (pz < ZT) { P.stair = -1; P.y = lvl(s + 1); P.in = 102 + s; changed = true; k = s + 1; pz = Math.min(pz, ZT - 0.05); }
        else { P.x = BX + px; P.z = BZ + pz; P.y = lvl(s) + Math.max(0, (ZS - pz) * SLOPE); return changed; }
      } else {                                                    // đang đứng trên sàn tầng k: kiểm tra có bước vào cầu thang không
        const cz = P.z - BZ;
        if (k <= 1 && cz >= ZS && pz < ZS + 0.35 && pz < cz && inA(px)) { P.stair = k; px = cl(px, -HX + 0.2, -HX + SW - 0.2); P.x = BX + px; P.z = BZ + Math.min(pz, ZS + 0.3); P.y = lvl(k); return false; }
        if (k >= 1 && cz <= ZT && pz > ZT - 0.35 && pz > cz && inA(px)) { P.stair = k - 1; px = cl(px, -HX + 0.2, -HX + SW - 0.2); P.x = BX + px; P.z = BZ + Math.max(pz, ZT + 0.01); P.y = lvl(k) - Math.max(0, (Math.max(pz, ZT + 0.01) - ZT) * SLOPE); return false; }
      }
      const q = KDT.houseCollide(BX + px, BZ + pz, 101 + k, 0.4); P.x = q[0]; P.z = q[1]; P.y = lvl(k); P.stair = -1;
      return changed;
    };
    // chỗ đứng: từ cửa (tầng 1) nhìn vào trong; đổi tầng bằng nút "Cầu thang" thì đứng ở chân cầu thang tầng đó
    KDT.houseSpawn = function (n, fromDoor) {
      const e = KDT.house.fl[n].elev;
      return fromDoor ? { x: BX, z: BZ + HZ - 1.6, y: e, dx: 0, dz: -1 } : { x: BX - 1.2, z: BZ - 0.1, y: e, dx: 0, dz: -1 };
    };
    KDT.houseCfg = function () { return curCfg; };
  };
})();
