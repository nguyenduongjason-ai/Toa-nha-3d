"use strict";
// ===== Quán cà phê Sài Gòn trong khu đô thị 3D (2026-11-20) =====
// Ý tưởng từ các quán đẹp ở Sài Gòn: nhà phố kiểu Pháp tường vàng, cửa chớp xanh, ban công hoa giấy, sàn gạch bông,
// sân vườn có hồ cá koi, cây sứ, cau, dây đèn tròn, ghế mây, và một bàn "vỉa hè" ghế nhựa đỏ thấp.
// Đặt ở khu rừng trống phía đông Sở thú (tâm (242, -32)), mặt tiền nhìn về phía tây (về Sở thú / Tòa Amway).
// KHÔNG dùng rnd chung của kdt-the-gioi.js, đặt ngoài vùng nhà phố nên 886 địa chỉ nhà không đổi.
// 8 bàn: lại gần bàn -> "Ngồi vào bàn" để gọi nhóm (tiếng + hình) - phần gọi nằm ở ca-phe-goi.js.
(function () {
  const CC = [242, -32], RY = -Math.PI / 2;
  // bàn (toạ độ cục bộ của quán, mặt tiền = +z): k = kiểu bàn, n = số ghế
  KDT.CAFE_TABLES = [
    { x: -10, z: -0.5, k: "tron", n: 4, ten: "Bàn hoa sứ" },
    { x: -10, z: 7, k: "go", n: 4, ten: "Bàn gỗ dưới giàn hoa" },
    { x: -5, z: 12.5, k: "via-he", n: 4, ten: "Bàn vỉa hè ghế nhựa" },
    { x: 6, z: -1, k: "tron", n: 4, ten: "Bàn cạnh hồ cá koi" },
    { x: 5.5, z: 12.5, k: "dai", n: 6, ten: "Bàn dài cho nhóm" },
    { x: -5.5, z: 3.2, k: "may", n: 4, ten: "Bàn ghế mây" },
    { x: -9, z: -10.5, k: "trong", n: 4, ten: "Bàn trong nhà, bên trái" },
    { x: 9, z: -10.5, k: "trong", n: 4, ten: "Bàn trong nhà, bên phải" }
  ];
  let cs = 11;
  const cr = () => { cs = (cs * 16807) % 2147483647; return (cs - 1) / 2147483646; };
  const crr = (a, b) => a + (b - a) * cr();

  KDT.buildCafe = function (c) {
    const T = c.T, PI = Math.PI, L = c.L;
    const root = new T.Group(); root.position.set(CC[0], 0, CC[1]); root.rotation.y = RY; c.world.add(root);
    const cR = Math.cos(RY), sR = Math.sin(RY);
    const toW = (x, z) => [CC[0] + x * cR + z * sR, CC[1] - x * sR + z * cR];
    const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0)), new T.Vector3(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz));
    const G = { box: new T.BoxGeometry(1, 1, 1), sph: new T.SphereGeometry(1, 12, 9), cyl: new T.CylinderGeometry(1, 1, 1, 10), cyl16: new T.CylinderGeometry(1, 1, 1, 18), cone: new T.ConeGeometry(1, 1, 10), ico: new T.IcosahedronGeometry(1, 0), ico1: new T.IcosahedronGeometry(1, 1), dod: new T.DodecahedronGeometry(1, 0), tor: new T.TorusGeometry(1, 0.08, 6, 16) };
    function Mg() { this.p = []; this.n = []; this.c = []; }
    Mg.prototype.add = function (geo, m, col, fn) {
      const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(m);
      const P = g.attributes.position, N = g.attributes.normal, base = new T.Color(col), cc = new T.Color();
      for (let i = 0; i < P.count; i += 3) {
        let k = base;
        if (fn) { const r = fn((P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3, (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3, (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3); if (r !== undefined && r !== null) { cc.set(r); k = cc; } }
        for (let j = 0; j < 3; j++) { this.p.push(P.getX(i + j), P.getY(i + j), P.getZ(i + j)); this.n.push(N.getX(i + j), N.getY(i + j), N.getZ(i + j)); this.c.push(k.r, k.g, k.b); }
      }
      g.dispose(); return this;
    };
    Mg.prototype.geo = function () { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(this.p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(this.n, 3)); g.setAttribute("color", new T.Float32BufferAttribute(this.c, 3)); g.computeBoundingSphere(); return g; };
    const props = new Mg(), flats = new Mg(), plants = new Mg(), furn = new Mg();   // furn = bàn ghế + máy pha: bản khối, được thay bằng mô hình Kenney (kdt-ca-phe-do.js) nếu máy mạnh
    const B = (x, y, z, sx, sy, sz, col, ry, fn) => props.add(G.box, M4(x, y, z, 0, ry || 0, 0, sx, sy, sz), col, fn);
    const BF = (x, y, z, sx, sy, sz, col, ry, fn) => furn.add(G.box, M4(x, y, z, 0, ry || 0, 0, sx, sy, sz), col, fn);
    const obb = (x, z, ry, hx, hz) => { const w = toW(x, z); c.obb(w[0], w[1], RY + (ry || 0), hx, hz, "ca-phe"); };
    const glow = [], fans = [], koi = [];
    const VANG = 0xd9d2c4, VANG2 = 0x2f2f32, TRANG = 0xf1eee8, XANH = 0x2b2b2e, NGOI = 0x3b3b40, GOC = 0x4a3426, HOA = [0xf6f3ea, 0xe6e0cf, 0xffffff, 0xd9d3bf];   // phong cách tối giản sang: kem xám + than chì + gỗ óc chó + đỏ đô ở biển hiệu (kiểu Highlands / The Coffee House)

    // ---------- vật liệu vẽ bằng canvas: gạch bông, gạch đỏ lối đi, biển hiệu, thực đơn ----------
    const gachBong = c.canvasTex(256, 256, (g, w, h) => {   // sàn gỗ óc chó đánh bóng, ván ngang
      g.fillStyle = "#8a6a48"; g.fillRect(0, 0, w, h);
      const tn = ["#a88358", "#9a7852", "#b38c5f", "#a07d55"];
      for (let r = 0; r < 4; r++) { const y = r * 64, off = (r * 97) % 256;
        for (let k = -1; k < 2; k++) { g.fillStyle = tn[(r + k + 4) % 4]; g.fillRect(((off + k * 170) % 256 + 256) % 256, y + 2, 170, 60); }
        g.fillStyle = "rgba(40,25,10,.4)"; g.fillRect(0, y, w, 2); }
      g.strokeStyle = "rgba(255,255,255,.05)"; g.lineWidth = 1; for (let i = 0; i < 60; i++) { const y = (i * 37) % 256; g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + 2); g.stroke(); }
    }, [28, 12]);
    const gachDo = c.canvasTex(128, 128, (g, w, h) => {   // lối đi đá xám nhạt lát lớn
      g.fillStyle = "#a9a59c"; g.fillRect(0, 0, w, h);
      for (let r = 0; r < 2; r++) for (let k = 0; k < 2; k++) { g.fillStyle = ["#bdb9b0", "#b3afa6", "#c4c0b7", "#b8b4ab"][(r * 2 + k) % 4]; g.fillRect(k * 64 + 2, r * 64 + 2, 60, 60); }
    }, [1.5, 10]);
    const bien = c.canvasTex(1024, 200, (g, w, h) => {
      g.fillStyle = "#7d1a2a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#f1e3c3"; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20);
      g.textAlign = "center"; g.textBaseline = "middle"; g.shadowColor = "#ffcf6b"; g.shadowBlur = 24; g.fillStyle = "#fff0c4";
      g.font = "italic bold 112px 'Times New Roman',serif"; g.fillText("Cà Phê Sài Gòn", w / 2, h * 0.47);
      g.shadowBlur = 0; g.font = "italic 34px 'Times New Roman',serif"; g.fillStyle = "#e7c46a"; g.fillText("· gặp nhau ở đây ·", w / 2, h * 0.86);
    }, [1, 1]);
    const bienCong = c.canvasTex(512, 170, (g, w, h) => {
      g.fillStyle = "#fbf3df"; g.fillRect(0, 0, w, h); g.strokeStyle = "#7d1a2a"; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
      g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#7d1a2a"; g.font = "bold 62px 'Times New Roman',serif"; g.fillText("☕ Quán Cà Phê", w / 2, h * 0.42);
      g.fillStyle = "#3a3a3d"; g.font = "italic 34px 'Times New Roman',serif"; g.fillText("8 bàn · ngồi lại nói chuyện cả nhóm", w / 2, h * 0.78);
    }, [1, 1]);
    const thucDon = c.canvasTex(512, 400, (g, w, h) => {
      g.fillStyle = "#1b1b1d"; g.fillRect(0, 0, w, h); g.strokeStyle = "#a07848"; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16);
      g.fillStyle = "#f6efd8"; g.textAlign = "center"; g.font = "bold 46px 'Times New Roman',serif"; g.fillText("THỰC ĐƠN", w / 2, 66);
      g.textAlign = "left"; g.font = "italic 31px 'Times New Roman',serif";
      ["Cà phê sữa đá", "Bạc xỉu", "Cà phê muối", "Cà phê trứng", "Trà đào cam sả", "Nước dừa tươi", "Sinh tố bơ"].forEach((t, i) => { g.fillStyle = i % 2 ? "#f6efd8" : "#ffd98a"; g.fillText("· " + t, 54, 118 + i * 40); });
    }, [1, 1]);
    const kinh = new T.MeshLambertMaterial({ color: 0x23383a, emissive: 0xffc56a, emissiveIntensity: 0 }); KDT.glowMats.push(kinh);   // cửa kính tầng trên: tối ban ngày, ấm ban đêm

    // ---------- nền: gạch bông dưới nhà + hiên, lối gạch đỏ ra cổng, sỏi dưới bàn sân vườn ----------
    { const m = new T.Mesh(new T.PlaneGeometry(28, 12), c.lay(new T.MeshLambertMaterial({ map: gachBong }), 4)); m.rotation.x = -PI / 2; m.position.set(0, 0.07, -10); m.receiveShadow = true; root.add(m); }
    { const m = new T.Mesh(new T.PlaneGeometry(3, 20.5), c.lay(new T.MeshLambertMaterial({ map: gachDo }), 4)); m.rotation.x = -PI / 2; m.position.set(0, 0.08, 6.2); m.receiveShadow = true; root.add(m); }
    const disc = (x, z, rx, rz, y, col, seg) => { const g = new T.CircleGeometry(1, seg || 24); g.rotateX(-PI / 2); flats.add(g, M4(x, y, z, 0, 0, 0, rx, 1, rz), col); g.dispose(); };
    disc(0, 4, 17, 12.5, 0.05, 0x7fb25a, 40);       // bãi cỏ xanh mướt của quán
    KDT.CAFE_TABLES.forEach((t) => { if (t.k !== "trong") disc(t.x, t.z, t.k === "dai" ? 3.1 : 2.2, t.k === "dai" ? 2.4 : 2.2, 0.06, 0xd8cdb4, 22); });

    // ---------- tường rào thấp vàng có mũ trắng, cổng có biển ----------
    const wall = (x0, z0, x1, z1) => { const len = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(-(z1 - z0), x1 - x0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      B(mx, 0.5, mz, len, 1.0, 0.35, VANG, ang); B(mx, 1.05, mz, len + 0.1, 0.1, 0.5, TRANG, ang); B(mx, 0.08, mz, len + 0.04, 0.16, 0.4, 0x4a4a4c, ang);
      obb(mx, mz, ang, len / 2, 0.25);
      for (let d = 1.2; d < len - 0.8; d += 2.4) { const k = d / len, x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k;   // hoa giấy trên mặt tường
        for (let i = 0; i < 5; i++) plants.add(G.ico, M4(x + crr(-0.6, 0.6), 1.2 + crr(0, 0.3), z + crr(-0.3, 0.3), 0, cr() * 6, 0, crr(0.15, 0.25)), i ? HOA[(i + Math.round(d)) % 4] : 0x4c8f3a); } };
    wall(-17, 16, -2.6, 16); wall(2.6, 16, 17, 16); wall(-17, -14, -17, 16); wall(17, -14, 17, 16); wall(-17, -14, -14.1, -14); wall(14.1, -14, 17, -14);
    [-2.6, 2.6].forEach((x) => { B(x, 1.4, 16, 0.7, 2.8, 0.7, TRANG); B(x, 2.9, 16, 0.85, 0.2, 0.85, VANG2); obb(x, 16, 0, 0.4, 0.4); });
    // vòm sắt cổng + biển + hoa giấy leo
    for (let i = 0; i <= 12; i++) { const a = PI * i / 12, x = -2.6 * Math.cos(a), y = 3.0 + Math.sin(a) * 0.9; props.add(G.sph, M4(x, y, 16, 0, 0, 0, 0.06), 0x2d2d2d); if (i % 2 === 0) for (let k = 0; k < 2; k++) plants.add(G.ico, M4(x + crr(-0.2, 0.2), y + crr(-0.1, 0.25), 16 + crr(-0.3, 0.3), 0, cr() * 6, 0, crr(0.2, 0.3)), HOA[(i + k) % 4]); }
    { const s = new T.Mesh(new T.PlaneGeometry(3.6, 1.2), new T.MeshBasicMaterial({ map: bienCong })); s.position.set(0, 3.15, 16.08); root.add(s); const s2 = s.clone(); s2.rotation.y = PI; s2.position.z = 15.92; root.add(s2); B(0, 3.15, 16, 3.75, 1.3, 0.1, 0x4a3426); }

    // ---------- nhà hai tầng kiểu Pháp ----------
    const X0 = -14, X1 = 14, Zb = -16, Zf = -6, H1 = 4.0, H2 = 7.6;
    B(0, H1 / 2, Zb, 28, H1, 0.3, VANG); obb(0, Zb, 0, 14, 0.3);                                   // tường sau tầng trệt
    [X0, X1].forEach((x) => { B(x, H1 / 2, (Zb + Zf) / 2, 0.3, H1, 10, VANG); obb(x, (Zb + Zf) / 2, 0, 0.3, 5); });
    B(0, H1 + 0.15, (Zb + Zf) / 2 + 0.6, 28.6, 0.3, 11.2, TRANG);                                  // trần / sàn tầng trên + ban công
    B(0, H1 + 0.38, Zf + 1.3, 28.6, 0.16, 0.12, TRANG);
    // cột tầng trệt + vòm cuốn giữa các cột (mặt tiền mở, nhìn thấy trong quán)
    const cot = [-14, -8.6, -3.3, 3.3, 8.6, 14];
    cot.forEach((x) => { B(x, H1 / 2, Zf, 0.55, H1, 0.55, TRANG); B(x, 0.15, Zf, 0.75, 0.3, 0.75, 0x4a4a4c); obb(x, Zf, 0, 0.32, 0.32); });
    for (let i = 0; i < cot.length - 1; i++) { const a = cot[i] + 0.28, b = cot[i + 1] - 0.28;
      for (let k = 0; k <= 10; k++) { const t = k / 10, x = a + (b - a) * t, y = H1 - 0.9 + Math.sin(t * PI) * 0.75; B(x, (y + H1) / 2, Zf, (b - a) / 10 + 0.02, H1 - y, 0.4, TRANG); } }
    // tầng trên: tường vàng, 6 cửa sổ kiểu Pháp với cửa chớp xanh mở hai bên
    B(0, (H1 + H2) / 2 + 0.15, Zb, 28, H2 - H1, 0.3, VANG); [X0, X1].forEach((x) => B(x, (H1 + H2) / 2 + 0.15, (Zb + Zf) / 2, 0.3, H2 - H1, 10, VANG));
    const wxs = [-11.5, -6.9, -2.3, 2.3, 6.9, 11.5];
    // tường mặt tiền tầng trên: các mảng giữa cửa sổ
    const edges = [X0].concat(wxs.reduce((a, x) => a.concat([x - 0.8, x + 0.8]), [])).concat([X1]);
    for (let i = 0; i < edges.length; i += 2) { const a = edges[i], b = edges[i + 1]; B((a + b) / 2, (H1 + H2) / 2 + 0.15, Zf, b - a, H2 - H1, 0.3, VANG); }
    wxs.forEach((x) => { B(x, H1 + 0.55, Zf, 1.6, 0.5, 0.3, VANG); B(x, H2 - 0.3, Zf, 1.6, 0.6, 0.3, VANG);
      const gl = new T.Mesh(G.box, kinh); gl.scale.set(1.6, H2 - H1 - 1.1, 0.08); gl.position.set(x, (H1 + 0.8 + H2 - 0.6) / 2, Zf - 0.05); root.add(gl);
      B(x, H2 - 0.55, Zf + 0.1, 1.9, 0.12, 0.25, TRANG); B(x, H1 + 0.78, Zf + 0.1, 1.9, 0.1, 0.25, TRANG);
      [-1, 1].forEach((s) => B(x + s * 1.25, (H1 + 0.8 + H2 - 0.6) / 2, Zf + 0.22, 0.85, H2 - H1 - 1.1, 0.06, XANH, s * 0.35, (px, py) => (Math.floor(py * 9) % 2 ? XANH : 0x353538))); });
    // gờ trang trí + lan can ban công + bồn hoa giấy
    B(0, H2 + 0.12, Zf + 0.05, 28.6, 0.24, 0.5, TRANG); B(0, H2 + 0.12, Zb - 0.05, 28.6, 0.24, 0.5, TRANG);
    for (let x = -14; x <= 14.01; x += 0.4) B(x, H1 + 0.82, Zf + 1.95, 0.08, 0.75, 0.08, TRANG);
    B(0, H1 + 1.22, Zf + 1.95, 28.6, 0.1, 0.18, TRANG);
    for (let x = -13; x <= 13; x += 1.3) { B(x, H1 + 1.4, Zf + 2.0, 1.1, 0.25, 0.32, 0x3a3a3d); for (let i = 0; i < 5; i++) plants.add(G.ico, M4(x + crr(-0.5, 0.5), H1 + 1.5 + crr(0, 0.3), Zf + 2.05 + crr(-0.15, 0.3), 0, cr() * 6, 0, crr(0.18, 0.3)), i < 2 ? 0x4c8f3a : HOA[(i + Math.round(x)) & 3]);
      if (Math.round(x * 10) % 3 === 0) for (let k = 0; k < 5; k++) plants.add(G.ico, M4(x + crr(-0.3, 0.3), H1 + 1.2 - k * 0.32, Zf + 2.25, 0, cr() * 6, 0, crr(0.14, 0.22)), k % 2 ? 0x4c8f3a : HOA[k & 3]); }
    // mái ngói đỏ hai mái + đầu hồi
    { const zc = (Zb + Zf) / 2, rh = 2.6, half = (Zf - Zb) / 2 + 0.7, slope = Math.atan2(rh, half), sl = Math.hypot(rh, half);
      [-1, 1].forEach((s) => props.add(G.box, M4(0, H2 + 0.25 + rh / 2, zc + s * half / 2, s * slope, 0, 0, 29.2, 0.22, sl), NGOI, (px, py, pz) => (Math.floor((pz - zc) * 2.6) % 2 ? NGOI : 0x2f2f34)));
      const sh = new T.Shape(); sh.moveTo(-half + 0.7, 0); sh.lineTo(half - 0.7, 0); sh.lineTo(0, rh - 0.2); sh.closePath();
      const eg = new T.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false }); eg.rotateY(PI / 2);
      [X0 - 0.15, X1 - 0.15].forEach((x) => props.add(eg, M4(x, H2 + 0.25, zc, 0, 0, 0, 1), VANG));
      B(0, H2 + 0.3 + rh, zc, 29.4, 0.16, 0.3, 0x1f1f22); }
    // biển hiệu sáng trên mặt ban công
    { const s = new T.Mesh(new T.PlaneGeometry(7.2, 1.4), new T.MeshBasicMaterial({ map: bien })); s.position.set(0, H1 - 0.45, Zf + 0.3); root.add(s); }

    // ---------- trong quán: quầy pha chế, kệ, thực đơn, đèn thả, quạt trần ----------
    B(0, 0.55, -13.6, 10, 1.1, 1.0, 0x4a3426, 0, (px, py) => (py > 0.95 ? 0x3a2a1e : null)); B(0, 1.13, -13.6, 10.3, 0.08, 1.15, 0xe9e2d0); obb(0, -13.6, 0, 5.2, 0.6);
    BF(-2.5, 1.45, -13.8, 0.9, 0.6, 0.55, 0xc8ccd0); BF(-2.5, 1.45, -13.5, 0.7, 0.3, 0.05, 0x2b2b2b); BF(-2.5, 1.79, -13.8, 0.95, 0.08, 0.6, 0xb03a2e);       // máy pha
    for (let i = 0; i < 5; i++) { furn.add(G.cyl, M4(1 + i * 0.5, 1.3, -13.5, 0, 0, 0, 0.09, 0.22, 0.09), 0xb9874a); furn.add(G.cyl, M4(1 + i * 0.5, 1.45, -13.5, 0, 0, 0, 0.1, 0.08, 0.1), 0x8a8a8a); }   // phin
    for (let r = 0; r < 3; r++) { B(0, 1.8 + r * 0.7, -15.7, 9, 0.06, 0.4, 0x4a3426); for (let i = 0; i < 14; i++) props.add(G.cyl, M4(-4.2 + i * 0.64, 2.0 + r * 0.7, -15.7, 0, 0, 0, 0.12, 0.34, 0.12), [0x9c5b2e, 0xd9a441, 0x5f8a6a, 0xe8e2d0, 0x7a3b2e][(i + r) % 5]); }
    { const m = new T.Mesh(new T.PlaneGeometry(2.6, 2.0), new T.MeshBasicMaterial({ map: thucDon })); m.position.set(-8.6, 2.4, -15.82); root.add(m); B(-8.6, 2.4, -15.86, 2.75, 2.15, 0.05, 0x4a3426); }
    { const m = new T.Mesh(new T.PlaneGeometry(2.6, 2.0), new T.MeshBasicMaterial({ map: thucDon })); m.position.set(8.6, 2.4, -15.82); root.add(m); B(8.6, 2.4, -15.86, 2.75, 2.15, 0.05, 0x4a3426); }
    [-10, -6, -2, 2, 6, 10].forEach((x, i) => { const z = i % 2 ? -12 : -9; props.add(G.cyl, M4(x, 3.4, z, 0, 0, 0, 0.012, 1.2, 0.012), 0x222222); props.add(G.cone, M4(x, 2.72, z, 0, 0, 0, 0.32, 0.3, 0.32), 0x1e1e20); glow.push([x, 2.55, z, 0.13]); });
    [-6.5, 6.5].forEach((x) => { props.add(G.cyl, M4(x, 3.75, -10.5, 0, 0, 0, 0.03, 0.5, 0.03), 0x3a2a1e); const f = new T.Group(); f.position.set(x, 3.45, -10.5); root.add(f);
      const fm = new Mg(); fm.add(G.cyl, M4(0, 0, 0, 0, 0, 0, 0.16, 0.18, 0.16), 0x3a2a1e); for (let k = 0; k < 4; k++) fm.add(G.box, M4(Math.cos(k * PI / 2) * 0.75, 0, Math.sin(k * PI / 2) * 0.75, 0, -k * PI / 2, 0.08, 1.2, 0.03, 0.26), 0x8a5a33);
      f.add(new T.Mesh(fm.geo(), L(0xffffff, { vertexColors: true }))); fans.push(f); });
    // chậu cây lớn cạnh cột (trầu bà, cau tiểu trâm)
    [[-11.3, -6.6], [11.3, -6.6], [-5.9, -6.6], [5.9, -6.6]].forEach((p, i) => { props.add(G.cyl, M4(p[0], 0.4, p[1], 0, 0, 0, 0.42, 0.8, 0.42), i % 2 ? 0x3a3a3d : 0xd8d2c4, (x, y) => (Math.floor(y * 6) % 2 ? null : 0xf2ebd9));
      for (let k = 0; k < 7; k++) plants.add(G.ico, M4(p[0] + crr(-0.4, 0.4), 1.0 + crr(0, 1.0), p[1] + crr(-0.4, 0.4), 0, cr() * 6, 0, crr(0.22, 0.38)), k % 3 ? 0x3f7f35 : 0x5aa04a); obb(p[0], p[1], 0, 0.45, 0.45); });

    // ---------- sân vườn: hồ cá koi, cây sứ, cau, giàn hoa giấy ----------
    { const X = 10.5, Zp = 5.8; disc(X, Zp, 4.2, 3.3, 0.07, 0xb8b2a2, 30); disc(X, Zp, 3.7, 2.8, 0.1, 0x1f6f8b, 30); disc(X, Zp, 3.0, 2.2, 0.105, 0x2f8fb5, 30);
      for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI; props.add(G.dod, M4(X + Math.cos(a) * 3.95, 0.2, Zp + Math.sin(a) * 3.05, cr(), cr() * 6, 0, crr(0.3, 0.45), crr(0.22, 0.32), crr(0.3, 0.4)), i % 3 ? 0x9a958c : 0x7f7a72); }
      [[-1.8, -0.9], [1.2, 1.2], [2.0, -1.0]].forEach((q) => { disc(X + q[0], Zp + q[1], 0.45, 0.45, 0.12, 0x5aa648, 12); props.add(G.cone, M4(X + q[0], 0.22, Zp + q[1], 0, 0, 0, 0.14, 0.18, 0.14), 0xf8bbd0); });
      props.add(G.cyl, M4(X + 3.2, 0.5, Zp - 2.0, 0, 0, 0, 0.35, 1.0, 0.35), 0x4a4a4c); props.add(G.sph, M4(X + 3.2, 1.05, Zp - 2.0, 0, 0, 0, 0.36, 0.18, 0.36), 0x9a7a5a);   // chum nước
      obb(X, Zp, 0, 3.9, 3.0);
      const kc = [[0xff7a1a, 0xffffff], [0xffffff, 0xd8261c], [0xffb000, 0xffb000], [0xff7a1a, 0x222222], [0xffffff, 0xff7a1a]];
      kc.forEach((cl, k) => { const f = new Mg(); f.add(G.sph, M4(0, 0, 0, 0, 0, 0, 0.11, 0.07, 0.3), cl[0], (x, y, z) => (Math.sin(z * 18) > 0.5 ? cl[1] : null)).add(G.cone, M4(0, 0, -0.36, -PI / 2, 0, 0, 0.1, 0.16, 0.03), cl[0]);
        const m = new T.Mesh(f.geo(), new T.MeshLambertMaterial({ vertexColors: true })); root.add(m); koi.push({ g: m, cx: X, cz: Zp, rx: 2.2 - (k % 3) * 0.5, rz: 1.6 - (k % 3) * 0.35, ph: k * 1.3, sp: 0.35 + k * 0.06, dir: k % 2 ? -1 : 1 }); }); }
    const su = (x, z, s) => {     // cây sứ: thân xám bạc phân nhánh, chùm lá ở đầu cành, hoa trắng nhụy vàng
      props.add(G.cyl, M4(x, 0.9 * s, z, 0, 0, 0, 0.18 * s, 1.8 * s, 0.18 * s), 0x8a8478);
      for (let k = 0; k < 5; k++) { const a = k / 5 * 2 * PI + 0.3, tx = x + Math.cos(a) * 1.3 * s, tz = z + Math.sin(a) * 1.3 * s, ty = (2.6 + (k % 2) * 0.5) * s;
        props.add(G.cyl, M4((x + tx) / 2, (1.7 * s + ty) / 2, (z + tz) / 2, Math.sin(a) * 0.75, 0, -Math.cos(a) * 0.75, 0.09 * s, 1.75 * s, 0.09 * s), 0x8a8478);
        plants.add(G.ico1, M4(tx, ty + 0.2 * s, tz, 0, cr() * 6, 0, 0.8 * s, 0.45 * s, 0.8 * s), 0x3f7f35);
        for (let f = 0; f < 6; f++) plants.add(G.ico, M4(tx + crr(-0.6, 0.6) * s, ty + 0.55 * s + crr(0, 0.15), tz + crr(-0.6, 0.6) * s, 0, cr() * 6, 0, 0.13 * s), f % 3 ? 0xfffaf0 : 0xffe08a); }
      obb(x, z, 0, 0.3, 0.3); };
    su(-13.6, 12.8, 1.15); su(13.3, 13.4, 1.0); su(-14.3, 3.4, 0.9);
    const cau = (x, z, h) => { props.add(G.cyl, M4(x, h / 2, z, 0, 0, 0, 0.12, h, 0.12), 0x9c9a88, (px, py) => (Math.floor(py * 4) % 2 ? 0x8f8c7a : null));
      for (let k = 0; k < 9; k++) { const a = k / 9 * 2 * PI; plants.add(G.box, M4(x + Math.cos(a) * 1.0, h - 0.15, z + Math.sin(a) * 1.0, 0, -a, -0.45, 2.1, 0.04, 0.32), k % 2 ? 0x4f8f3a : 0x5fa046); } obb(x, z, 0, 0.25, 0.25); };
    cau(-15.6, -3.6, 6.2); cau(15.6, -3.6, 6.8); cau(15.4, 9.8, 5.6); cau(-15.4, 8.6, 5.2);
    // giàn hoa giấy che Bàn 2 (bàn gỗ)
    { const t = KDT.CAFE_TABLES[1]; [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]].forEach((o) => { B(t.x + o[0], 1.3, t.z + o[1], 0.12, 2.6, 0.12, 0x4a3426); obb(t.x + o[0], t.z + o[1], 0, 0.1, 0.1); });
      for (let k = -2; k <= 2; k++) { B(t.x + k * 0.8, 2.65, t.z, 0.08, 0.08, 3.6, 0x7a5232); B(t.x, 2.7, t.z + k * 0.8, 3.6, 0.08, 0.08, 0x7a5232); }
      for (let i = 0; i < 70; i++) plants.add(G.ico, M4(t.x + crr(-1.9, 1.9), 2.85 + crr(0, 0.25), t.z + crr(-1.9, 1.9), 0, cr() * 6, 0, crr(0.15, 0.27)), i % 3 ? HOA[i & 3] : 0x4c8f3a);
      for (let i = 0; i < 12; i++) { const ox = crr(-1.8, 1.8), oz = [-1.8, 1.8][i % 2]; for (let k = 0; k < 3; k++) plants.add(G.ico, M4(t.x + ox, 2.6 - k * 0.32, t.z + oz, 0, cr() * 6, 0, crr(0.13, 0.2)), k % 2 ? 0x4c8f3a : HOA[(i + k) & 3]); } }

    // ---------- dây đèn tròn (bóng ấm, sáng ban đêm) ----------
    const poles = [[-15.6, 6.2], [15.6, 6.4], [-15.6, 15.2], [15.6, 15.2]];
    poles.forEach((p) => { props.add(G.cyl, M4(p[0], 1.9, p[1], 0, 0, 0, 0.06, 3.8, 0.06), 0x2d2d2d); obb(p[0], p[1], 0, 0.1, 0.1); });
    const wire = (a, b, sag) => { const len = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(3, Math.round(len / 0.75)), ang = Math.atan2(-(b[2] - a[2]), b[0] - a[0]); let p0 = a;
      for (let i = 1; i <= n; i++) { const k = i / n, p = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - sag * 4 * k * (1 - k), a[2] + (b[2] - a[2]) * k];
        props.add(G.box, M4((p0[0] + p[0]) / 2, (p0[1] + p[1]) / 2, (p0[2] + p[2]) / 2, 0, ang, Math.atan2(p[1] - p0[1], Math.hypot(p[0] - p0[0], p[2] - p0[2])), Math.hypot(p[0] - p0[0], p[1] - p0[1], p[2] - p0[2]), 0.02, 0.02), 0x2a2a2a);
        if (i < n) glow.push([p[0], p[1] - 0.14, p[2], 0.075]); p0 = p; } };
    const bc = (x) => [x, H1 + 0.2, Zf + 2.0];
    wire(bc(-13), [-15.6, 3.7, 6.2], 0.5); wire([-15.6, 3.7, 6.2], [-15.6, 3.7, 15.2], 0.45); wire(bc(-6), [-2.6, 3.0, 16], 0.9); wire(bc(6), [2.6, 3.0, 16], 0.9);
    wire(bc(13), [15.6, 3.7, 6.4], 0.5); wire([15.6, 3.7, 6.4], [15.6, 3.7, 15.2], 0.45); wire([-15.6, 3.7, 6.2], [15.6, 3.7, 6.4], 1.1); wire(bc(0), [0, 3.7, 6.3], 0.35);

    // ---------- bàn ghế ----------
    let furnMesh = null;
    const tables = [], seatMat = L(0xffffff, { vertexColors: true });
    const ghe = (x, z, ry, k) => {   // ghế quay mặt về hướng ry (nhìn về phía bàn)
      const R = (lx, lz) => [x + lx * Math.cos(ry) + lz * Math.sin(ry), z - lx * Math.sin(ry) + lz * Math.cos(ry)];
      const P_ = (geo, lx, y, lz, sx, sy, sz, col, rx) => { const q = R(lx, lz); furn.add(geo, M4(q[0], y, q[1], rx || 0, ry, 0, sx, sy, sz), col); };
      if (k === "via-he") { P_(G.cyl16, 0, 0.22, 0, 0.24, 0.44, 0.24, 0x2c2c2e); P_(G.cyl16, 0, 0.45, 0, 0.27, 0.04, 0.27, 0x3a3a3d); return; }   // ghế nhựa đỏ thấp
      if (k === "may" || k === "tron") {   // ghế mây
        P_(G.cyl16, 0, 0.42, 0, 0.3, 0.12, 0.3, 0xc9a26b); P_(G.cyl16, 0, 0.2, 0, 0.24, 0.4, 0.24, 0xb48a52, 0);
        P_(G.box, 0, 0.8, -0.28, 0.6, 0.7, 0.07, 0xc9a26b, 0.12); P_(G.box, 0, 0.47, 0.0, 0.5, 0.06, 0.5, 0xf2e7d0); return; }
      P_(G.box, 0, 0.45, 0, 0.48, 0.06, 0.46, k === "trong" ? 0x5b3a26 : 0x8a5a33); P_(G.box, 0, 0.82, -0.22, 0.48, 0.5, 0.05, k === "trong" ? 0x5b3a26 : 0x8a5a33, 0.08);
      [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach((o) => P_(G.box, o[0], 0.22, o[1], 0.05, 0.44, 0.05, 0x3a2a1e));
    };
    KDT.CAFE_TABLES.forEach((t, ti) => {
      const chairs = [];
      if (t.k === "dai") {
        BF(t.x, 0.76, t.z, 3.4, 0.08, 1.1, 0x8a5a33); [[-1.5, -0.4], [1.5, -0.4], [-1.5, 0.4], [1.5, 0.4]].forEach((o) => BF(t.x + o[0], 0.38, t.z + o[1], 0.08, 0.76, 0.08, 0x3a2a1e));
        [-1.1, 0, 1.1].forEach((ox) => { chairs.push([t.x + ox, t.z - 0.95, 0]); chairs.push([t.x + ox, t.z + 0.95, PI]); });
        obb(t.x, t.z, 0, 1.75, 0.6);
      } else {
        const low = t.k === "via-he", h = low ? 0.5 : 0.76, r = low ? 0.45 : 0.55, top = t.k === "tron" ? 0xece8e0 : t.k === "trong" ? 0x5b3a26 : low ? 0x9a7a5a : 0x9b6a3c;
        const tg = furn;
        tg.add(G.cyl16, M4(t.x, h, t.z, 0, 0, 0, r, 0.06, r), top, t.k === "tron" ? (x, y, z) => (Math.sin((x + z) * 7) > 0.85 ? 0xc9c3b8 : null) : null);
        tg.add(G.cyl, M4(t.x, h / 2, t.z, 0, 0, 0, 0.06, h, 0.06), 0x2d2d2d); tg.add(G.cyl16, M4(t.x, 0.03, t.z, 0, 0, 0, 0.28, 0.05, 0.28), 0x2d2d2d);
        for (let k = 0; k < t.n; k++) { const a = k / t.n * 2 * PI + PI / 4, d = low ? 0.82 : 1.0; chairs.push([t.x + Math.cos(a) * d, t.z + Math.sin(a) * d, Math.atan2(-Math.cos(a), -Math.sin(a))]); }
        obb(t.x, t.z, 0, r + 0.05, r + 0.05);
      }
      chairs.forEach((ch) => ghe(ch[0], ch[1], ch[2], t.k));
      // ly cà phê + phin trên bàn
      const hT = t.k === "via-he" ? 0.53 : 0.8;
      [[0.18, 0.1], [-0.2, -0.12]].forEach((o, i) => { props.add(G.cyl, M4(t.x + o[0], hT + 0.07, t.z + o[1], 0, 0, 0, 0.05, 0.14, 0.05), i ? 0x6b3e1e : 0xf5f0e6); if (!i) props.add(G.cyl, M4(t.x + o[0], hT + 0.18, t.z + o[1], 0, 0, 0, 0.055, 0.09, 0.055), 0xa8a8a8); });
      // số bàn: bảng nhỏ đứng trên bàn
      const so = c.canvasTex(128, 128, (g, w, h) => { g.fillStyle = "#fbf3df"; g.fillRect(0, 0, w, h); g.strokeStyle = "#b5543a"; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = "#b5543a"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 84px 'Times New Roman',serif"; g.fillText(String(ti + 1), w / 2, h / 2 + 4); }, [1, 1]);
      const card = new T.Mesh(new T.PlaneGeometry(0.26, 0.26), new T.MeshBasicMaterial({ map: so, side: T.DoubleSide })); card.position.set(t.x, hT + 0.19, t.z); root.add(card);
      const wc = toW(t.x, t.z);
      tables.push({ i: ti + 1, t: t, ten: t.ten, card: card, x: wc[0], z: wc[1], chairs: chairs.map((ch) => { const q = toW(ch[0], ch[1]); return { lx: ch[0], lz: ch[1], ry: ch[2], x: q[0], z: q[1], yaw: ch[2] + RY, fig: null }; }) });
    });

    // ---------- gộp lưới + đèn ----------
    [[furn, L(0xffffff, { vertexColors: true }), true, 1], [props, L(0xffffff, { vertexColors: true }), true], [plants, L(0xffffff, { vertexColors: true }), true], [flats, c.lay(L(0xffffff, { vertexColors: true }), 3), false]].forEach((q) => { const m = new T.Mesh(q[0].geo(), q[1]); m.castShadow = q[2]; m.receiveShadow = true; root.add(m); if (q[3]) furnMesh = m; });
    { const lm = new T.MeshLambertMaterial({ color: 0xfff3d6, emissive: 0xffbe5c, emissiveIntensity: 0 }); KDT.glowMats.push(lm);
      const im = new T.InstancedMesh(G.sph, lm, glow.length), d = new T.Object3D(); glow.forEach((p, i) => { d.position.set(p[0], p[1], p[2]); d.scale.setScalar(p[3]); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); root.add(im); }
    seatMat.dispose();

    // khu cấm trồng cây (quán + lối đi ra cổng Sở thú)
    c.kout(CC[0], CC[1], RY, 19, 19);
    const gateW = toW(0, 18.5), zooOut = KDT.zoo ? [KDT.zoo.gateOut[0] + 8, KDT.zoo.gateOut[1] + 4] : [120, -66];
    { const dx = zooOut[0] - gateW[0], dz = zooOut[1] - gateW[1], len = Math.hypot(dx, dz), ang = Math.atan2(-dz, dx), mx = (gateW[0] + zooOut[0]) / 2, mz = (gateW[1] + zooOut[1]) / 2;
      c.kout(mx, mz, ang, len / 2, 4);
      const pm = new T.Mesh(new T.PlaneGeometry(len, 3.2), c.lay(new T.MeshLambertMaterial({ color: 0xe0cfa4 }), 3)); pm.rotation.set(-PI / 2, 0, ang); pm.position.set(mx, 0.06, mz); pm.receiveShadow = true; c.world.add(pm); }

    const appr = toW(0, 19.5);
    KDT.cafe = {
      x: CC[0], z: CC[1], ry: RY, root: root, tables: tables, furnMesh: furnMesh, M: { cR: cR, sR: sR }, fans: fans, koi: koi, toW: toW,
      inside: (x, z) => { const dx = x - CC[0], dz = z - CC[1], lx = dx * cR - dz * sR, lz = dx * sR + dz * cR; return Math.abs(lx) < 18 && Math.abs(lz) < 17.5; },
      zone: { id: "ca-phe", ten: "Quán cà phê", gan: "Quán cà phê kiểu Sài Gòn: ngồi lại nói chuyện cả nhóm.",
        mota: "Quán cà phê kiểu Sài Gòn ở phía đông Sở thú: nhà hai tầng tường vàng cửa chớp xanh, ban công hoa giấy, sàn gạch bông, sân vườn có hồ cá koi, cây sứ, dây đèn. Có 8 bàn: đi bộ lại gần một bàn rồi bấm “Ngồi vào bàn” để nói chuyện cả nhóm như gọi nhóm Zalo, bật camera nếu muốn; bấm “Mời bạn” để gửi đường link mời vào đúng bàn đó.",
        target: [CC[0], 2, CC[1]], dist: 52, yaw: 62, pitch: 30, spawn: [appr[0], appr[1], RY + PI] },
      guide: { av: 7, ten: "Chị chủ quán", x: toW(3.6, 14.2)[0], z: toW(3.6, 14.2)[1], ry: RY, zone: "ca-phe",
        loi: "Chào bạn, mời vào quán! Lại gần bàn nào thì bấm Ngồi vào bàn để nói chuyện cả nhóm. Muốn rủ bạn bè thì bấm Mời bạn để gửi link." }
    };
    return KDT.cafe;
  };

  // ---------- người ngồi ở ghế (người thật đang ở bàn, theo danh sách từ máy chủ) ----------
  const AO = [0x2f7d5b, 0xb5543a, 0x2b4c7e, 0xd9a441, 0x7b4fa0, 0x1f8a8a, 0xc2185b, 0x5d6d7e];
  const hash = (s) => { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.codePointAt(0)) >>> 0; return h; };
  function tenTex(T, ten, toi) {
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 64; const g = cv.getContext("2d");
    g.fillStyle = toi ? "rgba(181,84,58,.92)" : "rgba(20,40,36,.82)";
    g.beginPath(); g.roundRect ? g.roundRect(4, 6, 248, 52, 26) : g.rect(4, 6, 248, 52); g.fill();
    g.fillStyle = "#fff"; g.font = "bold 30px 'Times New Roman',serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ten.length > 14 ? ten.slice(0, 13) + "…" : ten, 128, 33);
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function makeSeated(T, ten, toi) {
    const g = new T.Group(), col = AO[hash(ten) % AO.length];
    const skin = new T.MeshLambertMaterial({ color: 0xf0c8a0 }), ao = new T.MeshLambertMaterial({ color: col }), quan = new T.MeshLambertMaterial({ color: 0x2f3640 }), toc = new T.MeshLambertMaterial({ color: 0x2a1d17 });
    const box = new T.BoxGeometry(1, 1, 1), sph = new T.SphereGeometry(1, 14, 10), cyl = new T.CylinderGeometry(1, 1, 1, 12);
    const add = (geo, m, x, y, z, sx, sy, sz, rx) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); if (rx) o.rotation.x = rx; o.castShadow = true; g.add(o); return o; };
    add(cyl, ao, 0, 0.82, 0, 0.19, 0.6, 0.15); add(sph, ao, 0, 1.1, 0, 0.2, 0.08, 0.15);
    add(sph, skin, 0, 1.33, 0.02, 0.14, 0.16, 0.14); add(sph, toc, 0, 1.39, -0.02, 0.15, 0.13, 0.15);
    [-0.1, 0.1].forEach((x) => { add(box, quan, x, 0.52, 0.2, 0.13, 0.13, 0.45); add(box, quan, x, 0.27, 0.42, 0.11, 0.5, 0.11); add(box, ao, x * 2.3, 0.88, 0.17, 0.09, 0.09, 0.4, -0.35); });
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tenTex(T, ten, toi), transparent: true, depthWrite: false })); sp.scale.set(1.4, 0.35, 1); sp.position.set(0, 1.85, 0); g.add(sp);
    g.userData.dispose = () => { g.traverse((o) => { if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); box.dispose(); sph.dispose(); cyl.dispose(); };
    return g;
  }
  // ds: [{id, ten, toi}] -> đặt vào ghế theo thứ tự (giữ chỗ cũ cho người đã ngồi). Người thứ n+1 trở đi đứng sau ghế.
  KDT.cafeSeat = function (ban, ds) {
    const cf = KDT.cafe; if (!cf) return; const tb = cf.tables[ban - 1]; if (!tb) return; const T = THREE;
    const giu = new Map(); tb.chairs.forEach((ch, i) => { if (ch.fig && ds.some((p) => p.id === ch.fig.id)) giu.set(ch.fig.id, i); });
    tb.chairs.forEach((ch) => { if (ch.fig && !giu.has(ch.fig.id)) { cf.root.remove(ch.fig.g); ch.fig.g.userData.dispose(); ch.fig = null; } });
    if (tb.extra) { tb.extra.forEach((f) => { cf.root.remove(f.g); f.g.userData.dispose(); }); tb.extra = []; }
    ds.forEach((p) => {
      if (giu.has(p.id)) return;
      let i = tb.chairs.findIndex((ch) => !ch.fig), g = makeSeated(T, p.ten, p.toi);
      if (p.toi) g.visible = false;     // chính mình: vẫn giữ ghế nhưng không vẽ (góc nhìn mắt người sẽ bị che); người khác vẫn thấy mình qua danh sách của họ
      if (i >= 0) { const ch = tb.chairs[i]; g.position.set(ch.lx, 0, ch.lz); g.rotation.y = ch.ry; cf.root.add(g); ch.fig = { id: p.id, g: g }; }
      else { const k = (tb.extra = tb.extra || []).length, a = k * 0.9; g.children.forEach((o, j) => { if (j < 9 && o.position.y < 0.6) o.visible = false; }); g.position.set(tb.t.x + Math.cos(a) * 1.9, 0.0, tb.t.z + Math.sin(a) * 1.9); g.rotation.y = Math.atan2(tb.t.x - g.position.x, tb.t.z - g.position.z); cf.root.add(g); tb.extra.push({ id: p.id, g: g }); }
    });
  };

  // quạt trần quay, cá koi bơi
  function tick(t) {
    const cf = KDT.cafe; if (!cf) return;
    cf.fans.forEach((f, i) => { f.rotation.y = t * (2.2 + i * 0.3); });
    cf.koi.forEach((k) => { const a = t * k.sp * k.dir + k.ph; k.g.position.set(k.cx + Math.cos(a) * k.rx, 0.16 + Math.sin(t * 1.7 + k.ph) * 0.02, k.cz + Math.sin(a) * k.rz); k.g.rotation.y = Math.atan2(-Math.sin(a) * k.rx * k.dir, Math.cos(a) * k.rz * k.dir); });
  }
  function hook() {
    if (!window.KDN || KDN._cafe) return; KDN._cafe = true; const u = KDN.update;
    KDN.update = function (t, dt, cp) { const r = u.apply(this, arguments); try { const cf = KDT.cafe; if (cf && (!cp || Math.hypot(cp.x - cf.x, cp.z - cf.z) < 160)) tick(t); } catch (e) { if (!hook.err) { hook.err = e; console.error(e); } } return r; };
  }
  hook(); document.addEventListener("DOMContentLoaded", hook);
})();
