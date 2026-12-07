"use strict";
// ===== Sở thú của bé trong khu đô thị 3D =====
// Khu rừng trống phía nam đường vòng, dưới Tháp học tập (tâm (105, 8)). 10 bạn thú dựng bằng khối đơn giản (không tải mô hình ngoài),
// tự đi lại trong chuồng. Khi đi bộ tới trước chuồng: nghe giới thiệu tiếng Việt + tên tiếng Anh, cho ăn, nhận tem; trò "Đi tìm" và "Sổ tem".
// KHÔNG dùng số ngẫu nhiên chung (rnd) của kdt-the-gioi.js và đặt ngoài vùng nhà phố, nên 886 địa chỉ nhà không đổi.
// Chữ đọc nằm trong KDT.ZOO_DATA (giữa hai dấu JSON/END để tools/tao-giong-so-thu.py đọc được). Sửa chữ xong chạy TaoGiongSoThu.bat.
(function () {
  KDT.ZOO_DATA = /*JSON*/{
    "chao": "Chào các bé! Đây là sở thú của bé. Bé đi theo đường vòng để gặp voi, hươu cao cổ, sư tử và nhiều bạn thú khác nhé. Gặp bạn nào, bé bấm nút Nghe hoặc Cho ăn để nhận tem.",
    "tem": "Giỏi quá! Bé được thêm một con tem.",
    "du": "Hoan hô! Bé đã gặp đủ mười bạn thú. Bé giỏi lắm!",
    "dung": "Đúng rồi! Bé tìm thấy rồi!",
    "an": "Bạn ấy ăn ngon lắm. Cảm ơn bé!",
    "animals": [
      { "id": "voi", "emoji": "🐘", "ten": "Con voi", "eng": "Elephant", "food": "🍌", "foodTen": "chuối",
        "vi": "Đây là con voi. Voi là con vật to nhất sống trên cạn. Voi dùng cái vòi dài để uống nước, tắm và cầm thức ăn. Bé có thấy hai cái tai to như hai cái quạt không?",
        "en": "Elephant! This is an elephant. Can you say: elephant?" },
      { "id": "huou", "emoji": "🦒", "ten": "Hươu cao cổ", "eng": "Giraffe", "food": "🌿", "foodTen": "lá cây",
        "vi": "Đây là con hươu cao cổ. Hươu cao cổ là con vật cao nhất thế giới. Nhờ cái cổ thật dài, hươu ăn được lá non trên ngọn cây.",
        "en": "Giraffe! This is a giraffe. Can you say: giraffe?" },
      { "id": "ngua-van", "emoji": "🦓", "ten": "Ngựa vằn", "eng": "Zebra", "food": "🌾", "foodTen": "cỏ",
        "vi": "Đây là con ngựa vằn. Bộ lông có sọc đen trắng, và mỗi con ngựa vằn có bộ sọc không giống con nào. Ngựa vằn thích ăn cỏ.",
        "en": "Zebra! This is a zebra. Can you say: zebra?" },
      { "id": "su-tu", "emoji": "🦁", "ten": "Sư tử", "eng": "Lion", "food": "🍖", "foodTen": "thịt",
        "vi": "Đây là con sư tử. Sư tử bố có cái bờm to quanh cổ. Tiếng gầm của sư tử vang rất xa. Sư tử sống thành đàn và ngủ rất nhiều vào ban ngày.",
        "en": "Lion! This is a lion. Can you say: lion?" },
      { "id": "khi", "emoji": "🐒", "ten": "Con khỉ", "eng": "Monkey", "food": "🍌", "foodTen": "chuối",
        "vi": "Đây là con khỉ. Khỉ leo trèo rất giỏi, dùng cả tay, chân và cái đuôi dài. Khỉ thích ăn chuối và trái cây.",
        "en": "Monkey! This is a monkey. Can you say: monkey?" },
      { "id": "ho", "emoji": "🐯", "ten": "Con hổ", "eng": "Tiger", "food": "🍖", "foodTen": "thịt",
        "vi": "Đây là con hổ, còn gọi là con cọp. Hổ là loài mèo to nhất. Hổ có bộ lông vàng cam sọc đen và rất thích bơi dưới nước.",
        "en": "Tiger! This is a tiger. Can you say: tiger?" },
      { "id": "gau-truc", "emoji": "🐼", "ten": "Gấu trúc", "eng": "Panda", "food": "🎋", "foodTen": "tre",
        "vi": "Đây là con gấu trúc. Gấu trúc có lông trắng đen, quanh mắt đen như đeo kính. Gấu trúc ăn tre gần như cả ngày.",
        "en": "Panda! This is a panda. Can you say: panda?" },
      { "id": "chim-canh-cut", "emoji": "🐧", "ten": "Chim cánh cụt", "eng": "Penguin", "food": "🐟", "foodTen": "cá",
        "vi": "Đây là chim cánh cụt. Chim cánh cụt là chim nhưng không bay được. Bù lại, chúng bơi rất giỏi và đi lạch bạch rất đáng yêu.",
        "en": "Penguin! This is a penguin. Can you say: penguin?" },
      { "id": "hong-hac", "emoji": "🦩", "ten": "Hồng hạc", "eng": "Flamingo", "food": "🦐", "foodTen": "tôm nhỏ",
        "vi": "Đây là chim hồng hạc. Bộ lông màu hồng là nhờ thức ăn có tôm nhỏ. Hồng hạc hay đứng bằng một chân.",
        "en": "Flamingo! This is a flamingo. Can you say: flamingo?" },
      { "id": "tho", "emoji": "🐰", "ten": "Con thỏ", "eng": "Rabbit", "food": "🥕", "foodTen": "cà rốt",
        "vi": "Đây là con thỏ. Thỏ có đôi tai dài, nghe rất thính. Thỏ ăn cỏ và rau, thỉnh thoảng được thưởng một miếng cà rốt.",
        "en": "Rabbit! This is a rabbit. Can you say: rabbit?" }
    ]
  }/*END*/;

  const D = KDT.ZOO_DATA, ZC = [105, 8];
  const RING = { rx: 50, rz: 34, w: 5 }, HEDGE = { rx: 86, rz: 70 };
  // chuồng: a = góc trên đường vòng (độ; 0 = đông, 90 = nam), w = rộng dọc đường, d = sâu; hoặc đặt thẳng (x, z, r) cho chuồng phía trong
  const PENS = [
    { id: "voi", a: -50, w: 24, d: 22, hab: "savan", pool: [5, -3, 4.2, 3], n: [{ k: "voi" }, { k: "voi", s: 0.55 }] },
    { id: "huou", a: -10, w: 20, d: 22, hab: "savan", n: [{ k: "huou" }, { k: "huou", s: 0.85 }] },
    { id: "ngua-van", a: 30, w: 22, d: 20, hab: "co", n: [{ k: "ngua-van" }, { k: "ngua-van", s: 0.95 }, { k: "ngua-van", s: 0.7 }] },
    { id: "su-tu", a: 70, w: 22, d: 18, hab: "savan", tall: true, n: [{ k: "su-tu", male: true }, { k: "su-tu", s: 0.88 }] },
    { id: "khi", a: 110, w: 22, d: 16, hab: "co", tall: true, n: [{ k: "khi" }, { k: "khi", s: 0.9 }, { k: "khi", s: 0.8 }, { k: "khi", s: 0.7 }] },
    { id: "ho", a: 150, w: 22, d: 18, hab: "rung", tall: true, pool: [-4, -3, 3.6, 2.6], n: [{ k: "ho" }] },
    { id: "gau-truc", a: 190, w: 20, d: 16, hab: "tre", n: [{ k: "gau-truc" }, { k: "gau-truc", s: 0.8 }] },
    { id: "chim-canh-cut", a: 230, w: 20, d: 18, hab: "bang", pool: [3, -2, 5, 3.6], n: [0, 1, 2, 3, 4, 5].map((i) => ({ k: "chim-canh-cut", s: 0.85 + (i % 3) * 0.1 })) },
    { id: "hong-hac", x: -27, z: 4, r: Math.PI / 2, w: 22, d: 12, hab: "ao", low: true, pool: [0, -1, 8, 3.6], n: [0, 1, 2, 3, 4, 5, 6].map((i) => ({ k: "hong-hac", s: 0.9 + (i % 3) * 0.06 })) },
    { id: "tho", x: 27, z: 4, r: -Math.PI / 2, w: 20, d: 12, hab: "co", low: true, n: [0, 1, 2, 3, 4, 5].map((i) => ({ k: "tho", c: [0xffffff, 0xb08560, 0x9a9a9a][i % 3] })) }
  ];
  const HAB = { savan: 0xd8c07a, co: 0x86b85e, rung: 0x6f9a4c, tre: 0x7aa557, bang: 0xe6eef2, ao: 0x8cbf68 };

  // số giả ngẫu nhiên riêng của sở thú (không đụng rnd chung)
  let zs = 7;
  const zr = () => { zs = (zs * 16807) % 2147483647; return (zs - 1) / 2147483646; };
  const zrr = (a, b) => a + (b - a) * zr();

  KDT.buildZoo = function (c) {
    const T = c.T, PI = Math.PI, world = c.world, L = c.L;
    const root = new T.Group(); root.position.set(ZC[0], 0, ZC[1]); world.add(root);
    const toW = (x, z) => [ZC[0] + x, ZC[1] + z];
    const M4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0)), new T.Vector3(sx === undefined ? 1 : sx, sy === undefined ? (sx === undefined ? 1 : sx) : sy, sz === undefined ? (sx === undefined ? 1 : sx) : sz));
    const G = { box: new T.BoxGeometry(1, 1, 1), sph: new T.SphereGeometry(1, 12, 9), sphHi: new T.SphereGeometry(1, 18, 12), cyl: new T.CylinderGeometry(1, 1, 1, 8), cone: new T.ConeGeometry(1, 1, 8), ico: new T.IcosahedronGeometry(1, 0), ico1: new T.IcosahedronGeometry(1, 1), dod: new T.DodecahedronGeometry(1, 0) };

    // gộp nhiều khối thành một lưới tô màu theo đỉnh (ít lệnh vẽ); fn(x,y,z) tô màu theo vị trí tâm tam giác (sọc, đốm)
    function Mg() { this.p = []; this.n = []; this.c = []; }
    Mg.prototype.add = function (geo, m, col, fn) {
      const g = (geo.index ? geo.toNonIndexed() : geo.clone()); g.applyMatrix4(m);
      const P = g.attributes.position, N = g.attributes.normal, base = new T.Color(col), cc = new T.Color();
      for (let i = 0; i < P.count; i += 3) {
        let k = base;
        if (fn) { const x = (P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3, y = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3, z = (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3; const r = fn(x, y, z); if (r !== undefined && r !== null) { cc.set(r); k = cc; } }
        for (let j = 0; j < 3; j++) { this.p.push(P.getX(i + j), P.getY(i + j), P.getZ(i + j)); this.n.push(N.getX(i + j), N.getY(i + j), N.getZ(i + j)); this.c.push(k.r, k.g, k.b); }
      }
      g.dispose(); return this;
    };
    Mg.prototype.geo = function () { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(this.p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(this.n, 3)); g.setAttribute("color", new T.Float32BufferAttribute(this.c, 3)); g.computeBoundingSphere(); return g; };
    Mg.prototype.empty = function () { return !this.p.length; };
    const vmat = L(0xffffff, { vertexColors: true });                                  // đồ vật tĩnh (được kdt-dep vá ánh sáng)
    const amat = new T.MeshLambertMaterial({ color: 0xffffff, vertexColors: true });   // bạn thú
    const flatMat = c.lay(L(0xffffff, { vertexColors: true }), 3), pathMat = c.lay(L(0xffffff, { vertexColors: true }), 5);
    const props = new Mg(), flats = new Mg(), paths = new Mg();

    // ---------- đường đi ----------
    function ellipseStrip(mg, rx, rz, w, y, col, gaps) {
      const n = 120;
      for (let i = 0; i < n; i++) {
        const a0 = i / n * 2 * PI, a1 = (i + 1) / n * 2 * PI;
        if (gaps && gaps.some((g) => Math.abs(Math.atan2(Math.sin(a0 - g[0]), Math.cos(a0 - g[0]))) < g[1])) continue;
        const pt = (a, o) => { const nx = Math.cos(a) / rx, nz = Math.sin(a) / rz, l = Math.hypot(nx, nz); return [rx * Math.cos(a) + nx / l * o, rz * Math.sin(a) + nz / l * o]; };
        const p0 = pt(a0, -w / 2), p1 = pt(a0, w / 2), p2 = pt(a1, w / 2), p3 = pt(a1, -w / 2);
        const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute([p0[0], y, p0[1], p2[0], y, p2[1], p1[0], y, p1[1], p0[0], y, p0[1], p3[0], y, p3[1], p2[0], y, p2[1]], 3));
        g.computeVertexNormals(); mg.add(g, new T.Matrix4(), col); g.dispose();
      }
    }
    const disc = (mg, x, z, rx, rz, y, col, seg) => { const g = new T.CircleGeometry(1, seg || 32); g.rotateX(-PI / 2); mg.add(g, M4(x, y, z, 0, 0, 0, rx, 1, rz), col); g.dispose(); };
    const rect = (mg, x, z, w, d, ry, y, col) => { const g = new T.PlaneGeometry(1, 1); g.rotateX(-PI / 2); mg.add(g, M4(x, y, z, 0, ry, 0, w, 1, d), col); g.dispose(); };
    ellipseStrip(paths, RING.rx, RING.rz, RING.w, 0.1, 0xe3cf9f);
    ellipseStrip(paths, RING.rx, RING.rz, RING.w + 1.2, 0.095, 0xbfae86);
    rect(paths, 0, -HEDGE.rz + 9, 5, 34, 0, 0.1, 0xe3cf9f);                               // lối từ cổng vào đường vòng
    rect(paths, 0, -HEDGE.rz - 7, 6, 18, 0, 0.1, 0xe3cf9f);                               // lối ngoài cổng, nối lên đường vòng khu đô thị
    rect(paths, 0, -22, 4, 20, 0, 0.1, 0xe3cf9f); rect(paths, 0, 23, 4, 20, 0, 0.1, 0xe3cf9f);       // hai lối vào quảng trường giữa
    disc(paths, 0, 0, 14, 14, 0.11, 0xead9ae, 40); disc(paths, 0, 0, 13.3, 13.3, 0.115, 0xf2e6c4, 40);
    // quảng trường cổng (bên ngoài)
    rect(paths, 0, -HEDGE.rz - 3, 22, 8, 0, 0.1, 0xead9ae);

    // ---------- hàng rào cây bao quanh sở thú (chừa cổng phía bắc) ----------
    const hedgeSeg = [], gateGap = 0.06;
    { const n = 96; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 2 * PI; if (Math.abs(Math.atan2(Math.sin(a + PI / 2), Math.cos(a + PI / 2))) < gateGap) continue;
      const a0 = i / n * 2 * PI, a1 = (i + 1) / n * 2 * PI, p0 = [HEDGE.rx * Math.cos(a0), HEDGE.rz * Math.sin(a0)], p1 = [HEDGE.rx * Math.cos(a1), HEDGE.rz * Math.sin(a1)];
      const mx = (p0[0] + p1[0]) / 2, mz = (p0[1] + p1[1]) / 2, len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), ang = Math.atan2(-(p1[1] - p0[1]), p1[0] - p0[0]);
      props.add(G.box, M4(mx, 0.8, mz, 0, ang, 0, len + 0.4, 1.6, 1.4), i % 2 ? 0x4f8f3e : 0x579a44);
      hedgeSeg.push([mx, mz, ang, len / 2 + 0.2]); } }
    // ---------- cổng ----------
    const gz = -HEDGE.rz;
    [-4.6, 4.6].forEach((x) => { props.add(G.box, M4(x, 2.6, gz, 0, 0, 0, 1.4, 5.2, 1.4), 0xb5793f); props.add(G.cone, M4(x, 5.9, gz, 0, PI / 8, 0, 1.25, 1.4, 1.25), 0xe0533d); });
    props.add(G.box, M4(0, 5.0, gz, 0, 0, 0, 10.6, 0.5, 0.9), 0x8a5a2b);
    const banner = c.canvasTex(1024, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, w, 0); ["#ff7a59", "#ffc145", "#7ccf6b", "#4fb3e8", "#b083e6"].forEach((col, i) => gr.addColorStop(i / 4, col)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = "rgba(255,255,255,.92)"; g.fillRect(14, 14, w - 28, h - 28);
      g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 104px 'Times New Roman',serif"; g.fillStyle = "#2d5b2a"; g.fillText("SỞ THÚ CỦA BÉ", w / 2, h * 0.42);
      g.font = "italic 50px 'Times New Roman',serif"; g.fillStyle = "#c2552e"; g.fillText("Kids' Zoo · 🐘 🦒 🦁 🐼 🐧", w / 2, h * 0.79);
    }, [1, 1]);
    [[-0.06, PI], [0.06, 0]].forEach((q) => { const bn = new T.Mesh(new T.PlaneGeometry(9, 2.25), new T.MeshBasicMaterial({ map: banner })); bn.position.set(0, 6.4, gz + q[0] * 8); bn.rotation.y = q[1]; root.add(bn); });

    // ---------- quảng trường giữa: đài phun nước, quầy kem, bảng bản đồ, ghế ----------
    props.add(G.cyl, M4(0, 0.35, 0, 0, 0, 0, 3.6, 0.7, 3.6), 0xe9e3d3);
    disc(flats, 0, 0, 3.1, 3.1, 0.72, 0x5fc3e4, 28);
    props.add(G.cyl, M4(0, 1.3, 0, 0, 0, 0, 0.35, 1.8, 0.35), 0xe9e3d3); props.add(G.sph, M4(0, 2.3, 0, 0, 0, 0, 0.9, 0.35, 0.9), 0xe9e3d3);
    const jetMat = new T.MeshBasicMaterial({ color: 0xeafcff, transparent: true, opacity: 0.55, depthWrite: false });
    const jet = new T.Mesh(new T.ConeGeometry(0.4, 1, 8, 1, true), jetMat); jet.position.set(0, 3, 0); root.add(jet);
    // quầy kem
    const kx = 9, kz = -6;
    props.add(G.box, M4(kx, 1.0, kz, 0, -0.6, 0, 3, 2, 2), 0xffffff); props.add(G.box, M4(kx, 2.4, kz, 0, -0.6, 0, 3.6, 0.25, 2.6), 0xf46aa0);
    [-1, 1].forEach((s) => props.add(G.cyl, M4(kx + Math.cos(-0.6) * s * 1.5, 1.9, kz - Math.sin(-0.6) * s * 1.5, 0, 0, 0, 0.06, 1.2, 0.06), 0xdddddd));
    props.add(G.sph, M4(kx, 3.2, kz, 0, 0, 0, 0.5), 0xffd1e3); props.add(G.cone, M4(kx, 2.6, kz, PI, 0, 0, 0.35, 0.9, 0.35), 0xd9a066);
    // ghế băng quanh quảng trường
    for (let i = 0; i < 6; i++) { const a = PI / 6 + i * PI / 3; if (Math.abs(Math.sin(a)) > 0.95) continue; const x = Math.cos(a) * 11.2, z = Math.sin(a) * 11.2;
      props.add(G.box, M4(x, 0.45, z, 0, -a + PI / 2, 0, 2.2, 0.12, 0.6), 0xa86d3c); props.add(G.box, M4(x, 0.22, z, 0, -a + PI / 2, 0, 1.8, 0.44, 0.4), 0x6a6f74); }
    // bảng bản đồ sở thú (vẽ vị trí từng bạn thú)
    const mapTex = c.canvasTex(512, 384, (g, w, h) => {
      g.fillStyle = "#fffaf0"; g.fillRect(0, 0, w, h); g.strokeStyle = "#7a5230"; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
      g.fillStyle = "#2d5b2a"; g.font = "bold 34px 'Times New Roman',serif"; g.textAlign = "center"; g.fillText("Bản đồ sở thú", w / 2, 42);
      const sx = (x) => w / 2 + x * 2.4, sz = (z) => h / 2 + 22 + z * 2.4;
      g.strokeStyle = "#e0c58e"; g.lineWidth = 9; g.beginPath(); g.ellipse(sx(0), sz(0), RING.rx * 2.4, RING.rz * 2.4, 0, 0, 2 * PI); g.stroke();
      g.font = "34px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif"; g.textBaseline = "middle";
      PENS.forEach((p) => { const a = D.animals.find((q) => q.id === p.id), q = penPos(p); g.fillText(a.emoji, sx(q.c[0] * 0.92), sz(q.c[1] * 0.92)); });
      g.fillStyle = "#c2552e"; g.font = "bold 20px 'Times New Roman',serif"; g.fillText("★ Bé ở đây", sx(-14), sz(-12));
    }, [1, 1]);
    const mapB = new T.Mesh(new T.PlaneGeometry(2.6, 1.95), new T.MeshBasicMaterial({ map: mapTex })); mapB.position.set(-9, 1.9, -6.2); mapB.rotation.y = 0.85; root.add(mapB);
    props.add(G.box, M4(-9 - Math.sin(0.85) * 0.06, 1.2, -6.2 - Math.cos(0.85) * 0.06, 0, 0.85, 0, 2.9, 2.6, 0.08), 0x7a5230);

    // ---------- cây trong sở thú (tránh chuồng) ----------
    const inPen = (x, z, m) => PENS.some((p) => { const q = penPos(p), dx = x - q.c[0], dz = z - q.c[1], lx = dx * Math.cos(q.r) - dz * Math.sin(q.r), lz = dx * Math.sin(q.r) + dz * Math.cos(q.r); return Math.abs(lx) < p.w / 2 + m && Math.abs(lz) < p.d / 2 + m; });
    const tree = (x, z, s, col) => { props.add(G.cyl, M4(x, 1.5 * s, z, 0, 0, 0, 0.22 * s, 3 * s, 0.22 * s), 0x6b4a2f); props.add(G.ico1, M4(x, 4.1 * s, z, 0, zr() * 6, 0, 2.0 * s, 1.8 * s, 2.0 * s), col || 0x5aa84a); };
    for (let i = 0; i < 70; i++) {               // giữa hàng rào và các chuồng
      const a = zr() * 2 * PI; if (Math.abs(Math.atan2(Math.sin(a + PI / 2), Math.cos(a + PI / 2))) < 0.2) continue;
      const k = zrr(0.9, 0.97), x = HEDGE.rx * k * Math.cos(a), z = HEDGE.rz * k * Math.sin(a); if (inPen(x, z, 2.5)) continue; tree(x, z, zrr(0.8, 1.25), zr() < 0.5 ? 0x4f9a42 : 0x62ad4c);
    }
    [[-12, -26], [12, -26], [-12, 27], [12, 27], [-28, -18], [28, -18]].forEach((p) => tree(p[0], p[1], 0.9));

    // ---------- trang trí (2026-11-20): luống hoa, đèn, cờ dây, sân chơi, picnic, ao sen, cây cảnh tạo hình thú, bóng bay ----------
    const wr = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    const deco = { swings: [], ducks: [], spr: [] }, bloom = [], flags = new Mg(), lampHeads = [];
    const FCOL = [0xff5f7e, 0xffc93c, 0xff8c42, 0xfafafa, 0xc77dff, 0xff4d6d, 0xffe066, 0x7fc8f8];
    const ringPt = (a, o) => { const nx = Math.cos(a) / RING.rx, nz = Math.sin(a) / RING.rz, l = Math.hypot(nx, nz); return [RING.rx * Math.cos(a) + nx / l * o, RING.rz * Math.sin(a) + nz / l * o]; };
    const speed = (a) => Math.hypot(RING.rx * Math.sin(a), RING.rz * Math.cos(a));
    const penGaps = PENS.filter((p) => p.a !== undefined).map((p) => { const a = p.a * PI / 180; return [a, (p.w / 2 + 1.5) / speed(a)]; });
    const inGap = (a, list) => list.some((g) => Math.abs(wr(a - g[0])) < g[1]);
    const gapsIn = [[-PI / 2, 0.11], [PI / 2, 0.11]], gapsOut = [[-PI / 2, 0.14]].concat(penGaps);
    const NSEG = 120;
    for (let i = 0; i < NSEG; i++) {
      const a = (i + 0.5) / NSEG * 2 * PI, len = speed(a) * 2 * PI / NSEG, ang = Math.atan2(-(RING.rz * Math.cos(a)), -RING.rx * Math.sin(a));
      [-1, 1].forEach((side) => {
        if (inGap(a, side < 0 ? gapsIn : gapsOut)) return;
        const p = ringPt(a, side * (RING.w / 2 + 1.35)), ca = Math.cos(ang), sa = Math.sin(ang);
        props.add(G.box, M4(p[0], 0.11, p[1], 0, ang, 0, len * 0.94, 0.22, 1.25), 0x6e4c33);
        props.add(G.sph, M4(p[0], 0.25, p[1], 0, ang, 0, len * 0.5, 0.22, 0.52), i % 3 ? 0x4f9a3e : 0x5aa648);
        const main = FCOL[(i * 3 + (side > 0 ? 4 : 0)) % FCOL.length];
        for (let k = 0; k < 5; k++) { const t = zrr(-len * 0.42, len * 0.42), q = zrr(-0.42, 0.42);
          bloom.push([p[0] + ca * t + sa * q, zrr(0.38, 0.55), p[1] - sa * t + ca * q, zrr(0.12, 0.19), k < 4 ? main : FCOL[(i + k) % FCOL.length]]); }
        if (side < 0 && i % 8 === 4) { const lp = ringPt(a, -(RING.w / 2 + 2.6)); lamp(lp[0], lp[1]); }
        if (side < 0 && i % 8 === 0 && i % 16 !== 0) { const bp = ringPt(a, -(RING.w / 2 + 2.9)); bench(bp[0], bp[1], ang + PI); }
      });
    }
    hedgeSeg.forEach((s, i) => { if (i % 2) return; [-0.5, 0.5].forEach((o) => bloom.push([s[0] + Math.cos(s[2]) * o * s[3], 1.68, s[1] - Math.sin(s[2]) * o * s[3], 0.16, i % 4 ? 0xff7aa2 : 0xfff3f8])); });
    function lamp(x, z, h) {
      h = h || 3.4; props.add(G.cyl, M4(x, h / 2, z, 0, 0, 0, 0.08, h, 0.08), 0x2f4a3a); props.add(G.cyl, M4(x, 0.18, z, 0, 0, 0, 0.2, 0.36, 0.2), 0x2f4a3a);
      props.add(G.cone, M4(x, h + 0.55, z, 0, PI / 8, 0, 0.32, 0.3, 0.32), 0x2f4a3a); props.add(G.box, M4(x, h - 0.02, z, 0, 0, 0, 0.36, 0.06, 0.36), 0x2f4a3a);
      lampHeads.push([x, h + 0.2, z]); const w = toW(x, z); c.obb(w[0], w[1], 0, 0.25, 0.25, "so-thu");
    }
    function bench(x, z, ry) {
      props.add(G.box, M4(x, 0.45, z, 0, ry, 0, 1.8, 0.1, 0.5), 0xa86d3c); props.add(G.box, M4(x - Math.sin(ry) * 0.24, 0.75, z - Math.cos(ry) * 0.24, 0.15, ry, 0, 1.8, 0.45, 0.07), 0xa86d3c);
      [-0.75, 0.75].forEach((o) => props.add(G.box, M4(x + Math.cos(ry) * o, 0.22, z - Math.sin(ry) * o, 0, ry, 0, 0.08, 0.44, 0.46), 0x3a3f44));
    }
    // cờ dây: tam giác nhiều màu treo võng giữa hai điểm
    const triG = new T.BufferGeometry(); triG.setAttribute("position", new T.Float32BufferAttribute([-0.2, 0, 0, 0.2, 0, 0, 0, -0.4, 0], 3)); triG.computeVertexNormals();
    function bunting(x0, y0, z0, x1, y1, z1, sag) {
      const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(len / 0.62)), ang = Math.atan2(-(z1 - z0), x1 - x0);
      let px = x0, py = y0, pz = z0;
      for (let i = 1; i <= n; i++) { const k = i / n, x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k, y = y0 + (y1 - y0) * k - sag * 4 * k * (1 - k);
        props.add(G.box, M4((px + x) / 2, (py + y) / 2, (pz + z) / 2, 0, ang, Math.atan2(y - py, Math.hypot(x - px, z - pz)), Math.hypot(x - px, z - pz, y - py), 0.025, 0.025), 0xf4efe2);
        if (i < n) flags.add(triG, M4(x, y - 0.02, z, 0, ang, 0, 1, 1, 1), FCOL[i % FCOL.length]);
        px = x; py = y; pz = z; }
    }
    // quảng trường: 4 đèn + cờ dây vòng quanh
    const pl = [PI / 4, 3 * PI / 4, 5 * PI / 4, 7 * PI / 4].map((a) => [Math.cos(a) * 13.6, Math.sin(a) * 13.6]);
    pl.forEach((p) => lamp(p[0], p[1], 3.6));
    pl.forEach((p, i) => { const q = pl[(i + 1) % 4]; bunting(p[0], 3.5, p[1], q[0], 3.5, q[1], 0.9); });
    [[-4.6, 4.6]].forEach(() => bunting(-4.6, 4.7, gz - 0.75, 4.6, 4.7, gz - 0.75, 0.7));
    // bóng bay hai bên cổng
    [[-6.6, gz - 1.6], [6.6, gz - 1.6]].forEach((b, bi) => { for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI, x = b[0] + Math.cos(a) * 0.45, z = b[1] + Math.sin(a) * 0.45, y = 3.6 + (i % 3) * 0.45;
      props.add(G.cyl, M4((b[0] + x) / 2, y / 2 + 0.3, (b[1] + z) / 2, 0, 0, 0, 0.012, y - 0.6, 0.012), 0xeeeeee); props.add(G.sphHi, M4(x, y + 0.35, z, 0, 0, 0, 0.36, 0.44, 0.36), FCOL[(i + bi * 3) % FCOL.length]); }
      props.add(G.cyl, M4(b[0], 0.35, b[1], 0, 0, 0, 0.5, 0.7, 0.5), 0xd9c7a3); props.add(G.sph, M4(b[0], 0.75, b[1], 0, 0, 0, 0.55, 0.35, 0.55), 0x4f9a3e);
      for (let k = 0; k < 8; k++) bloom.push([b[0] + zrr(-0.4, 0.4), 0.95, b[1] + zrr(-0.4, 0.4), 0.14, FCOL[k % FCOL.length]]); });

    // sân chơi (đông bắc, trong vòng): cầu trượt, xích đu, thú nhún, hố cát
    { const X = 19, Zp = -19; disc(flats, X, Zp, 6, 5, 0.09, 0xf2a65a, 30); disc(flats, X, Zp, 5.6, 4.6, 0.095, 0xf6bd7c, 30);
      const sx = X - 2.5, sz = Zp - 1.5;
      [[-0.75, -0.75], [0.75, -0.75], [-0.75, 0.75], [0.75, 0.75]].forEach((o) => props.add(G.cyl, M4(sx + o[0], 1.5, sz + o[1], 0, 0, 0, 0.07, 3.0, 0.07), 0xe0533d));
      props.add(G.box, M4(sx, 1.8, sz, 0, 0, 0, 1.7, 0.14, 1.7), 0xffc145); props.add(G.cone, M4(sx, 3.45, sz, 0, PI / 4, 0, 1.4, 0.9, 1.4), 0x4fb3e8);
      for (let r = 0; r < 5; r++) props.add(G.box, M4(sx - 0.98, 0.3 + r * 0.36, sz, 0, 0, 0, 0.3, 0.05, 0.9), 0xdddddd);
      [-0.45, 0.45].forEach((o) => props.add(G.box, M4(sx - 1.1, 0.95, sz + o, 0, 0, -0.18, 0.06, 2.0, 0.06), 0xdddddd));
      props.add(G.box, M4(sx + 2.05, 0.98, sz, 0, 0, -0.55, 3.0, 0.08, 0.85), 0x7ccf6b);
      [-0.44, 0.44].forEach((o) => props.add(G.box, M4(sx + 2.05, 1.12, sz + o, 0, 0, -0.55, 3.0, 0.2, 0.05), 0x5cb84e));
      { const w = toW(sx + 0.8, sz); c.obb(w[0], w[1], 0, 2.3, 1.0, "so-thu"); }
      // xích đu: khung chữ A + 2 ghế lắc nhẹ
      const wx = X + 2.5, wz = Zp + 2.2;
      props.add(G.cyl, M4(wx, 2.6, wz, 0, 0, PI / 2, 0.07, 4.2, 0.07), 0x4fb3e8);
      [-2.1, 2.1].forEach((o) => [-0.5, 0.5].forEach((q) => props.add(G.cyl, M4(wx + o, 1.3, wz + q * 0.9, q * 0.36, 0, 0, 0.06, 2.75, 0.06), 0x4fb3e8)));
      [-0.9, 0.9].forEach((o, k) => { const pv = new T.Group(); pv.position.set(wx + o, 2.55, wz); root.add(pv);
        const s = new Mg(); s.add(G.cyl, M4(-0.28, -0.85, 0, 0, 0, 0, 0.012, 1.7, 0.012), 0x999999).add(G.cyl, M4(0.28, -0.85, 0, 0, 0, 0, 0.012, 1.7, 0.012), 0x999999).add(G.box, M4(0, -1.72, 0, 0, 0, 0, 0.7, 0.06, 0.32), k ? 0xff7a59 : 0xb083e6);
        pv.add(new T.Mesh(s.geo(), amat)); deco.swings.push({ g: pv, ph: k * 1.7 }); });
      { const w = toW(wx, wz); c.obb(w[0], w[1], 0, 2.2, 0.6, "so-thu"); }
      // thú nhún lò xo
      [[X + 3.6, Zp - 3.2, 0xffd23f], [X + 1.4, Zp - 3.8, 0x7fc8f8]].forEach((r, k) => { props.add(G.cyl, M4(r[0], 0.3, r[1], 0, 0, 0, 0.1, 0.6, 0.1), 0x777777);
        props.add(G.sph, M4(r[0], 0.8, r[1], 0, 0.4, 0, 0.42, 0.3, 0.26), r[2]); props.add(G.sph, M4(r[0] + 0.32, 1.12, r[1] + 0.12, 0, 0, 0, 0.2, 0.2, 0.2), r[2]); props.add(G.cone, M4(r[0] + 0.52, 1.1, r[1] + 0.2, 0, 0, -PI / 2, 0.07, 0.18, 0.05), 0xff8c42); });
      // hố cát
      props.add(G.box, M4(X + 4.2, 0.14, Zp + 0.2, 0, 0, 0, 2.4, 0.28, 2.4), 0xb07a45); rect(flats, X + 4.2, Zp + 0.2, 2.1, 2.1, 0, 0.29, 0xf3dfa2);
    }
    // khu picnic (tây bắc): bàn gỗ + dù sọc
    [[-16, -16.5], [-21.5, -20.5], [-22.5, -14]].forEach((p, i) => { const ry = i * 0.7;
      props.add(G.box, M4(p[0], 0.76, p[1], 0, ry, 0, 1.9, 0.08, 0.95), 0xb5793f);
      [-0.8, 0.8].forEach((o) => props.add(G.box, M4(p[0] + Math.sin(ry) * o, 0.45, p[1] + Math.cos(ry) * o, 0, ry, 0, 1.9, 0.07, 0.35), 0x9b6a3c));
      [-0.75, 0.75].forEach((o) => props.add(G.box, M4(p[0] + Math.cos(ry) * o, 0.38, p[1] - Math.sin(ry) * o, 0, ry, 0, 0.08, 0.76, 1.9), 0x7a5230));
      props.add(G.cyl, M4(p[0], 1.4, p[1], 0, 0, 0, 0.04, 2.8, 0.04), 0xeeeeee);
      const cols = [[0xff5f7e, 0xffffff], [0x4fb3e8, 0xffffff], [0x7ccf6b, 0xfff3b0]][i];
      props.add(G.cone, M4(p[0], 2.75, p[1], 0, ry, 0, 1.6, 0.7, 1.6), cols[0], (x, y, z) => (Math.floor((Math.atan2(z - p[1], x - p[0]) + PI) / (PI / 4)) % 2 ? cols[0] : cols[1]));
      const w = toW(p[0], p[1]); c.obb(w[0], w[1], ry, 1.0, 1.0, "so-thu"); });
    // ao sen (tây nam) + sàn gỗ ngắm vịt
    { const X = -17, Zp = 21; disc(flats, X, Zp, 6.6, 4.6, 0.085, 0xcfc6b0, 34); disc(flats, X, Zp, 6.0, 4.0, 0.1, 0x4aa6c9, 34);
      for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; props.add(G.dod, M4(X + Math.cos(a) * 6.3, 0.2, Zp + Math.sin(a) * 4.3, zr(), zr() * 6, 0, 0.45, 0.3, 0.4), i % 3 ? 0xa39e94 : 0x8e8a82); }
      [[-3, -1, 0.6], [-1.6, 1.4, 0.5], [2.2, -1.6, 0.55], [3.4, 1, 0.45], [0.4, 2.2, 0.5], [-3.6, 1.6, 0.4]].forEach((l) => { disc(flats, X + l[0], Zp + l[1], l[2], l[2], 0.12, 0x5aa648, 12); props.add(G.sph, M4(X + l[0] + 0.1, 0.24, Zp + l[1], 0, 0, 0, 0.13, 0.13, 0.13), 0xffffff); props.add(G.cone, M4(X + l[0] + 0.1, 0.3, Zp + l[1], 0, 0, 0, 0.2, 0.22, 0.2), 0xff8fb1); });
      props.add(G.box, M4(X, 0.22, Zp - 4.6, 0, 0, 0, 3.4, 0.14, 1.8), 0xa2703f);
      [-1.6, 1.6].forEach((o) => { props.add(G.box, M4(X + o, 0.65, Zp - 3.8, 0, 0, 0, 0.08, 0.9, 0.08), 0x7a5230); }); props.add(G.box, M4(X, 1.08, Zp - 3.8, 0, 0, 0, 3.3, 0.07, 0.07), 0x7a5230);
      { const w = toW(X, Zp + 0.4); c.obb(w[0], w[1], 0, 5.4, 3.4, "so-thu"); }
      for (let k = 0; k < 4; k++) { const d = new Mg(), col = k === 3 ? 0xffd23f : 0xffffff;
        d.add(G.sph, M4(0, 0.16, 0, 0, 0, 0, 0.22, 0.15, 0.3), col).add(G.sph, M4(0, 0.36, 0.2, 0, 0, 0, 0.11, 0.11, 0.11), k === 3 ? col : 0x2f7d4a).add(G.cone, M4(0, 0.34, 0.33, PI / 2, 0, 0, 0.05, 0.12, 0.03), 0xf09a2a).add(G.cone, M4(0, 0.22, -0.3, -PI / 2.6, 0, 0, 0.09, 0.16, 0.06), col);
        const g = new T.Mesh(d.geo(), amat); root.add(g); deco.ducks.push({ g: g, cx: X, cz: Zp + 0.4, rx: 3.6 - (k % 2) * 1.2, rz: 2.2 - (k % 2) * 0.7, ph: k * 1.6, sp: 0.22 + k * 0.03, dir: k % 2 ? -1 : 1 }); }
    }
    // vườn cây cảnh tạo hình voi + hươu (đông nam) và luống hoa trái tim
    { const X = 19, Zp = 21, H = 0x3f8f3a, H2 = 0x4a9a42;
      disc(flats, X, Zp, 6.4, 4.8, 0.09, 0x9bd07a, 30);
      const tp = (geo, x, y, z, sx, sy, sz, rx, rz, col) => props.add(geo, M4(X + x, y, Zp + z, rx || 0, 0, rz || 0, sx, sy, sz), col || H);
      // voi
      tp(G.sph, -2.4, 1.6, 0, 1.2, 1.0, 0.9); tp(G.sph, -1.0, 2.1, 0, 0.7, 0.7, 0.7, 0, 0, H2); tp(G.cyl, -0.35, 1.3, 0, 0.18, 1.3, 0.18, 0, 0.35, H2);
      [[-3.2, -0.4], [-3.2, 0.4], [-1.7, -0.4], [-1.7, 0.4]].forEach((l) => tp(G.cyl, l[0], 0.45, l[1], 0.24, 0.9, 0.24)); [-0.55, 0.55].forEach((o) => tp(G.sph, -1.15, 2.2, o, 0.15, 0.55, 0.45, 0, 0, H2));
      // hươu
      tp(G.sph, 2.4, 2.0, -0.6, 0.75, 0.6, 0.45); tp(G.cyl, 2.95, 3.1, -0.6, 0.16, 2.0, 0.16, 0, -0.35, H2); tp(G.sph, 3.4, 4.1, -0.6, 0.35, 0.26, 0.24, 0, 0, H2);
      [[1.9, -0.85], [1.9, -0.35], [2.9, -0.85], [2.9, -0.35]].forEach((l) => tp(G.cyl, l[0], 0.75, l[1], 0.1, 1.5, 0.1));
      [[-2.3, 0], [2.4, -0.6]].forEach((b) => { props.add(G.cyl, M4(X + b[0], 0.15, Zp + b[1], 0, 0, 0, 1.6, 0.3, 1.2), 0xd9c7a3); const w = toW(X + b[0], Zp + b[1]); c.obb(w[0], w[1], 0, 1.6, 1.1, "so-thu"); });
      for (let i = 0; i < 70; i++) { const t = i / 70 * 2 * PI, hx = 16 * Math.pow(Math.sin(t), 3), hz = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        bloom.push([X + hx * 0.11, 0.3, Zp + 3.2 - hz * 0.11, 0.17, i % 2 ? 0xff4d6d : 0xff8fb1]); }
      bench(X - 4.6, Zp + 3.4, -0.6); bench(X + 4.4, Zp + 3.2, 0.6);
    }
    // hoa: một InstancedMesh; đầu đèn: một InstancedMesh phát sáng ban đêm (theo KDT.glowMats)
    { const im = new T.InstancedMesh(G.ico, new T.MeshLambertMaterial({ color: 0xffffff }), bloom.length), d = new T.Object3D(), col = new T.Color();
      bloom.forEach((b, i) => { d.position.set(b[0], b[1], b[2]); d.rotation.set(zr() * 3, zr() * 3, 0); d.scale.setScalar(b[3]); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, col.set(b[4])); });
      root.add(im); deco.bloomN = bloom.length; }
    { const lm = new T.MeshLambertMaterial({ color: 0xfff0c8, emissive: 0xffc766, emissiveIntensity: 0 }); KDT.glowMats.push(lm);
      const im = new T.InstancedMesh(G.sph, lm, lampHeads.length), d = new T.Object3D();
      lampHeads.forEach((h, i) => { d.position.set(h[0], h[1], h[2]); d.scale.set(0.22, 0.3, 0.22); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); root.add(im); deco.lamps = lampHeads.length; }
    if (!flags.empty()) { const m = new T.Mesh(flags.geo(), L(0xffffff, { vertexColors: true, side: T.DoubleSide })); root.add(m); }

    // ---------- chuồng ----------
    const fenceI = [], hearts = [], pens = [];
    function penPos(p) {
      if (p.x !== undefined) return { c: [p.x, p.z], r: p.r, vp: [p.x + Math.sin(p.r) * (p.d / 2 + 2.6), p.z + Math.cos(p.r) * (p.d / 2 + 2.6)] };
      const a = p.a * PI / 180, ex = RING.rx * Math.cos(a), ez = RING.rz * Math.sin(a), nx0 = Math.cos(a) / RING.rx, nz0 = Math.sin(a) / RING.rz, l = Math.hypot(nx0, nz0), nx = nx0 / l, nz = nz0 / l;
      const off = RING.w / 2 + 3 + p.d / 2;
      return { c: [ex + nx * off, ez + nz * off], r: Math.atan2(-nx, -nz), vp: [ex + nx * 1.4, ez + nz * 1.4] };
    }
    const fence = (x0, z0, x1, z1, h, col, step) => {        // một cạnh hàng rào: cột + 2-3 thanh ngang (toạ độ cục bộ của chuồng)
      const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / (step || 2))), ang = Math.atan2(-(z1 - z0), x1 - x0);
      for (let i = 0; i <= n; i++) fenceI.push({ x: x0 + (x1 - x0) * i / n, z: z0 + (z1 - z0) * i / n, y: h / 2, sx: 0.16, sy: h, sz: 0.16, ry: 0, col: col });
      const rails = h > 1.6 ? [0.35, 0.95, 1.55, h - 0.1] : [0.35, h - 0.12];
      rails.forEach((y) => fenceI.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, y: y, sx: len, sy: 0.09, sz: 0.07, ry: ang, col: col }));
    };
    PENS.forEach((p, pi) => {
      const pp = penPos(p), a = D.animals.find((q) => q.id === p.id), g = new T.Group(); g.position.set(pp.c[0], 0, pp.c[1]); g.rotation.y = pp.r; root.add(g);
      const hx = p.w / 2, hz = p.d / 2, cs = Math.cos(pp.r), sn = Math.sin(pp.r);
      const L2Z = (lx, lz) => [pp.c[0] + lx * cs + lz * sn, pp.c[1] - lx * sn + lz * cs];      // cục bộ chuồng -> cục bộ sở thú
      // nền
      { const pg = new T.PlaneGeometry(p.w, p.d); pg.rotateX(-PI / 2); const m = new T.Matrix4().makeRotationY(pp.r).setPosition(pp.c[0], 0.06, pp.c[1]); flats.add(pg, m, HAB[p.hab]); pg.dispose(); }
      if (p.pool) { const q = L2Z(p.pool[0], p.pool[1]); const pg = new T.CircleGeometry(1, 28); pg.rotateX(-PI / 2); const m = new T.Matrix4().compose(new T.Vector3(q[0], 0.08, q[1]), new T.Quaternion().setFromEuler(new T.Euler(0, pp.r, 0)), new T.Vector3(p.pool[2], 1, p.pool[3])); flats.add(pg, m, p.hab === "bang" ? 0x3f9fd6 : 0x4aa6c9); pg.dispose();
        const rm = new T.Matrix4().compose(new T.Vector3(q[0], 0.075, q[1]), new T.Quaternion().setFromEuler(new T.Euler(0, pp.r, 0)), new T.Vector3(p.pool[2] + 0.6, 1, p.pool[3] + 0.6)); const pg2 = new T.CircleGeometry(1, 28); pg2.rotateX(-PI / 2); flats.add(pg2, rm, 0xcfc6b0); pg2.dispose(); }
      // hàng rào: mặt trước (phía đường) thấp hơn để bé nhìn rõ; chuồng thú dữ có vách cao
      const fh = p.low ? 0.75 : p.tall ? 2.6 : 1.25, fcol = p.tall ? 0x4d5a52 : 0x9b6a3c;
      const Lc = (lx, lz) => L2Z(lx, lz);
      const edges = [[-hx, -hz, hx, -hz], [hx, -hz, hx, hz], [-hx, hz, -hx, -hz]];
      edges.forEach((e) => { const s = Lc(e[0], e[1]), t = Lc(e[2], e[3]); fence(s[0], s[1], t[0], t[1], fh, fcol); });
      { const s = Lc(hx, hz), t = Lc(-hx, hz); if (p.tall) { fence(s[0], s[1], t[0], t[1], 1.0, 0x4d5a52, 2.4);   // mặt trước: lan can thấp + kính cao
          const gl = new T.Mesh(new T.PlaneGeometry(p.w, 1.6), new T.MeshBasicMaterial({ color: 0xbfe6f2, transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false })); gl.position.set(0, 1.85, hz); g.add(gl); }
        else fence(s[0], s[1], t[0], t[1], p.low ? 0.75 : 1.0, 0xb07a45, 1.6); }
      // đồ trong chuồng
      const pr = (geo, lx, ly, lz, rx, ry, rz, sx, sy, sz, col) => { const q = L2Z(lx, lz); props.add(geo, M4(q[0], ly, q[1], rx, (ry || 0) + pp.r, rz, sx, sy, sz), col); };
      const rock = (lx, lz, s, col) => pr(G.dod, lx, s * 0.55, lz, zr(), zr() * 6, 0, s * 1.3, s, s * 1.1, col || 0x9a958c);
      if (p.hab === "savan") { rock(-hx + 3, -hz + 3, 1.4); rock(-hx + 5, -hz + 2.2, 0.9); const q = L2Z(hx - 4, -hz + 4); props.add(G.cyl, M4(q[0], 1.9, q[1], 0, 0, 0, 0.3, 3.8, 0.3), 0x7a5a3a); props.add(G.sph, M4(q[0], 4.1, q[1], 0, 0, 0, 3, 0.7, 3), 0x6c9a3e); }
      if (p.id === "huou") { [[-5, -6], [5, -5]].forEach((t) => { const q = L2Z(t[0], t[1]); props.add(G.cyl, M4(q[0], 2.8, q[1], 0, 0, 0, 0.3, 5.6, 0.3), 0x7a5a3a); props.add(G.sph, M4(q[0], 6.1, q[1], 0, 0, 0, 2.6, 0.9, 2.6), 0x5f9b3a); }); }
      if (p.id === "su-tu") { rock(0, -hz + 3.5, 2.2, 0xb59a6a); rock(3, -hz + 2.5, 1.4, 0xa48a5c); }
      if (p.hab === "rung") { rock(5, -hz + 3, 1.6); [[-hx + 2, -hz + 2], [hx - 2, -hz + 2.5], [hx - 3, 1]].forEach((t) => { const q = L2Z(t[0], t[1]); tree(q[0], q[1], 0.9, 0x3f8c3a); }); }
      if (p.hab === "tre") { for (let i = 0; i < 26; i++) { const lx = zrr(-hx + 1, hx - 1), lz = zrr(-hz + 1, -hz + 5); const h = zrr(4, 7); pr(G.cyl, lx, h / 2, lz, zrr(-0.08, 0.08), 0, zrr(-0.08, 0.08), 0.07, h, 0.07, 0x8bb34a); pr(G.ico, lx, h, lz, 0, zr() * 6, 0, 0.7, 0.9, 0.7, 0x5f9e3c); } pr(G.box, 4, 0.5, 2, 0, 0.3, 0, 2.2, 1, 1.4, 0x8a6b4a); }
      if (p.hab === "bang") { rock(-hx + 3, -hz + 3, 1.6, 0xf3f7fa); rock(-hx + 6, -hz + 2, 1.0, 0xdfe9ef); rock(-5, 3, 0.8, 0xeef4f7); }
      if (p.id === "voi") { rock(-hx + 3.5, -hz + 3.5, 1.8); }
      let plats = null;
      if (p.id === "khi") {        // giàn leo: cột, sàn, dây
        plats = [[-5, -3, 2.6], [1, -4, 3.4], [6, -2, 2.2]];
        plats.forEach((q) => { [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]].forEach((o) => pr(G.cyl, q[0] + o[0], q[2] / 2, q[1] + o[1], 0, 0, 0, 0.09, q[2], 0.09, 0x7a5a3a)); pr(G.box, q[0], q[2], q[1], 0, 0, 0, 2.2, 0.16, 2.2, 0x9b6a3c); });
        for (let i = 0; i < 2; i++) { const a0 = plats[i], b0 = plats[i + 1]; const mx = (a0[0] + b0[0]) / 2, mz = (a0[1] + b0[1]) / 2, len = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]); pr(G.box, mx, (a0[2] + b0[2]) / 2 - 0.3, mz, 0, Math.atan2(-(b0[1] - a0[1]), b0[0] - a0[0]), 0, len, 0.05, 0.05, 0xc7a46a); }
        const t = L2Z(-hx + 2.5, hz - 3); tree(t[0], t[1], 0.8);
      }
      if (p.id === "tho") { for (let i = 0; i < 3; i++) pr(G.sph, -6 + i * 6, 0.2, -3, 0, 0, 0, 0.9, 0.45, 0.7, 0x7d9a4a); pr(G.box, 0, 0.45, -4, 0, 0, 0, 2.2, 0.9, 1.6, 0xd9b27a); pr(G.cone, 0, 1.2, -4, 0, PI / 4, 0, 1.8, 0.7, 1.4, 0xc0533a); }
      if (p.id === "hong-hac") { for (let i = 0; i < 10; i++) pr(G.cyl, zrr(-hx + 1, hx - 1), 0.5, zrr(-hz + 0.8, -hz + 2), 0, 0, 0, 0.04, 1, 0.04, 0x6f8f3a); }
      // bảng tên chuồng (đặt lệch sang một bên để không che tầm nhìn)
      const st = c.canvasTex(512, 320, (gg, w, h) => {
        gg.fillStyle = "#fffaf0"; gg.fillRect(0, 0, w, h); gg.fillStyle = ["#f6b04a", "#7cc36a", "#58b2e3", "#ef7b6a", "#b48be3"][pi % 5]; gg.fillRect(0, 0, w, 20); gg.fillRect(0, h - 20, w, 20);
        gg.textAlign = "center"; gg.textBaseline = "middle"; gg.font = "150px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif"; gg.fillText(a.emoji, 120, h / 2 + 8);
        gg.textAlign = "left"; gg.fillStyle = "#24442a"; let s = 62; gg.font = "bold " + s + "px 'Times New Roman',serif"; while (gg.measureText(a.ten).width > w - 240 && s > 30) { s -= 2; gg.font = "bold " + s + "px 'Times New Roman',serif"; }
        gg.fillText(a.ten, 225, h / 2 - 34); gg.font = "italic 52px 'Times New Roman',serif"; gg.fillStyle = "#c2552e"; gg.fillText(a.eng, 225, h / 2 + 46);
      }, [1, 1]);
      const sx = -hx + 2.2, sgn = new T.Mesh(new T.PlaneGeometry(2.4, 1.5), new T.MeshBasicMaterial({ map: st })); sgn.position.set(sx, 1.55, hz + 0.9); g.add(sgn);
      { const q1 = L2Z(sx - 1.05, hz + 0.86), q2 = L2Z(sx + 1.05, hz + 0.86); props.add(G.box, M4(q1[0], 0.6, q1[1], 0, pp.r, 0, 0.12, 1.2, 0.12), 0x7a5230); props.add(G.box, M4(q2[0], 0.6, q2[1], 0, pp.r, 0, 0.12, 1.2, 0.12), 0x7a5230); const q3 = L2Z(sx, hz + 0.86); props.add(G.box, M4(q3[0], 1.55, q3[1], 0, pp.r, 0, 2.55, 1.62, 0.05), 0x7a5230); }
      // bạn thú
      const list = p.n.map((o, k) => { const an = makeAnimal(o); const mg = ({ voi: 3.2, huou: 2.2, "ngua-van": 1.7, "su-tu": 1.6, ho: 1.6, "gau-truc": 1.4 }[o.k] || 1.0) * (o.s || 1); an.home = { hx: hx - mg, hz: hz - mg }; an.pen = p; an.plats = plats;
        an.x = zrr(-hx + 2, hx - 2); an.z = zrr(-hz + 2, hz - 2); an.yaw = zr() * 6; an.t = zrr(0, 3); an.state = "idle"; an.seed = zr() * 10;
        if (p.id === "hong-hac") { an.x = zrr(-6, 6); an.z = zrr(-3, 1.5); }
        g.add(an.g); return an; });
      // va chạm + vùng không trồng cây (toạ độ thế giới)
      const wc = toW(pp.c[0], pp.c[1]); c.obb(wc[0], wc[1], pp.r, hx + 0.2, hz + 0.2, "so-thu"); c.kout(wc[0], wc[1], pp.r, hx + 2, hz + 2);
      const vp = toW(pp.vp[0], pp.vp[1]), feed = L2Z(0, hz - 1.6);
      pens.push({ id: p.id, a: a, g: g, list: list, vp: vp, look: Math.atan2(toW(pp.c[0], pp.c[1])[0] - vp[0], -(toW(pp.c[0], pp.c[1])[1] - vp[1])), feed: [0, hz - 1.6], feedW: toW(feed[0], feed[1]), p: p });
    });

    // cột + thanh rào: một InstancedMesh
    { const im = new T.InstancedMesh(G.box, L(0xffffff), fenceI.length), d = new T.Object3D(), col = new T.Color();
      fenceI.forEach((f, i) => { d.position.set(f.x, f.y, f.z); d.rotation.set(0, f.ry, 0); d.scale.set(f.sx, f.sy, f.sz); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, col.set(f.col)); });
      im.castShadow = true; root.add(im); }
    [[props, vmat, true], [flats, flatMat, false], [paths, pathMat, false]].forEach((q) => { if (q[0].empty()) return; const m = new T.Mesh(q[0].geo(), q[1]); m.receiveShadow = true; m.castShadow = q[2]; root.add(m); });

    // va chạm: hàng rào cây, đài phun, quầy kem, cột cổng
    hedgeSeg.forEach((s) => { const w = toW(s[0], s[1]); c.obb(w[0], w[1], s[2], s[3], 0.8, "so-thu"); });
    { const w = toW(0, 0); c.obb(w[0], w[1], 0, 3.7, 3.7, "so-thu"); const k = toW(kx, kz); c.obb(k[0], k[1], -0.6, 1.6, 1.1, "so-thu"); [-4.6, 4.6].forEach((x) => { const q = toW(x, gz); c.obb(q[0], q[1], 0, 0.8, 0.8, "so-thu"); }); }
    { const w = toW(0, 0); c.kout(w[0], w[1], 0, HEDGE.rx + 4, HEDGE.rz + 4); const o = toW(0, gz - 10); c.kout(o[0], o[1], 0, 8, 12); }

    // biểu tượng nổi (trái tim, đồ ăn) dùng sprite chữ emoji
    const emojiTex = {};
    const emo = (e) => emojiTex[e] || (emojiTex[e] = c.canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.textAlign = "center"; g.textBaseline = "middle"; g.font = "100px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif"; g.fillText(e, w / 2, h / 2 + 6); }, [1, 1]));
    const sprite = (e, s) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: emo(e), transparent: true, depthWrite: false })); sp.scale.set(s, s, s); root.add(sp); return sp; };

    // bướm quanh luống hoa, chim bay vòng trên cao (sprite chữ emoji, rất nhẹ)
    for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI + 0.2, p = i < 4 ? [[19, 22], [-17, 18], [19, -19], [-19, -18]][i] : ringPt(a, (i % 2 ? 1 : -1) * (RING.w / 2 + 1.4));
      const sp = sprite("🦋", 0.55); deco.spr.push({ sp: sp, k: "bf", x: p[0], z: p[1], ph: i * 1.3, r: 1.2 + (i % 3) * 0.5 }); }
    for (let i = 0; i < 5; i++) { const sp = sprite("🕊️", 1.5); deco.spr.push({ sp: sp, k: "bird", r: 26 + i * 9, ph: i * 1.25, h: 16 + i * 2.5, v: 0.12 + (i % 2) * 0.05 }); }

    const gate = toW(0, gz), gateOut = toW(0, gz - 15);        // đứng xa cổng 15 m: thấy trọn cổng, thanh cổng không nằm sát mép trên màn hình
    KDT.zoo = {
      x: ZC[0], z: ZC[1], root: root, pens: pens, jet: jet, deco: deco, hearts: hearts, sprite: sprite, toW: toW, gate: gate, gateOut: gateOut,
      inside: (x, z) => { const dx = (x - ZC[0]) / (HEDGE.rx + 2), dz = (z - ZC[1]) / (HEDGE.rz + 2); return dx * dx + dz * dz < 1; },
      zone: { id: "so-thu", ten: "Sở thú", gan: "Sở thú của bé: voi, hươu, sư tử, gấu trúc…",
        mota: "Sở thú cho các bé ở phía nam Nơi học tập: voi, hươu cao cổ, ngựa vằn, sư tử, khỉ, hổ, gấu trúc, chim cánh cụt, hồng hạc và thỏ. Đi bộ tới trước mỗi chuồng để nghe giới thiệu, học tên tiếng Anh, cho bạn thú ăn và sưu tầm đủ 10 con tem.",
        target: [ZC[0], 0, ZC[1]], dist: 150, yaw: 12, pitch: 34, spawn: [gateOut[0], gateOut[1], PI] },
      guide: { av: 9, ten: "Cô hướng dẫn sở thú", x: toW(4.5, gz + 4)[0], z: toW(4.5, gz + 4)[1], ry: PI, zone: "so-thu", loi: D.chao }
    };
    return KDT.zoo;
  };

  // ---------- dựng từng bạn thú (mặt hướng +z, chân chạm đất y = 0) ----------
  // trả về { g, legs:[nhóm xoay], head, tail, trunk, ... } để làm chuyển động
  function makeAnimal(o) {
    const T = THREE, PI = Math.PI, S = o.s || 1;
    const G = makeAnimal.G || (makeAnimal.G = { sph: new T.SphereGeometry(1, 14, 10), cyl: new T.CylinderGeometry(1, 1, 1, 8), cone: new T.ConeGeometry(1, 1, 8), box: new T.BoxGeometry(1, 1, 1) });
    const mat = makeAnimal.mat || (makeAnimal.mat = new T.MeshLambertMaterial({ color: 0xffffff, vertexColors: true }));
    const M = (x, y, z, rx, ry, rz, sx, sy, sz) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0)), new T.Vector3(sx, sy, sz));
    function part() { const p = [], n = [], c = []; return { add(geo, m, col, fn) { const g = geo.toNonIndexed(); g.applyMatrix4(m); const P = g.attributes.position, N = g.attributes.normal, b = new T.Color(col), cc = new T.Color();
        for (let i = 0; i < P.count; i += 3) { let k = b; if (fn) { const r = fn((P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3, (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3, (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3); if (r != null) { cc.set(r); k = cc; } }
          for (let j = 0; j < 3; j++) { p.push(P.getX(i + j), P.getY(i + j), P.getZ(i + j)); n.push(N.getX(i + j), N.getY(i + j), N.getZ(i + j)); c.push(k.r, k.g, k.b); } } g.dispose(); return this; },
      mesh() { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(n, 3)); g.setAttribute("color", new T.Float32BufferAttribute(c, 3)); g.computeBoundingSphere(); const m = new T.Mesh(g, mat); m.castShadow = true; return m; } }; }
    const root = new T.Group(), bodyG = new T.Group(); root.add(bodyG);
    const A = { g: root, body: bodyG, legs: [], kind: o.k, s: S, sp: 1, h: 1 };
    function pivot(parent, x, y, z) { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; }
    function leg(x, y, z, len, r, col, fn, hoof) { const pv = pivot(bodyG, x, y, z), pt = part(); pt.add(G.cyl, M(0, -len / 2, 0, 0, 0, 0, r, len, r), col, fn); if (hoof) pt.add(G.cyl, M(0, -len + 0.06, 0, 0, 0, 0, r * 1.1, 0.12, r * 1.1), hoof); pv.add(pt.mesh()); A.legs.push(pv); return pv; }
    const bands = (dark, light) => (x, y, z) => (Math.sin(y * 16) > 0.2 ? dark : light);
    const stripes = (dark, light, f) => (x, y, z) => (Math.sin(z * f + Math.sin(y * 3.1) * 1.2) > 0.25 ? dark : light);

    if (o.k === "voi") {
      const col = 0x8e9095, b = part(); A.sp = 0.9;
      b.add(G.sph, M(0, 2.35, 0, 0, 0, 0, 1.25, 1.2, 1.85), col); b.add(G.cyl, M(0, 2.0, -1.75, 0.5, 0, 0, 0.04, 0.9, 0.04), col); bodyG.add(b.mesh());
      [[-0.7, 1.05], [0.7, 1.05], [-0.7, -1.0], [0.7, -1.0]].forEach((q) => leg(q[0], 1.9, q[1], 1.9, 0.34, col, null, 0xd8d0c0));
      const hd = A.head = pivot(bodyG, 0, 2.85, 1.55), h = part();
      h.add(G.sph, M(0, 0.05, 0.45, 0, 0, 0, 0.82, 0.88, 0.8), col);
      [-1, 1].forEach((s) => { h.add(G.sph, M(s * 0.88, 0.05, 0.2, 0, s * 0.35, 0, 0.1, 0.82, 0.68), col); h.add(G.sph, M(s * 0.92, 0.05, 0.22, 0, s * 0.35, 0, 0.06, 0.62, 0.5), 0xd9a3a0); h.add(G.sph, M(s * 0.42, 0.25, 1.1, 0, 0, 0, 0.09, 0.09, 0.09), 0x222222);
        h.add(G.cone, M(s * 0.3, -0.45, 1.05, 1.9, 0, 0, 0.09, 0.6, 0.09), 0xf3eee0); });
      hd.add(h.mesh());
      const tr = A.trunk = pivot(hd, 0, -0.1, 1.1), t = part();
      t.add(G.cyl, M(0, -0.5, 0.05, 0.1, 0, 0, 0.26, 1.0, 0.26), col); t.add(G.cyl, M(0, -1.3, 0.2, 0.25, 0, 0, 0.18, 0.8, 0.18), col); t.add(G.cyl, M(0, -1.85, 0.4, 0.6, 0, 0, 0.13, 0.5, 0.13), col); tr.add(t.mesh());
      A.h = 3.6;
    } else if (o.k === "huou") {
      const sp = (x, y, z) => { const fx = x * 2.1 + 5, fy = y * 2.1 + 5, fz = z * 2.1 + 5, f = (v) => v - Math.floor(v); return Math.min(f(fx), f(fy), f(fz)) < 0.13 ? 0xf3e2b8 : 0xc77a33; };
      const b = part(); b.add(G.sph, M(0, 2.15, 0, -0.12, 0, 0, 0.55, 0.62, 1.05), 0, sp); b.add(G.cyl, M(0, 2.0, -1.0, 0.4, 0, 0, 0.03, 0.8, 0.03), 0xc77a33); bodyG.add(b.mesh());
      [[-0.28, 0.62], [0.28, 0.62], [-0.28, -0.6], [0.28, -0.6]].forEach((q) => leg(q[0], 1.95, q[1], 1.95, 0.085, 0xc77a33, sp, 0x4a3426));
      const nk = A.neck = pivot(bodyG, 0, 2.45, 0.75); nk.rotation.x = 0.38; const n = part(); n.add(G.cyl, M(0, 1.05, 0, 0, 0, 0, 0.16, 2.2, 0.16), 0, sp); n.add(G.box, M(0, 1.05, -0.15, 0, 0, 0, 0.05, 2.0, 0.12), 0x7a4a22); nk.add(n.mesh());
      const hd = A.head = pivot(nk, 0, 2.15, 0), h = part();
      h.add(G.sph, M(0, 0.05, 0.2, 0, 0, 0, 0.2, 0.22, 0.42), 0xd18a42); [-1, 1].forEach((s) => { h.add(G.cyl, M(s * 0.08, 0.32, 0.05, 0, 0, s * 0.2, 0.035, 0.28, 0.035), 0x7a4a22); h.add(G.sph, M(s * 0.08, 0.47, 0.05, 0, 0, 0, 0.055, 0.055, 0.055), 0x4a3426); h.add(G.sph, M(s * 0.2, 0.18, 0.05, 0, 0, s * 0.6, 0.04, 0.12, 0.05), 0xd18a42); h.add(G.sph, M(s * 0.13, 0.15, 0.3, 0, 0, 0, 0.04, 0.04, 0.04), 0x222222); });
      hd.rotation.x = -0.38; hd.add(h.mesh()); A.h = 4.6; A.sp = 1.0;
    } else if (o.k === "ngua-van" || o.k === "su-tu" || o.k === "ho") {
      const zeb = o.k === "ngua-van", tig = o.k === "ho", lion = o.k === "su-tu";
      const base = zeb ? 0xf4f4f0 : tig ? 0xe8892c : 0xd4a352, dark = 0x1d1d1d;
      const pat = zeb ? stripes(dark, base, 9) : tig ? stripes(dark, base, 8.5) : null;
      const H = zeb ? 1.05 : 0.78, b = part();
      b.add(G.sph, M(0, H + 0.35, 0, 0, 0, 0, zeb ? 0.45 : 0.42, zeb ? 0.48 : 0.42, zeb ? 0.95 : 0.9), base, pat);
      if (tig) b.add(G.sph, M(0, H + 0.22, 0.05, 0, 0, 0, 0.36, 0.3, 0.78), 0xfaf1e0);
      bodyG.add(b.mesh());
      [[-0.24, 0.58], [0.24, 0.58], [-0.24, -0.55], [0.24, -0.55]].forEach((q) => leg(q[0], H + 0.15, q[1], H + 0.15, zeb ? 0.075 : 0.1, base, zeb ? bands(dark, base) : pat ? (x, y, z) => (Math.sin(y * 14) > 0.3 ? dark : base) : null, zeb ? 0x222222 : null));
      const hd = A.head = pivot(bodyG, 0, H + (zeb ? 0.75 : 0.55), zeb ? 0.95 : 0.85), h = part();
      if (zeb) { hd.rotation.x = 0.55; h.add(G.cyl, M(0, -0.25, -0.1, -0.2, 0, 0, 0.17, 0.75, 0.17), base, bands(dark, base)); h.add(G.box, M(0, -0.1, -0.22, -0.2, 0, 0, 0.05, 0.7, 0.14), dark);
        h.add(G.sph, M(0, 0.15, 0.12, -0.6, 0, 0, 0.16, 0.18, 0.4), base, (x, y, z) => (Math.sin(z * 30) > 0.3 && z < 1.5 ? dark : null)); h.add(G.sph, M(0, 0.0, 0.45, -0.6, 0, 0, 0.11, 0.1, 0.12), 0x333333);
        [-1, 1].forEach((s) => { h.add(G.cone, M(s * 0.1, 0.42, 0.0, -0.3, 0, s * 0.3, 0.06, 0.2, 0.04), base); h.add(G.sph, M(s * 0.13, 0.22, 0.25, 0, 0, 0, 0.035, 0.035, 0.035), dark); }); A.h = 2.2; A.sp = 1.3; }
      else {
        h.add(G.sph, M(0, 0, 0.12, 0, 0, 0, 0.3, 0.28, 0.32), base, tig ? (x, y, z) => (Math.sin(x * 40) > 0.6 && y > 0.05 ? dark : null) : null);
        h.add(G.sph, M(0, -0.08, 0.36, 0, 0, 0, 0.16, 0.12, 0.13), tig ? 0xfaf1e0 : 0xe8c68a); h.add(G.sph, M(0, -0.02, 0.48, 0, 0, 0, 0.05, 0.04, 0.03), 0x3a2a22);
        [-1, 1].forEach((s) => { h.add(G.sph, M(s * 0.18, 0.24, 0.02, 0, 0, 0, 0.08, 0.08, 0.04), base); h.add(G.sph, M(s * 0.11, 0.08, 0.36, 0, 0, 0, 0.035, 0.035, 0.035), 0x222222); });
        if (lion && o.male) h.add(G.sph, M(0, 0.02, -0.05, 0, 0, 0, 0.5, 0.52, 0.36), 0x7d4a1d);
        A.h = 1.7; A.sp = lion ? 0.8 : 1.0;
      }
      hd.add(h.mesh());
      const tl = A.tail = pivot(bodyG, 0, H + 0.45, zeb ? -0.9 : -0.85), t = part(); t.add(G.cyl, M(0, -0.35, -0.12, -0.35, 0, 0, 0.03, 0.75, 0.03), zeb ? dark : base, tig ? (x, y, z) => (Math.sin(y * 20) > 0 ? dark : base) : null);
      if (lion || zeb) t.add(G.sph, M(0, -0.72, -0.26, 0, 0, 0, 0.07, 0.11, 0.07), lion ? 0x7d4a1d : dark); tl.add(t.mesh());
    } else if (o.k === "khi") {
      const col = 0x8a5a33, face = 0xe9c39a, b = part(); A.sp = 1.4;
      b.add(G.sph, M(0, 0.62, 0, 0.25, 0, 0, 0.22, 0.3, 0.2), col); b.add(G.sph, M(0, 0.58, 0.12, 0.25, 0, 0, 0.14, 0.2, 0.1), face); bodyG.add(b.mesh());
      [[-0.12, 0], [0.12, 0]].forEach((q) => leg(q[0], 0.42, q[1], 0.42, 0.06, col));
      [[-0.22, 0.05], [0.22, 0.05]].forEach((q) => { const pv = pivot(bodyG, q[0], 0.82, q[1]), pt = part(); pt.add(G.cyl, M(0, -0.25, 0, 0, 0, 0, 0.05, 0.5, 0.05), col); pv.add(pt.mesh()); A.legs.push(pv); });
      const hd = A.head = pivot(bodyG, 0, 1.0, 0.06), h = part(); h.add(G.sph, M(0, 0.06, 0, 0, 0, 0, 0.17, 0.16, 0.15), col); h.add(G.sph, M(0, 0.03, 0.09, 0, 0, 0, 0.12, 0.11, 0.08), face);
      [-1, 1].forEach((s) => { h.add(G.sph, M(s * 0.17, 0.08, 0, 0, 0, 0, 0.06, 0.07, 0.03), face); h.add(G.sph, M(s * 0.05, 0.07, 0.16, 0, 0, 0, 0.025, 0.025, 0.02), 0x222222); }); hd.add(h.mesh());
      const tl = A.tail = pivot(bodyG, 0, 0.45, -0.16), t = part(); for (let i = 0; i < 6; i++) { const a = i * 0.45; t.add(G.cyl, M(0, 0.06 + Math.sin(a) * 0.3, -0.14 - i * 0.09, -0.6 + i * 0.32, 0, 0, 0.025, 0.16, 0.025), col); } tl.add(t.mesh()); A.h = 1.2;
    } else if (o.k === "gau-truc") {
      const W = 0xf5f3ee, K = 0x1f1f1f, b = part(); A.sp = 0.6;
      b.add(G.sph, M(0, 0.85, 0, 0, 0, 0, 0.6, 0.55, 0.8), W, (x, y, z) => (z > 0.15 && z < 0.55 ? K : null)); bodyG.add(b.mesh());
      [[-0.32, 0.45], [0.32, 0.45], [-0.32, -0.45], [0.32, -0.45]].forEach((q) => leg(q[0], 0.6, q[1], 0.6, 0.18, K));
      const hd = A.head = pivot(bodyG, 0, 1.15, 0.78), h = part(); h.add(G.sph, M(0, 0, 0.1, 0, 0, 0, 0.38, 0.34, 0.34), W); h.add(G.sph, M(0, -0.08, 0.4, 0, 0, 0, 0.14, 0.11, 0.1), W); h.add(G.sph, M(0, -0.04, 0.5, 0, 0, 0, 0.05, 0.035, 0.03), K);
      [-1, 1].forEach((s) => { h.add(G.sph, M(s * 0.26, 0.28, 0.02, 0, 0, 0, 0.12, 0.12, 0.07), K); h.add(G.sph, M(s * 0.14, 0.06, 0.38, 0, 0, s * 0.5, 0.09, 0.12, 0.05), K); h.add(G.sph, M(s * 0.14, 0.07, 0.42, 0, 0, 0, 0.03, 0.03, 0.02), 0xffffff); }); hd.add(h.mesh()); A.h = 1.5;
    } else if (o.k === "chim-canh-cut") {
      const K = 0x23262b, b = part(); A.sp = 0.55; A.waddle = true;
      b.add(G.sph, M(0, 0.42, 0, 0, 0, 0, 0.26, 0.4, 0.23), K); b.add(G.sph, M(0, 0.38, 0.08, 0, 0, 0, 0.2, 0.33, 0.17), 0xfafafa);
      b.add(G.sph, M(0, 0.86, 0.02, 0, 0, 0, 0.17, 0.16, 0.16), K); b.add(G.cone, M(0, 0.84, 0.21, PI / 2, 0, 0, 0.05, 0.14, 0.04), 0xf09a2a);
      [-1, 1].forEach((s) => { b.add(G.sph, M(s * 0.07, 0.9, 0.14, 0, 0, 0, 0.03, 0.03, 0.02), 0xffffff); b.add(G.sph, M(s * 0.1, 0.03, 0.08, 0, 0, 0, 0.08, 0.03, 0.12), 0xf09a2a); b.add(G.sph, M(s * 0.07, 0.75, 0.13, 0, 0, 0, 0.04, 0.025, 0.02), 0xf6c24a); });
      bodyG.add(b.mesh());
      [-1, 1].forEach((s) => { const pv = pivot(bodyG, s * 0.25, 0.6, 0), pt = part(); pt.add(G.sph, M(0, -0.2, 0, 0, 0, 0, 0.04, 0.22, 0.1), K); pv.add(pt.mesh()); (A.wings = A.wings || []).push(pv); });
      A.h = 1.1;
    } else if (o.k === "hong-hac") {
      const P0 = 0xf48fb1, b = part(); A.sp = 0.5;
      b.add(G.sph, M(0, 1.05, 0, 0, 0, 0, 0.2, 0.18, 0.34), P0); b.add(G.cone, M(0, 1.08, -0.38, -PI / 2, 0, 0, 0.1, 0.22, 0.06), 0xe0607f); bodyG.add(b.mesh());
      [-0.06, 0.06].forEach((x) => { const pv = leg(x, 0.95, 0, 0.95, 0.02, 0xef7f9f); A.legHold = A.legHold || pv; });
      const nk = A.head = pivot(bodyG, 0, 1.12, 0.26), n = part();
      n.add(G.cyl, M(0, 0.18, 0.04, -0.3, 0, 0, 0.035, 0.38, 0.035), P0); n.add(G.cyl, M(0, 0.48, 0.0, 0.35, 0, 0, 0.035, 0.32, 0.035), P0);
      n.add(G.sph, M(0, 0.66, 0.04, 0, 0, 0, 0.07, 0.065, 0.08), P0); n.add(G.cone, M(0, 0.6, 0.14, 2.3, 0, 0, 0.03, 0.14, 0.03), 0x222222); nk.add(n.mesh()); A.h = 1.9;
    } else if (o.k === "tho") {
      const col = o.c || 0xffffff, b = part(); A.sp = 0.9; A.hop = true;
      b.add(G.sph, M(0, 0.2, 0, -0.2, 0, 0, 0.15, 0.15, 0.22), col); b.add(G.sph, M(0, 0.22, -0.22, 0, 0, 0, 0.06, 0.06, 0.06), 0xffffff); bodyG.add(b.mesh());
      const hd = A.head = pivot(bodyG, 0, 0.33, 0.18), h = part(); h.add(G.sph, M(0, 0, 0.03, 0, 0, 0, 0.1, 0.09, 0.11), col);
      [-1, 1].forEach((s) => { h.add(G.sph, M(s * 0.04, 0.16, -0.02, -0.2, 0, s * 0.15, 0.03, 0.13, 0.02), col); h.add(G.sph, M(s * 0.04, 0.16, -0.005, -0.2, 0, s * 0.15, 0.018, 0.1, 0.01), 0xf2b6c0); h.add(G.sph, M(s * 0.05, 0.02, 0.11, 0, 0, 0, 0.018, 0.018, 0.018), 0x222222); });
      hd.add(h.mesh()); A.h = 0.6;
    }
    root.scale.setScalar(S); A.speed = A.sp * (0.75 + 0.25 * S);
    return A;
  }

  // ---------- chuyển động ----------
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  function pickTarget(an) {
    // bé đứng gần chuồng: phần lớn bạn thú đi lại sát hàng rào phía bé để bé nhìn rõ (không còn ở tít đằng xa)
    const at = an.pen.attract;
    if (at && an.kind !== "hong-hac" && Math.random() < 0.85) {
      const hx = an.home.hx, hz = an.home.hz, sx = at.side === "x", sg = at.sg, spread = 3.5;
      if (sx) { an.tx = sg * hx; an.tz = Math.max(-hz, Math.min(hz, at.lz + (Math.random() * 2 - 1) * spread)); an.tx -= sg * Math.random() * 2.2; }
      else { an.tz = sg * hz; an.tx = Math.max(-hx, Math.min(hx, at.lx + (Math.random() * 2 - 1) * spread)); an.tz -= sg * Math.random() * 2.2; }
      an.ty = 0; return;
    }
    if (an.plats && Math.random() < 0.45) { const q = an.plats[Math.floor(Math.random() * an.plats.length)]; an.tx = q[0] + (Math.random() - 0.5) * 1.2; an.tz = q[1] + (Math.random() - 0.5) * 1.2; an.ty = q[2] + 0.08; return; }
    an.tx = (Math.random() * 2 - 1) * an.home.hx; an.tz = (Math.random() * 2 - 1) * an.home.hz; an.ty = 0;
    if (an.kind === "hong-hac") { an.tx = (Math.random() * 2 - 1) * 6; an.tz = -3 + Math.random() * 4.5; }
  }
  function tickAnimal(an, t, dt) {
    const g = an.g, tm = t + an.seed;
    if (an.state === "idle") {
      an.t -= dt; an.walk = Math.max(0, (an.walk || 0) - dt * 3);
      if (an.head && !an.eat) an.head.rotation.y = Math.sin(tm * 0.6) * 0.35;
      if (an.t <= 0) { pickTarget(an); an.state = "walk"; }
    } else if (an.state === "walk" || an.state === "feed") {
      const dx = an.tx - an.x, dz = an.tz - an.z, d = Math.hypot(dx, dz), want = Math.atan2(dx, dz);
      an.yaw += wrap(want - an.yaw) * Math.min(1, dt * 3);
      const turn = Math.abs(wrap(want - an.yaw)), v = an.speed * (an.state === "feed" ? 1.6 : an.pen.attract ? 1.5 : 1) * (turn > 1 ? 0.25 : 1);
      if (d < 0.25) {
        if (an.state === "feed") { an.state = "eat"; an.t = 3.2; }
        else { an.state = "idle"; an.t = an.pen.attract ? 1.5 + Math.random() * 3 : 2 + Math.random() * 6; }
      } else { const st = Math.min(d, v * dt); an.x += dx / d * st; an.z += dz / d * st; an.walk = Math.min(1, (an.walk || 0) + dt * 3); }
    } else if (an.state === "eat") {
      an.t -= dt; { const ey = an.fx !== undefined ? Math.atan2(an.fx - an.x, an.fz - an.z) : 0; an.yaw += wrap(ey - an.yaw) * Math.min(1, dt * 4); } an.walk = Math.max(0, (an.walk || 0) - dt * 3);
      if (an.head) an.head.rotation.x = (an.kind === "huou" ? -0.38 : 0) + 0.35 + Math.sin(tm * 9) * 0.12;
      if (an.trunk) an.trunk.rotation.x = -0.9 + Math.sin(tm * 5) * 0.3;
      if (an.t <= 0) { an.state = "idle"; an.t = 1.5; if (an.head) an.head.rotation.x = an.kind === "huou" ? -0.38 : (an.kind === "ngua-van" ? 0.55 : 0); }
    }
    // độ cao (khỉ leo giàn, thỏ nhảy)
    let y = an.y || 0; const ty = an.state === "walk" || an.state === "feed" ? (an.ty || 0) : (an.y || 0);
    if (an.plats) { y += (ty - y) * Math.min(1, dt * 2.2); an.y = y; }
    const ph = (an.ph = (an.ph || 0) + dt * (4 + an.speed * 4) * (an.walk || 0));
    if (an.hop) y = (an.walk > 0.2 ? Math.abs(Math.sin(ph * 0.9)) * 0.22 : 0);
    if (an.plats && Math.abs((an.ty || 0) - y) > 0.3 && an.walk > 0.2) y += Math.abs(Math.sin(ph)) * 0.25;
    g.position.set(an.x, y, an.z); g.rotation.y = an.yaw;
    // chân, đuôi, vòi, cánh
    const w = an.walk || 0;
    an.legs.forEach((l, i) => { l.rotation.x = Math.sin(ph + (i % 2 ? PI_ : 0) + (i > 1 ? PI_ / 2 : 0)) * 0.45 * w; });
    if (an.kind === "hong-hac" && an.legHold) { an.legHold.rotation.x = w < 0.1 && Math.sin(tm * 0.15) > 0.3 ? -2.4 : an.legHold.rotation.x; }
    if (an.glb) animGlb(an, w, ph, tm, dt);
    if (an.tail) an.tail.rotation.z = Math.sin(tm * 2.2) * 0.35;
    if (an.trunk && an.state !== "eat") an.trunk.rotation.x = Math.sin(tm * 0.9) * 0.18 - 0.1;
    if (an.waddle) { an.body.rotation.z = Math.sin(ph) * 0.14 * w; }
    if (an.wings) an.wings.forEach((p, i) => { p.rotation.z = (i ? -1 : 1) * (0.15 + (w > 0.2 ? Math.abs(Math.sin(ph)) * 0.35 : Math.max(0, Math.sin(tm * 1.3)) * 0.1)); });
    if (an.kind === "chim-canh-cut" && an.pen.pool) { const p = an.pen.pool, ex = (an.x - p[0]) / p[2], ez = (an.z - p[1]) / p[3]; const inW = ex * ex + ez * ez < 0.85; an.body.position.y += ((inW ? -0.28 : 0) - an.body.position.y) * Math.min(1, dt * 4); }
  }
  const PI_ = Math.PI;

  // ---------- mô hình thú thật (2026-11-21): chỉ tải + hiện nét khi người xem lại gần chuồng ----------
  // Mô hình .glb ở so-thu/thu/ (nguồn + ghi công: GHI-CONG.txt, CC BY 3.0). Xa thì giữ bản khối nhẹ cũ.
  // len = cạnh dài nhất (đơn vị cảnh, bản người lớn); mul = làm sáng màu; mọi mô hình quay mặt về +z.
  // (to hơn ngoài đời một chút cho bé dễ nhìn trong chuồng rộng)
  // a: 1 = có bản có xương + hoạt ảnh (<loài>-a.glb, tạo bởi tai-ve-thu/dong_goi.py), ry = xoay cho mặt quay về +z, hide = tên phần thừa
  // không có bản -a (hoặc lỗi tải) thì dùng bản cứng <loài>.glb, rồi bản khối nhẹ.
  const MODELS = { voi: { len: 5.2, mul: 1.9, a: 1 }, huou: { len: 6.4, mul: 1, a: 1, ry: Math.PI, hide: ["Circle_0"] }, "ngua-van": { len: 3.8, mul: 1, a: 1 }, "su-tu": { len: 3.6, mul: 1.05 }, khi: { len: 1.7, mul: 1 }, ho: { len: 3.6, mul: 1.05, a: 1 }, "gau-truc": { len: 2.4, mul: 1.05 }, "chim-canh-cut": { len: 1.8, mul: 1, a: 1 }, "hong-hac": { len: 2.4, mul: 1, tint: [1, 0.55, 0.7], a: 1 }, tho: { len: 0.9, mul: 1.1, a: 1 } };
  const z_pens = () => (KDT.zoo ? KDT.zoo.pens : []);
  const ML = {};     // loài -> { st: "load" | "ok" | "err", proto, anim, clips }
  // nhân bản mô hình có xương (SkeletonUtils.clone rút gọn): clone cây nút rồi dựng lại xương cho từng SkinnedMesh
  function cloneSkinned(src) {
    const T = THREE, cl = src.clone(true), a = [], b = []; src.traverse((o) => a.push(o)); cl.traverse((o) => b.push(o));
    a.forEach((o, i) => { if (!o.isSkinnedMesh) return; const c = b[i], bones = o.skeleton.bones.map((bn) => b[a.indexOf(bn)]); c.skeleton = new T.Skeleton(bones, o.skeleton.boneInverses); c.bind(c.skeleton, c.bindMatrix); c.frustumCulled = false; });
    return cl;
  }
  function ensureModel(kind, then) {
    const m = ML[kind], cf = MODELS[kind]; if (!cf) return;
    if (window.KDT_MAY && !KDT_MAY.taiNang && !/glb=1/.test(location.search)) return;   // máy yếu / mạng chậm: giữ bản khối nhẹ
    if (!THREE.GLTFLoader) {
      if (!ensureModel.ld) { ensureModel.ld = 1; const s = document.createElement("script"); s.src = "gltf-loader.js"; s.onload = () => { ensureModel.ld = 2; for (const p of z_pens()) p.hi = false; }; s.onerror = () => { ensureModel.ld = 3; }; document.head.appendChild(s); }
      return;
    }
    if (m) { if (m.st === "ok") then(); else if (m.st === "load") m.wait.push(then); return; }
    const e = ML[kind] = { st: "load", wait: [then], proto: null }, files = (cf.a ? ["so-thu/thu/" + kind + "-a.glb"] : []).concat(["so-thu/thu/" + kind + ".glb"]);
    const ok = (gltf, anim) => {
      const sc = gltf.scene;
      (cf.hide || []).forEach((n) => { const o = sc.getObjectByName(n); if (o && o.parent) o.parent.remove(o); });
      sc.rotation.y = anim ? cf.ry || 0 : 0; sc.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(sc), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
      sc.position.set(-c.x, -b.min.y, -c.z);
      sc.traverse((o) => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = false; if (anim) return; const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((q) => { if (q.color && cf.mul !== 1) q.color.multiplyScalar(cf.mul); if (q.color && cf.tint && q.color.r > 0.6 && q.color.g > 0.6) q.color.multiply(new THREE.Color(cf.tint[0], cf.tint[1], cf.tint[2])); q.side = THREE.DoubleSide; }); });
      const h = new THREE.Group(); h.add(sc); h.scale.setScalar(cf.len / Math.max(s.x, s.y, s.z)); e.proto = h; e.anim = !!anim; e.clips = anim ? gltf.animations : []; e.st = "ok";
      e.wait.forEach((f) => { try { f(); } catch (er) { console.error(er); } }); e.wait = [];
    };
    (function next(i) {
      new THREE.GLTFLoader().load(files[i] + "?v=20261121c", (g) => ok(g, /-a\.glb$/.test(files[i])), undefined, () => { if (i + 1 < files.length) next(i + 1); else { e.st = "err"; e.wait = []; } });
    })(0);
  }
  function useModel(an, on) {
    if (on) {
      const m = ML[an.kind]; if (an.glb || !m || m.st !== "ok") return;
      an.procKids = an.body.children.slice(); an.procKids.forEach((k) => { k.visible = false; });
      an.glb = m.anim ? cloneSkinned(m.proto) : m.proto.clone(true); an.body.add(an.glb);
      if (m.anim) { an.mx = new THREE.AnimationMixer(an.glb); an.acts = {}; m.clips.forEach((c) => { an.acts[c.name] = an.mx.clipAction(c); }); an.cur = null; an.mx.update(Math.random() * 3); }
    } else if (an.glb) {
      if (an.mx) { an.mx.stopAllAction(); an.mx = null; an.acts = null; }
      an.body.remove(an.glb); an.glb = null; (an.procKids || []).forEach((k) => { k.visible = true; }); an.procKids = null;
    }
  }
  function setPenDetail(p, on) {
    if (!on) { p.list.forEach((an) => useModel(an, false)); return; }
    const kinds = []; p.list.forEach((an) => { if (kinds.indexOf(an.kind) < 0) kinds.push(an.kind); });
    kinds.forEach((k) => ensureModel(k, () => { if (p.hi) p.list.forEach((an) => { if (an.kind === k) useModel(an, true); }); }));
  }
  function updateDetail(z, campos) {
    const on = Z.weak ? 36 : 60, off = Z.weak ? 52 : 80;
    z.pens.forEach((p) => { const gp = p.g.position, d = Math.hypot(campos.x - (z.x + gp.x), campos.z - (z.z + gp.z)), want = p.hi ? d < off : d < on; if (want !== !!p.hi) { p.hi = want; setPenDetail(p, want); } });
  }
  // thú có xương: chọn hoạt ảnh theo trạng thái (đi / đứng / ăn / bơi), chuyển mượt 0,3 giây.
  // thú chỉ có hoạt ảnh "đi" thì đứng yên = đóng băng tư thế. Thú bằng mô hình cứng: nhún nhẹ, gục đầu khi ăn, thở khi đứng.
  function animGlb(an, w, ph, tm, dt) {
    const m = an.glb;
    if (an.mx) {
      const A = an.acts, moving = w > 0.2; let want = null;
      if (an.state === "eat" && A.eat) want = "eat";
      else if (an.kind === "chim-canh-cut" && A.swim && an.body.position.y < -0.1) want = "swim";
      else if (moving) want = A.walk ? "walk" : (A.idle ? "idle" : null);
      else want = A.idle ? "idle" : (A.walk ? "walk" : null);
      if (want && want !== an.cur) { const n = A[want], o = an.cur ? A[an.cur] : null; n.reset(); n.timeScale = 1; n.enabled = true; n.play(); if (o) n.crossFadeFrom(o, 0.3, false); an.cur = want; }
      const a = an.cur ? A[an.cur] : null;
      if (a) { const walkOnly = !A.idle && A.walk, tgt = (an.cur === "walk" || an.cur === "swim") ? (walkOnly && !moving ? 0 : Math.max(0.6, Math.min(1.4, an.speed * 0.9))) : 1; a.timeScale += (tgt - a.timeScale) * Math.min(1, dt * 6); }
      an.mx.update(dt); return;
    }
    const eat = an.state === "eat";
    m.position.y = Math.abs(Math.sin(ph * 1.1)) * 0.07 * w;
    m.rotation.z = Math.sin(ph) * 0.05 * w;
    m.rotation.x += ((eat ? 0.3 + Math.sin(tm * 9) * 0.07 : Math.sin(tm * 1.3) * 0.012) - m.rotation.x) * Math.min(1, dt * 6);
  }

  // xích đu đung đưa, vịt bơi vòng, bướm bay lượn, chim bay vòng
  function tickDeco(d, t) {
    d.swings.forEach((s) => { s.g.rotation.x = Math.sin(t * 1.6 + s.ph) * 0.32; });
    d.ducks.forEach((k) => { const a = t * k.sp * k.dir + k.ph; k.g.position.set(k.cx + Math.cos(a) * k.rx, 0.08 + Math.sin(t * 2 + k.ph) * 0.02, k.cz + Math.sin(a) * k.rz); k.g.rotation.y = Math.atan2(-Math.sin(a) * k.rx * k.dir, Math.cos(a) * k.rz * k.dir); });
    d.spr.forEach((b) => { const a = t * (b.k === "bird" ? b.v : 0.7) + b.ph;
      if (b.k === "bird") b.sp.position.set(Math.cos(a) * b.r, b.h + Math.sin(t * 0.8 + b.ph) * 1.2, Math.sin(a) * b.r * 0.7);
      else { b.sp.position.set(b.x + Math.sin(a) * b.r, 1.0 + Math.abs(Math.sin(t * 3.1 + b.ph)) * 0.6, b.z + Math.sin(a * 2) * b.r * 0.6); b.sp.scale.set(0.55 * (0.6 + Math.abs(Math.sin(t * 14 + b.ph)) * 0.4), 0.55, 1); } });
  }

  // ---------- âm thanh: file thu sẵn (so-thu/manifest.js) > giọng trình duyệt > chỉ chữ ----------
  const Z = { voice: true, audio: null, tok: 0, inZoo: false, near: null, find: null, greeted: false, foodFly: [], ui: null, last: "" };
  function speak(list, done) {     // list: [{key, text, lang}]
    const tok = ++Z.tok; let i = 0;
    try { if (Z.audio) Z.audio.pause(); } catch (e) {} try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
    const next = () => {
      if (tok !== Z.tok) return; if (i >= list.length) { if (done) done(); return; }
      const it = list[i++], file = Z.voice && KDT.ZOO_AUDIO ? KDT.ZOO_AUDIO[it.key] : null;
      const tts = () => { if (tok !== Z.tok) return; if (!Z.voice || !window.speechSynthesis) return setTimeout(next, 300);
        try { const vs = speechSynthesis.getVoices().filter((v) => v.lang && v.lang.toLowerCase().indexOf(it.lang) === 0); if (!vs.length) return setTimeout(next, 300);
          const u = new SpeechSynthesisUtterance(it.text); u.voice = vs.find((v) => /jenny|aria|hoai|female|google/i.test(v.name)) || vs[0]; u.lang = u.voice.lang; u.rate = it.lang === "en" ? 0.85 : 0.95; u.onend = next; u.onerror = next; speechSynthesis.speak(u); } catch (e) { setTimeout(next, 300); } };
      if (file) { try { const a = Z.audio || (Z.audio = new Audio()); a.onended = next; a.onerror = tts; a.src = "so-thu/" + file; const pr = a.play(); if (pr && pr.catch) pr.catch(tts); return; } catch (e) {} }
      tts();
    };
    next();
  }
  const stopSpeak = () => { Z.tok++; try { if (Z.audio) Z.audio.pause(); } catch (e) {} try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} };

  // ---------- tem ----------
  const TKEY = "kdtZooTem";
  const getTem = () => { try { return JSON.parse(localStorage.getItem(TKEY) || "[]"); } catch (e) { return Z.temMem || []; } };
  function addTem(id) {
    const s = getTem(); if (s.indexOf(id) >= 0) return false; s.push(id); Z.temMem = s; try { localStorage.setItem(TKEY, JSON.stringify(s)); } catch (e) {}
    const a = D.animals.find((q) => q.id === id); toast("⭐ Tem mới: " + a.emoji + " " + a.ten + " (" + s.length + "/" + D.animals.length + ")");
    return true;
  }
  function afterTem(isNew, speakFirst) {
    if (!isNew) return; const all = getTem().length >= D.animals.length;
    setTimeout(() => speak([all ? { key: "x:du", text: D.du, lang: "vi" } : { key: "x:tem", text: D.tem, lang: "vi" }]), speakFirst ? 0 : 50);
    if (all) celebrate();
  }

  // ---------- giao diện ----------
  function el(tag, attrs, html) { const e = document.createElement(tag); for (const k in attrs || {}) e.setAttribute(k, attrs[k]); if (html !== undefined) e.innerHTML = html; return e; }
  function buildUI() {
    if (Z.ui) return; const css = el("style", {}, `
#zooUI{position:fixed;z-index:12;left:50%;transform:translateX(-50%);bottom:calc(122px + var(--sa,0px));display:none;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px 12px;background:rgba(14,32,40,.88);color:#fff;border-radius:18px;padding:7px 10px 7px 14px;box-shadow:0 6px 24px rgba(0,0,0,.3);font-family:'Times New Roman',serif;text-align:center;width:max-content;max-width:calc(100vw - 32px)}
body.walk #zooUI.on{display:flex}body.story-on #zooUI,body.story-on #zooMini{display:none!important}
#zooMini{position:fixed;z-index:12;right:12px;top:calc(222px + env(safe-area-inset-top,0px));display:none;flex-direction:column;gap:8px;align-items:center}body.walk #zooMini.on{display:flex}
#zooMini button{width:52px;height:52px;border-radius:50%;border:0;background:rgba(14,32,40,.82);color:#fff;font:bold 13px 'Times New Roman',serif;cursor:pointer;box-shadow:0 3px 12px rgba(0,0,0,.25);display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05;padding:0}#zooMini button span{font-size:21px}
#zooUI .zh{text-align:left;line-height:1.15}#zooUI .zt{font-size:19px;font-weight:bold}#zooUI .ze{font-style:italic;color:#ffd77a;font-size:16px}#zooUI .zs{font-size:14px;opacity:.85}
#zooUI .zb{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}#zooUI button{font-family:inherit;font-size:16px;border:0;border-radius:999px;padding:7px 12px;min-height:40px;cursor:pointer;background:#ffd166;color:#3a2a10;font-weight:bold}
#zooUI button.g{background:#7bd389;color:#10301a}#zooUI button.big{font-size:19px;padding:8px 18px}#zooUI button.b{background:#8ecdf4;color:#0c2a3c}#zooUI button.w{background:rgba(255,255,255,.16);color:#fff}
#zooUI .arrow{display:inline-block;font-size:26px;transition:transform .15s linear;margin-right:4px}
#zooToast{position:fixed;z-index:30;left:50%;top:22%;transform:translateX(-50%);background:#fff7d6;color:#5a3d00;border-radius:16px;padding:12px 18px;font:bold 20px 'Times New Roman',serif;box-shadow:0 8px 26px rgba(0,0,0,.25);display:none;max-width:calc(100vw - 32px);text-align:center}
#zooBook{position:fixed;inset:0;z-index:40;background:rgba(0,0,0,.45);display:none;align-items:center;justify-content:center;padding:16px}
#zooBook .bk{background:#fffaf0;color:#2a2a2a;border-radius:20px;padding:16px;max-width:520px;width:100%;font-family:'Times New Roman',serif;box-shadow:0 10px 40px rgba(0,0,0,.35);max-height:calc(100dvh - 32px);overflow:auto}
#zooBook h3{margin:0 0 4px;font-size:24px;color:#2d5b2a}#zooBook .gr{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:12px 0}
#zooBook .tm{border:2px dashed #d9c9a3;border-radius:14px;padding:6px 2px;text-align:center;font-size:13px;line-height:1.15}#zooBook .tm .em{font-size:34px;display:block;filter:grayscale(1);opacity:.35}
#zooBook .tm.ok{border:2px solid #f2b33d;background:#fff1c9}#zooBook .tm.ok .em{filter:none;opacity:1}
#zooBook .bb{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}#zooBook button{font:bold 16px 'Times New Roman',serif;border:0;border-radius:999px;padding:9px 16px;cursor:pointer;background:#e9e2d0}#zooBook button.p{background:#ffd166}
@media (max-width:480px){#zooBook .gr{grid-template-columns:repeat(5,1fr);gap:5px}#zooBook .tm{font-size:11px}#zooBook .tm .em{font-size:28px}}
@media (max-width:600px){#zooUI{bottom:calc(268px + var(--sa,0px));padding:6px 8px}#zooUI .zs{display:none}}
@media (max-height:520px){#zooUI{bottom:calc(96px + var(--sa,0px))}#zooUI .zs{display:none}}`);
    document.head.appendChild(css);
    const ui = Z.ui = el("div", { id: "zooUI" }); document.body.appendChild(ui);
    const mini = Z.mini = el("div", { id: "zooMini" }); document.body.appendChild(mini);
    mini.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; e.stopPropagation(); act(b.dataset.a); });
    ["pointerdown", "touchstart", "mousedown"].forEach((ev) => mini.addEventListener(ev, (e) => e.stopPropagation()));
    const t = Z.toastEl = el("div", { id: "zooToast" }); document.body.appendChild(t);
    const bk = Z.book = el("div", { id: "zooBook" }); document.body.appendChild(bk);
    bk.addEventListener("click", (e) => { if (e.target === bk) bk.style.display = "none"; });
    ui.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; e.stopPropagation(); act(b.dataset.a); });
    ["pointerdown", "touchstart", "mousedown"].forEach((ev) => { ui.addEventListener(ev, (e) => e.stopPropagation()); bk.addEventListener(ev, (e) => e.stopPropagation()); });
  }
  function toast(msg) { if (!Z.toastEl) return; Z.toastEl.textContent = msg; Z.toastEl.style.display = "block"; clearTimeout(Z.toastT); Z.toastT = setTimeout(() => { Z.toastEl.style.display = "none"; }, 2600); }
  function render(force) {
    const ui = Z.ui; if (!ui) return; const n = getTem().length, N = D.animals.length;
    let key, html;
    if (Z.find) {
      const a = Z.find.a; key = "find:" + a.id;
      html = `<div class="zh"><div class="zs">Bé hãy đi tìm</div><div class="zt">${a.emoji} ${a.ten} · <span class="ze">${a.eng}</span></div></div><div class="zt"><span class="arrow">⬆</span><b class="fd">…</b> m</div><div class="zb"><button class="w" data-a="findSay">🔊 Nghe lại</button><button class="w" data-a="findStop">Thôi</button></div>`;
    } else if (Z.near) {
      const a = Z.near.a, got = getTem().indexOf(a.id) >= 0; key = "near:" + a.id + ":" + got + ":" + (Z.feeding ? 1 : 0);
      html = `<div class="zh"><div class="zt">${a.emoji} ${a.ten} ${got ? "⭐" : ""}</div><div class="ze">${a.eng}</div></div><div class="zb"><button class="g big" data-a="feed" ${Z.feeding ? "disabled style='opacity:.5'" : ""}>${a.food} Cho ăn</button><button data-a="hear">🔊 Nghe</button><button class="b" data-a="eng">🔤 English</button></div>`;
    } else { key = "zoo"; html = ""; }
    const big = !!(Z.inZoo && (Z.find || Z.near)); ui.classList.toggle("on", big); Z.mini.classList.toggle("on", !!Z.inZoo && !big);
    const mk = "m:" + n; if (mk !== Z.lastMini || force) { Z.lastMini = mk; Z.mini.innerHTML = `<button data-a="book" title="Sổ tem"><span>📒</span>${n}/${N}</button><button data-a="find" title="Đi tìm bạn thú"><span>🔎</span>Tìm</button>`; }
    if (key !== Z.last || force) { ui.innerHTML = html; Z.last = key; }
    if (Z.find) { const ar = ui.querySelector(".arrow"), fd = ui.querySelector(".fd"); if (ar) ar.style.transform = "rotate(" + Z.find.arrow + "deg)"; if (fd) fd.textContent = Z.find.dist; }
  }
  function openBook() {
    const s = getTem(); Z.book.innerHTML = `<div class="bk"><h3>📒 Sổ tem của bé</h3><div>Đã có ${s.length}/${D.animals.length} tem. Gặp bạn thú, bấm Nghe hoặc Cho ăn để nhận tem.</div><div style="font-size:11px;opacity:.65;margin:4px 0">Mô hình thú: Rukh3D, BlueMesh, Noa Seller, Amil, Major, kenchoo, FourthGreen (Sketchfab, CC BY 4.0); Poly by Google và Khmara Sergey (poly.pizza, CC BY 3.0). Chi tiết: so-thu/thu/GHI-CONG.txt</div><div class="gr">${D.animals.map((a) => `<div class="tm ${s.indexOf(a.id) >= 0 ? "ok" : ""}"><span class="em">${a.emoji}</span>${a.ten}<br><i>${a.eng}</i></div>`).join("")}</div><div class="bb"><button data-b="reset">Xóa tem, chơi lại</button><button class="p" data-b="close">Đóng</button></div></div>`;
    Z.book.style.display = "flex";
    Z.book.querySelector("[data-b=close]").onclick = () => { Z.book.style.display = "none"; };
    Z.book.querySelector("[data-b=reset]").onclick = () => { if (!confirm("Xóa hết tem để chơi lại?")) return; Z.temMem = []; try { localStorage.removeItem(TKEY); } catch (e) {} openBook(); render(true); };
  }
  function celebrate() { const z = KDT.zoo; if (!z) return; for (let i = 0; i < 24; i++) { const sp = z.sprite(["⭐", "🎉", "❤️", "🎈"][i % 4], 1.1); const st = APP_P(); const w = [st.x - z.x, st.z - z.z]; sp.position.set(w[0] + (Math.random() - 0.5) * 6, 1 + Math.random() * 2, w[1] + (Math.random() - 0.5) * 6); z.hearts.push({ sp: sp, t: 0, life: 2.5 + Math.random(), vy: 1 + Math.random() }); } }
  const APP_P = () => { const s = window.KDT_APP && KDT_APP.state ? KDT_APP.state() : null; return s ? s.P : { x: 0, z: 0, in: 0 }; };

  function act(a) {
    const z = KDT.zoo; if (!z) return;
    if (a === "book") return openBook();
    if (a === "hello") return speak([{ key: "x:chao", text: D.chao, lang: "vi" }]);
    if (a === "find") { const s = getTem(), left = D.animals.filter((q) => s.indexOf(q.id) < 0), pool = left.length ? left : D.animals, an = pool[Math.floor(Math.random() * pool.length)]; Z.find = { a: an, pen: z.pens.find((p) => p.id === an.id), dist: 0, arrow: 0 }; speak([{ key: "tim:" + an.id, text: "Bé hãy đi tìm " + an.ten.toLowerCase() + " nhé!", lang: "vi" }, { key: "en:" + an.id, text: an.en, lang: "en" }]); return render(true); }
    if (a === "findSay" && Z.find) return speak([{ key: "tim:" + Z.find.a.id, text: "Bé hãy đi tìm " + Z.find.a.ten.toLowerCase() + " nhé!", lang: "vi" }]);
    if (a === "findStop") { Z.find = null; stopSpeak(); return render(true); }
    const pen = Z.near; if (!pen) return; const an = pen.a;
    if (a === "hear") { const isNew = addTem(an.id); speak([{ key: "vi:" + an.id, text: an.vi, lang: "vi" }, { key: "en:" + an.id, text: an.en, lang: "en" }], () => afterTem(isNew, true)); return render(true); }
    if (a === "eng") { speak([{ key: "en:" + an.id, text: an.en, lang: "en" }]); return; }
    if (a === "feed") return feed(pen);
  }
  function feed(pen) {
    const z = KDT.zoo; if (Z.feeding) return; Z.feeding = true; render(true);
    // con gần chỗ cho ăn nhất chạy lại
    let best = null, bd = 1e9; pen.list.forEach((an) => { const d = Math.hypot(an.x - pen.feed[0], an.z - pen.feed[1]); if (d < bd && an.state !== "eat") { bd = d; best = an; } });
    const P = APP_P(), q = penLocal(pen, P.x, P.z), m = 1.6, fl = [Math.max(-q.hx + m, Math.min(q.hx - m, q.lx)), Math.max(-q.hz + m, Math.min(q.hz - m, q.lz))];
    pen.feed = fl; const gp = pen.g.position, r = pen.g.rotation.y, fw = [z.x + gp.x + fl[0] * Math.cos(r) + fl[1] * Math.sin(r), z.z + gp.z - fl[0] * Math.sin(r) + fl[1] * Math.cos(r)];
    const sp = z.sprite(pen.a.food, 0.7);
    const from = [P.x - z.x, P.z - z.z], to = [fw[0] - z.x, fw[1] - z.z];
    Z.foodFly.push({ sp: sp, t: 0, dur: 0.9, from: from, to: to, done: () => {
      if (best) { best.state = "feed"; const back = 0.4 + (best.kind === "voi" ? 1.6 : best.kind === "huou" ? 0.7 : 0), L0 = Math.hypot(fl[0], fl[1]) || 1; best.tx = fl[0] - fl[0] / L0 * back; best.tz = fl[1] - fl[1] / L0 * back; best.fx = fl[0]; best.fz = fl[1]; best.ty = 0; best.onEat = true; Z.feedAn = best; Z.feedPen = pen; }
      setTimeout(() => { const ok = !!best; for (let i = 0; i < 5; i++) { const h = z.sprite("❤️", 0.55); const head = new THREE.Vector3(); (best && best.head ? best.head : pen.g).getWorldPosition(head); h.position.set(head.x - z.x + (Math.random() - 0.5) * 0.8, head.y + 0.3 + i * 0.15, head.z - z.z + (Math.random() - 0.5) * 0.8); z.hearts.push({ sp: h, t: 0, life: 1.8 + i * 0.2, vy: 0.8 }); }
        const isNew = addTem(pen.a.id); speak([{ key: "x:an", text: D.an, lang: "vi" }], () => afterTem(isNew, true)); Z.feeding = false; render(true); }, best ? 2600 : 600);
    } });
  }

  // vị trí người chơi trong toạ độ của chuồng: lx, lz và khoảng cách tới hàng rào (0 nếu ở trong)
  const NEAR = 4.5;
  function penLocal(pen, wx, wz) {
    const z = KDT.zoo, gp = pen.g.position, r = pen.g.rotation.y, dx = wx - z.x - gp.x, dz = wz - z.z - gp.z;
    const lx = dx * Math.cos(r) - dz * Math.sin(r), lz = dx * Math.sin(r) + dz * Math.cos(r), hx = pen.p.w / 2, hz = pen.p.d / 2;
    return { lx: lx, lz: lz, hx: hx, hz: hz, d: Math.hypot(Math.max(Math.abs(lx) - hx, 0), Math.max(Math.abs(lz) - hz, 0)) };
  }
  // ---------- mỗi khung hình ----------
  let lastT = 0; Z.weak = !!(window.KDT_MAY && KDT_MAY.muc === "nhe");
  function tick(t, dt, campos) {
    const z = KDT.zoo; if (!z) return;
    dt = Math.min(0.1, dt || Math.max(0, t - lastT)); lastT = t;
    const far = campos ? Math.hypot(campos.x - z.x, campos.z - z.z) : 0, vis = far < (Z.weak ? 150 : 230);
    z.pens.forEach((p) => { p.g.visible = vis || far < 600; p.list.forEach((an) => { an.g.visible = vis; }); });
    if (vis && z.deco) tickDeco(z.deco, t);
    if (vis && campos) updateDetail(z, campos);
    if (vis) { z.pens.forEach((p) => p.list.forEach((an) => tickAnimal(an, t, dt))); z.jet.scale.set(1, 3.4 + Math.sin(t * 2.3) * 0.6, 1); z.jet.position.y = 2.4 + z.jet.scale.y / 2; }
    // đồ ăn bay
    for (let i = Z.foodFly.length - 1; i >= 0; i--) { const f = Z.foodFly[i]; f.t += dt; const k = Math.min(1, f.t / f.dur); f.sp.position.set(f.from[0] + (f.to[0] - f.from[0]) * k, 1.3 + Math.sin(k * Math.PI) * 2.2 - k * 1.0, f.from[1] + (f.to[1] - f.from[1]) * k);
      if (k >= 1) { Z.foodFly.splice(i, 1); setTimeout(() => { f.sp.parent && f.sp.parent.remove(f.sp); f.sp.material.dispose(); }, 2400); f.done(); } }
    for (let i = z.hearts.length - 1; i >= 0; i--) { const h = z.hearts[i]; h.t += dt; h.sp.position.y += h.vy * dt; h.sp.material.opacity = Math.max(0, 1 - h.t / h.life); if (h.t >= h.life) { h.sp.parent && h.sp.parent.remove(h.sp); h.sp.material.dispose(); z.hearts.splice(i, 1); } }
    // người chơi
    const app = window.KDT_APP; if (!app || !app.state || !Z.ui) return;
    const st = app.state(), P = st.P, walk = st.mode === "walk" && !P.in;
    const inZoo = walk && z.inside(P.x, P.z);
    if (inZoo !== Z.inZoo) { Z.inZoo = inZoo; if (inZoo && !Z.greeted) { Z.greeted = true; setTimeout(() => speak([{ key: "x:chao", text: D.chao, lang: "vi" }]), 400); } if (!inZoo) { Z.find = null; } }
    if (!inZoo) { if (Z.near) Z.near.p.attract = null; Z.near = null; render(); return; }
    let near = null, nd = NEAR; z.pens.forEach((p) => { const q = penLocal(p, P.x, P.z); if (q.d < nd) { nd = q.d; near = p; } });
    if (near !== Z.near) {
      if (Z.near) Z.near.p.attract = null;
      Z.near = near;
      if (near) near.list.forEach((an) => { if (an.state === "idle" || an.state === "walk") { an.state = "idle"; an.t = Math.random() * 0.8; } });   // bạn thú lại gần ngay
    }
    if (near) { const q = penLocal(near, P.x, P.z), ox = Math.abs(q.lx) - q.hx, oz = Math.abs(q.lz) - q.hz;
      near.p.attract = ox > oz ? { side: "x", sg: Math.sign(q.lx) || 1, lz: q.lz } : { side: "z", sg: Math.sign(q.lz) || 1, lx: q.lx }; }
    if (Z.find) {
      const fp = Z.find.pen, dx = fp.vp[0] - P.x, dz = fp.vp[1] - P.z, d = Math.hypot(dx, dz);
      if (penLocal(fp, P.x, P.z).d < NEAR) { const a = Z.find.a; Z.find = null; toast("🎉 Đúng rồi! " + a.emoji + " " + a.ten); const isNew = addTem(a.id); speak([{ key: "x:dung", text: D.dung, lang: "vi" }, { key: "en:" + a.id, text: a.en, lang: "en" }], () => afterTem(isNew, true)); celebrate(); }
      else { Z.find.dist = Math.round(d); const ang = Math.atan2(dx, -dz), yaw = st.look ? st.look.yaw : P.yaw; Z.find.arrow = Math.round(wrap(ang - yaw) * 180 / Math.PI / 10) * 10; }
    }
    render();
  }

  // gắn vào vòng lặp: KDN.update(clock, dt, camera.position) được gọi mỗi khung hình
  function hook() {
    if (!window.KDN || KDN._zoo) return; KDN._zoo = true; const u = KDN.update;
    KDN.update = function (t, dt, cp) { const r = u.apply(this, arguments); try { tick(t, dt, cp); } catch (e) { if (!Z.err) { Z.err = e; console.error(e); } } return r; };
  }
  hook();
  document.addEventListener("DOMContentLoaded", () => { hook(); buildUI(); });
  if (document.readyState !== "loading") buildUI();
  KDT.zooApi = { Z: Z, act: act, getTem: getTem, tick: tick, render: render };
})();
