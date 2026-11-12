"use strict";
// Chợ đồ chơi của bé (3-10 tuổi): sảnh chợ 3D, 4 khu theo tuổi, 12 gian. Bé chạm để đi tới gian, xem đồ chơi, thả tim.
// Chưa có thanh toán: bé chỉ "thích", bố mẹ xem danh sách (qua cổng phép tính). Dữ liệu: cho-do-choi-du-lieu.js.
(function () {
  const D = window.CHO_DO_CHOI, KHU = D.khu;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ---------- "con thích" (lưu trên máy của bé) ----------
  const KEY = "chodochoi.thich";
  let thich = new Set();
  try { thich = new Set(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch (e) {}
  const luuThich = () => { try { localStorage.setItem(KEY, JSON.stringify([...thich])); } catch (e) {} $("soThich").textContent = thich.size; };
  const maSp = (k, g, s) => k + "-" + g + "-" + s;
  function tatCaSp() {
    const r = [];
    KHU.forEach((k, ki) => k.gian.forEach((g, gi) => g.sp.forEach((s, si) => r.push({ ma: maSp(ki, gi, si), khu: k, gian: g, sp: s }))));
    return r;
  }

  // ---------- giao diện ----------
  function the(m) {
    const s = m.sp, c = thich.has(m.ma);
    return '<div class="the"><div class="h">' + (s.anh ? '<img src="cho-do-choi/anh/' + esc(s.anh) + '" alt="' + esc(s.e) + '" onerror="this.replaceWith(document.createTextNode(this.alt))">' : s.e) + "</div><div><b>" + esc(s.ten) + '</b><span class="t">Tuổi ' + s.tuoi[0] + "–" + s.tuoi[1] + "</span>" +
      "<div>" + s.ky.map((k) => '<span class="chip">' + esc(k) + "</span>").join("") + "</div><p>" + esc(s.vi) + "</p>" +
      (s.luuY && s.luuY !== "Không có." ? '<span class="an">⚠ ' + esc(s.luuY) + "</span>" : "") + "</div>" +
      '<button class="tim" data-tim="' + m.ma + '" aria-label="Thích">' + (c ? "❤️" : "🤍") + "</button></div>";
  }
  function moGian(ki, gi) {
    const k = KHU[ki], g = k.gian[gi];
    $("noiGian").innerHTML = "<h2>" + g.e + " Gian " + esc(g.ten) + '</h2><p class="loi">' + esc(k.ten) + " · " + esc(k.loi) + "</p>" +
      g.sp.map((s, si) => the({ ma: maSp(ki, gi, si), sp: s })).join("");
    $("manGian").classList.add("mo");
  }
  function veThich() {
    const ds = tatCaSp().filter((m) => thich.has(m.ma));
    $("noiThich").innerHTML = ds.length ? ds.map(the).join("") : '<p class="loi">Chưa có món nào. Đi dạo chợ và bấm 🤍 nhé!</p>';
  }
  function moBoMe() {
    const a = 3 + Math.floor(Math.random() * 6), b = 4 + Math.floor(Math.random() * 6);
    $("noiBoMe").innerHTML = '<h2>👪 Dành cho bố mẹ</h2><p class="loi">Nhờ bố mẹ trả lời: ' + a + " + " + b + ' = ? <input id="dapAn" inputmode="numeric"> <button class="nut xanh" id="vao">Vào</button></p><div id="ruot"></div>';
    $("manBoMe").classList.add("mo");
    $("vao").onclick = () => { if (+$("dapAn").value === a + b) ruotBoMe(); else $("dapAn").value = ""; };
  }
  function ruotBoMe() {
    const ds = tatCaSp().filter((m) => thich.has(m.ma));
    const chu = "Danh sách đồ chơi con thích (Chợ đồ chơi):\n" + (ds.map((m, i) => (i + 1) + ". " + m.sp.ten + " (tuổi " + m.sp.tuoi[0] + "–" + m.sp.tuoi[1] + ", " + m.gian.ten + ")").join("\n") || "(chưa có món nào)");
    $("ruot").innerHTML =
      '<div class="luu-y"><b>Lưu ý khi chọn đồ chơi:</b><br>• Theo đúng độ tuổi ghi trên hộp; dưới 3 tuổi tránh chi tiết nhỏ nuốt được.<br>• Tránh pin cúc áo, nam châm nhỏ rời, bóng bay vỡ (bé ngậm, hít).<br>• Chọn hàng có tem hợp quy CR và thông tin nhà sản xuất.<br>• Xe, ván trượt, patin: luôn có mũ bảo hiểm.<br>• Thích hợp nhất là chơi cùng bé 15 phút mỗi ngày.</div>' +
      '<p class="loi">Chợ hiện là <b>danh mục gợi ý</b> theo loại đồ chơi, chưa có giá và chưa bán trực tiếp. Khi nối với nhà bán thật, bố mẹ sẽ đặt hàng ở đây.</p>' +
      '<textarea id="ds" readonly>' + esc(chu) + '</textarea><button class="nut" id="chep">Sao chép danh sách</button><button class="nut xanh" id="xoa">Xóa hết "con thích"</button>';
    $("chep").onclick = () => { $("ds").select(); try { navigator.clipboard.writeText(chu); } catch (e) { document.execCommand("copy"); } $("chep").textContent = "Đã sao chép ✓"; };
    $("xoa").onclick = () => { if (confirm("Xóa hết danh sách con thích?")) { thich.clear(); luuThich(); ruotBoMe(); } };
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-tim]");
    if (t) {
      const ma = t.dataset.tim;
      if (thich.has(ma)) thich.delete(ma); else thich.add(ma);
      luuThich(); t.textContent = thich.has(ma) ? "❤️" : "🤍"; t.classList.remove("co"); void t.offsetWidth; t.classList.add("co");
      if ($("manThich").classList.contains("mo")) veThich();
      return;
    }
    if (e.target.closest("[data-dong]") || e.target.classList.contains("man")) document.querySelectorAll(".man").forEach((m) => m.classList.remove("mo"));
  });
  $("nutThich").onclick = () => { veThich(); $("manThich").classList.add("mo"); };
  $("nutBoMe").onclick = moBoMe;
  luuThich();

  const KH = [];                       // vị trí tâm từng khu
  const RONG = 7, W = RONG * KHU.length, SAU = 18;
  KHU.forEach((k, i) => KH.push(-W / 2 + RONG * (i + 0.5)));
  $("khu").innerHTML = KHU.map((k, i) => '<button data-khu="' + i + '" style="background:' + k.mauCss + '">' + k.e + " " + k.ten.replace("Khu ", "") + "</button>").join("");

  // ---------- cảnh 3D ----------
  const khung = $("canh");
  let renderer;
  if (typeof THREE === "undefined") { khung.classList.add("khong3d"); return; }
  try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch (e) { khung.classList.add("khong3d"); return; }
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  khung.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xcfeaff);
  scene.fog = new THREE.Fog(0xcfeaff, 30, 70);
  const cam = new THREE.PerspectiveCamera(50, 1, 0.1, 120);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xe6d3a8, 1.7));
  const den = new THREE.DirectionalLight(0xffffff, 1.5);
  den.position.set(8, 16, 10); den.castShadow = true; den.shadow.mapSize.set(2048, 2048);
  Object.assign(den.shadow.camera, { left: -22, right: 22, top: 18, bottom: -18, far: 60 });
  scene.add(den);

  const M = (c, r) => new THREE.MeshStandardMaterial({ color: c, roughness: r === undefined ? 0.85 : r });
  const box = (w, h, d, mat, x, y, z, parent, bong) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); if (bong !== false) { m.castShadow = true; m.receiveShadow = true; } (parent || scene).add(m); return m; };
  function chuTex(w, h, ve) { const c = document.createElement("canvas"); c.width = w; c.height = h; ve(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
  const EMOJI = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
  const hex = (n) => "#" + n.toString(16).padStart(6, "0");

  // nền: sàn chia khu màu, tường sau, mái cờ
  box(W + 4, 0.2, SAU + 6, M(0xf2e2bd, 0.9), 0, -0.1, 1, null, false).receiveShadow = true;
  KHU.forEach((k, i) => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(RONG - 0.3, SAU - 0.3), M(k.mau, 0.9));
    s.rotation.x = -Math.PI / 2; s.position.set(KH[i], 0.01, 1); s.receiveShadow = true; scene.add(s);
    // biển khu treo trên cao
    const t = chuTex(512, 160, (g, w, h) => { g.fillStyle = hex(k.mau); g.fillRect(0, 0, w, h); g.strokeStyle = "#fff"; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
      g.fillStyle = "#2b1d08"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 62px 'Times New Roman',serif"; g.fillText(k.ten, w / 2 + 30, h / 2 + 4); g.font = "78px " + EMOJI; g.fillText(k.e, 70, h / 2 + 4); });
    const bien = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.75), new THREE.MeshBasicMaterial({ map: t }));
    bien.position.set(KH[i], 6.4, -7.7); scene.add(bien);
  });
  box(W + 4, 9, 0.3, M(0xfff1c1), 0, 4.5, -8.6);
  box(0.3, 9, SAU, M(0xc9ecd9), -W / 2 - 2, 4.5, 0.4); box(0.3, 9, SAU, M(0xffd6e0), W / 2 + 2, 4.5, 0.4);
  const mauCo = [0xff6b6b, 0xffd93d, 0x6bcb77, 0x4d96ff, 0xc77dff];
  for (let i = 0; i < 40; i++) { const x = -W / 2 - 1 + i * ((W + 2) / 39), y = 8.4 - Math.sin(i / 39 * Math.PI) * 0.9;
    const tg = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.6, 3), M(mauCo[i % 5])); tg.rotation.z = Math.PI; tg.position.set(x, y, -4.5); scene.add(tg); }
  [[-W / 2 + 1, 1], [W / 2 - 1, 1], [-W / 2 + 7, 1]].forEach(([x], i) => { // bóng bay trang trí
    [0xff6b6b, 0x4d96ff, 0xffd93d].forEach((c, j) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.4, 18, 14), M(c, 0.35)); b.scale.y = 1.2; b.position.set(x + (j - 1) * 0.7, 3.2 + j * 0.3, 9); scene.add(b);
      box(0.02, 3, 0.02, M(0x777777), x + (j - 1) * 0.7, 1.5 + j * 0.15, 9, null, false); }); });

  // gian hàng: quầy, mái sọc, biển tên, 4 món đặt trên quầy
  const gianVT = [];      // {ki, gi, x, z, quay, trước}
  KHU.forEach((k, ki) => k.gian.forEach((g, gi) => {
    const cx = KH[ki] + (gi === 0 ? -1.8 : gi === 1 ? 1.8 : 0), cz = gi === 2 ? 3.2 : -5.2, quay = 0;
    const nhom = new THREE.Group(); nhom.position.set(cx, 0, cz); nhom.rotation.y = quay; scene.add(nhom);
    const mQ = M(0xd9a86a, 0.7);
    box(2.5, 1.0, 1.1, mQ, 0, 0.5, 0, nhom); box(2.7, 0.1, 1.25, M(0xffffff, 0.5), 0, 1.04, 0, nhom);
    box(0.1, 2.8, 0.1, M(0xffffff), -1.25, 1.4, -0.5, nhom); box(0.1, 2.8, 0.1, M(0xffffff), 1.25, 1.4, -0.5, nhom);
    for (let i = 0; i < 6; i++) box(0.47, 0.1, 1.9, M(i % 2 ? 0xffffff : k.mau), -1.15 + i * 0.46, 2.85, -0.15, nhom).rotation.x = 0.18;
    const nhan = chuTex(512, 128, (c, w, h) => { c.fillStyle = "#fffaf0"; c.fillRect(0, 0, w, h); c.strokeStyle = hex(k.mau); c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12);
      c.fillStyle = "#2b1d08"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = "bold " + (g.ten.length > 14 ? 38 : 50) + "px 'Times New Roman',serif"; c.fillText(g.ten, w / 2 + 36, h / 2 + 3, 380); c.font = "64px " + EMOJI; c.fillText(g.e, 62, h / 2 + 4); });
    const bi = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.58), new THREE.MeshBasicMaterial({ map: nhan })); bi.position.set(0, 2.3, 0.78); nhom.add(bi);
    g.sp.forEach((s, si) => {
      const t = chuTex(128, 128, (c, w, h) => { c.font = "100px " + EMOJI; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(s.e, w / 2, h / 2 + 6); });
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true })); sp.scale.set(0.62, 0.62, 1); sp.position.set(-0.93 + si * 0.62, 1.42, 0.05); nhom.add(sp);
    });
    const tr = new THREE.Vector3(Math.sin(quay) * 0 + cx, 0, cz + 2.0);
    gianVT.push({ ki, gi, nhom, dich: tr });
  }));

  // nhân vật bé (khối tròn dễ thương)
  const be = new THREE.Group();
  const ao = M(0xff8c42), da = M(0xf3c9a0);
  const than = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.7, 20), ao); than.position.y = 0.55; than.castShadow = true; be.add(than);
  const dau = new THREE.Mesh(new THREE.SphereGeometry(0.34, 22, 18), da); dau.position.y = 1.2; dau.castShadow = true; be.add(dau);
  const toc = new THREE.Mesh(new THREE.SphereGeometry(0.36, 22, 18, 0, 6.3, 0, 1.45), M(0x2b1d08)); toc.position.y = 1.23; be.add(toc);
  [-0.12, 0.12].forEach((x) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), M(0x111111)); m.position.set(x, 1.2, 0.31); be.add(m); });
  const chan = [-0.14, 0.14].map((x) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.3, 10), M(0x4d96ff)); c.position.set(x, 0.15, 0); c.castShadow = true; be.add(c); return c; });
  be.position.set(1.4, 0, 8); scene.add(be);

  // ---------- điều khiển ----------
  let dich = null, mo = null, khuChon = -1;
  const ray = new THREE.Raycaster(), p = new THREE.Vector2();
  const nenPhang = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let camMuc = new THREE.Vector3(0, 0, 4), camTam = new THREE.Vector3(0, 0, 4), zoom = 1;
  function gianTuDiem(ev) {
    const r = renderer.domElement.getBoundingClientRect();
    p.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(p, cam);
    const hit = []; gianVT.forEach((g) => ray.intersectObject(g.nhom, true).forEach((h) => hit.push({ g, d: h.distance })));
    if (hit.length) { hit.sort((a, b) => a.d - b.d); return { gian: hit[0].g }; }
    const v = new THREE.Vector3(); return ray.ray.intersectPlane(nenPhang, v) ? { diem: v } : null;
  }
  function den_(vt, g) { dich = vt.clone(); dich.x = Math.max(-W / 2 + 0.6, Math.min(W / 2 - 0.6, dich.x)); dich.z = Math.max(-6.5, Math.min(9, dich.z)); mo = g || null; }
  let bd = null;
  renderer.domElement.addEventListener("pointerdown", (e) => { bd = { x: e.clientX, y: e.clientY }; });
  renderer.domElement.addEventListener("pointerup", (e) => {
    if (!bd || Math.hypot(e.clientX - bd.x, e.clientY - bd.y) > 8) return; bd = null;
    const h = gianTuDiem(e); if (!h) return;
    if (h.gian) den_(h.gian.dich, h.gian); else den_(h.diem, null);
  });
  const phim = {}; addEventListener("keydown", (e) => { phim[e.key.toLowerCase()] = 1; }); addEventListener("keyup", (e) => { phim[e.key.toLowerCase()] = 0; });
  $("khu").addEventListener("click", (e) => { const b = e.target.closest("[data-khu]"); if (!b) return; const i = +b.dataset.khu; chonKhu(i); den_(new THREE.Vector3(KH[i], 0, 2.2), null); });
  function chonKhu(i) { khuChon = i; document.querySelectorAll("#khu button").forEach((b, j) => b.classList.toggle("chon", j === i)); $("goiY").textContent = KHU[i].e + " " + KHU[i].ten + ": " + KHU[i].loi; }
  $("goiY").textContent = "Chạm vào sàn để đi, chạm vào gian hàng để xem đồ chơi 👆";

  function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; zoom = w / h < 0.9 ? 1.9 : w / h < 1.4 ? 1.35 : 1; cam.updateProjectionMatrix(); }
  addEventListener("resize", resize); resize();

  const clock = new THREE.Clock(); let chay = true;
  document.addEventListener("visibilitychange", () => { chay = !document.hidden; if (chay) { clock.getDelta(); loop(); } });
  function loop() {
    if (!chay) return; requestAnimationFrame(loop);
    const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
    let dx = 0, dz = 0;
    if (phim.arrowleft || phim.a) dx -= 1; if (phim.arrowright || phim.d) dx += 1; if (phim.arrowup || phim.w) dz -= 1; if (phim.arrowdown || phim.s) dz += 1;
    let di = false;
    if (dx || dz) { dich = null; mo = null; const l = Math.hypot(dx, dz); be.position.x += dx / l * 5 * dt; be.position.z += dz / l * 5 * dt; be.rotation.y = Math.atan2(dx, dz); di = true; }
    else if (dich) {
      const v = dich.clone().sub(be.position); v.y = 0; const d = v.length();
      if (d < 0.12) { dich = null; if (mo) { const g = mo; mo = null; be.rotation.y = g.nhom.rotation.y === 0 ? 0 : Math.PI; be.rotation.y = g.nhom.rotation.y === 0 ? Math.PI : 0; chonKhu(g.ki); moGian(g.ki, g.gi); } }
      else { v.normalize(); be.position.addScaledVector(v, Math.min(d, 5.5 * dt)); be.rotation.y = Math.atan2(v.x, v.z); di = true; }
    }
    be.position.x = Math.max(-W / 2 + 0.6, Math.min(W / 2 - 0.6, be.position.x)); be.position.z = Math.max(-6.5, Math.min(9, be.position.z));
    chan[0].position.y = 0.15 + (di ? Math.max(0, Math.sin(t * 12)) * 0.1 : 0); chan[1].position.y = 0.15 + (di ? Math.max(0, -Math.sin(t * 12)) * 0.1 : 0);
    be.children[0].position.y = 0.55 + (di ? Math.abs(Math.sin(t * 12)) * 0.03 : 0);
    // máy quay bám bé, nhìn xéo từ trên xuống
    camTam.lerp(new THREE.Vector3(Math.max(-W / 2 + 6, Math.min(W / 2 - 6, be.position.x)), 0, be.position.z - 2.5), 1 - Math.pow(0.002, dt));
    cam.position.set(camTam.x, 8.5 * zoom, camTam.z + 13 * zoom); cam.lookAt(camTam.x, 1.2, camTam.z - 1);
    renderer.render(scene, cam);
  }
  loop();
  window.__chodochoi = { be, gianVT, KHU };   // phục vụ kiểm thử
})();
