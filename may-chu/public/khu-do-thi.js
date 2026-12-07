"use strict";
// ===== Khu đô thị 3D: ứng dụng (máy ảnh, điều khiển cảm ứng và chuột, đi bộ, giờ trong ngày, giao diện) =====
// Chạy được bằng cách mở thẳng khu-do-thi.html (không cần máy chủ), hoặc qua Cloudflare Worker cùng với tòa nhà.
// Tham số trên địa chỉ để chụp thử: ?q=low (tắt bóng, nhẹ) &zone=ho-boi &walk=1 &time=dusk|night &view=1 (góc nhìn thứ nhất)
//   &cam=x,y,z,khoảng-cách,yaw-độ,pitch-độ &look=yaw-độ,pitch-độ (khi đi bộ) &av=0..7 &nohelp=1 &fps=1
(function () {
  const T = THREE, V3 = T.Vector3, DEG = Math.PI / 180, PI = Math.PI;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), $ = (id) => document.getElementById(id);
  const wrap = (a) => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
  const Q = new URLSearchParams(location.search);
  const TOUCH = !!(window.matchMedia && matchMedia("(pointer:coarse)").matches);
  // mức hình theo máy người xem (kdt-may.js): nhe = tắt bóng, ít cây, không tải mô hình nặng; vua = như điện thoại; dep = đầy đủ
  const MAY = window.KDT_MAY || { muc: TOUCH ? "vua" : "dep", pr: Math.min(window.devicePixelRatio || 1, TOUCH ? 1.75 : 2), bong: true, bongCo: TOUCH ? 1024 : 2048, bongMem: !TOUCH, khuu: true, it: TOUCH, ghiCham() {} };
  const LOW = MAY.muc === "nhe";
  const WEAK = LOW;
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  const APP = window.KDT_APP = { ready: false, frames: 0, mode: "orbit" };

  // ---------- khởi tạo đồ họa ----------
  const canvas = $("c");
  let renderer;
  function fail(msg) { $("loadtext").textContent = msg; $("loading").classList.add("err"); }
  try { renderer = new T.WebGLRenderer({ canvas: canvas, antialias: MAY.khuu, powerPreference: "high-performance" }); }
  catch (e) { fail("Máy hoặc trình duyệt này chưa bật được đồ họa 3D (WebGL). Hãy thử Chrome hoặc Safari bản mới."); return; }
  let PR = MAY.pr;
  renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = MAY.bong; renderer.shadowMap.type = MAY.bongMem ? T.PCFSoftShadowMap : T.PCFShadowMap;
  const scene = new T.Scene(); scene.fog = new T.Fog(0xcfe3f0, 500, 4200);
  const camera = new T.PerspectiveCamera(50, 1, 0.5, 6000);
  const hemi = new T.HemisphereLight(0xdfeaff, 0x7d8c5e, 1.5); scene.add(hemi);
  const sun = new T.DirectionalLight(0xfff1d6, 2.8); sun.castShadow = MAY.bong; sun.shadow.mapSize.set(MAY.bongCo, MAY.bongCo);
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.35; sun.shadow.camera.near = 10; sun.shadow.camera.far = 700; scene.add(sun); scene.add(sun.target);
  if (window.HauKy) HauKy.init(renderer, scene, camera, { post: false });

  // ---------- dựng thế giới ----------
  function build() {
    KDT.build(scene, { low: WEAK, touch: MAY.it });
    KDN.build(scene, { low: WEAK });
  }

  // ---------- trạng thái máy ảnh quanh cảnh ----------
  const cam = { tx: 0, ty: 0, tz: -183, dist: 195, yaw: 0, pitch: 19 * DEG, k: 3, g: { tx: 0, ty: 0, tz: -183, dist: 195, yaw: 0, pitch: 19 * DEG } };
  let mode = "orbit", sel = null, aspect = 1, dk = 1, lastNear = 0, lastFov = 0;
  const zoneById = {};
  function setGoalFromZone(z, instant) {
    const g = cam.g; g.tx = z.target[0]; g.ty = z.target[1]; g.tz = z.target[2]; g.dist = z.dist; g.pitch = z.pitch * DEG;
    g.yaw = z.yaw * DEG; while (g.yaw - cam.yaw > PI) g.yaw -= 2 * PI; while (g.yaw - cam.yaw < -PI) g.yaw += 2 * PI;
    if (instant) { cam.tx = g.tx; cam.ty = g.ty; cam.tz = g.tz; cam.dist = g.dist; cam.yaw = g.yaw; cam.pitch = g.pitch; } else cam.k = 3.2;
  }

  // ---------- người chơi ----------
  const P = { x: 0, z: 0, y: 0, in: 0, yaw: 0, spd: 0, run: false, swimK: 0, view: 1, bob: true, dest: null, destT: 0, lastStep: 0, dist: 4.6, av: 5, col: 0, ph: 0, holder: null, model: null };
  const look = { yaw: 0, pitch: 0.2 };
  const NV_SO = typeof NHAN_VAT !== "undefined" ? NHAN_VAT.length : 8;
  const wcam = new V3(), wlook = new V3(); let wEntry = 0;
  function makePlayerModel() {
    if (P.model) { P.holder.remove(P.model); P.model = null; }
    let m;
    if (typeof makeAvatar === "function") m = makeAvatar(P.av, P.col, 1.13, P.bo || "");
    else { m = new T.Group(); const b = new T.Mesh(new T.CapsuleGeometry(0.3, 1.0, 4, 8), new T.MeshLambertMaterial({ color: 0x3f9a8a })); b.position.y = 0.9; m.add(b); }
    m.traverse((o) => { if (o.isMesh) { o.castShadow = !LOW; o.receiveShadow = false; } });
    P.model = m; P.holder.add(m);
  }
  function makePlayer() { P.holder = new T.Group(); scene.add(P.holder); P.holder.visible = false; makePlayerModel(); }
  const nameOf = (i) => (typeof NHAN_VAT !== "undefined" ? NHAN_VAT[i % NHAN_VAT.length].ten : "Nhân vật");

  // ---------- giờ trong ngày ----------
  const C = (h) => new T.Color(h);
  const TIMES = {
    day: { name: "Sáng", icon: "☀", top: C(0x4f93dc), hor: C(0xd2e8f5), bot: C(0xa9bba6), fog: C(0xcfe3f0), hemiS: C(0xdfeaff), hemiG: C(0x7d8c5e), hemiI: 1.5, sunC: C(0xfff1d6), sunI: 2.8, dir: new V3(-0.65, 0.6, -0.45), exp: 1.3, glow: 0, lamp: C(0xe8e4d8), night: 0, wat: 1 },
    dusk: { name: "Chiều", icon: "🌇", top: C(0x35507f), hor: C(0xffa56e), bot: C(0x8a6a5a), fog: C(0xf0b894), hemiS: C(0xffd2a8), hemiG: C(0x5a4a50), hemiI: 0.85, sunC: C(0xffb070), sunI: 2.1, dir: new V3(-0.85, 0.2, -0.3), exp: 1.1, glow: 0.55, lamp: C(0xffe0a0), night: 0, wat: 0.85 },
    night: { name: "Tối", icon: "☾", top: C(0x050a1c), hor: C(0x1c2a4a), bot: C(0x0a1020), fog: C(0x121c34), hemiS: C(0x5a78b8), hemiG: C(0x1a2030), hemiI: 0.75, sunC: C(0xa8c0ff), sunI: 0.6, dir: new V3(0.5, 0.7, -0.4), exp: 1.25, glow: 1, lamp: C(0xfff0b0), night: 1, wat: 0.45 }
  };
  const tCur = { top: C(0), hor: C(0), bot: C(0), fog: C(0), hemiS: C(0), hemiG: C(0), sunC: C(0), lamp: C(0), dir: new V3(), hemiI: 1, sunI: 1, exp: 1, glow: 0, night: 0, wat: 1 };
  let tGoalName = "day", tGoal = TIMES.day;
  function copyTime(a, b) { ["top", "hor", "bot", "fog", "hemiS", "hemiG", "sunC", "lamp"].forEach((k) => a[k].copy(b[k])); a.dir.copy(b.dir); ["hemiI", "sunI", "exp", "glow", "night", "wat"].forEach((k) => { a[k] = b[k]; }); }
  function stepTime(k) {
    const a = tCur, b = tGoal; ["top", "hor", "bot", "fog", "hemiS", "hemiG", "sunC", "lamp"].forEach((n) => a[n].lerp(b[n], k)); a.dir.lerp(b.dir, k);
    ["hemiI", "sunI", "exp", "glow", "night", "wat"].forEach((n) => { a[n] += (b[n] - a[n]) * k; });
    const u = KDT.skyMat.uniforms; u.top.value.copy(a.top); u.hor.value.copy(a.hor); u.bot.value.copy(a.bot); u.night.value = a.night; u.sunDir.value.copy(a.dir).normalize(); u.sunCol.value.copy(a.sunC);
    scene.fog.color.copy(a.fog); hemi.color.copy(a.hemiS); hemi.groundColor.copy(a.hemiG); hemi.intensity = a.hemiI; sun.color.copy(a.sunC); sun.intensity = a.sunI; renderer.toneMappingExposure = a.exp;
    KDT.setGlow(a.glow, a.lamp.getHex()); if (KDT.mats.water) { KDT.mats.water.color.setScalar(a.wat); KDT.mats.pool.color.setScalar(a.wat); KDT.mats.kid.color.setScalar(a.wat); }
  }
  function setTime(name, instant) {
    tGoalName = name; tGoal = TIMES[name]; $("btnTime").textContent = tGoal.icon; $("btnTime").title = "Giờ: " + tGoal.name + " (bấm để đổi)";
    if (instant) { copyTime(tCur, tGoal); stepTime(1); } toast("Giờ: " + tGoal.name);
  }

  // ---------- giao diện: chip, thẻ, nhãn nổi ----------
  const pinY = { "so-thu": 9, amway: 52, thap: 50, "cau-lac-bo": 14, cho: 16, "ho-boi": 6, "duong-chay": 6, "ho-giua": 5, "nha-pho": 18 };
  const pins = {}, tags = [];
  let toastTimer = 0, foldTimer = 0;
  function toast(msg) { const el = $("toast"); el.textContent = msg; el.style.display = "block"; clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.style.display = "none"; }, 2200); }
  function buildUI() {
    const chips = $("chips"), labels = $("labels");
    KDT.zones.forEach((z) => {
      zoneById[z.id] = z;
      const b = document.createElement("button"); b.className = "btn"; b.textContent = z.ten; b.dataset.id = z.id; b.addEventListener("click", () => selectZone(z.id)); if (z.id === "thap") b.style.display = "none"; chips.appendChild(b);   // "Nơi học tập" đã có nút ★ riêng ở đầu hàng
      if (pinY[z.id] !== undefined) { const p = document.createElement("button"); p.className = "pin"; p.textContent = z.ten; p.addEventListener("click", () => selectZone(z.id)); labels.appendChild(p); pins[z.id] = p; }
    });
    KDN.guides.forEach((o) => { const t = document.createElement("div"); t.className = "tag"; t.textContent = o.d.ten; t.style.display = "none"; labels.appendChild(t); tags.push(t); });
    $("cfold").addEventListener("click", () => { const c = $("card"); c.classList.toggle("min"); $("cfold").textContent = c.classList.contains("min") ? "mở rộng ▴" : "thu gọn ▾"; });
    $("mOrbit").addEventListener("click", () => { if (mode === "walk") toOrbit(); });
    $("mWalk").addEventListener("click", () => { if (mode === "orbit") startWalk(sel || zoneById["toan-canh"]); });
    $("btnHere").addEventListener("click", () => startWalk(sel || zoneById["toan-canh"]));
    $("btnFly").addEventListener("click", () => toOrbit());
    $("btnTour").addEventListener("click", () => { tour.on ? cancelTour() : startTour(); });
    $("btnTime").addEventListener("click", () => { const order = ["day", "dusk", "night"]; setTime(order[(order.indexOf(tGoalName) + 1) % 3]); });
    $("btnHelp").addEventListener("click", () => { $("help").style.display = "flex"; });
    $("helpOk").addEventListener("click", () => { $("help").style.display = "none"; store.set("kdt_seen", "1"); });
    $("btnRef").addEventListener("click", () => { $("ref").style.display = "flex"; });
    $("refOk").addEventListener("click", () => { $("ref").style.display = "none"; });
    $("btnRun").addEventListener("click", () => { P.run = !P.run; $("btnRun").classList.toggle("on", P.run); });
    $("btnView").addEventListener("click", () => { P.view = P.view === 3 ? 1 : 3; });
    $("btnOpt").addEventListener("click", () => { const on = !document.body.classList.contains("optopen"); document.body.classList.toggle("optopen", on); $("btnOpt").classList.toggle("on", on); });
    $("btnChar").addEventListener("click", () => { P.bo = ""; P.av = (P.av + 1) % NV_SO; makePlayerModel(); toast("Nhân vật: " + nameOf(P.av)); store.set("kdt_av", String(P.av)); });
  }
  function selectZone(id, instant) {
    const z = zoneById[id]; if (!z) return; cancelTour(); sel = z;
    document.querySelectorAll("#chips .btn").forEach((b) => b.classList.toggle("on", b.dataset.id === id));
    for (const k in pins) pins[k].classList.toggle("sel", k === id);
    $("cname").textContent = z.ten; $("cdesc").textContent = z.mota; $("btnTower").style.display = z.link ? "" : "none"; $("btnFloors").style.display = z.id === "amway" ? "" : "none"; $("btnInside").style.display = z.id === "amway" ? "" : "none"; $("btnStoryCard").style.display = z.id === "amway" ? "" : "none";
    const fold = (id === "toan-canh" || id === "ban-do") && innerHeight < 760 && innerWidth < 900; $("card").classList.toggle("min", fold); $("cfold").textContent = fold ? "mở rộng ▴" : "thu gọn ▾";
    updateCardButtons();
    clearTimeout(foldTimer); if (innerWidth < 900 && !fold) foldTimer = setTimeout(() => { $("card").classList.add("min"); $("cfold").textContent = "mở rộng ▴"; }, 9000);
    if (mode === "orbit") setGoalFromZone(z, instant);
    else { teleport(z.spawn[0], z.spawn[1], z.spawn[2]); toast(z.ten); }
  }

  // ---------- tham quan tự động ----------
  const tour = { on: false, i: 0, t: 0, ids: ["toan-canh", "ho-boi", "cau-lac-bo", "thap", "so-thu", "amway", "cho", "duong-chay", "ho-giua", "nha-pho", "toan-canh"] };
  function startTour() { if (mode !== "orbit") return; tour.on = true; tour.i = 0; tour.t = 0; $("btnTour").classList.add("on"); $("btnTour").textContent = "Dừng tham quan"; tourGo(); }
  function tourGo() { const id = tour.ids[tour.i]; const keep = tour.on; selectZone(id); tour.on = keep; $("btnTour").classList.add("on"); $("btnTour").textContent = "Dừng tham quan"; }
  function cancelTour() { if (!tour.on) return; tour.on = false; $("btnTour").classList.remove("on"); $("btnTour").textContent = "Tham quan tự động"; }
  function tourStep(dt) { if (!tour.on) return; tour.t += dt; cam.g.yaw += dt * 0.035; if (tour.t > 7) { tour.t = 0; tour.i++; if (tour.i >= tour.ids.length) { cancelTour(); return; } tourGo(); } }

  // ---------- chuyển chế độ ----------
  function safeSpot(x, z) {                                   // đẩy điểm ra khỏi hồ cảnh quan (đi bộ không xuống hồ được)
    if (!KDT.inLake(x, z)) return [x, z];
    for (let r = 2; r < 90; r += 2) for (let k = 0; k < 18; k++) { const a = k / 18 * 2 * PI, nx = x + Math.cos(a) * r, nz = z + Math.sin(a) * r; if (!KDT.inLake(nx, nz)) return [nx, nz]; }
    return [x, z];
  }
  function teleport(x, z, yaw) {
    let p = safeSpot(x, z); for (let i = 0; i < 3; i++) p = KDT.collide(p[0], p[1], 0.5); p = safeSpot(p[0], p[1]);
    P.x = p[0]; P.z = p[1]; if (yaw !== undefined) { P.yaw = yaw; look.yaw = yaw; }
  }
  function startWalk(z) {
    cancelTour(); mode = "walk"; APP.mode = "walk"; document.body.classList.add("walk");
    $("mOrbit").classList.remove("on"); $("mWalk").classList.add("on");
    teleport(z.spawn[0], z.spawn[1], z.spawn[2]); look.pitch = 0.2; look.yaw = P.yaw; P.spd = 0; P.holder.visible = true;
    wcam.copy(camera.position); wlook.set(cam.tx, cam.ty, cam.tz); wEntry = 0;
    $("hint").textContent = TOUCH ? "Chạm đất để đi tới · cần tròn · kéo để nhìn" : "Bấm đất để đi tới · WASD · kéo chuột nhìn · L khóa chuột";
    $("bubble").style.display = "none"; $("enter").style.display = "none"; for (const k in pins) pins[k].style.display = "none";
  }
  function toOrbit() {
    if (P.in) exitBuilding();
    mode = "orbit"; APP.mode = "orbit"; document.body.classList.remove("walk");
    $("mOrbit").classList.add("on"); $("mWalk").classList.remove("on"); P.holder.visible = false;
    cam.tx = P.x; cam.ty = 1; cam.tz = P.z; cam.dist = 8; cam.yaw = look.yaw; cam.pitch = 0.3;
    const g = cam.g; g.tx = P.x; g.ty = 2; g.tz = P.z; g.dist = 48; g.yaw = look.yaw; g.pitch = 32 * DEG; cam.k = 3;
    $("hint").textContent = TOUCH ? "Kéo để xoay · chụm hai ngón để phóng to" : "Chuột trái xoay · chuột phải dịch · lăn để phóng to";
    $("bubble").style.display = "none"; $("enter").style.display = "none"; for (const k in pins) pins[k].style.display = "";
  }

  // ---------- điều khiển ----------
  const ptrs = new Map(); let pinchD = 0, pinchMid = null;
  const keys = {};
  canvas.addEventListener("pointerdown", (e) => {
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    sndInit(); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, btn: e.button, sx: e.clientX, sy: e.clientY, t: performance.now(), moved: false, multi: false }); cancelTour(); cam.k = 14;
    if (ptrs.size >= 2) ptrs.forEach((q) => { q.multi = true; });
    if (ptrs.size === 2) { const a = [...ptrs.values()]; pinchD = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); pinchMid = [(a[0].x + a[1].x) / 2, (a[0].y + a[1].y) / 2]; }
    canvas.focus({ preventScroll: true });
  });
  function endPtr(e) { ptrs.delete(e.pointerId); pinchD = 0; if (ptrs.size === 1) { /* còn một ngón: tiếp tục xoay */ } }
  // bấm (không kéo) vào mặt đất: đi bộ tới đó; bấm đúp thì chạy. Ở chế độ bay quanh, bấm đúp xuống đất để đứng xuống đó.
  const ray = new T.Raycaster(), ndc = new T.Vector2(), hit = new V3(); let lastClick = { t: 0, x: 0, y: 0 };
  function groundAt(cx, cy, y) {
    ndc.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
    const o = ray.ray.origin, d = ray.ray.direction; if (d.y > -0.01) return null; const t = (y - o.y) / d.y; if (t < 0 || t > 900) return null;
    return hit.set(o.x + d.x * t, y, o.z + d.z * t);
  }
  function clickAt(cx, cy) {
    const now = performance.now(), dbl = now - lastClick.t < 380 && Math.hypot(cx - lastClick.x, cy - lastClick.y) < 30; lastClick = { t: now, x: cx, y: cy };
    if (mode === "walk") {
      const g = groundAt(cx, cy, P.y); if (!g) return; if (!P.in && KDT.inLake(g.x, g.z)) { toast("Chỗ này là hồ, không đi xuống được"); return; }
      if (Math.hypot(g.x - P.x, g.z - P.z) > 300) { toast("Chỗ đó xa quá, hãy dùng nút Dẫn đường"); return; }
      P.dest = { x: g.x, z: g.z, run: dbl }; P.destT = 0; destMark.position.set(g.x, P.y + 0.2, g.z); destMark.visible = true; sndInit();
    } else if (dbl) {
      const g = groundAt(cx, cy, 0); if (g && !KDT.inLake(g.x, g.z)) startWalk({ spawn: [g.x, g.z, cam.yaw] });
    }
  }
  canvas.addEventListener("pointerup", (e) => { const p = ptrs.get(e.pointerId); if (p && !p.multi && !p.moved && performance.now() - p.t < 450 && !document.pointerLockElement && (e.button === 0 || e.pointerType === "touch") && !P.in) clickAt(e.clientX, e.clientY); endPtr(e); });
  canvas.addEventListener("pointercancel", endPtr);
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  function panBy(dx, dy) {
    const g = cam.g, s = g.dist * dk * 0.0016, fx = Math.sin(g.yaw), fz = -Math.cos(g.yaw), rx = Math.cos(g.yaw), rz = Math.sin(g.yaw);
    g.tx = clamp(g.tx - rx * dx * s + fx * dy * s, -900, 900); g.tz = clamp(g.tz - rz * dx * s + fz * dy * s, -900, 500);
  }
  canvas.addEventListener("pointermove", (e) => {
    const p = ptrs.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (Math.hypot(e.clientX - p.sx, e.clientY - p.sy) > 8) p.moved = true;
    if (ptrs.size === 1) {
      if (mode === "orbit") { if (p.btn === 2 || e.shiftKey) panBy(dx, dy); else { cam.g.yaw += dx * 0.0058; cam.g.pitch = clamp(cam.g.pitch + dy * 0.0045, 4 * DEG, 88 * DEG); } }
      else { look.yaw += dx * 0.0058; look.pitch = clamp(look.pitch + dy * 0.0042, -1.2, 1.25); }
    } else if (ptrs.size === 2) {
      const a = [...ptrs.values()], d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y), mid = [(a[0].x + a[1].x) / 2, (a[0].y + a[1].y) / 2];
      if (pinchD > 0) {
        const r = pinchD / Math.max(10, d);
        if (mode === "orbit") { cam.g.dist = clamp(cam.g.dist * r, 5, 1100); if (pinchMid) panBy(mid[0] - pinchMid[0], mid[1] - pinchMid[1]); }
        else P.dist = clamp(P.dist * r, 1.8, 9);
      }
      pinchD = d; pinchMid = mid;
    }
  });
  canvas.addEventListener("wheel", (e) => { e.preventDefault(); cancelTour(); cam.k = 12; const f = Math.exp(clamp(e.deltaY, -200, 200) * 0.0012); if (mode === "orbit") cam.g.dist = clamp(cam.g.dist * f, 5, 1100); else P.dist = clamp(P.dist * f, 1.8, 9); }, { passive: false });
  window.addEventListener("keydown", (e) => {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return; const k = e.key.toLowerCase(); keys[k] = true;
    sndInit();
    if (k === "v" && mode === "walk") P.view = P.view === 3 ? 1 : 3;
    if (k === "l" && mode === "walk") toggleLock();
    if (k === "b") toggleBob();
    if (k === "m") toggleSound();
    if (k === "escape") { if (KDT.amwayLearn) KDT.amwayLearn.close(); if (story.on) stStop(); $("lift").style.display = "none"; $("floors").style.display = "none"; $("dir").style.display = "none"; $("help").style.display = "none"; $("ref").style.display = "none"; }
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].indexOf(k) >= 0) e.preventDefault();
  });
  window.addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });
  window.addEventListener("blur", () => { for (const k in keys) keys[k] = false; });
  // cần điều khiển
  const joy = { x: 0, y: 0, id: -1 };
  (function () {
    const el = $("joy"), knob = el.firstElementChild;
    const set = (e) => { const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2; let dx = (e.clientX - cx) / R, dy = (e.clientY - cy) / R; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; } joy.x = dx; joy.y = -dy; knob.style.transform = "translate(" + dx * R * 0.6 + "px," + dy * R * 0.6 + "px)"; };
    el.addEventListener("pointerdown", (e) => { joy.id = e.pointerId; try { el.setPointerCapture(e.pointerId); } catch (err) {} set(e); e.preventDefault(); });
    el.addEventListener("pointermove", (e) => { if (e.pointerId === joy.id) set(e); });
    const off = (e) => { if (e.pointerId !== joy.id) return; joy.id = -1; joy.x = joy.y = 0; knob.style.transform = ""; };
    el.addEventListener("pointerup", off); el.addEventListener("pointercancel", off);
  })();

  // ---------- cập nhật từng khung hình ----------
  const tmp = new V3(), proj = new V3();
  function placeOrbit(dt) {
    const g = cam.g, k = 1 - Math.exp(-dt * cam.k);
    cam.tx += (g.tx - cam.tx) * k; cam.ty += (g.ty - cam.ty) * k; cam.tz += (g.tz - cam.tz) * k; cam.dist += (g.dist - cam.dist) * k; cam.yaw += (g.yaw - cam.yaw) * k; cam.pitch += (g.pitch - cam.pitch) * k;
    const d = cam.dist * dk, cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), fx = Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    camera.position.set(cam.tx - fx * cp * d, Math.max(1.2, cam.ty + sp * d), cam.tz - fz * cp * d); camera.lookAt(cam.tx, cam.ty, cam.tz);
    return d;
  }
  function stepPlayer(dt, t) {
    let ix = joy.x, iy = joy.y;
    if (keys["w"] || keys["arrowup"]) iy += 1; if (keys["s"] || keys["arrowdown"]) iy -= 1; if (keys["d"] || keys["arrowright"]) ix += 1; if (keys["a"] || keys["arrowleft"]) ix -= 1;
    if (story.walking && !story.paused) {
      if (Math.hypot(ix, iy) > 0.1) stManual();
      else if (story.route.length) { const w = story.route[0], gx = w[0] - P.x, gz = w[1] - P.z, gd = Math.hypot(gx, gz);
        if (gd < 0.5) stArrive(); else { const df = wrap(Math.atan2(gx, -gz) - look.yaw); look.yaw += df * Math.min(1, dt * 6); ix = 0; iy = Math.max(0, Math.cos(df)); } }
    }
    const m0 = Math.hypot(ix, iy); if (m0 > 1) { ix /= m0; iy /= m0; } let mag = m0 < 0.1 ? 0 : Math.min(1, m0);
    const fx = Math.sin(look.yaw), fz = -Math.cos(look.yaw), rx = Math.cos(look.yaw), rz = Math.sin(look.yaw);
    let dx = fx * iy + rx * ix, dz = fz * iy + rz * ix, dl = Math.hypot(dx, dz) || 1, destRun = false;
    if (mag > 0.05) { if (P.dest) { P.dest = null; destMark.visible = false; } }
    else if (P.dest) {                                       // đang tự đi tới điểm vừa bấm
      const ddx = P.dest.x - P.x, ddz = P.dest.z - P.z, dd = Math.hypot(ddx, ddz);
      if (dd < 0.7) { P.dest = null; destMark.visible = false; }
      else { dx = ddx; dz = ddz; dl = dd; mag = 1; destRun = P.dest.run;
        if (P.view === 1 && !P.in) look.yaw += wrap(Math.atan2(ddx, -ddz) - look.yaw) * Math.min(1, dt * 2.2);   // mắt người quay dần theo hướng đi
        P.destT += dt; if (P.destT > 0.8) { if (P.destLast !== undefined && P.destLast - dd < 0.15) { P.dest = null; destMark.visible = false; toast("Có vật cản, dừng lại"); } P.destLast = dd; P.destT = 0; } }
    }
    const swim = P.in ? false : KDT.inPool(P.x, P.z), run = P.run || keys["shift"] || destRun || (mag > 0.92 && joy.id >= 0 && TOUCH);
    const target = mag * (swim ? 1.4 : run ? 5.2 : 2.2);       // đi bộ nhanh 2,2 m/s (người thật 1,4 đến 1,8), chạy bộ 5,2 m/s
    P.spd += (target - P.spd) * Math.min(1, dt * 9);
    if (mag > 0.05) {
      const step = P.spd * dt; let nx = P.x + dx / dl * step, nz = P.z + dz / dl * step;
      if (!P.in && !swim) { const q = KDN.pushOut(nx, nz, 0.3); nx = q[0]; nz = q[1]; }   // không đi xuyên qua người khác
      if (P.in >= 101) { if (KDT.houseStep(P, nx, nz)) houseHint(); }                      // nhà phố: đi cầu thang thật, đổi tầng theo độ cao
      else {
      let c = P.in ? KDT.amwayCollide(nx, nz, P.in, 0.45) : KDT.collide(nx, nz, 0.45); nx = c[0]; nz = c[1];
      if (!P.in && KDT.inLake(nx, nz)) { if (!KDT.inLake(nx, P.z)) nz = P.z; else if (!KDT.inLake(P.x, nz)) nx = P.x; else { nx = P.x; nz = P.z; } }
      if (P.in) { P.x = nx; P.z = nz; } else { P.x = clamp(nx, -850, 850); P.z = clamp(nz, -650, 300); }
      }
      P.yaw += wrap(Math.atan2(dx, dz) - P.yaw) * Math.min(1, dt * 11);
    }
    P.ph += P.spd * dt * (run ? 2.9 : 4.2);                    // pha bước chân: một vòng = hai bước (sải 1,5 m đi bộ, 2,2 m chạy)
    const stp = Math.floor(P.ph / PI); if (stp !== P.lastStep) { P.lastStep = stp; if (P.spd > 0.4) footstep(run, swim); }
    P.swimK += ((swim ? 1 : 0) - P.swimK) * Math.min(1, dt * 6);
    // tư thế
    const h = P.holder, m = P.model, u = m.userData || {}; h.position.set(P.x, P.y + 0.1 + P.swimK * 0.04, P.z); h.rotation.y = P.yaw;
    m.rotation.x = P.swimK * 1.25; m.position.y = P.swimK * 0.16; m.position.z = 0;
    if (u.legL) {
      const sw = Math.min(1, P.spd / 2.2), w = P.ph;
      if (P.swimK > 0.5) { u.legL.rotation.x = Math.sin(t * 9) * 0.3; u.legR.rotation.x = -u.legL.rotation.x; u.armL.rotation.x = Math.sin(t * 3.2 + 0) * 2.4; u.armR.rotation.x = Math.sin(t * 3.2 + PI) * 2.4; u.body.position.y = 0; }
      else { u.legL.rotation.x = Math.sin(w) * 0.8 * sw; u.legR.rotation.x = -Math.sin(w) * 0.8 * sw; u.armL.rotation.x = -Math.sin(w) * 0.65 * sw; u.armR.rotation.x = Math.sin(w) * 0.65 * sw; u.body.position.y = Math.abs(Math.sin(w)) * 0.07 * sw + Math.sin(t * 2) * 0.012 * (1 - sw); }
    }
  }
  function placeWalk(dt) {
    wEntry = Math.min(1.6, wEntry + dt); const kk = 2.2 + (wEntry / 1.6) * 9;
    const fv = P.view === 1; P.holder.visible = !fv;
    const headY = 1.55, cp = Math.cos(look.pitch), sp = Math.sin(look.pitch), fx = Math.sin(look.yaw), fz = -Math.cos(look.yaw);
    let want, aim;
    const Y = P.y;
    if (fv) {
      // mắt người: cao 1,62 m; rung đầu nhẹ theo từng bước (lên xuống mỗi bước, lắc ngang mỗi hai bước) và thở khi đứng yên
      const amp = P.bob ? Math.min(1, P.spd / 2.2) : 0, by = P.swimK > 0.5 ? 0 : Math.sin(2 * P.ph - 1.2) * 0.026 * amp * (P.spd > 3.5 ? 1.8 : 1) + Math.sin(clock * 1.6) * 0.004, bx = Math.sin(P.ph) * 0.016 * amp;
      want = tmp.set(P.x + Math.cos(look.yaw) * bx, Y + 1.62 + by + P.swimK * -0.9, P.z + Math.sin(look.yaw) * bx); aim = proj.set(P.x + fx * cp * 10, Y + 1.62 + by - sp * 10, P.z + fz * cp * 10);
    }
    else { want = tmp.set(P.x - fx * cp * P.dist, Y + headY + sp * P.dist, P.z - fz * cp * P.dist); aim = proj.set(P.x, Y + headY - 0.1, P.z); }
    if (P.in) { const hs = P.in >= 101, q = hs ? KDT.houseClamp(want.x, want.z, P.in, 0.35) : KDT.amwayClamp(want.x, want.z, P.in, 0.35); want.x = q[0]; want.z = q[1]; want.y = clamp(want.y, Y + 0.5, hs && P.stair >= 0 ? Y + 3.2 : (hs ? KDT.house : KDT.amway).fl[P.in].ceil - 0.3); }
    const k = 1 - Math.exp(-dt * (fv ? 30 : kk));
    wcam.lerp(want, k); wlook.lerp(aim, k); camera.position.copy(wcam); if (camera.position.y < 0.4) camera.position.y = 0.4; camera.lookAt(wlook);
  }
  function nearestZoneName() {
    let best = null, bd = 60 * 60; KDT.zones.forEach((z) => { if (z.id === "toan-canh" || z.id === "ban-do") return; const dx = z.target[0] - P.x, dz = z.target[2] - P.z, d = dx * dx + dz * dz; if (d < bd) { bd = d; best = z; } }); return best;
  }
  let lastZoneId = "", bubbleGuide = null, nearHouse = null, curHouse = null;
  function walkInteract() {
    // hướng dẫn viên gần nhất
    let bg = null, bd = 6.5; KDN.guides.forEach((o) => { if (!o.g.visible) return; if (o.d.floor !== undefined && o.d.floor !== (P.in || 0)) return; const d = Math.hypot(o.g.position.x - P.x, o.g.position.z - P.z); if (d < bd) { bd = d; bg = o; } });
    if (story.on) bg = null;
    const b = $("bubble"); if (bg !== bubbleGuide) { bubbleGuide = bg; if (bg && P.in && story.voice && !story.on && !story.spoken[bg.d.ten]) { story.spoken[bg.d.ten] = 1; say(bg.d.loi, null, "guide-" + bg.d.floor); } if (bg) { b.innerHTML = "<b>" + bg.d.ten + ":</b> " + bg.d.loi; b.style.display = "block"; } else b.style.display = "none"; }
    if (P.in) { $("enter").style.display = "none"; $("enterA").style.display = "none"; $("enterH").style.display = "none"; $("shopbtn").style.display = "none"; if (P.in === 1) stNear(); learnNear(); return; }
    // gian hàng có chủ ở gần
    let sn = null, sd = 7; if (khu.pub) for (const st of KDT.stalls) { const d = Math.hypot(st.x - P.x, st.z - P.z); if (d < sd && khu.pub.stalls.some((p) => p.slot === st.slot)) { sd = d; sn = st; } }
    shopNear = sn; const sb = $("shopbtn"); if (sn) { const p = khu.pub.stalls.find((q) => q.slot === sn.slot); sb.textContent = "Mua hàng · " + p.shop; sb.style.display = "inline-flex"; } else sb.style.display = "none";
    // cửa tháp
    const td = KDT.tower.door, near = Math.hypot(td[0] - P.x, td[1] - P.z) < 10; $("enter").style.display = near ? "inline-flex" : "none";
    nearHouse = null; if (KDT.house && KDT.addr) { let hd = 5.5; for (const a of KDT.addr) { const dx = a.x - P.x, dz = a.z - P.z; if (Math.abs(dx) > hd || Math.abs(dz) > hd) continue; const d = Math.hypot(dx, dz); if (d < hd) { hd = d; nearHouse = a; } } }
    const eh = $("enterH"); if (nearHouse && $("enter").style.display === "none") { eh.textContent = "Vào nhà số " + nearHouse.no + " · " + nearHouse.st; eh.style.display = "inline-flex"; } else eh.style.display = "none";
    if (KDT.amway) { const ad = KDT.amway.door, nA = Math.hypot(ad[0] - P.x, ad[1] - P.z) < 12; $("enterA").style.display = nA ? "inline-flex" : "none"; }
    // tên khu đang đứng
    const z = nearestZoneName(), id = z ? z.id : ""; if (id !== lastZoneId) { lastZoneId = id; if (z) toast(z.ten); }
  }
  function updateLabels() {
    const W = innerWidth, H = innerHeight, show = mode === "orbit" && cam.dist * dk > 26;
    for (const id in pins) { const p = pins[id]; if (!show) { p.style.display = "none"; continue; }
      const z = zoneById[id]; proj.set(z.target[0], pinY[id], z.target[2]).project(camera);
      if (proj.z > 1 || Math.abs(proj.x) > 1.05 || Math.abs(proj.y) > 1.05 || (sel && sel.id === id && cam.dist * dk < 150)) { p.style.display = "none"; continue; }
      p.style.display = ""; p.style.transform = "translate(" + ((proj.x * 0.5 + 0.5) * W).toFixed(1) + "px," + ((-proj.y * 0.5 + 0.5) * H).toFixed(1) + "px) translate(-50%,-100%)"; }
    KDN.guides.forEach((o, i) => { const t = tags[i]; const dist = camera.position.distanceTo(o.g.position); if (dist > 48 || !o.g.visible) { t.style.display = "none"; return; }
      proj.set(o.g.position.x, o.g.position.y + 2.15, o.g.position.z).project(camera); if (proj.z > 1 || Math.abs(proj.x) > 1.05 || Math.abs(proj.y) > 1.05) { t.style.display = "none"; return; }
      t.style.display = ""; t.style.transform = "translate(" + ((proj.x * 0.5 + 0.5) * W).toFixed(1) + "px," + ((-proj.y * 0.5 + 0.5) * H).toFixed(1) + "px) translate(-50%,-100%)"; });
  }
  function updateSun() {
    const f = mode === "walk" ? tmp.set(P.x, 0, P.z) : tmp.set(cam.tx, 0, cam.tz);
    const e = clamp((mode === "walk" ? 60 : cam.dist * dk) * 0.85, 40, 230), c = sun.shadow.camera;
    if (Math.abs(c.right - e) > e * 0.05) { c.left = -e; c.right = e; c.top = e; c.bottom = -e; c.updateProjectionMatrix(); }
    const q = 4; const sx = Math.round(f.x / q) * q, sz = Math.round(f.z / q) * q;        // nhích theo bậc để bóng không rung
    sun.position.set(sx + tCur.dir.x * 300, tCur.dir.y * 300, sz + tCur.dir.z * 300); sun.target.position.set(sx, 0, sz); sun.target.updateMatrixWorld();
  }
  function resize() {
    const w = window.innerWidth, h = window.innerHeight; renderer.setPixelRatio(PR); renderer.setSize(w, h, false); if (window.HauKy) HauKy.resize(w, h); aspect = w / h; camera.aspect = aspect;
    const fov = aspect < 1 ? 50 + (1 - aspect) * 14 : 50; if (fov !== lastFov) { camera.fov = fov; lastFov = fov; }
    dk = aspect < 1 ? 1 + (1 / aspect - 1) * 0.55 : 1; camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize); window.addEventListener("orientationchange", () => setTimeout(resize, 200));

  // ---------- trải nghiệm đời thực: mắt người, bấm để đi, âm thanh ----------
  // Rút từ cách các game mô phỏng làm: góc nhìn ngang 90 độ (mức phổ biến nhất ở game góc nhìn thứ nhất) ở độ cao mắt 1,62 m, rung đầu rất nhẹ và tắt được, tốc độ đi gần người thật,
  // bước chân đổi theo mặt đất (nhựa, gạch, cỏ, nước), nền âm thanh theo nơi đứng (xe xa, nước, chim ban ngày, dế ban đêm).
  const destMark = new T.Mesh(new T.RingGeometry(0.35, 0.52, 28), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, side: T.DoubleSide }));
  destMark.rotation.x = -PI / 2; destMark.visible = false; destMark.renderOrder = 6; scene.add(destMark);
  const baseFov = () => (aspect < 1 ? 50 + (1 - aspect) * 14 : 50);
  function fovStep(dt) {
    let tf = baseFov(); if (mode === "walk" && P.view === 1) { tf = clamp(2 * Math.atan(Math.tan(45 * DEG) / aspect) / DEG, 52, 100); if (P.spd > 3.5) tf += 4; }
    if (Math.abs(camera.fov - tf) > 0.05) { camera.fov += (tf - camera.fov) * Math.min(1, dt * 6); camera.updateProjectionMatrix(); }
    const fpv = mode === "walk" && P.view === 1; if (document.body.classList.contains("fpv") !== fpv) document.body.classList.toggle("fpv", fpv);
    if (destMark.visible) { const s = 1 + 0.18 * Math.sin(clock * 6); destMark.scale.set(s, s, s); }
  }
  const SND = { ctx: null, on: true, master: null, g: {}, nbuf: null, tick: 0, nextBird: 3 };
  let roadPts = null, waterPts = null;
  function nearest(pts, x, z) { let m = 1e9; for (const p of pts) { const dx = x - p[0], dz = z - p[1], d = dx * dx + dz * dz; if (d < m) m = d; } return Math.sqrt(m); }
  function distRoad(x, z) { if (!roadPts) roadPts = KDT.loop.p.filter((p, i) => i % 3 === 0); return nearest(roadPts, x, z); }
  function distWater(x, z) { if (!waterPts) { waterPts = []; KDT.lakes.forEach((l) => l.forEach((p, i) => { if (i % 4 === 0) waterPts.push(p); })); waterPts.push([KDT.pool.cx, KDT.pool.cz]); } return nearest(waterPts, x, z); }
  function sndInit() {
    if (SND.ctx) { if (SND.ctx.state === "suspended") SND.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try {
      const c = SND.ctx = new AC(); SND.master = c.createGain(); SND.master.gain.value = SND.on ? 0.7 : 0; SND.master.connect(c.destination);
      const len = c.sampleRate * 2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; SND.nbuf = buf;
      const loop = (type, freq, q) => { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(SND.master); s.start(); return g; };
      SND.g.wind = loop("lowpass", 420, 0.7); SND.g.traffic = loop("lowpass", 170, 0.7); SND.g.water = loop("bandpass", 1100, 0.6);
      const o = c.createOscillator(); o.frequency.value = 4300; const cg = c.createGain(); cg.gain.value = 0.5; const lfo = c.createOscillator(); lfo.type = "square"; lfo.frequency.value = 17; const lg = c.createGain(); lg.gain.value = 0.5; lfo.connect(lg); lg.connect(cg.gain);
      const cl = c.createGain(); cl.gain.value = 0; o.connect(cg); cg.connect(cl); cl.connect(SND.master); o.start(); lfo.start(); SND.g.crick = cl;
    } catch (e) { SND.ctx = null; }
  }
  function chirp() {
    const c = SND.ctx, n = 2 + Math.floor(Math.random() * 3), f0 = 2600 + Math.random() * 1800;
    for (let i = 0; i < n; i++) { const t0 = c.currentTime + i * 0.13, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f0 * 1.35, t0 + 0.08); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.035, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.1); o.connect(g); g.connect(SND.master); o.start(t0); o.stop(t0 + 0.12); }
  }
  function sndUpdate(dt, t) {
    if (!SND.ctx || !SND.on) return; SND.tick += dt; if (SND.tick < 0.25) return; SND.tick = 0;
    const cp = camera.position, inside = mode === "walk" && P.in, air = inside ? 0.12 : 1, hi = clamp(1 - Math.max(0, cp.y - 3) / 200, 0.12, 1), night = tCur.night, set = (g, v) => g.gain.setTargetAtTime(v, SND.ctx.currentTime, 0.4);
    set(SND.g.wind, 0.045 * hi * air); set(SND.g.traffic, clamp(1 - (distRoad(cp.x, cp.z) - 6) / 90, 0, 1) * 0.10 * hi * air * (1 - night * 0.5)); set(SND.g.water, clamp(1 - distWater(cp.x, cp.z) / 35, 0, 1) * 0.07 * hi * air); set(SND.g.crick, night * 0.022 * hi * air);
    if (night < 0.4 && !inside && cp.y < 60 && t > SND.nextBird) { chirp(); SND.nextBird = t + 1.5 + Math.random() * 4.5; }
  }
  function footstep(run, swim) {
    if (!SND.ctx || !SND.on) return; const c = SND.ctx; let kind = "grass";
    if (P.in) kind = "floor"; else if (swim || KDT.inPool(P.x, P.z)) kind = "water"; else { const d = distRoad(P.x, P.z); kind = d < 6.2 ? "asphalt" : d < 14.8 ? "paving" : "grass"; }
    const prm = { asphalt: ["bandpass", 1700, 1.2, 0.16, 0.07], paving: ["bandpass", 2400, 1.0, 0.14, 0.06], floor: ["bandpass", 2000, 1.4, 0.18, 0.08], grass: ["lowpass", 900, 0.5, 0.09, 0.11], water: ["lowpass", 650, 0.5, 0.14, 0.3] }[kind];
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), now = c.currentTime; s.buffer = SND.nbuf; s.playbackRate.value = 0.8 + Math.random() * 0.4;
    f.type = prm[0]; f.frequency.value = prm[1] * (0.9 + Math.random() * 0.2); f.Q.value = prm[2]; g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(prm[3] * (run ? 1.35 : 1), now + 0.008); g.gain.exponentialRampToValueAtTime(0.0005, now + prm[4] + 0.04);
    s.connect(f); f.connect(g); g.connect(SND.master); s.start(now, Math.random() * 1.5, prm[4] + 0.1);
  }
  function toggleSound() { SND.on = !SND.on; sndInit(); if (SND.master) SND.master.gain.value = SND.on ? 0.7 : 0; $("btnSnd").classList.toggle("on", SND.on); $("btnSnd").textContent = SND.on ? "Âm thanh: bật" : "Âm thanh: tắt"; toast(SND.on ? "Đã bật âm thanh" : "Đã tắt âm thanh"); }
  function toggleBob() { P.bob = !P.bob; $("btnBob").classList.toggle("on", P.bob); $("btnBob").textContent = P.bob ? "Rung mắt: bật" : "Rung mắt: tắt"; store.set("kdt_bob", P.bob ? "1" : "0"); toast(P.bob ? "Bật rung mắt khi đi" : "Tắt rung mắt (đỡ chóng mặt)"); }
  function toggleLock() { if (document.pointerLockElement) document.exitPointerLock(); else if (canvas.requestPointerLock) { P.view = 1; canvas.requestPointerLock(); } }
  document.addEventListener("mousemove", (e) => { if (document.pointerLockElement === canvas && mode === "walk") { look.yaw += e.movementX * 0.0022; look.pitch = clamp(look.pitch + e.movementY * 0.002, -1.2, 1.25); } });
  document.addEventListener("pointerlockchange", () => { const on = !!document.pointerLockElement; $("btnLock").classList.toggle("on", on); if (on) toast("Chuột đã khóa: di chuột để nhìn, Esc để thả"); });
  function wireReal() {
    P.bob = store.get("kdt_bob") !== "0"; $("btnBob").textContent = P.bob ? "Rung mắt: bật" : "Rung mắt: tắt"; $("btnBob").classList.toggle("on", P.bob);
    $("btnBob").addEventListener("click", toggleBob); $("btnSnd").addEventListener("click", toggleSound); $("btnLock").addEventListener("click", toggleLock); if (TOUCH) $("btnLock").style.display = "none";
    // mức hình: Tự động → Nhẹ → Vừa → Đẹp (đổi xong tải lại trang để dựng lại cảnh)
    const bq = $("btnQual");
    if (bq && window.KDT_MAY) {
      const nhan = () => { const c = KDT_MAY.dangChon(); bq.textContent = "Hình: " + (c === "tu-dong" ? "Tự động (" + KDT_MAY.ten + ")" : KDT_MAY.TEN[c]); };
      nhan();
      bq.addEventListener("click", () => {
        const vong = ["tu-dong", "nhe", "vua", "dep"], c = KDT_MAY.dangChon(), m = vong[(vong.indexOf(c) + 1) % vong.length];
        KDT_MAY.chon(m); bq.textContent = "Hình: " + (m === "tu-dong" ? "Tự động" : KDT_MAY.TEN[m]) + " · đang tải lại…";
        toast("Đổi mức hình, đang tải lại trang"); setTimeout(() => location.reload(), 600);
      });
    }
  }

  // ---------- bản đồ nhỏ góc màn hình khi đi bộ (kiểu game: biết mình ở đâu, đang quay mặt hướng nào) ----------
  // Vẽ nền một lần vào canvas ẩn (đường, hồ, hồ bơi, nhà, các khu), mỗi khung chỉ cắt một vùng quanh người chơi và vẽ mũi tên. Bấm vào để phóng to cả khu.
  const MM = { el: null, ctx: null, bg: null, big: false, k: 0.6, x0: 0, z0: 0, t: 0 };
  function mmBackground() {
    const rs = KDT.roads.indexOf(KDT.loop) >= 0 ? KDT.roads : [KDT.loop].concat(KDT.roads);
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    rs.forEach((r) => r.p.forEach((q) => { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); }));
    if (KDT.zoo) { x1 = Math.max(x1, KDT.zoo.x + 30); z1 = Math.max(z1, KDT.zoo.z + 20); }
    x0 -= 60; x1 += 60; z0 -= 60; z1 += 60; MM.x0 = x0; MM.z0 = z0;
    const k = MM.k, c = document.createElement("canvas"); c.width = Math.ceil((x1 - x0) * k); c.height = Math.ceil((z1 - z0) * k);
    const g = c.getContext("2d"), X = (x) => (x - x0) * k, Z = (z) => (z - z0) * k;
    g.fillStyle = "#6f9b5a"; g.fillRect(0, 0, c.width, c.height);
    const poly = (pts, fill) => { g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(X(q[0]), Z(q[1])) : g.moveTo(X(q[0]), Z(q[1])))); g.closePath(); g.fillStyle = fill; g.fill(); };
    KDT.lakes.forEach((l) => poly(l, "#3f8fc4"));
    const pl = KDT.pool; if (pl) { const a = pl.L / 2, b = pl.W / 2; poly([[-a, -b], [a, -b], [a, b], [-a, b]].map((v) => [pl.cx + pl.pu[0] * v[0] + pl.pn[0] * v[1], pl.cz + pl.pu[1] * v[0] + pl.pn[1] * v[1]]), "#5fd0e6"); }
    g.lineCap = "round"; g.lineJoin = "round";
    rs.forEach((r) => { g.beginPath(); r.p.forEach((q, i) => (i ? g.lineTo(X(q[0]), Z(q[1])) : g.moveTo(X(q[0]), Z(q[1])))); g.strokeStyle = "#e9e4d6"; g.lineWidth = Math.max(2, (r.w + 3) * k); g.stroke(); g.strokeStyle = "#565d63"; g.lineWidth = Math.max(1.5, r.w * k); g.stroke(); });
    g.fillStyle = "#c9573d"; (KDT.addr || []).forEach((h) => g.fillRect(X(h.hx) - 2.5, Z(h.hz) - 2.5, 5, 5));
    if (KDT.tower) { g.fillStyle = "#2f6fb0"; g.fillRect(X(KDT.tower.x) - 8, Z(KDT.tower.z) - 8, 16, 16); }
    if (KDT.amway) { g.fillStyle = "#e0a52a"; g.fillRect(X(KDT.amway.x) - 8, Z(KDT.amway.z) - 8, 16, 16); }
    if (KDT.zoo) { g.fillStyle = "rgba(122,190,90,.75)"; g.beginPath(); g.ellipse(X(KDT.zoo.x), Z(KDT.zoo.z), 86 * k, 70 * k, 0, 0, 2 * Math.PI); g.fill(); }
    g.font = "bold 13px 'Times New Roman',serif"; g.textAlign = "center";
    KDT.zones.forEach((zn) => { if (!zn.spawn || zn.id === "toan-canh" || zn.id === "ban-do") return; const x = X(zn.target ? zn.target[0] : zn.spawn[0]), y = Z(zn.target ? zn.target[2] : zn.spawn[1]);
      g.lineWidth = 3.5; g.strokeStyle = "rgba(10,25,35,.85)"; g.strokeText(zn.ten, x, y - 10); g.fillStyle = "#fff"; g.fillText(zn.ten, x, y - 10); });
    MM.bg = c;
  }
  function mmBuild() {
    const c = document.createElement("canvas"); c.id = "mmap"; c.title = "Bản đồ nhỏ: bấm để phóng to"; document.body.appendChild(c); MM.el = c; MM.ctx = c.getContext("2d");
    c.addEventListener("click", () => { MM.big = !MM.big; c.classList.toggle("big", MM.big); MM.t = 1; });
  }
  function mmUpdate(dt) {
    const show = mode === "walk" && !P.in; if (!MM.el) return; if (MM.el.style.display !== (show ? "block" : "none")) MM.el.style.display = show ? "block" : "none"; if (!show) return;
    MM.t += dt; if (MM.t < 0.08) return; MM.t = 0; if (!MM.bg) mmBackground();
    const el = MM.el, dpr = Math.min(2, window.devicePixelRatio || 1), cw = el.clientWidth, ch = el.clientHeight; if (!cw) return;
    if (el.width !== Math.round(cw * dpr)) { el.width = Math.round(cw * dpr); el.height = Math.round(ch * dpr); }
    const g = MM.ctx, k = MM.k, bg = MM.bg; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = "#6f9b5a"; g.fillRect(0, 0, cw, ch);
    let s, ox, oy;                                                   // s: điểm ảnh màn hình trên 1 điểm ảnh nền
    if (MM.big) { s = Math.min(cw / bg.width, ch / bg.height); ox = (cw - bg.width * s) / 2; oy = (ch - bg.height * s) / 2; }
    else { s = cw / (220 * k); ox = cw / 2 - (P.x - MM.x0) * k * s; oy = ch / 2 - (P.z - MM.z0) * k * s; }   // cửa sổ ~220 m quanh bạn
    g.drawImage(bg, ox, oy, bg.width * s, bg.height * s);
    const sx = (x) => ox + (x - MM.x0) * k * s, sz = (z) => oy + (z - MM.z0) * k * s;
    if (nav.on) { g.beginPath(); g.arc(sx(nav.x), sz(nav.z), 6, 0, 2 * PI); g.fillStyle = "#ffb43a"; g.fill(); g.lineWidth = 2; g.strokeStyle = "#fff"; g.stroke(); }
    const px = sx(P.x), pz = sz(P.z); g.save(); g.translate(px, pz); g.rotate(look.yaw);
    g.beginPath(); g.moveTo(0, -11); g.lineTo(7, 7); g.lineTo(0, 3); g.lineTo(-7, 7); g.closePath(); g.fillStyle = "#fff"; g.fill(); g.lineWidth = 2; g.strokeStyle = "#0b6e75"; g.stroke(); g.restore();
    g.font = "bold 12px 'Times New Roman',serif"; g.textAlign = "center"; g.fillStyle = "#fff"; g.fillText("B", cw / 2, 13);   // hướng Bắc
  }
  // ---------- vòng lặp ----------
  let last = performance.now(), clock = 0, slow = 0, fastCnt = 0, fcount = 0, fsum = 0;
  const fpsEl = $("fps");
  // Lớp học nhúng (lop-nhung.js) đang phủ kín màn hình: ngủ hẳn, không vẽ, không đặt vòng lặp mới. Đóng lớp thì đánh thức.
  let nguLop = false;
  window.addEventListener("lop-dong", () => { if (nguLop) { nguLop = false; last = performance.now(); requestAnimationFrame(frame); } });
  function frame(now) {
    if (window.LopNhung && LopNhung.dangMo()) { nguLop = true; return; }
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, Math.max(0.001, (now - last) / 1000)); last = now; clock += dt;
    stepTime(Math.min(1, dt * 2.5));
    if (mode === "orbit") { tourStep(dt); const d = placeOrbit(dt); const near = clamp(d * 0.02, 0.3, 6); if (Math.abs(near - lastNear) > near * 0.1) { camera.near = near; lastNear = near; camera.updateProjectionMatrix(); } }
    else { stepPlayer(dt, clock); placeWalk(dt); if (lastNear !== 0.2) { camera.near = 0.2; lastNear = 0.2; camera.updateProjectionMatrix(); } walkInteract(); }
    if (KDN.player) { KDN.player.on = mode === "walk" && !P.in; KDN.player.x = P.x; KDN.player.z = P.z; }
    KDT.update(clock); KDN.update(clock, dt, camera.position); KDT.sky.position.copy(camera.position);
    if (KDT.cayLod) KDT.cayLod.update(camera.position, renderer);   // cây 3 cấp xa-gần (kdt-cay.js)
    fovStep(dt); sndUpdate(dt, clock); mmUpdate(dt); updateSun(); updateLabels(); navUpdate(clock); addrUpdate(); stallTagsUpdate();
    if (window.HauKy && HauKy.on) HauKy.render(); else renderer.render(scene, camera); APP.frames++;
    // tự giảm chất lượng khi máy chậm
    fsum += dt; fcount++;
    if (fcount >= 45) { const avg = fsum / fcount; fcount = 0; fsum = 0;
      if (avg > 0.04) { slow++; fastCnt = 0; } else if (avg < 0.022) { fastCnt++; slow = 0; } else { slow = 0; }
      if (slow >= 2 && !LOW) { slow = 0; if (PR > 0.9) { PR = Math.max(0.85, PR - 0.25); resize(); } else if (renderer.shadowMap.enabled && sun.castShadow) { sun.castShadow = false; } else if (!APP.ghiCham) { APP.ghiCham = true; MAY.ghiCham(); } }   // giảm hết vẫn chậm: lần sau mở mức thấp hơn
      if (fpsEl.style.display === "block") fpsEl.textContent = (1 / avg).toFixed(0) + " fps · PR " + PR.toFixed(2) + " · " + MAY.muc; }
  }

  // ---------- địa điểm, địa chỉ, dẫn đường ----------
  const fold = (s) => String(s).toLowerCase().replace(/đ/g, "d").normalize("NFD").replace(/[̀-ͯ]/g, "");
  const GROUPS = [["Học tập", ["thap"]], ["Gia đình và trẻ em", ["so-thu"]], ["Kinh doanh Amway · hệ thống 7Well", ["amway"]], ["Mua sắm", ["cho"]], ["Thể thao và sức khỏe", ["ho-boi", "duong-chay"]], ["Sinh hoạt chung", ["cau-lac-bo"]], ["Cảnh quan", ["ho-giua"]], ["Nhà ở", ["nha-pho"]]];
  const nav = { on: false, x: 0, z: 0, name: "", beam: null, mat: null, arrived: false };
  const addrTags = []; let addrNear = [], addrN = 0;
  function makeBeam() {
    const m = new T.MeshBasicMaterial({ color: 0xff9800, transparent: true, opacity: 0.4, depthWrite: false, fog: false, side: T.DoubleSide });
    const b = new T.Mesh(new T.CylinderGeometry(0.9, 0.9, 150, 14, 1, true), m); b.position.y = 75; b.frustumCulled = false; b.renderOrder = 6;
    const r = new T.Mesh(new T.RingGeometry(3, 4.4, 32), m); r.rotation.x = -PI / 2; r.position.y = 0.5; r.frustumCulled = false;
    const g = new T.Group(); g.add(b); g.add(r); g.visible = false; scene.add(g); nav.beam = g; nav.mat = m;
  }
  function setNav(x, z, name) { nav.on = true; nav.x = x; nav.z = z; nav.name = name; nav.arrived = false; nav.beam.position.set(x, 0, z); $("navhud").classList.add("on"); }
  function clearNav() { nav.on = false; nav.beam.visible = false; $("navhud").classList.remove("on"); }
  function openFloors() {
    const I = KDT.AMWAY_INFO, box = $("floorsList"); $("floorsHead").innerHTML = "<b>" + I.he + "</b> — " + I.slogan;
    let h = ""; KDT.AMWAY_FLOORS.slice().reverse().forEach((f) => { h += '<div class="fl" style="--c:' + f.mau + '"><div class="no">T' + f.n + "</div><div><b>" + f.ten + "</b><small>" + f.mota + "</small><ul>" + f.y.map((t) => "<li>" + t + "</li>").join("") + '</ul><button class="btn acc" style="min-height:38px;margin-top:6px;font-size:15.5px" data-fl="' + f.n + '">Đi tới tầng này</button></div></div>'; });
    box.innerHTML = h; $("floors").style.display = "flex"; $("floors").scrollTop = 0;
  }
  // ---------- Hành trình Amway: thuyết minh bằng giọng nói + phụ đề, đi tự động tới từng trạm ở sảnh ----------
  const TTSOK = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  const story = { on: false, auto: false, walking: false, talking: false, paused: false, i: -1, para: 0, voice: true, fast: Q.get("fast") === "1", tok: 0, timer: 0, route: [], done: false, spoken: {}, nearI: -1 };
  function docSo(t) { return KDT.docSo(t); }
  function docSoCu(t) {    // (bản cũ, giữ để tham khảo; không dùng)
    const DIG = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];
    return String(t).replace(/(\d{4})\s*[–-]\s*(\d{4})/g, "$1 đến $2").replace(/10\.000/g, "mười nghìn").replace(/6\.000/g, "sáu nghìn").replace(/55\.000/g, "năm mươi lăm nghìn").replace(/VSIP II-A/g, "vi sịp hai A").replace(/\b500\b/g, "năm trăm").replace(/\b20 Diamond/g, "hai mươi Diamond")
      .replace(/\b(\d{4})\b/g, (m, y) => y.split("").map((d) => DIG[+d]).join(" ")).replace(/L\.O\.C\./g, "L O C").replace(/7Well/g, "bảy oát");
  }
  function voiceVi() { if (!TTSOK) return null; try { const v = speechSynthesis.getVoices().filter((x) => /^vi/i.test(x.lang)); return v.find((x) => /hoai|my|linh|mai|female|an\b/i.test(x.name)) || v[0] || null; } catch (e) { return null; } }
  function stopSpeech() { story.tok++; clearTimeout(story.timer); try { if (story.audio) story.audio.pause(); } catch (e) {} try { if (TTSOK) speechSynthesis.cancel(); } catch (e) {} }
  // đọc một đoạn: ưu tiên file âm thanh thu sẵn (khóa key trong KDT.AMWAY_AUDIO), rồi giọng tiếng Việt của trình duyệt, cuối cùng chỉ phụ đề (chờ theo độ dài chữ)
  function say(text, done, key) {
    const tok = ++story.tok; let fin = false; clearTimeout(story.timer); try { if (story.audio) story.audio.pause(); } catch (e) {}
    const finish = () => { if (fin || tok !== story.tok) return; fin = true; clearTimeout(story.timer); if (done) done(); };
    const dur = Math.max(story.fast ? 80 : 2200, text.length * (story.fast ? 2 : 70)), file = story.voice && !story.fast && key && KDT.AMWAY_AUDIO ? KDT.AMWAY_AUDIO[key] : null;
    if (file) {
      const fallback = () => { if (fin || tok !== story.tok) return; sayTts(text, finish, dur, tok); };
      try { const a = story.audio || (story.audio = new Audio()); a.onended = finish; a.onerror = fallback; a.src = "giong/" + file; const pr = a.play(); if (pr && pr.catch) pr.catch(fallback); story.timer = setTimeout(finish, Math.max(dur * 3, 20000)); story.src = "mp3"; return; } catch (e) {}
    }
    sayTts(text, finish, dur, tok);
  }
  function sayTts(text, finish, dur, tok) {
    story.src = "tts"; const v = story.voice && !story.fast ? voiceVi() : null; clearTimeout(story.timer);
    if (v) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(docSo(text)); u.voice = v; u.lang = v.lang; u.rate = 0.95; u.onend = finish; u.onerror = finish; speechSynthesis.speak(u); story.timer = setTimeout(finish, dur * 2.4 + 5000); return; } catch (e) {} }
    story.timer = setTimeout(finish, dur);
  }
  const stList = () => KDT.amwayStations || [];
  function stPanel(text) {
    const S = KDT.AMWAY_STORY[story.i]; $("story").style.display = "block"; $("stTitle").textContent = S ? S.ten : "Hành trình Amway"; $("stStep").textContent = story.i >= 0 ? "Trạm " + (story.i + 1) + "/" + stList().length : "";
    $("stText").textContent = text || ""; $("stNote").textContent = KDT.AMWAY_STORY_NOTE || ""; $("stPause").textContent = story.paused ? "▶" : "⏸"; $("stVoice").textContent = story.voice ? "🔊" : "🔈";
    document.body.classList.add("story-on"); if (KDT.amwayBoardSay) KDT.amwayBoardSay(story.i, text);   // lời thuyết minh hiện trên bảng của trạm, thanh dưới chỉ còn nút
    $("stPrev").disabled = story.i <= 0; $("stNext").disabled = story.i >= stList().length - 1; $("bubble").style.display = "none";
  }
  function stPlan(S) {        // đường đi trong sảnh: vòng qua quầy lễ tân (ở giữa, phía trước) rồi tới bục
    const l = KDT.amwayToL(P.x, P.z), r = [], side = S.lx >= 0 ? 1 : -1;
    if (l[1] > 3.2 && Math.abs(l[0]) < 6.9) { r.push(KDT.amwayToW(side * 8.2, l[1])); r.push(KDT.amwayToW(side * 8.2, 1.5)); }   // 8,2 m: ngoài màn hình học (x 6,4) để không bị kẹt
    r.push([S.x, S.z]); story.route = r;
  }
  function stGo(i) {
    const S = stList()[i]; if (!S) return stFinish(); if (P.in !== 1) return;
    story.i = i; story.para = 0; story.talking = false; story.done = false; stopSpeech(); stPlan(S); story.walking = true; story.paused = false; stPanel("Mời bạn đi theo tôi tới trạm: " + S.ten + "…");
  }
  function stArrive() {
    story.route.shift(); if (story.route.length) return;
    story.walking = false; const F = KDT.amway.f; look.yaw = Math.atan2(-F[0], F[1]); look.pitch = -0.12; P.yaw = Math.atan2(-F[0], -F[1]); P.spd = 0; story.talking = true; stTalk();
  }
  function stTalk() {
    const S = KDT.AMWAY_STORY[story.i]; if (!S || !story.on) return;
    if (story.para >= S.noi.length) { story.talking = false; return stAfter(); }
    const tok = story.i; stPanel(S.noi[story.para]);
    say(S.noi[story.para], () => { if (!story.on || story.i !== tok || story.paused) return; story.para++; setTimeout(() => { if (story.on && story.i === tok && !story.paused) stTalk(); }, story.fast ? 5 : 700); }, "story-" + S.id + "-" + story.para);
  }
  function stAfter() {
    if (story.auto) { const tok = story.i; setTimeout(() => { if (story.on && story.auto && story.i === tok && !story.paused) stGo(story.i + 1); }, story.fast ? 20 : 1500); }
    else { $("stNote").textContent = "Hết trạm này. Bấm Tiếp › để sang trạm kế, hoặc tự đi tới trạm khác."; toast("Hết trạm này · bấm › để sang trạm kế"); }
  }
  function stFinish() {
    story.auto = false; story.walking = false; story.talking = false; story.done = true; story.i = stList().length - 1;
    stPanel("Bạn đã đi hết hành trình. Bấm nút Thang máy bên phải để thăm từng tầng của tòa nhà."); toast("Hết hành trình Amway");
  }
  function stStart(i0) {
    if (!stList().length) return; if (P.in !== 1) enterFloor(1, true);
    story.on = true; story.auto = true; story.paused = false; story.done = false; story.spoken = {}; stGo(i0 || 0);
  }
  function stStop() { stopSpeech(); story.on = false; story.auto = false; story.walking = false; story.talking = false; story.paused = false; story.route = []; $("story").style.display = "none"; document.body.classList.remove("story-on"); if (KDT.amwayBoardSay) KDT.amwayBoardSay(-1, ""); }
  function stManual() { story.walking = false; story.auto = false; stopSpeech(); story.talking = false; stPanel("Bạn đang tự đi. Đứng gần một trạm rồi bấm “Nghe câu chuyện”, hoặc bấm Tiếp › để tiếp tục hành trình."); }
  function stPause() {
    story.paused = !story.paused;
    if (story.paused) { stopSpeech(); stPanel($("stText").textContent); return; }
    if (story.talking) stTalk(); else if (story.walking) stPanel("Mời bạn đi theo tôi…"); else stPanel($("stText").textContent);
  }
  function stNear() {       // gần trạm nào (khi chưa chạy hành trình) thì hiện nút nghe
    let b = -1, bd = 2.8; stList().forEach((S, i) => { const d = Math.hypot(S.x - P.x, S.z - P.z); if (d < bd) { bd = d; b = i; } });
    story.nearI = b; const btn = $("storyBtn"); if (b >= 0 && !story.on) { btn.textContent = "Nghe: " + stList()[b].ten; btn.style.display = "inline-flex"; } else btn.style.display = "none";
  }
  function stListen(i) { story.on = true; story.auto = false; story.paused = false; story.i = i; story.para = 0; story.talking = true; stopSpeech(); stTalk(); }
  APP.story = story; APP.storyApi = { start: stStart, stop: stStop, next: () => stGo(story.i + 1), prev: () => stGo(story.i - 1), listen: stListen, docSo: docSo };

  // ---------- học tại màn hình trong từng tầng ----------
  function learnNear() {
    const ks = (KDT.amwayKiosks && KDT.amwayKiosks[P.in]) || [], b = $("learnBtn"); let d = 99; ks.forEach((k) => { d = Math.min(d, Math.hypot(k[0] - P.x, k[1] - P.z)); });
    const on = d < 4.2 && !story.on && !(KDT.amwayLearn && KDT.amwayLearn.isOpen()); b.style.display = on ? "inline-flex" : "none";
    if (on) { const i = KDT.amwayLearnInfo(P.in); b.textContent = "📚 Học tại màn hình · " + i.done + "/" + i.mods + (i.passed ? " ✓" : ""); }
    // tầng 3 (lớp học): nút vào lớp, mở các lớp học nhúng của tòa nhà (lop-nhung.js)
    const lb = $("lopBtn"); if (lb) lb.style.display = (P.in === 3 && window.LopNhung && !LopNhung.dangMo() && !story.on && !(KDT.amwayLearn && KDT.amwayLearn.isOpen())) ? "inline-flex" : "none";
  }
  function openClass() {
    if (story.on) stStop(); stopSpeech(); const L = LopNhung.LOP;
    LopNhung.chonLop("Lớp học tầng 3 · chọn lớp", [
      { icon: "📚", ten: "Khóa tầng 3: Nâng tầm nhận thức", mo_ta: "Bài học tại màn hình của tầng này, có kiểm tra 3 câu.", chay: () => KDT.amwayLearn.open(3) },
      L.tiengAnh, L.tiengNga, L.phatAm, L.noiTam, L.hocSucKhoe, L.sucKhoe, L.tongHopSucKhoe, L.dongY, L.dinhDuongGoc, L.phongHop
    ].filter(Boolean));   // bỏ mục nào chưa có trong lop-nhung.js để bảng chọn không bị lỗi
  }
  KDT.amwayLearnGoFloor = (n) => { if (P.in !== n) enterFloor(n, false); };
  // ---------- vào bên trong Tòa nhà Amway ----------
  function enterFloor(n, keepStory) {
    if (n >= 101) return enterHouse(null, n);
    const A = KDT.amway; if (!A || !A.fl[n]) return; closeFloors(); closeLift(); if (!keepStory && story.on) stStop(); $("btnStory").style.display = n === 1 ? "" : "none"; $("storyBtn").style.display = "none";
    if (mode === "orbit") startWalk({ spawn: [A.door[0], A.door[1], 0] });
    KDT.amwayShow(n); const s = KDT.amwaySpawn(n); P.in = n; P.y = s.y; const p = KDT.amwayCollide(s.x, s.z, n, 0.5);
    P.x = p[0]; P.z = p[1]; P.yaw = Math.atan2(s.dx, s.dz); look.yaw = Math.atan2(s.dx, -s.dz); look.pitch = 0.12; P.spd = 0; P.swimK = 0; wcam.set(P.x, P.y + 2.2, P.z); wlook.set(P.x, P.y + 1.4, P.z); wEntry = 0;
    $("btnLearn").style.display = ""; $("btnLift").style.display = ""; $("btnOut").style.display = ""; $("navhud").style.display = "none"; $("enterA").style.display = "none"; $("bubble").style.display = "none"; bubbleGuide = null;
    const fd = KDT.AMWAY_FLOORS[n - 1]; $("hint").textContent = "Tầng " + n + " · " + fd.ten; toast("Tầng " + n + " · " + fd.ten);
    // 2026-11-08: vừa vào tầng là hướng dẫn viên chào ngay (trước đây phải đi lại gần trong 6,5 m mới nói, mà chỗ đứng lúc vào cách 6,9 m nên không có tiếng).
    // Gọi ngay trong lúc người dùng vừa bấm nút nên trình duyệt cho phát tiếng.
    const g = (KDT.amwayGuides || []).find((q) => q.floor === n);
    if (g && story.voice && !story.on) { story.spoken[g.ten] = 1; const b = $("bubble"); b.innerHTML = "<b>" + g.ten + ":</b> " + g.loi; b.style.display = "block";
      say(g.loi, () => { if (!bubbleGuide && P.in === n) b.style.display = "none"; }, "guide-" + n); }
  }
  function exitBuilding() {
    if (P.in >= 101) return exitHouse();
    if (!P.in) return; stStop(); $("btnStory").style.display = "none"; $("storyBtn").style.display = "none"; P.in = 0; P.y = 0; KDT.amwayShow(0); const s = KDT.amwayExit();
    teleport(s.x, s.z); P.yaw = Math.atan2(s.dx, s.dz); look.yaw = Math.atan2(s.dx, -s.dz); look.pitch = 0.2; P.spd = 0; wcam.set(P.x, 3, P.z); wEntry = 0; bubbleGuide = null; $("bubble").style.display = "none";
    $("btnLearn").style.display = "none"; $("learnBtn").style.display = "none"; if ($("lopBtn")) $("lopBtn").style.display = "none"; $("btnLift").style.display = "none"; $("btnOut").style.display = "none"; $("navhud").style.display = ""; closeLift();
    $("hint").textContent = TOUCH ? "Cần tròn để đi · kéo để nhìn quanh" : "WASD đi · kéo chuột nhìn · Shift chạy · V góc nhìn"; toast("Ra ngoài sân Tòa nhà Amway");
  }
  // ---------- vào bên trong nhà phố (căn mẫu 3 tầng dùng chung) ----------
  function enterHouse(a, n) {
    if (!KDT.house) return; if (a) { curHouse = a; KDT.houseSet(houseCfg(a)); } if (!curHouse) return; closeFloors(); closeLift(); if (story.on) stStop();
    const fromDoor = !!a; n = n || 101; $("btnStory").style.display = "none"; $("storyBtn").style.display = "none";
    if (mode === "orbit") startWalk({ spawn: [curHouse.x, curHouse.z, 0] });
    KDT.houseShow(n); const s = KDT.houseSpawn(n, fromDoor); P.stair = -1; P.in = n; P.y = s.y; const p = KDT.houseCollide(s.x, s.z, n, 0.5);
    P.x = p[0]; P.z = p[1]; P.yaw = Math.atan2(s.dx, s.dz); look.yaw = Math.atan2(s.dx, -s.dz); look.pitch = 0.1; P.spd = 0; P.swimK = 0; wcam.set(P.x, P.y + 2.2, P.z); wlook.set(P.x, P.y + 1.4, P.z); wEntry = 0;
    $("btnLearn").style.display = "none"; $("learnBtn").style.display = "none"; if ($("lopBtn")) $("lopBtn").style.display = "none"; $("btnLift").textContent = "Cầu thang"; $("btnLift").style.display = ""; $("btnOut").style.display = ""; $("navhud").style.display = "none"; $("enterA").style.display = "none"; $("enterH").style.display = "none"; $("bubble").style.display = "none"; bubbleGuide = null;
    houseHint(true);
  }
  function houseCfg(a) {
    const i = KDT.addr.indexOf(a), key = a.st + "|" + a.no, known = !!(khu.st && khu.st.taken), n = known ? (khu.st.taken[key] || 0) : 2, mine = !!(khu.st && khu.st.unit === key), my = mine && khu.st.stall ? khu.st.stall : null;
    return { i: i, kind: my ? "tap" : KDT.houseKind(i), known: known, n: n, pal: ((i % 3) + 3) % 3, mine: mine, name: mine && khu.me ? khu.me.name : null, shop: my ? my.shop : null, no: a.no, st: a.st };
  }
  function houseHint(first) {
    const fd = KDT.HOUSE_FLOORS[P.in - 101], c = KDT.houseCfg(); if (!fd) return;
    const t = "Số " + curHouse.no + " · " + curHouse.st + " · Tầng " + (P.in - 100) + ": " + fd.ten; $("hint").textContent = t; toast(first && c ? t + " · " + KDT.HOUSE_KIND_NAME[c.kind] : t);
  }
  function exitHouse() {
    const a = curHouse; P.in = 0; P.y = 0; P.stair = -1; KDT.houseShow(0); if (a) teleport(a.x, a.z);
    if (a) { P.yaw = Math.atan2(a.fx, a.fz); look.yaw = Math.atan2(a.fx, -a.fz); } look.pitch = 0.2; P.spd = 0; wcam.set(P.x, 3, P.z); wEntry = 0; bubbleGuide = null; $("bubble").style.display = "none";
    $("btnLearn").style.display = "none"; $("learnBtn").style.display = "none"; if ($("lopBtn")) $("lopBtn").style.display = "none"; $("btnLift").style.display = "none"; $("btnLift").textContent = "Thang máy"; $("btnOut").style.display = "none"; $("navhud").style.display = ""; closeLift();
    $("hint").textContent = TOUCH ? "Cần tròn để đi · kéo để nhìn quanh" : "WASD đi · kéo chuột nhìn · Shift chạy · V góc nhìn"; toast("Ra ngoài đường");
  }
  function openLift() {
    if (P.in >= 101) {
      let h = ""; KDT.HOUSE_FLOORS.slice().reverse().forEach((f) => { h += '<button class="btn lf' + (P.in === f.n ? " here" : "") + '" style="--c:' + f.mau + '" data-fl="' + f.n + '"><b>T' + (f.n - 100) + "</b> " + f.ten + "</button>"; });
      $("liftList").innerHTML = h; document.querySelector("#lift .dh b").textContent = "Cầu thang · chọn tầng"; $("lift").style.display = "flex"; return;
    }
    document.querySelector("#lift .dh b").textContent = "Thang máy · chọn tầng";
    let h = ""; KDT.AMWAY_FLOORS.slice().reverse().forEach((f) => { h += '<button class="btn lf' + (P.in === f.n ? " here" : "") + '" style="--c:' + f.mau + '" data-fl="' + f.n + '"><b>T' + f.n + "</b> " + f.ten + "</button>"; });
    $("liftList").innerHTML = h; $("lift").style.display = "flex";
  }
  function closeLift() { $("lift").style.display = "none"; }
  function closeFloors() { $("floors").style.display = "none"; }
  function closeDir() { $("dir").style.display = "none"; $("q").blur(); }
  function goPlace(id, how) {
    const z = zoneById[id]; if (!z) return; closeDir();
    if (how === "guide") {
      setNav(z.spawn[0], z.spawn[1], z.ten);
      if (mode === "orbit") startWalk({ spawn: [cam.tx, cam.tz, cam.yaw] });
      toast("Đi theo mũi tên tới " + z.ten);
    } else if (how === "go") { if (mode === "orbit") startWalk(z); else selectZone(id); setNav(z.spawn[0], z.spawn[1], z.ten); }
    else { if (mode === "walk") toOrbit(); selectZone(id); setNav(z.spawn[0], z.spawn[1], z.ten); }
  }
  function goAddr(a) {
    const name = "Số " + a.no + " · " + a.st, ny = Math.atan2(-a.fx, a.fz) / DEG, wy = Math.atan2(-a.fx, -a.fz);
    zoneById.addr = { id: "addr", ten: name, gan: "Địa chỉ mẫu", mota: "Địa chỉ MẪU trong khu (tên đường và số nhà chỉ để minh họa, sẽ thay bằng địa chỉ thật khi có quy hoạch). Bấm “Đi bộ ở đây” để đứng trước nhà.", target: [a.hx, 3, a.hz], dist: 42, yaw: ny, pitch: 24, spawn: [a.x, a.z, wy] };
    khu.curAddr = a; closeDir(); selectZone("addr"); setNav(a.x, a.z, name);
  }
  function doSearch(v) {
    const box = $("qres"); box.innerHTML = ""; const q = fold(v).trim(); if (!q) return; const res = [];
    KDT.zones.forEach((z) => { if (z.id !== "addr" && fold(z.ten + " " + z.gan).indexOf(q) >= 0) res.push({ t: z.ten, s: "Địa điểm", f: () => goPlace(z.id, "see") }); });
    const m = q.match(/^(\d+)\s*(.*)$/), num = m ? parseInt(m[1], 10) : null, words = (m ? m[2] : q).split(/\s+/).filter((w) => w && w !== "duong");
    if (num !== null || words.length) for (const a of KDT.addr) { if (res.length >= 10) break; if (num !== null && a.no !== num) continue; const sf = fold(a.st); if (words.some((w) => sf.indexOf(w) < 0)) continue; res.push({ t: "Số " + a.no + " · " + a.st, s: "Địa chỉ mẫu", f: () => goAddr(a) }); }
    if (!res.length) { box.innerHTML = '<div class="res" style="cursor:default">Không thấy kết quả</div>'; return; }
    res.forEach((r) => { const d = document.createElement("div"); d.className = "res"; d.innerHTML = "<span>" + r.t + '</span><small style="color:#b4c6d1">' + r.s + "</small>"; d.addEventListener("click", r.f); box.appendChild(d); });
  }
  function buildDir() {
    makeBeam();
    const chips = $("chips"), lb = document.createElement("button"); lb.className = "btn learn"; lb.textContent = "★ Nơi học tập"; lb.addEventListener("click", () => goPlace("thap", "see")); chips.insertBefore(lb, chips.firstChild);
    let html = "";
    GROUPS.forEach((g) => { html += '<div class="grp">' + g[0] + "</div>"; g[1].forEach((id) => { const z = zoneById[id];
      html += '<div class="place' + (id === "thap" ? " hot" : "") + '"><div><b>' + z.ten + "</b><small>" + z.gan + '</small></div><div class="bt"><button class="btn" data-a="see" data-id="' + id + '">Xem 3D</button><button class="btn acc" data-a="guide" data-id="' + id + '">Dẫn đường</button><button class="btn" data-a="go" data-id="' + id + '">Đến ngay</button></div></div>'; }); });
    html += '<div class="grp">Nhà ở: các đường (địa chỉ mẫu)</div><div id="streets" style="display:flex;flex-wrap:wrap;gap:6px"></div>';
    $("dlist").innerHTML = html;
    Object.keys(KDT.streets).slice(0, 24).forEach((n) => { const b = document.createElement("button"); b.className = "btn"; b.style.minHeight = "38px"; b.textContent = n; b.addEventListener("click", () => goAddr(KDT.streets[n])); $("streets").appendChild(b); });
    $("dlist").addEventListener("click", (e) => { const b = e.target.closest("button[data-a]"); if (b) goPlace(b.dataset.id, b.dataset.a); });
    $("btnDir").addEventListener("click", () => openDir("t1"));
    $("dirClose").addEventListener("click", closeDir); $("dir").addEventListener("pointerdown", (e) => { if (e.target === $("dir")) closeDir(); });
    $("q").addEventListener("input", (e) => doSearch(e.target.value)); $("navoff").addEventListener("click", clearNav);
    for (let i = 0; i < 24; i++) { const t = document.createElement("div"); t.className = "tag"; t.style.display = "none"; t.style.background = "rgba(255,255,255,.88)"; t.style.color = "#143"; $("labels").appendChild(t); addrTags.push(t); }
    const z = zoneById["thap"]; setNav(z.spawn[0], z.spawn[1], z.ten);
  }
  function navUpdate(t) {
    if (!nav.on) return;
    if (P.in) { nav.beam.visible = false; return; }
    const px = mode === "walk" ? P.x : camera.position.x, pz = mode === "walk" ? P.z : camera.position.z, dx = nav.x - px, dz = nav.z - pz, d = Math.hypot(dx, dz);
    const cd = camera.position.distanceTo(nav.beam.position), s = clamp(cd / 90, 1, 7); nav.beam.children[0].scale.set(s, 1, s); nav.beam.children[1].scale.set(s, s, s);
    nav.beam.visible = mode === "orbit" ? true : d > 14; nav.mat.opacity = 0.34 + 0.1 * Math.sin(t * 3);
    if (mode === "walk") {
      $("navarrow").style.display = ""; $("navarrow").style.transform = "rotate(" + (Math.atan2(dx, -dz) - look.yaw) + "rad)"; $("navtxt").textContent = nav.name + " · " + Math.round(d) + " m";
      if (d < 8 && !nav.arrived) { nav.arrived = true; toast("Bạn đã đến " + nav.name); } else if (d > 14) nav.arrived = false;
    } else { $("navarrow").style.display = "none"; $("navtxt").textContent = "Đang chỉ: " + nav.name; }
  }
  function addrUpdate() {
    if (++addrN % 8 === 0) {
      const fx = mode === "walk" ? P.x : cam.tx, fz = mode === "walk" ? P.z : cam.tz, R = mode === "walk" ? 30 : 70, near = [];
      for (const a of KDT.addr) { const d = Math.hypot(a.hx - fx, a.hz - fz); if (d < R) near.push([d, a]); }
      near.sort((p, q) => p[0] - q[0]); addrNear = near.slice(0, 24).map((p) => p[1]);
      if (mode === "walk") { const a = near.length && near[0][0] < 22 ? near[0][1] : null; $("hint").textContent = a ? "📍 Số " + a.no + " · " + a.st : (TOUCH ? "Chạm đất để đi tới · cần tròn · kéo để nhìn" : "Bấm đất để đi tới · WASD · kéo chuột nhìn · L khóa chuột"); }
    }
    const show = mode === "orbit" && cam.dist * dk < 115, W = innerWidth, H = innerHeight;
    const used = [];
    addrTags.forEach((t, i) => { const a = show ? addrNear[i] : null; if (!a) { if (t.style.display !== "none") t.style.display = "none"; return; }
      proj.set(a.hx, 11, a.hz).project(camera); if (proj.z > 1 || Math.abs(proj.x) > 1.05 || Math.abs(proj.y) > 1.05) { t.style.display = "none"; return; }
      const sx = (proj.x * 0.5 + 0.5) * W, sy = (-proj.y * 0.5 + 0.5) * H; if (used.some((u) => Math.abs(u[0] - sx) < 110 && Math.abs(u[1] - sy) < 24)) { t.style.display = "none"; return; } used.push([sx, sy]);
      const txt = (khu.st && khu.st.taken[a.st + "|" + a.no] ? "● " : "") + "Số " + a.no + " " + a.st.replace("Đường ", ""); if (t.textContent !== txt) t.textContent = txt;
      t.style.display = ""; t.style.transform = "translate(" + ((proj.x * 0.5 + 0.5) * W).toFixed(1) + "px," + ((-proj.y * 0.5 + 0.5) * H).toFixed(1) + "px) translate(-50%,-100%)"; });
  }

  // ---------- hệ thành viên: cư dân, địa chỉ, gian hàng chợ (cần mở trang từ máy chủ có hệ điểm, đường dẫn /khu/) ----------
  const khu = { detail: null, orders: [], api: false, me: null, st: null, pub: null, mustChange: false, curAddr: null };
  const stallTags = [], addrByKey = {}; let shopNear = null;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  async function api(path, body) {
    const r = await fetch(path, body === undefined ? { credentials: "same-origin" } : { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    let j = null; try { j = await r.json(); } catch (e) {}
    if (!r.ok) throw new Error((j && j.error) || "Lỗi " + r.status);
    return j;
  }
  async function khuRefresh() {
    // tính vào biến tạm rồi gán một lần, để trong lúc chờ mạng trạng thái đăng nhập không bị xóa
    let pub = null, apiOk = false, me = null, st = null, orders = [], must = false;
    try { pub = await api("/api/khu/public"); apiOk = true; } catch (e) {}
    if (apiOk) { try { const s = await api("/api/m/status"); if (s.auth) { me = await api("/api/m/me"); if (me.must_change) must = true; else { st = await api("/api/m/khu"); orders = await api("/api/m/orders"); } } } catch (e) {} }
    khu.pub = pub; khu.api = apiOk; khu.me = me; khu.st = st; khu.orders = orders; khu.mustChange = must;
    renderKhu(); updateCardButtons();
  }
  function updateCardButtons() {
    const id = sel ? sel.id : ""; $("btnClaim").style.display = id === "addr" && khu.st && !khu.st.unit ? "" : "none"; $("btnStalls").style.display = id === "cho" ? "" : "none";
  }
  function openDir(tab) {
    $("dir").style.display = "flex"; document.querySelectorAll("#dir .tab").forEach((t) => { t.style.display = t.id === tab ? "" : "none"; });
    document.querySelectorAll("#dir .tabs .btn").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
    if (tab !== "t1") khuRefresh();
  }
  function focusStall(s) {
    const yawDeg = -s.yaw / DEG; zoneById.stall = { id: "stall", ten: "Gian " + s.slot, gan: "Gian hàng chợ", mota: "Gian hàng " + s.slot + " ở chợ.", target: [s.x, 2, s.z], dist: 26, yaw: yawDeg, pitch: 22, spawn: [s.x + Math.sin(s.yaw) * 5, s.z + Math.cos(s.yaw) * 5, Math.atan2(-Math.sin(s.yaw), -Math.cos(s.yaw))] };
    closeDir(); selectZone("stall");
  }
  function stallRows(pub, mine) {
    return KDT.stalls.map((s) => { const p = pub.get(s.slot);
      return '<div class="stall' + (p ? " taken" : "") + '"><div><b>' + s.slot + (s.slot === mine ? " ★ của bạn" : "") + "</b><small>" + (p ? esc(p.shop) + " · " + (p.items.length ? p.items.length + " sản phẩm" : "chưa đăng hàng") : "Còn trống") + '</small></div><div class="bt"><button class="btn" data-sa="see" data-slot="' + s.slot + '">Xem</button>' + (p ? '<button class="btn acc" data-sa="shop" data-slot="' + s.slot + '">Xem hàng</button>' : (khu.api ? '<button class="btn acc" data-sa="reg" data-slot="' + s.slot + '">Đăng ký</button>' : "")) + "</div></div>"; }).join("");
  }
  function renderDetail(s) {
    const box = $("mkdetail"); box.style.display = "";
    box.innerHTML = '<div class="accrow"><b>Gian ' + s.slot + " · " + esc(s.shop) + "</b>" + (s.products ? '<div class="note">' + esc(s.products) + "</div>" : "") + '<div class="note">Thanh toán bằng điểm. Điểm được giữ an toàn tới khi bạn bấm “Đã nhận hàng”.</div></div>' +
      (s.items.length ? s.items.map((i) => '<div class="stall"><div><b>' + esc(i.name) + "</b><small>" + i.price + ' điểm</small></div><div class="bt"><input type="number" id="qty' + i.id + '" min="1" max="20" value="1" class="qty"><button class="btn acc" data-buy="' + i.id + '" data-slot="' + s.slot + '">Mua</button></div></div>').join("") : '<div class="note">Gian này chưa đăng sản phẩm.</div>') +
      '<div class="bt" style="display:flex;margin-top:8px"><button class="btn" data-sa="see" data-slot="' + s.slot + '">Xem gian trong cảnh</button><button class="btn" data-sa="back">← Danh sách gian</button></div><div class="err" id="mkerr"></div>';
  }
  function ordersHtml() {
    const os = khu.orders || []; if (!os.length) return '<div class="note">Chưa có đơn hàng.</div>';
    const names = { held: "đang giữ điểm", done: "đã hoàn tất", refunded: "đã hoàn điểm" };
    return os.map((o) => { const buyerSide = o.buyer === khu.me.code;
      return '<div class="accrow"><b>#' + o.id + " · " + o.slot + "</b> · " + esc(o.product_name) + " x" + o.qty + " = <b>" + o.total + " điểm</b><br><small>" + (buyerSide ? "Bạn mua" : "Bạn bán cho " + o.buyer) + " · " + (names[o.state] || o.state) + "</small>" +
        (o.state === "held" ? '<div class="bt">' + (buyerSide ? '<button class="btn acc" data-ac="ordok" data-id="' + o.id + '">Đã nhận hàng</button>' : '<button class="btn" data-ac="ordref" data-id="' + o.id + '">Hoàn điểm cho khách</button>') + "</div>" : "") + "</div>"; }).join("");
  }
  function renderKhu() {
    const pub = new Map(((khu.pub && khu.pub.stalls) || []).map((s) => [s.slot, s])), fee = khu.pub ? khu.pub.stall_fee : 0, mine = khu.st && khu.st.stall ? khu.st.stall.slot : null;
    KDN.occupied = new Set(pub.keys());                                     // người bán ở chợ chỉ xuất hiện ở gian có chủ thật
    $("mkinfo").innerHTML = khu.api ? "Chợ có " + KDT.stalls.length + " gian. Muốn đăng ký phải là cư dân đã đăng nhập và đã có địa chỉ nhà. Mỗi người một gian. Phí đăng ký: <b>" + (fee ? fee + " điểm" : "miễn phí") + "</b>." : "Chưa kết nối hệ thành viên (trang này đang mở không qua máy chủ). Bạn vẫn xem được vị trí các gian; muốn đăng ký và mua hàng hãy mở bản trên máy chủ.";
    if (khu.detail && pub.get(khu.detail)) { renderDetail(pub.get(khu.detail)); $("mklist").style.display = "none"; }
    else { khu.detail = null; $("mkdetail").style.display = "none"; $("mklist").style.display = ""; $("mklist").innerHTML = stallRows(pub, mine); }
    const a = $("accbox");
    if (!khu.api) a.innerHTML = '<div class="note">Chưa kết nối hệ thành viên. Hãy mở trang qua máy chủ của hệ điểm (đường dẫn /khu/khu-do-thi.html) để đăng nhập, nhận địa chỉ, đăng ký gian hàng và mua bán.</div>';
    else if (!khu.me) a.innerHTML = '<div class="note">Đăng nhập bằng mã thành viên do quản trị cấp (ví dụ CTV001) và mật khẩu của bạn.</div><input id="lgc" type="text" placeholder="Mã thành viên" autocomplete="username" autocapitalize="characters"><input id="lgp" type="password" placeholder="Mật khẩu" autocomplete="current-password"><div class="err" id="lge"></div><div class="bt" style="display:flex;margin-top:6px"><button class="btn acc" id="lgo">Đăng nhập</button></div>';
    else if (khu.mustChange) a.innerHTML = '<div class="accrow">Xin chào <b>' + esc(khu.me.name) + '</b>. Bạn đang dùng mật khẩu tạm: hãy đổi mật khẩu ở trang thành viên của hệ điểm rồi quay lại đây.</div><div class="bt" style="display:flex"><button class="btn" id="lgx">Đăng xuất</button></div>';
    else { const u = khu.st.unit, my = mine ? pub.get(mine) : null;
      a.innerHTML = '<div class="accrow"><b>' + esc(khu.me.name) + "</b> · " + khu.me.code + "<br>Số dư: <b>" + khu.me.balance + " điểm</b></div>" +
        '<div class="accrow">Địa chỉ nhà: ' + (u ? "<b>Số " + esc(u.split("|")[1]) + " · " + esc(u.split("|")[0]) + '</b><div class="bt"><button class="btn acc" id="acgo">Đến nhà tôi</button><button class="btn" id="acrel">Bỏ địa chỉ</button></div>' : 'chưa có.<div class="note">Vào tab Địa điểm, tìm nhà (ví dụ “12 hồ xanh”), bấm vào kết quả rồi bấm “Nhận làm địa chỉ của tôi”.</div>') + "</div>" +
        '<div class="accrow">Gian hàng: ' + (khu.st.stall ? "<b>" + khu.st.stall.slot + " · " + esc(khu.st.stall.shop) + '</b><div class="bt"><button class="btn" id="acst">Trả gian hàng</button></div>' : "chưa đăng ký (tab Gian hàng chợ).") + "</div>" +
        (khu.st.stall ? '<div class="grp">Sản phẩm và giá của gian bạn</div>' + ((my && my.items.length) ? my.items.map((i) => '<div class="stall"><div><b>' + esc(i.name) + "</b><small>" + i.price + ' điểm</small></div><div class="bt"><button class="btn" data-ac="price" data-id="' + i.id + '">Sửa giá</button><button class="btn" data-ac="prodrm" data-id="' + i.id + '">Xóa</button></div></div>').join("") : '<div class="note">Chưa có sản phẩm.</div>') +
          '<div class="formbox"><input id="pname" type="text" maxlength="80" placeholder="Tên sản phẩm"><input id="pprice" type="text" inputmode="numeric" placeholder="Giá (điểm)"><div class="bt"><button class="btn acc" data-ac="prodadd">Thêm sản phẩm</button></div></div>' : "") +
        '<div class="grp">Đơn hàng của bạn</div>' + ordersHtml() +
        '<div class="bt" style="display:flex;margin-top:10px"><button class="btn" id="lgx">Đăng xuất</button></div><div class="err" id="ace"></div>'; }
    const f = (id, fn) => { const e = $(id); if (e) e.addEventListener("click", fn); };
    f("lgo", async () => { try { await api("/api/m/login", { code: $("lgc").value.trim(), password: $("lgp").value }); await khuRefresh(); toast("Đã đăng nhập"); } catch (e) { $("lge").textContent = e.message; } });
    f("lgx", async () => { try { await api("/api/m/logout", {}); } catch (e) {} await khuRefresh(); });
    f("acgo", () => { const a2 = addrByKey[khu.st.unit]; if (a2) goAddr(a2); });
    f("acrel", async () => { try { await api("/api/m/khu/release", {}); await khuRefresh(); } catch (e) { $("ace").textContent = e.message; } });
    f("acst", async () => { try { await api("/api/m/khu/stall/release", {}); await khuRefresh(); } catch (e) { $("ace").textContent = e.message; } });
  }
  async function accAction(b) {
    const act = b.dataset.ac, id = Number(b.dataset.id), err = (m) => { const e = $("ace"); if (e) e.textContent = m; else toast(m); };
    try {
      if (act === "prodadd") await api("/api/m/khu/product", { name: $("pname").value, price: Number($("pprice").value.replace(/\D/g, "")) });
      else if (act === "prodrm") await api("/api/m/khu/product/remove", { id });
      else if (act === "price") { const v = prompt("Giá mới (điểm):"); if (v === null) return; await api("/api/m/khu/product/price", { id, price: Number(String(v).replace(/\D/g, "")) }); }
      else if (act === "ordok") { await api("/api/m/khu/order/confirm", { id }); toast("Đã xác nhận, điểm chuyển cho người bán"); }
      else if (act === "ordref") { await api("/api/m/khu/order/refund", { id }); toast("Đã hoàn điểm cho khách"); }
      await khuRefresh();
    } catch (e) { err(e.message); }
  }
  async function buyItem(slot, id) {
    if (!khu.me || khu.mustChange) { openDir("t3"); toast("Hãy đăng nhập trước"); return; }
    const q = Number(($("qty" + id) || { value: 1 }).value) || 1;
    try { const r = await api("/api/m/khu/buy", { slot, product_id: id, qty: q }); toast("Đã đặt mua: " + r.total + " điểm đang được giữ"); await khuRefresh(); } catch (e) { const el = $("mkerr"); if (el) el.textContent = e.message; else toast(e.message); }
  }
  function stallAction(a, slot) {
    if (a === "back") { khu.detail = null; renderKhu(); return; }
    const s = KDT.stalls.find((x) => x.slot === slot); if (!s) return;
    if (a === "see") return focusStall(s);
    if (a === "shop") { khu.detail = slot; renderKhu(); return; }
    if (!khu.me) { openDir("t3"); toast("Hãy đăng nhập trước"); return; }
    $("mkform").style.display = ""; $("mkform").dataset.slot = slot; $("mkslot").textContent = "Đăng ký gian " + slot; $("mkfee").textContent = "Phí: " + (khu.pub && khu.pub.stall_fee ? khu.pub.stall_fee + " điểm, trừ vào ví của bạn." : "miễn phí.");
    $("mkshop").focus();
  }
  function stallTagsUpdate() {
    const show = (mode === "orbit" && cam.dist * dk < 150) || mode === "walk", W = innerWidth, H = innerHeight, cp = camera.position, pub = new Map(((khu.pub && khu.pub.stalls) || []).map((s) => [s.slot, s])), mine = khu.st && khu.st.stall ? khu.st.stall.slot : "";
    const used = [];
    stallTags.forEach((t, i) => { const s = show ? KDT.stalls[i] : null; if (!s || Math.hypot(s.x - cp.x, s.z - cp.z) > (mode === "walk" ? 45 : 85)) { if (t.style.display !== "none") t.style.display = "none"; return; }
      proj.set(s.x, 4.2, s.z).project(camera); if (proj.z > 1 || Math.abs(proj.x) > 1.05 || Math.abs(proj.y) > 1.05) { t.style.display = "none"; return; }
      const sx = (proj.x * 0.5 + 0.5) * W, sy = (-proj.y * 0.5 + 0.5) * H; if (used.some((u) => Math.abs(u[0] - sx) < 64 && Math.abs(u[1] - sy) < 22)) { t.style.display = "none"; return; } used.push([sx, sy]);
      const p = pub.get(s.slot), txt = s.slot + (s.slot === mine ? " ★ " : "") + (p ? " · " + p.shop : ""); if (t.textContent !== txt) { t.textContent = txt; t.style.background = p ? "rgba(255,183,77,.95)" : "rgba(255,255,255,.85)"; }
      t.style.display = ""; t.style.transform = "translate(" + ((proj.x * 0.5 + 0.5) * W).toFixed(1) + "px," + ((-proj.y * 0.5 + 0.5) * H).toFixed(1) + "px) translate(-50%,-100%)"; });
  }
  function buildKhu() {
    KDT.addr.forEach((a) => { addrByKey[a.st + "|" + a.no] = a; });
    for (let i = 0; i < KDT.stalls.length; i++) { const t = document.createElement("div"); t.className = "tag"; t.style.display = "none"; t.style.color = "#321"; $("labels").appendChild(t); stallTags.push(t); }
    document.querySelectorAll("#dir .tabs .btn").forEach((b) => b.addEventListener("click", () => openDir(b.dataset.tab)));
    const mkClick = (e) => { const b = e.target.closest("button[data-sa]"); if (b) return stallAction(b.dataset.sa, b.dataset.slot); const y = e.target.closest("button[data-buy]"); if (y) buyItem(y.dataset.slot, Number(y.dataset.buy)); };
    $("mklist").addEventListener("click", mkClick); $("mkdetail").addEventListener("click", mkClick);
    $("accbox").addEventListener("click", (e) => { const b = e.target.closest("button[data-ac]"); if (b) accAction(b); });
    $("shopbtn").addEventListener("click", () => { if (shopNear) { openDir("t2"); khu.detail = shopNear.slot; renderKhu(); } });
    $("mkcancel").addEventListener("click", () => { $("mkform").style.display = "none"; });
    $("mkgo").addEventListener("click", async () => { try { const r = await api("/api/m/khu/stall", { slot: $("mkform").dataset.slot, shop: $("mkshop").value, products: $("mkprod").value }); $("mkform").style.display = "none"; toast("Đã đăng ký gian " + r.slot); await khuRefresh(); } catch (e) { $("mkfee").textContent = e.message; $("mkfee").className = "err"; } });
    khuRefresh();                                                         // nạp số cư dân từng căn (để nội thất nhà khớp người ở)
    $("btnClaim").addEventListener("click", async () => { const a = khu.curAddr; if (!a) return; try { await api("/api/m/khu/claim", { unit: a.st + "|" + a.no }); toast("Đã nhận địa chỉ: Số " + a.no + " · " + a.st); await khuRefresh(); } catch (e) { toast(e.message); } });
    $("btnStalls").addEventListener("click", () => openDir("t2"));
    $("btnFloors").addEventListener("click", openFloors); $("enterA").addEventListener("click", () => enterFloor(1)); $("enterH").addEventListener("click", () => enterHouse(nearHouse, 101)); $("btnInside").addEventListener("click", () => enterFloor(1)); $("floorsClose").addEventListener("click", closeFloors);
    $("floorsList").addEventListener("click", (e) => { const b = e.target.closest("button[data-fl]"); if (b) enterFloor(parseInt(b.dataset.fl, 10)); });
    $("btnStory").addEventListener("click", () => stStart(0)); $("btnStoryCard").addEventListener("click", () => stStart(0));
    $("storyBtn").addEventListener("click", () => { if (story.nearI >= 0) stListen(story.nearI); });
    $("stClose").addEventListener("click", stStop); $("stPause").addEventListener("click", stPause); $("stNext").addEventListener("click", () => { story.on = true; story.auto = true; stGo(story.i + 1); }); $("stPrev").addEventListener("click", () => { story.on = true; story.auto = true; stGo(story.i - 1); });
    $("stVoice").addEventListener("click", () => { story.voice = !story.voice; if (!story.voice) { stopSpeech(); if (story.talking) stTalk(); } $("stVoice").textContent = story.voice ? "🔊" : "🔈"; });
    const openLearn = () => { if (story.on) stStop(); stopSpeech(); KDT.amwayLearn.open(P.in || 1); }; $("btnLearn").addEventListener("click", openLearn); if ($("lopBtn")) $("lopBtn").addEventListener("click", openClass); $("learnBtn").addEventListener("click", openLearn); $("btnLift").addEventListener("click", openLift); $("btnOut").addEventListener("click", exitBuilding); $("liftClose").addEventListener("click", closeLift);
    $("lift").addEventListener("pointerdown", (e) => { if (e.target === $("lift")) closeLift(); });
    $("liftList").addEventListener("click", (e) => { const b = e.target.closest("button[data-fl]"); if (b) enterFloor(parseInt(b.dataset.fl, 10)); });
    $("floors").addEventListener("pointerdown", (e) => { if (e.target === $("floors")) closeFloors(); });
    if (location.pathname.indexOf("/khu/") === 0) { const u = "https://toa-nha-tri-thuc.euroviaalu.workers.dev/"; $("btnTower").href = u; $("enter").href = u; }
    khuRefresh();
  }

  // ---------- khởi động ----------
  function init() {
    try {
      resize(); build(); makePlayer(); buildUI(); buildDir(); buildKhu(); wireReal(); mmBuild(); $("hint").textContent = TOUCH ? "Kéo để xoay · chụm để phóng to" : "Chuột trái xoay · phải dịch · lăn phóng to";
      const av = Q.get("av") !== null ? parseInt(Q.get("av"), 10) : parseInt(store.get("kdt_av") || "5", 10); P.av = isNaN(av) ? 5 : ((av % NV_SO) + NV_SO) % NV_SO;
      // bộ đồ tự chọn trong Tủ đồ của tòa nhà (cùng trình duyệt) thì mặc luôn ở khu đô thị
      try { const sv = JSON.parse(localStorage.getItem("toanha_demo") || "{}"); if (sv && typeof sv.bo === "string" && sv.bo && Q.get("av") === null) P.bo = sv.bo; } catch (e) {}
      makePlayerModel();
      setTime(["day", "dusk", "night"].indexOf(Q.get("time")) >= 0 ? Q.get("time") : "day", true); $("toast").style.display = "none";
      const zid = Q.get("zone") || "toan-canh"; selectZone(zid, true); cam.k = 3;
      if (Q.get("cam")) { const a = Q.get("cam").split(",").map(Number); if (a.length >= 6) { const g = cam.g; g.tx = cam.tx = a[0]; g.ty = cam.ty = a[1]; g.tz = cam.tz = a[2]; g.dist = cam.dist = a[3]; g.yaw = cam.yaw = a[4] * DEG; g.pitch = cam.pitch = a[5] * DEG; } }
      if (Q.get("walk") === "1") { startWalk(zoneById[zid] || zoneById["toan-canh"]); if (Q.get("look")) { const l = Q.get("look").split(",").map(Number); look.yaw = l[0] * DEG; look.pitch = (l[1] || 0) * DEG; } if (Q.get("view") === "3") P.view = 3; wcam.set(P.x, 3, P.z + 4); wEntry = 1.6; placeWalk(1); }
      if (Q.get("fps") === "1") fpsEl.style.display = "block";
      stepTime(1); requestAnimationFrame((t) => { last = t; frame(t); });
      setTimeout(() => { $("loading").classList.add("done"); APP.ready = true; if (!store.get("kdt_seen") && Q.get("nohelp") !== "1") $("help").style.display = "flex"; }, 350);
    } catch (e) { console.error(e); fail("Có lỗi khi dựng cảnh: " + (e && e.message ? e.message : e)); }
  }
  APP.info = () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geos: renderer.info.memory.geometries, tex: renderer.info.memory.textures, houses: KDT.houseCount, trees: KDT.treeCount, cay: KDT.cayLod ? KDT.cayLod.dem : null, people: KDN.count, cars: KDN.cars.length });
  APP.scene = scene; APP.fov = () => camera.fov; APP.enter = enterFloor; APP.enterHouse = (i, n) => enterHouse(KDT.addr[i], n); APP.exit = exitBuilding; APP.select = selectZone; APP.walk = startWalk; APP.orbit = toOrbit; APP.time = setTime; APP.state = () => ({ inside: P.in, py: P.y, mode: mode, cam: cam, P: P, look: look, trees: KDT.treeCount, people: KDN.count });
  setTimeout(init, 40);
})();
