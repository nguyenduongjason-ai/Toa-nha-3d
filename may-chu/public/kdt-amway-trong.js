"use strict";
// ===== Nội thất 10 tầng của Tòa nhà Amway (hệ thống 7Well) =====
// Nạp sau kdt-amway.js. Mỗi tầng chỉ được dựng khi có người vào lần đầu (tiết kiệm bộ nhớ trên điện thoại).
// Toạ độ "cục bộ" của tòa nhà: x ngang, z sâu (+z là mặt tiền có cửa), gốc ở tâm tòa nhà. Chiều cao tính từ sàn tầng.
// KHÔNG dùng rnd của khu đô thị.
(function () {
  const PI = Math.PI;
  KDT.amwayGuides = [];

  // ---------- họa tiết chữ ----------
  function wrapText(g, text, maxW) {
    const words = String(text).split(" "), lines = []; let cur = "";
    words.forEach((w) => { const t = cur ? cur + " " + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }
  // bảng thông tin: tiêu đề trên nền màu tầng, các ý bên dưới
  function boardTex(c, title, items, col, bullets) {
    return c.canvasTex(768, 384, (g, w, h) => {
      g.fillStyle = "#f8f5ec"; g.fillRect(0, 0, w, h); g.fillStyle = col; g.fillRect(0, 0, w, 74);
      g.fillStyle = "#fff"; g.textBaseline = "middle"; g.textAlign = "left"; let s = 38; g.font = "bold " + s + "px 'Times New Roman',serif";
      while (g.measureText(title).width > w - 40 && s > 20) { s -= 2; g.font = "bold " + s + "px 'Times New Roman',serif"; }
      g.fillText(title, 20, 38);
      g.fillStyle = "#1f2d36"; g.textBaseline = "top";
      let fs = 30, lines;
      for (; fs >= 17; fs -= 1) {
        g.font = fs + "px 'Times New Roman',serif"; lines = [];
        items.forEach((t) => { wrapText(g, (bullets ? "• " : "") + t, w - 44).forEach((ln, i) => lines.push({ t: i ? "   " + ln : ln, gap: i === 0 })); });
        if (lines.length * fs * 1.22 + items.length * 5 < h - 98) break;
      }
      let y = 88; lines.forEach((l) => { if (l.gap) y += 5; g.fillText(l.t, 22, y); y += fs * 1.22; });
      g.fillStyle = col; g.fillRect(0, h - 8, w, 8);
    }, [1, 1]);
  }
  function labelTex(c, text, bg, fg, w, h, size) {
    return c.canvasTex(w || 512, h || 96, (g, W, H) => {
      g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg || "#fff"; g.textAlign = "center"; g.textBaseline = "middle";
      let s = size || 50; g.font = "bold " + s + "px 'Times New Roman',serif"; while (g.measureText(text).width > W - 24 && s > 16) { s -= 2; g.font = "bold " + s + "px 'Times New Roman',serif"; }
      g.fillText(text, W / 2, H / 2 + 2);
    }, [1, 1]);
  }
  // bảng trạm câu chuyện: chữ lớn (năm) + tên trạm + các ý ngắn
  function storyTex(c, st, i, n, col) {
    return c.canvasTex(640, 480, (g, w, h) => {
      g.fillStyle = "#fbf8ef"; g.fillRect(0, 0, w, h); g.fillStyle = col; g.fillRect(0, 0, w, 150);
      g.fillStyle = "#fff"; g.textAlign = "left"; g.textBaseline = "middle";
      let s = 96; g.font = "bold " + s + "px 'Times New Roman',serif"; while (g.measureText(st.nam).width > w - 40 && s > 30) { s -= 4; g.font = "bold " + s + "px 'Times New Roman',serif"; } g.fillText(st.nam, 24, 78);
      g.fillStyle = "#13303f"; let t = 40; g.font = "bold " + t + "px 'Times New Roman',serif"; while (g.measureText(st.ten).width > w - 40 && t > 22) { t -= 2; g.font = "bold " + t + "px 'Times New Roman',serif"; } g.fillText(st.ten, 24, 192);
      g.textBaseline = "top"; let fs = 30, lines;
      for (; fs >= 18; fs--) { g.font = fs + "px 'Times New Roman',serif"; lines = []; st.tom.forEach((x) => wrapText(g, "• " + x, w - 48).forEach((ln, k) => lines.push({ t: k ? "   " + ln : ln, gap: k === 0 }))); if (lines.length * fs * 1.22 + st.tom.length * 6 < 215) break; }
      let y = 224; g.fillStyle = "#26414f"; lines.forEach((l) => { if (l.gap) y += 6; g.fillText(l.t, 24, y); y += fs * 1.22; });
      g.fillStyle = col; g.fillRect(0, h - 40, w, 40); g.fillStyle = "#fff"; g.textBaseline = "middle"; g.font = "bold 24px 'Times New Roman',serif"; g.fillText("Trạm " + (i + 1) + "/" + n + " · bấm “Nghe câu chuyện”", 24, h - 20);
    }, [1, 1]);
  }
  const screens = []; KDT.amwayKiosks = {};
  // nội dung màn hình học: tên khóa, tiến độ; kiosk bên trái: bài học, bên phải: kiểm tra
  function drawLearn(g, w, h, n, side) {
    const fd = KDT.AMWAY_FLOORS[n - 1], L = KDT.AMWAY_LEARN && KDT.AMWAY_LEARN[n - 1], inf = KDT.amwayLearnInfo ? KDT.amwayLearnInfo(n) : { done: 0, mods: 3, score: -1, passed: false, total: 3 };
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#102838"); gr.addColorStop(1, "#0a1822"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = fd.mau; g.fillRect(0, 0, w, 86); g.fillStyle = "#fff"; g.textBaseline = "middle"; g.textAlign = "left"; g.font = "bold 40px 'Times New Roman',serif"; g.fillText("HỌC · TẦNG " + n, 28, 44);
    g.textAlign = "right"; g.font = "28px 'Times New Roman',serif"; g.fillText(side ? "Kiểm tra" : "Bài học", w - 28, 44);
    g.textAlign = "left"; g.fillStyle = "#ffd48a"; let s = 54; g.font = "bold " + s + "px 'Times New Roman',serif"; while (g.measureText(fd.ten).width > w - 56 && s > 26) { s -= 2; g.font = "bold " + s + "px 'Times New Roman',serif"; } g.fillText(fd.ten, 28, 150);
    g.fillStyle = "#cfe6f2"; g.font = "28px 'Times New Roman',serif"; const goal = L ? L.goal : ""; let ln = "", y = 214; goal.split(" ").forEach((wd) => { const t = ln ? ln + " " + wd : wd; if (g.measureText(t).width > w - 56 && ln) { g.fillText(ln, 28, y); y += 36; ln = wd; } else ln = t; }); if (ln) g.fillText(ln, 28, y);
    const frac = side ? (inf.passed ? 1 : inf.score >= 0 ? 0.5 : 0) : inf.done / Math.max(1, inf.mods);
    g.fillStyle = "rgba(255,255,255,.16)"; g.fillRect(28, h - 118, w - 56, 18); g.fillStyle = inf.passed ? "#43a047" : fd.mau; g.fillRect(28, h - 118, (w - 56) * frac, 18);
    g.fillStyle = "#fff"; g.font = "bold 30px 'Times New Roman',serif"; g.fillText(side ? (inf.passed ? "✓ Đã đạt " + inf.score + "/" + inf.total : inf.score >= 0 ? "Chưa đạt: " + inf.score + "/" + inf.total : inf.total + " câu hỏi trắc nghiệm") : inf.done + "/" + inf.mods + " bài đã học", 28, h - 70);
    g.fillStyle = "#4fd8cc"; g.font = "bold 26px 'Times New Roman',serif"; g.fillText("Lại gần và bấm nút “Học tại màn hình”", 28, h - 28);
  }
  function learnTex(c, n, side) { return c.canvasTex(704, 424, (g, w, h) => drawLearn(g, w, h, n, side), [1, 1]); }
  KDT.amwayRefreshScreens = function () { screens.forEach((s) => { const t = s.mesh.material.map, cv = t.image; drawLearn(cv.getContext("2d"), cv.width, cv.height, s.n, s.i); t.needsUpdate = true; }); };
  function visionTex(c) {
    return c.canvasTex(768, 384, (g, w, h) => {
      g.fillStyle = "#0f2f45"; g.fillRect(0, 0, w, h); g.fillStyle = "#f4c95d"; g.textAlign = "center"; g.textBaseline = "middle";
      g.font = "bold 36px 'Times New Roman',serif"; g.fillText("TẦM NHÌN 2026 – 2028", w / 2, 40);
      [["10.000", "nhà phân phối"], ["500", "Founder Platinum"], ["20", "Diamond"]].forEach((r, i) => {
        const x = w / 6 + i * w / 3; g.fillStyle = "#fff"; g.font = "bold 76px 'Times New Roman',serif"; g.fillText(r[0], x, 160); g.fillStyle = "#bfe3ff"; g.font = "28px 'Times New Roman',serif"; g.fillText(r[1], x, 224);
      });
      g.fillStyle = "#f4c95d"; g.font = "italic 28px 'Times New Roman',serif"; g.fillText("Doanh chủ xây dựng con người – con người xây dựng kinh doanh", w / 2, 320);
    }, [1, 1]);
  }
  function sevenTex(c) {
    const ten = [["Trí tuệ", "#1e88e5"], ["Tâm thái", "#43a047"], ["Nhân cách", "#fdd835"], ["Phẩm chất", "#fb8c00"], ["Năng lực", "#ef5350"], ["Thể chất", "#d81b60"], ["Vật chất", "#5e35b1"]];
    return c.canvasTex(768, 384, (g, w, h) => {
      g.fillStyle = "#fbf8ef"; g.fillRect(0, 0, w, h); g.fillStyle = "#1f2d36"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 38px 'Times New Roman',serif"; g.fillText("7 SỰ GIÀU TOÀN DIỆN", w / 2, 40);
      ten.forEach((t, i) => { const x = 24 + (i % 4) * 180, y = 84 + Math.floor(i / 4) * 140; g.fillStyle = t[1]; g.fillRect(x, y, 168, 124); g.fillStyle = i === 2 ? "#222" : "#fff"; g.font = "bold 30px 'Times New Roman',serif"; g.fillText("Giàu", x + 84, y + 40); g.fillText(t[0].toLowerCase(), x + 84, y + 80); });
      g.fillStyle = "#1f2d36"; g.font = "italic 26px 'Times New Roman',serif"; g.fillText("Nhận thức đủ đầy về tiền", 24 + 5.5 * 180 - 12, 84 + 140 + 62);
    }, [1, 1]);
  }
  function doorTex(c, n) {
    return c.canvasTex(256, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "#8e9aa3"); gr.addColorStop(.5, "#dfe5e9"); gr.addColorStop(1, "#8e9aa3"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = "#4a555d"; g.fillRect(w / 2 - 2, 0, 4, h); g.fillStyle = "#0e2a3a"; g.fillRect(40, 14, w - 80, 46); g.fillStyle = "#ffd48a"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 25px 'Times New Roman',serif"; g.fillText("THANG MÁY · T" + n, w / 2, 38);
      g.fillStyle = "#fff"; g.font = "bold 44px 'Times New Roman',serif"; g.fillText("▲ ▼", w / 2, 108);
    }, [1, 1]);
  }

  KDT.buildAmwayInterior = function (c) {
    const T = c.T, A = KDT.amway, FL = KDT.AMWAY_FLOORS, grp = A.grp, sin = Math.sin, cos = Math.cos;
    const UB = new T.BoxGeometry(1, 1, 1), UC = new T.CylinderGeometry(1, 1, 1, 14);
    const mc = {}, im = (col) => { const k = String(col); if (!mc[k]) { const cc = new T.Color(col); mc[k] = new T.MeshLambertMaterial({ color: cc, emissive: cc, emissiveIntensity: 0.3 }); } return mc[k]; };
    const IG = [null], obs = [null], built = [];
    for (let n = 1; n <= 10; n++) { const g = new T.Group(); g.visible = false; grp.add(g); IG[n] = g; obs[n] = []; }

    // ---------- hàm dựng đồ vật cho một tầng ----------
    function mk(n) {
      const f = A.fl[n], y0 = f.elev, g = IG[n], o = obs[n], hx = f.hx, hz = f.hz, hh = f.ceil - f.elev;
      const B = (w, h, d, x, z, col, op) => { op = op || {}; const m = new T.Mesh(UB, im(col)); m.scale.set(w, h, d); m.position.set(x, y0 + (op.y || 0) + h / 2, z); if (op.ry) m.rotation.y = op.ry; g.add(m);
        if (op.solid) { const q = op.ry && Math.abs(Math.sin(op.ry)) > 0.7, sw = q ? d : w, sd = q ? w : d; o.push({ x: x, z: z, hx: sw / 2 + 0.05, hz: sd / 2 + 0.05 }); } return m; };
      const CY = (r, h, x, z, col, op) => { op = op || {}; const m = new T.Mesh(UC, im(col)); m.scale.set(r, h, r); m.position.set(x, y0 + (op.y || 0) + h / 2, z); g.add(m); if (op.solid) o.push({ x: x, z: z, hx: r + 0.05, hz: r + 0.05 }); return m; };
      const PL = (tex, w, h, x, y, z, ry) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex })); m.position.set(x, y0 + y, z); m.rotation.y = ry || 0; g.add(m); return m; };
      const chair = (x, z, ry, col) => { col = col || 0x37474f; B(0.5, 0.08, 0.5, x, z, col, { y: 0.45, ry: ry }); B(0.08, 0.45, 0.08, x, z, 0x555555); B(0.5, 0.5, 0.08, x - sin(ry) * 0.23, z - cos(ry) * 0.23, col, { y: 0.5, ry: ry }); };
      const table = (w, d, x, z, col) => { B(w, 0.08, d, x, z, col || 0xe9e0cf, { y: 0.72, solid: true }); [-1, 1].forEach((s) => B(0.1, 0.72, d - 0.2, x + s * (w / 2 - 0.2), z, 0x6b6f73)); };
      const desk = (x, z, w, d) => { table(w, d, x, z, 0xf1ece0); B(0.62, 0.4, 0.05, x, z - d * 0.2, 0x1c2630, { y: 0.8 }); B(0.2, 0.1, 0.05, x, z - d * 0.2, 0x555b61, { y: 0.8 }); B(0.5, 0.02, 0.18, x, z + d * 0.15, 0x2b2f33, { y: 0.8 }); };
      const plant = (x, z, s) => { s = s || 1; CY(0.28 * s, 0.5 * s, x, z, 0xb08a60); const t = new T.Mesh(new T.IcosahedronGeometry(0.5 * s, 1), im(0x3f9a4a)); t.position.set(x, y0 + 0.5 * s + 0.45 * s, z); g.add(t); };
      const sofa = (x, z, ry, col) => { B(3, 0.45, 1.1, x, z, col, { ry: ry, solid: true }); B(3, 0.55, 0.3, x - sin(ry) * 0.45, z - cos(ry) * 0.45, col, { y: 0.4, ry: ry }); };
      const wallL = (tex, zc, yc, w, hgt) => PL(tex, w, hgt, -hx + 0.07, yc, zc, PI / 2);          // bảng gắn tường trái (hướng vào trong)
      const wallR = (tex, zc, yc, w, hgt) => PL(tex, w, hgt, hx - 0.07, yc, zc, -PI / 2);         // bảng gắn tường phải
      return { f: f, n: n, y0: y0, g: g, o: o, hx: hx, hz: hz, hh: hh, B: B, CY: CY, PL: PL, chair: chair, table: table, desk: desk, plant: plant, sofa: sofa, wallL: wallL, wallR: wallR };
    }

    // ---------- phần chung mọi tầng: sàn, trần, đèn, lõi thang, hai bảng nội dung ----------
    function common(K) {
      const f = K.f, fd = FL[K.n - 1], hx = K.hx, hz = K.hz, y0 = K.y0, g = K.g;
      // sàn có hoa văn: tầng 1 đá hoa ô vuông, các tầng khác ván gỗ; thảm màu tầng chạy từ cửa vào thang máy
      const ftex = c.canvasTex(256, 256, (q, w, h) => {
        if (K.n === 1) {
          for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { q.fillStyle = (i + j) % 2 ? "#e6e0d2" : "#f3efe6"; q.fillRect(i * 128, j * 128, 128, 128); }
          q.strokeStyle = "rgba(120,110,95,.45)"; q.lineWidth = 2; q.strokeRect(1, 1, 126, 126); q.strokeRect(129, 129, 126, 126); q.strokeRect(1, 129, 126, 126); q.strokeRect(129, 1, 126, 126);
        } else {
          for (let i = 0; i < 8; i++) { q.fillStyle = ["#c9ae80", "#bf9f6f", "#d2b98d", "#c4a577"][i % 4]; q.fillRect(0, i * 32, w, 32); q.fillStyle = "rgba(90,60,30,.35)"; q.fillRect(0, i * 32, w, 2); q.fillRect(((i * 97) % 200) + 20, i * 32, 2, 32); }
        }
      }, [hx / 2, hz / 2]);
      const fmat = new T.MeshLambertMaterial({ map: ftex, emissive: 0xffffff, emissiveMap: ftex, emissiveIntensity: 0.28 });
      const fm = new T.Mesh(new T.PlaneGeometry(hx * 2, hz * 2), fmat); fm.rotation.x = -PI / 2; fm.position.set(0, y0 + 0.03, 0); g.add(fm);
      const rug = new T.Mesh(new T.PlaneGeometry(4.4, hz * 1.2), new T.MeshLambertMaterial({ color: new T.Color(fd.mau), emissive: new T.Color(fd.mau), emissiveIntensity: 0.22 }));
      rug.rotation.x = -PI / 2; rug.position.set(0, y0 + 0.045, hz * 0.25); g.add(rug);
      const rug2 = new T.Mesh(new T.PlaneGeometry(3.8, hz * 1.2 - 0.6), im(0xf6f1e4)); rug2.rotation.x = -PI / 2; rug2.position.set(0, y0 + 0.05, hz * 0.25); g.add(rug2);
      // chân tường, khung cửa kính (cột đứng + thanh ngang) bốn phía, phào trần
      const trim = im(0xf4f1ea), steel = im(0x59656d);
      [[0, -hz + 0.12, hx * 2, 0.24], [0, hz - 0.12, hx * 2, 0.24]].forEach((s) => K.B(s[2], 0.22, s[3], s[0], s[1], 0xf4f1ea));
      [[-hx + 0.12, 0], [hx - 0.12, 0]].forEach((s) => K.B(0.24, 0.22, hz * 2, s[0], s[1], 0xf4f1ea));
      const post = (x, z) => { const m = new T.Mesh(UB, steel); m.scale.set(0.12, K.hh - 0.06, 0.12); m.position.set(x, y0 + (K.hh - 0.06) / 2, z); g.add(m); };
      for (let x = -hx; x <= hx + 0.01; x += 3.4) { post(x, hz - 0.08); if (Math.abs(x) > 3.4) post(x, -hz + 0.08); }
      for (let z = -hz; z <= hz + 0.01; z += 3.4) { post(-hx + 0.08, z); post(hx - 0.08, z); }
      [[0, hz - 0.08, hx * 2, 0.1], [-hx + 0.08, 0, 0.1, hz * 2], [hx - 0.08, 0, 0.1, hz * 2]].forEach((s) => { K.B(s[2], 0.07, s[3], s[0], s[1], 0x59656d, { y: 0.95 }); K.B(s[2], 0.07, s[3], s[0], s[1], 0x59656d, { y: K.hh - 0.45 }); });
      [[0, hz - 0.3, hx * 2, 0.5], [-hx + 0.3, 0, 0.5, hz * 2], [hx - 0.3, 0, 0.5, hz * 2], [0, -hz + 0.3, hx * 2, 0.5]].forEach((s) => K.B(s[2], 0.18, s[3], s[0], s[1], 0xe6e1d4, { y: K.hh - 0.2 }));
      const cm = new T.Mesh(new T.PlaneGeometry(hx * 2, hz * 2), new T.MeshBasicMaterial({ color: 0xf1eee6 })); cm.rotation.x = PI / 2; cm.position.set(0, f.ceil - 0.03, 0); g.add(cm);
      K.B(hx * 2, 0.03, 0.3, 0, hz - 0.2, fd.mau, { y: 0.03 });                                   // dải màu của tầng ở mép trước
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const lp = new T.Mesh(UB, new T.MeshBasicMaterial({ color: 0xffffee })); lp.scale.set(2.2, 0.05, 0.7); lp.position.set(-hx * 0.55 + i * hx * 0.55, f.ceil - 0.08, -hz * 0.1 + j * hz * 0.7); g.add(lp); }
      // màn hình học (kiosk) hai bên: bấm "Học" để mở khóa học của tầng
      // tầng 1: hai bên cửa vào, quay thẳng; tầng 2-10: sát lối giữa trước thang máy, xoay chéo về phía người mới vào
      const kx = K.n === 1 ? [-6.4, 6.4] : [-2.9, 2.9], kz = K.n === 1 ? 7.8 : -hz + 6.6;
      kx.forEach((x, i) => {
        const r = K.n === 1 ? 0 : (x < 0 ? 0.32 : -0.32), nx = Math.sin(r), nz = Math.cos(r);
        K.B(1.0, 0.06, 0.7, x, kz, 0x2b3640, { ry: r }); K.o.push({ x: x, z: kz, hx: 0.6, hz: 0.45 });
        K.B(0.1, 1.0, 0.1, x - nx * 0.05, kz - nz * 0.05, 0x59656d, { y: 0.06 });
        K.B(1.9, 1.2, 0.09, x, kz, 0x10181e, { y: 1.0, ry: r }); K.B(1.9, 0.05, 0.1, x, kz, fd.mau, { y: 0.97, ry: r });
        const sc = new T.Mesh(new T.PlaneGeometry(1.76, 1.06), new T.MeshBasicMaterial({ map: learnTex(c, K.n, i), toneMapped: false }));
        sc.position.set(x + nx * 0.06, y0 + 1.6, kz + nz * 0.06); sc.rotation.y = r; g.add(sc); screens.push({ n: K.n, i: i, mesh: sc });
      });
      KDT.amwayKiosks[K.n] = kx.map((x) => toW(x, kz));
      // lõi thang máy ở sát vách sau
      K.B(6, K.hh, 5, 0, -hz + 2.5, 0xaeb8c0, { solid: true });
      K.PL(doorTex(c, K.n), 3.2, 2.6, 0, 1.4, -hz + 5.03, 0);
      // hai bảng nội dung ở vách sau: trái là mô tả, phải là các ý chính
      const bw = Math.min(6.4, hx - 3.7), bh = bw / 2, bx = 3 + (hx - 3) / 2;
      K.PL(boardTex(c, "Tầng " + fd.n + " · " + fd.ten, [fd.mota], fd.mau, false), bw, bh, -bx, 2.2, -hz + 0.07, 0);
      K.PL(boardTex(c, "Ý chính của tầng", fd.y, fd.mau, true), bw, bh, bx, 2.2, -hz + 0.07, 0);
    }

    // ---------- từng tầng ----------
    const BUILD = {
      1(K) {   // Sảnh
        const { hx, hz, B, CY, PL, plant, sofa } = K;
        B(8, 0.95, 1.5, 0, 5.6, 0x34495b, { solid: true }); B(8.4, 0.08, 1.9, 0, 5.6, 0xe9e4d8, { y: 0.95 });
        PL(labelTex(c, "TÒA NHÀ AMWAY · 7Well", "#0d3b57", "#f4c95d", 512, 80, 40), 3.6, 0.45, 0, 0.5, 5.6 + 0.77, 0);
        // kệ trưng bày hai bên
        [[-1, "NUTRILITE", 0x2e7d4f, "#2e7d4f", "Dinh dưỡng"], [1, "ARTISTRY", 0xb8860b, "#a8456f", "Làm đẹp"]].forEach((s) => {
          const x = s[0] * (hx - 1.2); B(1, 2.2, 7, x, -1.2, s[2], { solid: true });
          for (let r = 0; r < 3; r++) { for (let i = 0; i < 9; i++) B(0.28, 0.4 + (i % 3) * 0.08, 0.28, x - s[0] * 0.55, -4.2 + i * 0.72 - 0.4 + 1.2 - 1.2, [0xf4f0e6, 0xffd54f, 0x8ed081][(i + r) % 3], { y: 0.45 + r * 0.62 }); }
          PL(labelTex(c, s[1], s[3], "#fff", 512, 96, 54), 3.4, 0.64, x - s[0] * 0.53, 2.7, -1.2, -s[0] * PI / 2);
        });
        // 2026-11-08 theo yêu cầu user: bỏ dãy sofa + bàn nước hai bên cửa (người đi vào bị vướng)
        plant(-hx + 1.2, hz - 1.4, 1.4); plant(hx - 1.2, hz - 1.4, 1.4); plant(-4, 9.5, 1.1); plant(4, 9.5, 1.1);
        K.wallL(boardTex(c, "Tuyên bố của hệ thống 7Well", ["Tôi là người có giá trị.", "Quảng bá chuyển hiện thực là việc tôi làm suốt đời.", "Quan niệm chuẩn, tâm thái đúng, năng lực phù hợp, tôi đơn giản có được thành công.", "Trao đi giá trị làm chủ kinh doanh sức khỏe, sắc đẹp cho mọi người để làm chủ kinh doanh Amway chính mình."], "#0d3b57", true), 3, 3.9, 6, 3);
        K.wallR(visionTex(c), 3, 3.9, 6, 3);
        // ----- Hành trình Amway: các trạm câu chuyện -----
        const ST = KDT.AMWAY_STORY || [], n = Math.min(7, ST.length), sp = Math.min(4.2, 25.2 / Math.max(1, n - 1)), cols = ["#0d3b57", "#8d6e63", "#2e7d4f", "#c0762b", "#1e6fa8", "#a8456f", "#6a3f9e"], boards = [];
        PL(labelTex(c, "SẢNH TRUYỀN THỐNG · HÀNH TRÌNH AMWAY", "#0d3b57", "#f4c95d", 1024, 96, 50), 11, 1.03, 0, 4.4, -4.5, 0);
        for (let i = 0; i < n; i++) {
          const x = (i - (n - 1) / 2) * sp, st = ST[i], col = cols[i % cols.length];
          B(2.7, 2.2, 0.14, x, -4.2, 0xfbf8ef, { y: 0.75, solid: true }); B(2.8, 0.75, 0.2, x, -4.2, 0x33424d);                         // khung bảng + chân (2026-11-08: bảng hẹp 2,7 m, khe giữa hai bảng ~1,5 m để người đi qua không bị vướng)
          // 2026-11-08 theo yêu cầu user: bỏ bục + vật trưng bày (quả địa cầu...) trước bảng; lời thuyết minh hiện ngay trên bảng (KDT.amwayBoardSay)
          const bm = PL(storyTex(c, st, i, n, col), 2.6, 1.95, x, 1.88, -4.2 + 0.09, 0);
          boards[i] = { m: bm, base: bm.material.map, say: null, st: st, n: n, col: col };
        }
        KDT.amwayBoardSay = function (i, text) {      // text rỗng = trả bảng về nội dung tóm tắt
          boards.forEach((b, k) => { if (k !== i && b.m.material.map !== b.base) { b.m.material.map = b.base; b.m.material.needsUpdate = true; } });
          const b = boards[i]; if (!b) return;
          if (!text) { if (b.m.material.map !== b.base) { b.m.material.map = b.base; b.m.material.needsUpdate = true; } return; }
          if (!b.say) b.say = c.canvasTex(1024, 768, () => {}, [1, 1]);
          const cv = b.say.image, g = cv.getContext("2d"), w = cv.width, h = cv.height;
          g.fillStyle = "#fbf8ef"; g.fillRect(0, 0, w, h); g.fillStyle = b.col; g.fillRect(0, 0, w, 120);
          g.fillStyle = "#fff"; g.textBaseline = "middle"; g.textAlign = "right"; g.font = "30px 'Times New Roman',serif"; g.fillText("Trạm " + (i + 1) + "/" + b.n, w - 32, 60);
          g.textAlign = "left"; let s = 54; g.font = "bold " + s + "px 'Times New Roman',serif"; while (g.measureText(b.st.ten).width > w - 230 && s > 28) { s -= 2; g.font = "bold " + s + "px 'Times New Roman',serif"; } g.fillText(b.st.ten, 32, 60);
          g.textBaseline = "top"; g.fillStyle = "#1c2f3a"; let fs = 60, lines = [];
          for (; fs >= 30; fs -= 2) { g.font = fs + "px 'Times New Roman',serif"; lines = wrapText(g, text, w - 80); if (lines.length * fs * 1.3 < h - 300) break; }
          let y = 160; lines.forEach((ln) => { g.fillText(ln, 40, y); y += fs * 1.3; });
          g.fillStyle = "#e9e1cc"; g.fillRect(0, h - 110, w, 110); g.fillStyle = "#5b5040"; g.font = "22px 'Times New Roman',serif";
          let ny = h - 96; wrapText(g, KDT.AMWAY_STORY_NOTE || "", w - 64).slice(0, 3).forEach((ln) => { g.fillText(ln, 32, ny); ny += 28; });
          b.say.needsUpdate = true; if (b.m.material.map !== b.say) { b.m.material.map = b.say; b.m.material.needsUpdate = true; }
        };
      },
      2(K) {   // Chăm sóc sức khỏe – sắc đẹp: các gian tư vấn
        const { B, chair, table } = K;
        [-9.5, -4.6, 4.6, 9.5].forEach((x, i) => {
          B(4.6, 1.8, 0.1, x, -0.2, 0xe9eef1, { solid: true }); B(0.1, 1.15, 5, x - 2.3, 2.3, 0xe9eef1, { solid: true }); B(0.1, 1.15, 5, x + 2.3, 2.3, 0xe9eef1, { solid: true });
          if (i % 2 === 0) { B(1, 0.5, 2, x, 3.0, 0xf6f6f6, { solid: true }); B(0.8, 0.12, 0.4, x, 2.2, 0xcfe8f5, { y: 0.5 }); B(1.1, 0.04, 2.1, x, 3.0, [0x4aa3df, 0xe86f68][i / 2 % 2], { y: 0.5 }); table(1.2, 0.6, x + 1.5, 0.8); }
          else { table(1.8, 0.8, x, 0.9); chair(x - 0.5, 2.1, PI, 0x4a8fa5); chair(x + 0.5, 2.1, PI, 0x4a8fa5); B(0.3, 0.45, 0.3, x + 0.5, 0.9, 0xe86f68, { y: 0.8 }); }
        });
        K.wallL(boardTex(c, "Chương trình chăm sóc", ["21 ngày nâng cao hệ miễn dịch", "30 ngày cải thiện hệ tiêu hóa", "10 ngày bổ sung Collagen làm sáng da", "15 ngày cải thiện tóc và da"], "#e86f68", true), 3, 2.9, 6, 3);
        K.plant(-K.hx + 1, K.hz - 1, 1.2); K.plant(K.hx - 1, K.hz - 1, 1.2);
      },
      3(K) {   // Nâng tầm nhận thức: lớp học
        const { B, chair, desk } = K;
        [-1.5, 1.8, 5.1].forEach((z) => [-8.5, -3, 3, 8.5].forEach((x) => { K.table(3.2, 0.9, x, z, 0xefe6d2); chair(x - 0.8, z + 1.0, PI); chair(x + 0.8, z + 1.0, PI); B(0.4, 0.03, 0.3, x, z, 0x4aa3df, { y: 0.8 }); }));
        B(1.2, 1.1, 0.7, 8.5, -3.4, 0x6b4a2f, { solid: true }); B(0.5, 0.35, 0.05, 8.5, -3.4, 0x1c2630, { y: 1.1 });
        const pj = B(0.5, 0.2, 0.5, 0, 1.2, 0x333b42, { y: K.hh - 0.45 });
        K.wallL(boardTex(c, "Các lớp học", ["Chuyên gia dinh dưỡng Nutrilite", "Thấu hiểu làn da (Artistry)", "Khoa học thể thao và vận động", "Dinh dưỡng chế biến món ăn", "Nhận thức về Khí và Nước trong cuộc sống"], "#4aa3df", true), 3, 2.9, 6, 3);
      },
      4(K) {   // Làm chủ sức khỏe – sắc đẹp
        const { B, CY } = K;
        [0xef9a9a, 0x90caf9, 0xa5d6a7, 0xffe082, 0xce93d8, 0x80cbc4].forEach((col, i) => { B(0.75, 0.04, 1.8, -9.3 + i * 1.0, 4.8, col, { y: 0.03 }); });
        [4.2, 7.4].forEach((x) => { B(0.9, 0.25, 1.9, x, 1.2, 0x2b2f33, { solid: true }); B(0.7, 1.0, 0.1, x, 0.4, 0x37474f, { y: 0.25 }); B(0.5, 0.2, 0.12, x, 0.4, 0x4aa3df, { y: 1.05 }); });
        K.table(4, 1.2, -8, -1.4, 0xf1ece0); for (let i = 0; i < 6; i++) CY(0.1, 0.28, -9.5 + i * 0.6, -1.4, [0xf4b6c2, 0xffe082, 0xb3e5fc][i % 3], { y: 0.8 });
        K.chair(-9, 0.2, PI, 0x3fbf8f); K.chair(-7, 0.2, PI, 0x3fbf8f);
        K.wallL(boardTex(c, "Chương trình chuyên đề", ["60 ngày chuẩn hóa tế bào", "30 ngày trẻ hóa làn da", "21 ngày cải thiện vóc dáng", "100 ngày vận động nâng tầm sức khỏe", "100 ngày thay đổi sức khỏe gia đình"], "#3fbf8f", true), 3, 2.9, 6, 3);
        K.plant(K.hx - 1, K.hz - 1, 1.2);
      },
      5(K) {   // Thấu hiểu nội tâm: vòng đệm ngồi thiền
        const { B, CY } = K, cz = 2.6;
        const carpet = new T.Mesh(new T.CircleGeometry(4.6, 40), im(0x7a5cc0)); carpet.rotation.x = -PI / 2; carpet.position.set(0, K.y0 + 0.04, cz); K.g.add(carpet);
        for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI; CY(0.45, 0.18, sin(a) * 3.3, cz + cos(a) * 3.3, [0xb39ddb, 0xf8bbd0, 0xffe082][i % 3], { y: 0.04 }); }
        CY(0.35, 0.55, 0, cz, 0x6d4c9f, { solid: true }); const lamp = new T.Mesh(new T.SphereGeometry(0.4, 14, 10), new T.MeshBasicMaterial({ color: 0xffe9b0 })); lamp.position.set(0, K.y0 + 1.0, cz); K.g.add(lamp);
        [-1, 1].forEach((s) => { for (let i = 0; i < 3; i++) { const l = new T.Mesh(new T.SphereGeometry(0.22, 10, 8), new T.MeshBasicMaterial({ color: [0xffb4a2, 0xcdb4db, 0xbde0fe][i] })); l.position.set(s * (5 + i * 1.1), K.y0 + 3.2 - (i % 2) * 0.4, 2 + i * 1.8); K.g.add(l); } });
        K.wallL(boardTex(c, "Biết – Tin – Hiểu", ["Tam giác hiện thực", "Cấu trúc con người", "Công thức cội nguồn", "Làm chủ: tài chính · sức khỏe · mối quan hệ · nội tâm"], "#8e6fd1", true), 3, 2.9, 6, 3);
        K.plant(-K.hx + 1, 7.5, 1.3); K.plant(K.hx - 1, 7.5, 1.3);
      },
      6(K) {   // Làm giàu toàn diện: cộng đồng
        const { B, CY, chair } = K;
        [[-7, 1], [0, 5.2], [7, 1]].forEach((p, k) => { CY(1.1, 0.75, p[0], p[1], 0xefe4d0, { solid: true }); CY(0.12, 0.74, p[0], p[1], 0x6b6f73); for (let i = 0; i < 4; i++) { const a = i / 4 * 2 * PI + k; chair(p[0] + sin(a) * 1.75, p[1] + cos(a) * 1.75, a + PI, [0xf08a3c, 0x2f8fa5, 0xd65f9b][k]); } });
        B(1.2, 1.1, 6, K.hx - 1.2, 2.5, 0x6b4a2f, { solid: true }); B(1.5, 0.08, 6.3, K.hx - 1.2, 2.5, 0xe9e0cf, { y: 1.1 });
        for (let i = 0; i < 5; i++) CY(0.12, 0.2, K.hx - 1.2, 0.4 + i * 1.0, [0xffffff, 0xf08a3c][i % 2], { y: 1.18 });
        K.wallL(sevenTex(c), 3, 2.9, 6, 3);
        K.plant(-K.hx + 1, K.hz - 1, 1.3);
      },
      7(K) {   // Ban Đào tạo và Phát triển
        const { chair } = K;
        [[-5, 1.8], [5, 1.8], [-5, 5.6], [5, 5.6]].forEach((p) => { K.table(6, 1.2, p[0], p[1], 0xefe6d2); for (let i = 0; i < 4; i++) { const x = p[0] - 2.2 + i * 1.46; chair(x, p[1] - 1.1, 0, 0x2f8fa5); chair(x, p[1] + 1.1, PI, 0x2f8fa5); } });
        K.wallL(boardTex(c, "Lộ trình đào tạo", ["Kiến thức sản phẩm cơ bản", "Kỹ năng bán hàng", "Phát triển đội nhóm", "Làm người", "Chuyên gia dinh dưỡng Nutrilite"], "#2f8fa5", true), 2.5, 2.9, 5.6, 2.8);
      },
      8(K) {   // Ban Vận hành và Hỗ trợ Kinh doanh
        const { B } = K;
        [0.5, 4.8].forEach((z) => [-8, -4.2, 4.2, 8].forEach((x) => { K.desk(x, z, 2.4, 1.1); K.chair(x, z + 1.0, PI, 0x546e7a); }));
        B(0.8, 2, 5, K.hx - 0.8, 3, 0x9aa7b0, { solid: true }); for (let i = 0; i < 5; i++) B(0.04, 0.5, 0.9, K.hx - 1.22, 0.7 + i * 0.9 - 1.2 + 1.2, 0x6f7d86, { y: 0.25 + (i % 2) * 0.9 });
        K.wallL(boardTex(c, "Quy chế · Quy trình", ["Quy chế, quy trình, quy định hoạt động", "Lộ trình đào tạo", "Chiến lược khách hàng", "Kế hoạch tài chính vận hành"], "#7d8fa0", true), 2.5, 2.9, 5.6, 2.8);
      },
      9(K) {   // Ban Văn hóa và Truyền thông: phòng thu
        const { B, CY } = K;
        B(5, 2.8, 0.1, -6, -0.4, 0x2e9e5b, { solid: true });
        [-8.4, -3.6].forEach((x) => { CY(0.05, 2.2, x, 1.2, 0x37474f); B(0.9, 0.7, 0.08, x, 1.2, 0xfff6c4, { y: 2.0 }); });
        B(0.5, 0.35, 0.4, -6, 4.2, 0x263238, { y: 1.3 }); CY(0.04, 1.3, -6, 4.2, 0x37474f);
        K.desk(6, 1.6, 2.2, 1); K.chair(5.3, 2.8, PI, 0xd65f9b); K.chair(6.7, 2.8, PI, 0xd65f9b); K.sofa(5, 6, PI, 0xd65f9b);
        K.wallL(boardTex(c, "Môi trường 7Well", ["Vui vẻ · Hy vọng · Niềm tin · Trí tuệ", "Trân trọng biết ơn · Yêu thương", "Bao dung · Khiêm tốn · Chân thật", "6 chữ vàng: đơn giản, vui vẻ, tin tưởng, nhẹ nhàng, thường xuyên, dụng tâm"], "#d65f9b", true), 2.5, 2.9, 5.6, 2.8);
      },
      10(K) {   // Hội đồng Lãnh đạo
        const { B, chair } = K;
        B(8.6, 0.1, 1.8, 0, 2.6, 0x5a3a22, { y: 0.74, solid: true }); B(7.6, 0.74, 0.9, 0, 2.6, 0x3a2616);
        for (let i = 0; i < 5; i++) { const x = -3.6 + i * 1.8; chair(x, 1.1, 0, 0x1f3558); chair(x, 4.1, PI, 0x1f3558); }
        chair(-4.9, 2.6, PI / 2, 0xc9a227); chair(4.9, 2.6, -PI / 2, 0xc9a227);
        K.wallL(visionTex(c), 1.5, 2.6, 5.4, 2.7);
        K.plant(K.hx - 1, K.hz - 1, 1.3); K.plant(-K.hx + 1, K.hz - 1, 1.3);
      }
    };

    function ensure(n) { if (built[n]) return; built[n] = true; const K = mk(n); common(K); BUILD[n](K); }

    // ---------- giao diện cho khu-do-thi.js ----------
    KDT.amwayShow = function (n) {                       // n = 0: ra ngoài (ẩn nội thất)
      for (let k = 1; k <= 10; k++) if (IG[k]) IG[k].visible = k === n;
      if (n > 0) ensure(n); A.cur = n;
    };
    const toW = (lx, lz) => [A.x + cos(A.th) * lx + sin(A.th) * lz, A.z - sin(A.th) * lx + cos(A.th) * lz];
    const toL = (x, z) => { const dx = x - A.x, dz = z - A.z; return [cos(A.th) * dx - sin(A.th) * dz, sin(A.th) * dx + cos(A.th) * dz]; };
    KDT.amwayClamp = function (x, z, n, pad) {
      const f = A.fl[n], l = toL(x, z), hx = f.hx - pad, hz = f.hz - pad; return toW(Math.max(-hx, Math.min(hx, l[0])), Math.max(-hz, Math.min(hz, l[1])));
    };
    KDT.amwayCollide = function (x, z, n, r) {
      const f = A.fl[n]; let l = toL(x, z), px = Math.max(-f.hx + r, Math.min(f.hx - r, l[0])), pz = Math.max(-f.hz + r, Math.min(f.hz - r, l[1]));
      (obs[n] || []).forEach((o) => {
        const dx = px - o.x, dz = pz - o.z, ex = o.hx + r - Math.abs(dx), ez = o.hz + r - Math.abs(dz);
        if (ex > 0 && ez > 0) { if (ex < ez) px = o.x + (dx >= 0 ? 1 : -1) * (o.hx + r); else pz = o.z + (dz >= 0 ? 1 : -1) * (o.hz + r); }
      });
      return toW(px, pz);
    };
    // chỗ đứng khi tới tầng n: tầng 1 ở sát cửa nhìn vào trong; các tầng khác trước cửa thang máy, nhìn ra phía mặt tiền
    KDT.amwaySpawn = function (n) {
      const f = A.fl[n], F = A.f;
      if (n === 1) { const p = toW(0, f.hz - 1.8); return { x: p[0], z: p[1], y: f.elev, dx: -F[0], dz: -F[1] }; }
      const p = toW(0, f.hz - 1.8); return { x: p[0], z: p[1], y: f.elev, dx: -F[0], dz: -F[1] };
    };
    // vị trí đứng nghe ở từng trạm của sảnh (tầng 1): cách bảng khoảng 3,4 m (đã bỏ bục nên đứng gần hơn để đọc chữ trên bảng), nhìn vào bảng
    KDT.amwayToW = toW; KDT.amwayToL = toL;
    KDT.amwayStations = (KDT.AMWAY_STORY || []).slice(0, 7).map((st, i, arr) => { const lx = (i - (arr.length - 1) / 2) * Math.min(4.2, 25.2 / Math.max(1, arr.length - 1)), p = toW(lx, -0.8); return { i: i, id: st.id, ten: st.ten, x: p[0], z: p[1], lx: lx, lz: -0.8, y: A.fl[1].elev }; });
    KDT.amwayExit = function () { const F = A.f; return { x: A.door[0] - F[0] * 3, z: A.door[1] - F[1] * 3, y: 0, dx: F[0], dz: F[1] }; };

    // ---------- hướng dẫn viên của tòa nhà: một ở sân trước, một ở mỗi tầng (lời ở KDT.AMWAY_GUIDE_LINES) ----------
    const GL = KDT.AMWAY_GUIDE_LINES || [], F = A.f, side = [cos(A.th), -sin(A.th)];
    GL.forEach((g) => {
      if (g.floor === 0) { KDT.amwayGuides.push({ av: g.av, ten: g.ten, x: A.x + F[0] * 20.5 + side[0] * 4.5, z: A.z + F[1] * 20.5 + side[1] * 4.5, y: 0, ry: Math.atan2(F[0], F[1]), zone: "amway", floor: 0, loi: g.loi }); return; }
      const n = g.floor, f = A.fl[n], p = n === 1 ? toW(2.5, f.hz - 8.2) : toW(5.6, -f.hz + 7.2);
      KDT.amwayGuides.push({ av: g.av, ten: g.ten || "Hướng dẫn tầng " + n, x: p[0], z: p[1], y: f.elev, ry: Math.atan2(F[0], F[1]), zone: "amway", floor: n, loi: g.loi });
    });
  };
})();
