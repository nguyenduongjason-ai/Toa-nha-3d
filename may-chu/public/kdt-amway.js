"use strict";
// ===== Tòa nhà Amway (hệ thống 7Well) trong khu đô thị 3D =====
// Dựng theo tài liệu "Dự án ứng dụng triết lý giáo dục tận gốc vào xây dựng sự nghiệp kinh doanh Amway trường tồn (hệ thống 7Well)".
// 10 tầng, mỗi tầng ứng với một hoạt động / ban trong tài liệu. Cách chia tầng là SUY LUẬN của người dựng (tài liệu không ghi số tầng):
// sửa danh sách KDT.AMWAY_FLOORS bên dưới khi có phương án chính thức.
// KHÔNG dùng số ngẫu nhiên (rnd) để không làm đổi bố cục nhà/địa chỉ của phần còn lại của khu.
(function () {
  const FLOORS = [
    { n: 1, ten: "Sảnh 7Well", mau: "#f4b942", mota: "Sảnh đón tiếp. Có tuyên bố của hệ thống 7Well, tầm nhìn 2026–2028 và khu trưng bày sản phẩm Nutrilite, Artistry.", y: ["Slogan: Giúp mọi người có cuộc sống tốt đẹp hơn, khỏe mạnh hơn.", "Sứ mệnh: trao đi giá trị làm chủ kinh doanh sức khỏe, sắc đẹp cho mọi người để xây dựng sự nghiệp kinh doanh Amway trường tồn."] },
    { n: 2, ten: "Chăm sóc sức khỏe – sắc đẹp", mau: "#e86f68", mota: "Dành cho người đang có vấn nạn sức khỏe hoặc sắc đẹp (thiếu năng lượng, tiêu hóa, miễn dịch, tim mạch; da sạm, lão hóa sớm, rụng tóc).", y: ["Xử lý vấn đề hiện tại bằng giải pháp dinh dưỡng Nutrilite, Artistry.", "Chương trình: 21 ngày nâng cao hệ miễn dịch, 30 ngày cải thiện tiêu hóa, 10 ngày bổ sung Collagen làm sáng da, 15 ngày cải thiện tóc và da.", "Nhà phân phối hoặc chuyên gia theo dõi kết quả từng giai đoạn, tổ chức buổi minh họa và chia sẻ hiện thực."] },
    { n: 3, ten: "Nâng tầm nhận thức sức khỏe – sắc đẹp", mau: "#4aa3df", mota: "Lớp học và workshop cho khách hàng và Nhà phân phối mới về vai trò của dinh dưỡng và khoa học chăm sóc sức khỏe, sắc đẹp.", y: ["Lớp định kỳ: Nhận thức đủ đầy về dinh dưỡng Nutrilite; về sản phẩm Artistry trong chăm sóc da hằng ngày.", "Chuyên gia dinh dưỡng Nutrilite; Thấu hiểu làn da; Khoa học thể thao và vận động; Dinh dưỡng chế biến món ăn; Nhận thức về Khí và về Nước trong cuộc sống.", "Học trực tiếp và trực tuyến, có tài liệu, video, cẩm nang và nhóm học tập."] },
    { n: 4, ten: "Làm chủ sức khỏe – sắc đẹp", mau: "#3fbf8f", mota: "Chăm sóc chủ động, lâu dài cho người đã xử lý xong vấn đề ban đầu và muốn duy trì lối sống lành mạnh, sắc đẹp bền vững.", y: ["Chương trình chuyên đề: 60 ngày chuẩn hóa tế bào, 30 ngày trẻ hóa làn da, 21 ngày cải thiện vóc dáng, 100 ngày vận động nâng tầm sức khỏe, 100 ngày thay đổi sức khỏe gia đình.", "Lộ trình cá nhân hóa theo tháng hoặc quý, tư vấn liên tục, chia sẻ câu chuyện thực tế."] },
    { n: 5, ten: "Thấu hiểu nội tâm", mau: "#8e6fd1", mota: "Lớp thấu hiểu nội tâm: Biết – Tin – Hiểu tam giác hiện thực, cấu trúc con người, công thức cội nguồn.", y: ["Mục tiêu: làm chủ nội tâm, tâm thái an vui, trân trọng biết ơn, bao dung.", "Đây là nền để làm chủ sức khỏe, mối quan hệ và tài chính."] },
    { n: 6, ten: "Làm giàu toàn diện", mau: "#f08a3c", mota: "Cộng đồng gắn kết: phát triển toàn diện về Sức khỏe, Nội tâm, Mối quan hệ và Tài chính.", y: ["7 sự giàu: trí tuệ, tâm thái, nhân cách, phẩm chất, năng lực, thể chất, vật chất (nhận thức đủ đầy về tiền).", "Sinh hoạt cộng đồng củng cố niềm tin, thúc đẩy hợp tác bền vững."] },
    { n: 7, ten: "Ban Đào tạo và Phát triển", mau: "#2f8fa5", mota: "Lộ trình đào tạo rõ ràng cho Nhà phân phối mới và Nhà lãnh đạo 7Well: từ kiến thức sản phẩm đến bán hàng, phát triển đội nhóm và làm người.", y: ["Đào tạo chuyên gia dinh dưỡng Nutrilite và kỹ năng tư vấn.", "Xây thương hiệu cá nhân cho Nhà phân phối, giao lưu học hỏi giữa các hệ thống."] },
    { n: 8, ten: "Ban Vận hành và Hỗ trợ Kinh doanh", mau: "#7d8fa0", mota: "Quy chế, quy trình, quy định hoạt động; kế hoạch tài chính phát triển và vận hành hệ thống; hỗ trợ cá nhân hóa và liên kết đội nhóm.", y: ["Mỗi thành viên có lộ trình phát triển riêng theo nhu cầu và mục tiêu.", "Hỗ trợ liên tục giữa các tuyến để phát triển đồng đều."] },
    { n: 9, ten: "Ban Văn hóa và Truyền thông", mau: "#d65f9b", mota: "Xây môi trường thích ở gần: vui vẻ, hy vọng, niềm tin, trí tuệ, trân trọng biết ơn, yêu thương, bao dung, khiêm tốn, chân thật.", y: ["Quảng bá và công bố dự án, sự kiện trực tiếp và trực tuyến.", "Văn hóa gắn kết toàn diện; 6 chữ vàng trong hành động: đơn giản, vui vẻ, tin tưởng, nhẹ nhàng, thường xuyên, dụng tâm."] },
    { n: 10, ten: "Hội đồng Lãnh đạo và Cố vấn chiến lược", mau: "#c9a227", mota: "Tầng cao nhất: Hội đồng lãnh đạo hệ thống (10 thành viên, định hướng 20) và Cố vấn chiến lược; đặt tầm nhìn và theo dõi mục tiêu.", y: ["Tầm nhìn 2026–2028: 10.000 nhà phân phối, 500 Founder Platinum, 20 Diamond.", "Chân dung nhà lãnh đạo 7Well: Doanh nhân văn hóa – Lãnh đạo toàn năng.", "Tôn chỉ: Doanh chủ xây dựng con người – con người xây dựng kinh doanh."] }
  ];
  KDT.AMWAY_FLOORS = FLOORS;
  KDT.AMWAY_INFO = {
    ten: "Tòa nhà Amway",
    he: "Hệ thống 7Well",
    slogan: "Giúp mọi người có cuộc sống tốt đẹp hơn, khỏe mạnh hơn.",
    mota: "Tòa nhà Amway của hệ thống 7Well: 10 tầng, từ sảnh đón tiếp và chăm sóc sức khỏe – sắc đẹp ở dưới, lên lớp học, nội tâm, các ban điều hành, đến Hội đồng lãnh đạo ở trên cùng. Bấm “Xem các tầng” để đọc từng tầng."
  };

  // câu, ví dụ "Tầng 3 · Nâng tầm nhận thức…", vẽ thành tấm biển dán trên mặt tiền
  function signTex(c, f) {
    return c.canvasTex(1024, 96, (g, w, h) => {
      g.fillStyle = "rgba(10,28,40,.86)"; g.fillRect(0, 0, w, h);
      g.fillStyle = f.mau; g.fillRect(0, 0, 150, h);
      g.fillStyle = "#fff"; g.font = "bold 62px 'Times New Roman',serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("T" + f.n, 75, h / 2 + 3);
      g.textAlign = "left"; g.fillStyle = "#fff"; let s = 64; g.font = "bold " + s + "px 'Times New Roman',serif";
      while (g.measureText(f.ten).width > w - 190 && s > 24) { s -= 2; g.font = "bold " + s + "px 'Times New Roman',serif"; }
      g.fillText(f.ten, 172, h / 2 + 3);
    }, [1, 1]);
  }
  function bannerTex(c) {
    return c.canvasTex(1024, 160, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "#0d3b57"); gr.addColorStop(1, "#14627a"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = "#f4c95d"; g.lineWidth = 5; g.strokeRect(8, 8, w - 16, h - 16);
      g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 84px 'Times New Roman',serif"; g.fillText("TÒA NHÀ AMWAY", w / 2, h * 0.42);
      g.font = "italic 36px 'Times New Roman',serif"; g.fillStyle = "#f4c95d"; g.fillText("Hệ thống 7Well · Làm giàu toàn diện", w / 2, h * 0.80);
    }, [1, 1]);
  }
  // cửa kính nhiều ô: 1 ô = 3 m; ban đêm sáng đèn theo mẫu cố định
  function glassTex(c, lit, seedOff) {
    return c.canvasTex(128, 128, (g, w, h) => {
      if (lit) {
        g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
        g.fillStyle = seedOff % 3 ? "#ffd48a" : "#bfe3ff"; g.fillRect(6, 24, w - 12, h - 56);        // mọi tầng đều sáng đèn (tòa nhà đang hoạt động)
      } else {
        g.fillStyle = "#cfd8de"; g.fillRect(0, 0, w, h);
        const gr = g.createLinearGradient(0, 22, w, h - 30); gr.addColorStop(0, "#9fd0e4"); gr.addColorStop(1, "#3d86a6"); g.fillStyle = gr; g.fillRect(6, 22, w - 12, h - 52);
        g.fillStyle = "rgba(255,255,255,.28)"; g.beginPath(); g.moveTo(14, h - 30); g.lineTo(60, 22); g.lineTo(84, 22); g.lineTo(38, h - 30); g.fill();
        g.fillStyle = "#b7c2c9"; g.fillRect(0, h - 24, w, 24);
      }
    }, [1, 1]);
  }

  // c: { T, world, L, lay, canvasTex, flatRect, obb, kout, mkPaving, glowMats, mats }
  KDT.buildAmway = function (c) {
    const T = c.T, PI = Math.PI, world = c.world, L = c.L, UB = new T.BoxGeometry(1, 1, 1);
    const C = [185, -128], F = [-0.78, 0.62], fl = Math.hypot(F[0], F[1]); F[0] /= fl; F[1] /= fl;           // vị trí và hướng cửa chính
    const th = Math.atan2(F[0], F[1]);
    const grp = new T.Group(); grp.position.set(C[0], 0, C[1]); grp.rotation.y = th; world.add(grp);
    const box = (w, h, d, x, y, z, mat, shadow) => { const m = new T.Mesh(UB, mat); m.scale.set(w, h, d); m.position.set(x, y, z); if (shadow !== false) { m.castShadow = true; m.receiveShadow = true; } grp.add(m); return m; };
    const stone = L(0xe9e4d8), dark = L(0x33414c), metal = L(0xc8cfd5);

    // kính: 3 cỡ bề rộng (rộng, vừa, hẹp), mỗi cỡ một vật liệu có họa tiết lặp theo bề rộng
    const glassMat = {};
    const mkGlass = (w, key, k) => {
      if (glassMat[key]) return glassMat[key];
      const d = glassTex(c, false, k), e = glassTex(c, true, k); d.repeat.set(w / 3, 1); e.repeat.set(w / 3, 1);
      const m = new T.MeshPhongMaterial({ color: 0xffffff, map: d, emissive: 0xffffff, emissiveMap: e, emissiveIntensity: 0, specular: 0xaad4ee, shininess: 80 });
      c.glowMats.push(m); glassMat[key] = m; return m;
    };

    // ----- tầng 1: sảnh (bục đế) -----
    const f1 = FLOORS[0], H1 = 6.2, W1 = 34, D1 = 26;
    box(W1 + 1.2, 0.6, D1 + 1.2, 0, 0.3, 0, stone);                                                  // bệ
    box(W1, H1 - 0.6, D1, 0, 0.6 + (H1 - 0.6) / 2, 0, mkGlass(W1, "w1", 1));                          // tường kính sảnh
    box(W1 + 1, 0.55, D1 + 1, 0, H1 + 0.27, 0, new T.MeshLambertMaterial({ color: new T.Color(f1.mau) }));
    [-1, 1].forEach((s) => { box(1.6, H1, 1.6, s * (W1 / 2 + 0.1), H1 / 2, D1 / 2 + 0.1, stone); });
    // mái đón và cột trước cửa
    box(16, 0.5, 7, 0, 4.9, D1 / 2 + 3.5, stone);
    [-6.5, 6.5].forEach((x) => box(0.7, 4.7, 0.7, x, 2.35, D1 / 2 + 6.3, metal));
    for (let i = 0; i < 3; i++) box(14 + i * 2, 0.2, 1.1, 0, 0.1 + i * 0.2, D1 / 2 + 7.2 - i * 0.8, stone);      // bậc thềm
    box(5.4, 3.6, 0.3, 0, 2.0, D1 / 2 + 0.05, dark);                                                   // cửa chính
    for (let k = 1; k < Math.round(W1 / 3); k++) { const x = -W1 / 2 + k * 3; if (Math.abs(x) > 3.2) box(0.14, H1 - 0.6, 0.22, x, 0.6 + (H1 - 0.6) / 2, D1 / 2 + 0.06, metal, false); }
    box(5.8, 0.18, 0.5, 0, 3.9, D1 / 2 + 0.2, new T.MeshBasicMaterial({ color: 0xf4c95d }), false);          // dải vàng trên cửa chính
    [-1, 1].forEach((s) => box(0.35, 3.6, 0.3, s * 2.9, 2.0, D1 / 2 + 0.1, metal, false));

    // ----- tầng 2 đến 10 -----
    const fls = [null, { elev: 0.62, ceil: H1, hx: W1 / 2 - 0.6, hz: D1 / 2 - 0.6 }];                    // độ cao sàn/trần và nửa kích thước bên trong từng tầng
    const FH = 4.2; let y = H1 + 0.55;
    const dims = (n) => n <= 6 ? { w: 26, d: 20, key: "w2" } : n <= 9 ? { w: 22, d: 17, key: "w3" } : { w: 18, d: 14, key: "w4" };
    const signs = [];
    FLOORS.slice(1).forEach((f) => {
      const dm = dims(f.n), h = f.n === 10 ? 5.2 : FH, g = mkGlass(dm.w, dm.key, f.n);
      box(dm.w, h, dm.d, 0, y + h / 2, 0, g);
      box(dm.w + 0.8, 0.5, dm.d + 0.8, 0, y + h + 0.25, 0, new T.MeshLambertMaterial({ color: new T.Color(f.mau) }));
      [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => box(0.55, h, 0.55, sx * dm.w / 2, y + h / 2, sz * dm.d / 2, metal, false)));          // cột góc
      // khung đứng (mullion) trước và hai bên mặt kính cho mặt tiền có nhịp
      for (let k = 1; k < Math.round(dm.w / 3); k++) { const x = -dm.w / 2 + k * 3; box(0.14, h, 0.22, x, y + h / 2, dm.d / 2 + 0.06, metal, false); }
      for (let k = 1; k < Math.round(dm.d / 3); k++) { const z = -dm.d / 2 + k * 3; [-1, 1].forEach((sx) => box(0.22, h, 0.14, sx * (dm.w / 2 + 0.06), y + h / 2, z, metal, false)); }
      box(dm.w, 0.12, 0.3, 0, y + 0.06, dm.d / 2 + 0.1, dark, false);
      // biển tên tầng dán mặt tiền
      const tex = signTex(c, f), sm = new T.MeshBasicMaterial({ map: tex, transparent: false, fog: true }); sm.polygonOffset = true; sm.polygonOffsetFactor = -2; sm.polygonOffsetUnits = -2;
      const sp = new T.Mesh(new T.PlaneGeometry(Math.min(dm.w - 2, 16), 1.5), sm); sp.position.set(0, y + h * 0.5, dm.d / 2 + 0.07); grp.add(sp); signs.push(sp);
      fls[f.n] = { elev: y, ceil: y + h, hx: dm.w / 2 - 0.6, hz: dm.d / 2 - 0.6 };
      y += h + 0.5;
    });
    const top = y;                                                                                           // mặt mái
    // ----- mái: vườn, 7 trụ màu "7 sự giàu", biển lớn -----
    box(18.6, 0.9, 14.6, 0, top + 0.45, 0, stone);
    const g7 = ["#ef5350", "#fb8c00", "#fdd835", "#43a047", "#1e88e5", "#5e35b1", "#d81b60"];
    g7.forEach((col, i) => box(0.9, 5 + i * 1.3, 0.9, -5.7 + i * 1.9, top + 0.9 + (5 + i * 1.3) / 2, -4.2, new T.MeshLambertMaterial({ color: new T.Color(col), emissive: new T.Color(col), emissiveIntensity: 0.18 })));
    [-1, 1].forEach((sx) => box(3, 1.2, 12, sx * 7.2, top + 1.5, 0, L(0x5ea04a), false));                                                  // vườn mái
    const bt = bannerTex(c), bm = new T.MeshBasicMaterial({ map: bt, side: T.DoubleSide }); bm.polygonOffset = true; bm.polygonOffsetFactor = -2; bm.polygonOffsetUnits = -2;
    const ban = new T.Mesh(new T.PlaneGeometry(17, 2.65), bm); ban.position.set(0, top + 3.1, 5.2); grp.add(ban);
    [-7.5, 7.5].forEach((x) => box(0.3, 3.4, 0.3, x, top + 1.7, 5.2, metal, false));
    box(18, 0.4, 0.3, 0, top + 0.9, 5.2, metal, false);

    // ----- sân trước và cây cảnh -----
    const plaza = [C[0] + F[0] * 25, C[1] + F[1] * 25];
    c.flatRect(plaza[0], plaza[1], 46, 30, -th, 0.09, c.mkPaving(8, 5));
    c.flatRect(plaza[0], plaza[1], 8, 28, -th, 0.11, c.lay(L(0xd8c58a), 3));                              // lối chính vàng nhạt
    const pm = L(0x4f9a43), pb = L(0xb8b2a4);
    [-1, 1].forEach((s) => { for (let i = 0; i < 3; i++) { const lx = s * (12 + i * 3.6), lz = 20 + i * 1.5;
      const wx = C[0] + Math.cos(th) * lx + Math.sin(th) * lz, wz = C[1] - Math.sin(th) * lx + Math.cos(th) * lz;
      const b = new T.Mesh(new T.CylinderGeometry(1.5, 1.7, 0.7, 10), pb); b.position.set(wx, 0.4, wz); world.add(b);
      const t = new T.Mesh(new T.IcosahedronGeometry(1.6, 1), pm); t.position.set(wx, 2.0, wz); t.scale.set(1, 1.2, 1); t.castShadow = true; world.add(t); } });
    // đèn trụ hai bên lối chính, sáng ấm
    [-1, 1].forEach((s) => { for (let i = 0; i < 4; i++) { const lx = s * 5.2, lz = 14 + i * 7, wx = C[0] + Math.cos(th) * lx + Math.sin(th) * lz, wz = C[1] - Math.sin(th) * lx + Math.cos(th) * lz;
      const lp = new T.Mesh(new T.CylinderGeometry(0.07, 0.09, 3.6, 6), metal); lp.position.set(wx, 1.8, wz); world.add(lp);
      const lb = new T.Mesh(new T.SphereGeometry(0.32, 10, 8), new T.MeshBasicMaterial({ color: 0xfff1c4 })); lb.position.set(wx, 3.75, wz); world.add(lb); } });
    // cột cờ (cờ trơn màu xanh ngọc và vàng; không dùng nhãn hiệu)
    [-1, 1].forEach((s) => { const lx = s * 8.5, lz = 20.5, wx = C[0] + Math.cos(th) * lx + Math.sin(th) * lz, wz = C[1] - Math.sin(th) * lx + Math.cos(th) * lz;
      const p = new T.Mesh(new T.CylinderGeometry(0.08, 0.1, 9, 6), metal); p.position.set(wx, 4.5, wz); world.add(p);
      const fg = new T.Mesh(new T.PlaneGeometry(2.4, 1.4), new T.MeshBasicMaterial({ color: s < 0 ? 0x14a4a0 : 0xf4c95d, side: T.DoubleSide })); fg.position.set(wx + Math.cos(th) * 1.3, 8.1, wz - Math.sin(th) * 1.3); fg.rotation.y = th; world.add(fg); });

    // ----- va chạm, vùng không trồng cây -----
    c.obb(C[0], C[1], th, W1 / 2 + 1, D1 / 2 + 1, "amway");
    c.obb(C[0] + F[0] * 17, C[1] + F[1] * 17, th, 8, 3, "amway");                         // mái đón trước cửa (cột)
    c.kout(C[0], C[1], th, 22, 17); c.kout(plaza[0], plaza[1], th, 25, 17);

    const door = [C[0] + F[0] * (D1 / 2 + 11), C[1] + F[1] * (D1 / 2 + 11)];
    KDT.amway = { x: C[0], z: C[1], door: door, f: F, h: top + 9, th: th, plaza: plaza, W: W1, D: D1, grp: grp, signs: signs, fl: fls, cur: 0 };
    if (KDT.buildAmwayInterior) KDT.buildAmwayInterior(c);
    return KDT.amway;
  };
})();
