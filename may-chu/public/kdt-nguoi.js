"use strict";
// ===== Khu đô thị 3D: con người và xe =====
// Đám đông nhẹ (chibi giống người chơi nếu có chibi-nv.js, 1 lần vẽ; nếu không thì InstancedMesh 7 khối/người; đi/chạy/bơi/nằm), xe chạy trên đường, hướng dẫn viên dùng lại makeAvatar của avatar.js.
// Cần THREE, KDT (kdt-the-gioi.js đã build). Xuất biến toàn cục KDN.
var KDN = (function () {
  const T = THREE, PI = Math.PI;
  let seed = 4242;
  function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  const rr = (a, b) => a + (b - a) * rnd(), pick = (a) => a[Math.floor(rnd() * a.length)];
  const SHIRT = [0xe53935, 0x1e88e5, 0xfdd835, 0x43a047, 0xf06292, 0xff9800, 0xffffff, 0x26c6da, 0x8e24aa, 0x37474f, 0xffab91, 0x9ccc65, 0xff5722, 0x3949ab];
  const PANTS = [0x263238, 0x37474f, 0x1a237e, 0x5d4037, 0xbcaaa4, 0x424242, 0x2e4a6b, 0x8d6e63];
  const SKIN = [0xe8b894, 0xd9a37e, 0xc98f68, 0xf0c8a8, 0xb9805a];
  const HAIR = [0x1a1410, 0x2a1f1a, 0x3a2a20, 0x1a1410, 0x8a8a8a];
  const wrap = (a) => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };

  const KDN = { crowd: [], cars: [], guides: [], count: 0, occupied: new Set() };
  const crowd = KDN.crowd;

  function add(o) {
    const p = Object.assign({ x: 0, y: 0, z: 0, yaw: rr(0, 6.28), pitch: 0, mode: "stand", sc: rr(0.93, 1.07), ph: rnd() * 6.28, fr: 6, amp: 0.55, moving: false, speed: 0, armBias: 0,
      shirt: pick(SHIRT), pants: pick(PANTS), skin: pick(SKIN), hair: pick(HAIR), lax: 0, wait: 0 }, o);
    crowd.push(p); return p;
  }
  function areaTarget(p) { const a = p.area, lx = rr(-a.rx, a.rx), lz = rr(-a.rz, a.rz); p.tx = a.c[0] + lx * Math.cos(a.ang) - lz * Math.sin(a.ang); p.tz = a.c[1] + lx * Math.sin(a.ang) + lz * Math.cos(a.ang); }

  // ---------- tạo dân cư theo từng khu ----------
  function populate(opt) {
    const loop = KDT.loop, roads = KDT.roads, pool = KDT.pool, pw = KDT.poolW, lowMul = opt && opt.low ? 0.6 : 1;
    const nj = Math.round(12 * lowMul), nw = Math.round(26 * lowMul), ns = Math.round(16 * lowMul), nm = Math.round(30 * lowMul);
    // người chạy bộ trên làn đỏ
    for (let i = 0; i < nj; i++) {
      const c = rr(0.12, 0.88) * loop.len, half = rr(60, 130), dir = rnd() < 0.5 ? 1 : -1, sp = rr(2.4, 3.4);
      add({ mode: "path", road: loop, s: c, lo: Math.max(0, c - half), hi: Math.min(loop.len, c + half), dir: dir, speed: sp, off: 8.0, off2: 9.6, oc: 8.8, fr: 9.5, amp: 0.95, armBias: 0.7, shirt: pick([0xff5722, 0x76ff03, 0x00e5ff, 0xffea00, 0xff4081, 0xffffff]), pants: pick([0x212121, 0x1a237e, 0x37474f]), sc: rr(0.96, 1.06) });
    }
    // người đi bộ trên vỉa hè quanh đường chính
    for (let i = 0; i < nw; i++) {
      const c = rr(0.1, 0.9) * loop.len, half = rr(40, 110), dir = rnd() < 0.5 ? 1 : -1, inner = rnd() < 0.6;
      add({ mode: "path", road: loop, s: c, lo: Math.max(0, c - half), hi: Math.min(loop.len, c + half), dir: dir, speed: rr(1.0, 1.5), off: inner ? 12.6 : -7.4, off2: inner ? 13.6 : -8.2, oc: inner ? 12.6 : -7.4, fr: 5.5, amp: 0.5 });
    }
    // người đi trên các đường nhà phố
    const streets = roads.slice(3);
    for (let i = 0; i < ns && streets.length; i++) {
      const r = pick(streets), c = rr(0.1, 0.9) * r.len, half = Math.min(60, r.len / 2 - 2), side = rnd() < 0.5 ? 1 : -1;
      add({ mode: "path", road: r, s: c, lo: Math.max(0, c - half), hi: Math.min(r.len, c + half), dir: rnd() < 0.5 ? 1 : -1, speed: rr(0.9, 1.4), off: side * (r.w / 2 + 1.4), off2: side * (r.w / 2 + 1.4), oc: side * (r.w / 2 + 1.4), fr: 5.2, amp: 0.5 });
    }
    // chợ: người mua đi lại và người bán đứng sau quầy
    const mk = KDT.areas.market;
    for (let i = 0; i < nm; i++) { const a = mk[i % mk.length]; const p = add({ mode: "wander", area: a, speed: rr(0.7, 1.2), fr: 4.6, amp: 0.42 }); areaTarget(p); const lx = rr(-a.rx, a.rx), lz = rr(-a.rz, a.rz); p.x = a.c[0] + lx * Math.cos(a.ang) - lz * Math.sin(a.ang); p.z = a.c[1] + lx * Math.sin(a.ang) + lz * Math.cos(a.ang); }
    (KDT.stalls || []).forEach((s) => { add({ mode: "stand", slot: s.slot, x: s.x, z: s.z, y: -80, yaw: s.yaw, lax: rr(0.2, 0.5), shirt: pick([0xffffff, 0xe53935, 0xfdd835, 0x1e88e5]), isVendor: true }); });   // người bán: chỉ hiện ở gian có chủ thật
    // hồ bơi: người bơi theo làn, người nằm ghế, người đi dạo trên bờ, trẻ em ở hồ nhỏ
    for (let i = 0; i < Math.round(7 * lowMul); i++) {
      const lane = (i % 3 - 1) * 5, dir = i % 2 ? 1 : -1; add({ mode: "swim", lane: lane, lx: rr(-20, 20), dir: dir, speed: rr(0.7, 1.1), fr: 5, amp: 0.3, skin: pick(SKIN), shirt: pick([0xff5252, 0x40c4ff, 0xffffff, 0xffeb3b]), pants: 0x1a237e });
    }
    (KDT.loungers || []).forEach((l, i) => { if (i % 3 === 2 || rnd() < 0.3) return; const face = l.sd > 0 ? [-pool.pn[0], -pool.pn[1]] : [pool.pn[0], pool.pn[1]]; add({ mode: "lounge", x: l.x, z: l.z, y: 0.5, yaw: Math.atan2(face[0], face[1]), pitch: -1.5, shirt: pick([0xff7043, 0x4dd0e1, 0xffffff, 0xf48fb1, 0xfff176]), pants: pick([0x1a237e, 0xe53935, 0x00897b]) }); });
    [1, -1].forEach((sd) => { const c = pw(0, sd * (pool.W / 2 + 5.6)); for (let k = 0; k < Math.round(3 * lowMul + 0.5); k++) { const p = add({ mode: "wander", area: { c: c, ang: pool.ang, rx: pool.L / 2 - 2, rz: 1.1 }, speed: rr(0.7, 1.1), fr: 4.6, amp: 0.4, shirt: pick([0xffffff, 0xff7043, 0x4dd0e1, 0xfff176]), pants: pick([0x1a237e, 0xe53935, 0x00897b]) }); areaTarget(p); p.x = p.tx; p.z = p.tz; areaTarget(p); } });
    const kid = pool.kid; for (let i = 0; i < Math.round(4 * lowMul + 0.5); i++) { const a = rnd() * 6.28, r = rr(0, 6); add({ mode: "kid", x: kid.x + Math.cos(a) * r, z: kid.z + Math.sin(a) * r, y: -0.28, sc: rr(0.52, 0.66), yaw: rr(0, 6.28), shirt: pick([0xff5252, 0x40c4ff, 0xffeb3b, 0x69f0ae]) }); }
    // quảng trường tháp, trước câu lạc bộ
    const tp = KDT.areas.towerPlaza, cf = KDT.areas.clubFront;
    for (let i = 0; i < Math.round(9 * lowMul); i++) { const p = add({ mode: "wander", area: tp, speed: rr(0.8, 1.3), fr: 5, amp: 0.45 }); areaTarget(p); p.x = p.tx; p.z = p.tz; areaTarget(p); }
    for (let i = 0; i < Math.round(6 * lowMul); i++) { const p = add({ mode: "wander", area: cf, speed: rr(0.8, 1.2), fr: 5, amp: 0.45 }); areaTarget(p); p.x = p.tx; p.z = p.tz; areaTarget(p); }
    KDN.count = crowd.length;
  }

  // ---------- hình khối người ----------
  let meshes = null, beacons = null, bpos = null, bcol = null, carMesh = null;
  const _b = new T.Matrix4(), _l = new T.Matrix4(), _e = new T.Euler(), _s = new T.Vector3(), _c = new T.Color();
  // Có chibi-nv.js (nhân vật giống người chơi) thì đám đông cũng là chibi, 1 lần vẽ cho cả đám; không có thì dùng người 7 khối như cũ.
  let chibi = null;
  function buildChibiCrowd(scene) {
    const n = Math.max(1, crowd.length);
    chibi = window.CHIBI.damDong(n); scene.add(chibi.mesh);
    crowd.forEach((p, i) => {
      const fem = rnd() < 0.5, kid = p.mode === "kid";
      chibi.dat(i, { skin: p.skin, hair: p.hair, shirt: p.shirt, pants: p.pants, fem, kid, sty: fem ? pick([1, 2, 3, 3]) : 0,
        gl: rnd() < 0.1 ? 1 : 0, ex: pick([0, 0, 5]), ph: p.ph });
    });
  }
  function buildCrowd(scene) {
    if (window.CHIBI && !window.CHIBI.tat && window.CHIBI.damDong) {
      buildChibiCrowd(scene);
      meshes = { chibi: chibi.mesh }; KDN.meshes = meshes;
      const n0 = Math.max(1, crowd.length); bpos = new Float32Array(n0 * 3); bcol = new Float32Array(n0 * 3);
      crowd.forEach((p, i) => { _c.set(p.shirt); bcol[i * 3] = _c.r; bcol[i * 3 + 1] = _c.g; bcol[i * 3 + 2] = _c.b; });
      const g0 = new T.BufferGeometry(); g0.setAttribute("position", new T.BufferAttribute(bpos, 3)); g0.setAttribute("color", new T.BufferAttribute(bcol, 3));
      beacons = new T.Points(g0, new T.PointsMaterial({ size: 7, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0, depthWrite: false }));
      beacons.frustumCulled = false; beacons.renderOrder = 5; scene.add(beacons); KDN.beacons = beacons;
      return;
    }
    const n = Math.max(1, crowd.length), m = (g) => new T.InstancedMesh(g, new T.MeshLambertMaterial({ color: 0xffffff }), n);
    const gLeg = new T.BoxGeometry(1, 1, 1); gLeg.translate(0, -0.5, 0);
    const parts = {
      head: m(new T.SphereGeometry(1, 8, 6)), hair: m(new T.SphereGeometry(1, 8, 5)), torso: m(new T.BoxGeometry(1, 1, 1)),
      legL: m(gLeg), legR: m(gLeg), armL: m(gLeg), armR: m(gLeg)
    };
    Object.keys(parts).forEach((k) => { const im = parts[k]; im.frustumCulled = false; im.castShadow = !(window.__KDT_LOW); scene.add(im); });
    crowd.forEach((p, i) => {
      parts.head.setColorAt(i, _c.set(p.skin)); parts.hair.setColorAt(i, _c.set(p.hair)); parts.torso.setColorAt(i, _c.set(p.shirt));
      parts.armL.setColorAt(i, _c.set(p.mode === "swim" ? p.skin : p.shirt)); parts.armR.setColorAt(i, _c.set(p.mode === "swim" ? p.skin : p.shirt));
      const legc = p.mode === "swim" || p.mode === "kid" ? p.pants : p.pants; parts.legL.setColorAt(i, _c.set(legc)); parts.legR.setColorAt(i, _c.set(legc));
    });
    Object.keys(parts).forEach((k) => { if (parts[k].instanceColor) parts[k].instanceColor.needsUpdate = true; });
    meshes = parts; KDN.meshes = parts;
    // chấm báo vị trí khi nhìn từ trên cao
    bpos = new Float32Array(n * 3); bcol = new Float32Array(n * 3);
    crowd.forEach((p, i) => { _c.set(p.shirt); bcol[i * 3] = _c.r; bcol[i * 3 + 1] = _c.g; bcol[i * 3 + 2] = _c.b; });
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(bpos, 3)); g.setAttribute("color", new T.BufferAttribute(bcol, 3));
    const pm = new T.PointsMaterial({ size: 7, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0, depthWrite: false });
    beacons = new T.Points(g, pm); beacons.frustumCulled = false; beacons.renderOrder = 5; scene.add(beacons); KDN.beacons = beacons;
  }

  function put(mesh, i, base, ox, oy, oz, rx, sx, sy, sz) { _l.makeRotationX(rx); _l.scale(_s.set(sx, sy, sz)); _l.setPosition(ox, oy, oz); _l.premultiply(base); mesh.setMatrixAt(i, _l); }
  function drawPerson(i, p, t) {
    if (chibi) {   // chibi: shader tự đung đưa tay chân khi đang đi; ở đây chỉ đặt vị trí, hướng, cỡ
      const k = (p.mode === "kid" ? 0.62 : 0.95) * p.sc * chibi.tiLe;
      _e.set(p.pitch, p.yaw, 0, "YXZ"); _b.makeRotationFromEuler(_e); _b.scale(_s.set(k, k, k)); _b.setPosition(p.x, p.y, p.z);
      chibi.mesh.setMatrixAt(i, _b); chibi.di(i, p.moving || p.mode === "swim" || p.mode === "kid");
      return;
    }
    let la = 0, ra = 0, aL = 0, aR = 0, bob = 0;
    if (p.moving) { const w = t * p.fr + p.ph, s = Math.sin(w); la = s * p.amp; ra = -la; aL = -s * p.amp * 0.9 - p.armBias; aR = s * p.amp * 0.9 - p.armBias; bob = Math.abs(s) * (p.amp > 0.8 ? 0.06 : 0.025); }
    else if (p.mode === "swim") { const w = t * p.fr + p.ph; la = Math.sin(w * 2) * 0.25; ra = -la; aL = Math.sin(w) * 2.6; aR = -aL; }
    else if (p.mode === "kid") { const w = t * 3 + p.ph; aL = Math.sin(w) * 1.2 - 1.5; aR = Math.sin(w + 2) * 1.2 - 1.5; bob = Math.abs(Math.sin(w * 0.9)) * 0.05; }
    else if (p.mode === "lounge") { aL = 0.1; aR = -0.1; }
    else { const w = t * 1.2 + p.ph; aL = Math.sin(w) * 0.05 + p.lax * 0.1; aR = -Math.sin(w) * 0.05 - p.lax; }
    _e.set(p.pitch, p.yaw, 0, "YXZ"); _b.makeRotationFromEuler(_e); const sc = p.sc; _b.scale(_s.set(sc, sc, sc)); _b.setPosition(p.x, p.y + bob * sc, p.z);
    const M = meshes;
    put(M.legL, i, _b, -0.085, 0.86, 0, la, 0.15, 0.86, 0.17); put(M.legR, i, _b, 0.085, 0.86, 0, ra, 0.15, 0.86, 0.17);
    put(M.torso, i, _b, 0, 1.15, 0, 0, 0.42, 0.56, 0.23);
    put(M.armL, i, _b, -0.27, 1.40, 0, aL, 0.1, 0.58, 0.12); put(M.armR, i, _b, 0.27, 1.40, 0, aR, 0.1, 0.58, 0.12);
    put(M.head, i, _b, 0, 1.56, 0, 0, 0.115, 0.13, 0.125); put(M.hair, i, _b, 0, 1.60, -0.012, 0, 0.125, 0.105, 0.135);
  }

  // Khoảng riêng quanh người chơi (như game mô phỏng): người đi đường dừng nhường đường, quay nhìn bạn, không đi xuyên qua bạn.
  const PL = KDN.player = { x: 0, z: 0, on: false };
  const plDist = (x, z) => (PL.on ? Math.hypot(x - PL.x, z - PL.z) : 99);
  function facePlayer(p, dt) { p.yaw += wrap(Math.atan2(PL.x - p.x, PL.z - p.z) - p.yaw) * Math.min(1, dt * 3); }
  function updateCrowd(t, dt) {
    for (let i = 0; i < crowd.length; i++) {
      const p = crowd[i];
      if (p.mode === "path") {
        const s0 = p.s, d0 = p.dir;
        p.s += p.dir * p.speed * dt; if (p.s > p.hi) { p.s = p.hi; p.dir = -1; } else if (p.s < p.lo) { p.s = p.lo; p.dir = 1; }
        const tgt = p.dir > 0 ? p.off : p.off2; p.oc += (tgt - p.oc) * Math.min(1, dt * 1.5);
        const q = p.road.at(p.s, p.oc), dn = plDist(q.x, q.z);
        if (dn < 1.4 && dn < plDist(p.x, p.z)) { p.s = s0; p.dir = d0; p.moving = false; facePlayer(p, dt); }   // bạn chắn trước mặt: đứng lại chờ
        else { p.x = q.x; p.z = q.z; p.moving = true; const ty = Math.atan2(q.tx * p.dir, q.tz * p.dir); p.yaw += wrap(ty - p.yaw) * Math.min(1, dt * 6); }
      } else if (p.mode === "wander") {
        const dp = plDist(p.x, p.z);
        if (dp < 1.0) { const k = (1.0 - dp) * Math.min(1, dt * 6) / Math.max(dp, 0.01); p.x += (p.x - PL.x) * k; p.z += (p.z - PL.z) * k; }   // lùi ra, không đứng trong người bạn
        if (p.yc > 0) p.yc -= dt;
        else if (dp < 2.2 && p.wait <= 0 && p.moving) { p.wait = rr(1.2, 2.5); p.yc = 7; areaTarget(p); }   // gặp bạn thì dừng lại một chút rồi đi hướng khác
        if (p.wait > 0) { p.wait -= dt; p.moving = false; if (dp < 3.5) facePlayer(p, dt); }
        else { const dx = p.tx - p.x, dz = p.tz - p.z, d = Math.hypot(dx, dz); if (d < 0.6) { p.wait = rr(1.5, 6); areaTarget(p); p.moving = false; } else { p.x += dx / d * p.speed * dt; p.z += dz / d * p.speed * dt; p.moving = true; p.yaw += wrap(Math.atan2(dx, dz) - p.yaw) * Math.min(1, dt * 6); } }
      } else if (p.mode === "swim") {
        p.lx += p.dir * p.speed * dt; const half = KDT.pool.L / 2 - 3; if (p.lx > half) { p.lx = half; p.dir = -1; } else if (p.lx < -half) { p.lx = -half; p.dir = 1; }
        const w = KDT.poolW(p.lx, p.lane); p.x = w[0]; p.z = w[1]; p.y = 0.12; p.pitch = 1.42; p.yaw = Math.atan2(KDT.pool.pu[0] * p.dir, KDT.pool.pu[1] * p.dir);
      }
      if (p.slot) p.y = KDN.occupied.has(p.slot) ? 0 : -80;
      drawPerson(i, p, t);
      bpos[i * 3] = p.x; bpos[i * 3 + 1] = p.y + (p.mode === "lounge" || p.mode === "swim" ? 1.5 : 2.4); bpos[i * 3 + 2] = p.z;
    }
    for (const k in meshes) meshes[k].instanceMatrix.needsUpdate = true;
    beacons.geometry.attributes.position.needsUpdate = true;
  }

  // ---------- xe ----------
  function carGeo() {
    const g = new KDT.GB(); g.box(0, 0.62, 0, 1.8, 0.7, 4.3, 0, 0xffffff); g.box(0, 1.2, -0.2, 1.6, 0.62, 2.3, 0, 0x2a3138);
    [[-0.9, 1.4], [0.9, 1.4], [-0.9, -1.4], [0.9, -1.4]].forEach((w) => g.box(w[0], 0.32, w[1], 0.25, 0.64, 0.7, 0, 0x15181b));
    g.box(-0.6, 0.7, 2.16, 0.4, 0.16, 0.06, 0, 0xfff4c8); g.box(0.6, 0.7, 2.16, 0.4, 0.16, 0.06, 0, 0xfff4c8); g.box(-0.6, 0.7, -2.16, 0.4, 0.14, 0.06, 0, 0xff3030); g.box(0.6, 0.7, -2.16, 0.4, 0.14, 0.06, 0, 0xff3030);
    return g.build();
  }
  const CARCOL = [0xffffff, 0xd9dde0, 0x2b2f33, 0xc62828, 0x1565c0, 0xf9a825, 0x6d4c41, 0x2e7d32];
  function buildCars(scene, opt) {
    const geo = carGeo(), loop = KDT.loop, nm = opt && opt.low ? 7 : 14;
    const cars = KDN.cars;
    for (let i = 0; i < nm; i++) { const dir = i % 2 ? 1 : -1; cars.push({ road: loop, s: rr(0.05, 0.95) * loop.len, dir: dir, speed: rr(6, 10), off: -3.1 * dir, col: pick(CARCOL), x: 0, z: 0, yaw: 0, moving: true }); }
    for (let i = 0; i < 3; i++) { const dir = i % 2 ? 1 : -1; cars.push({ road: KDT.r2, s: rr(0.1, 0.9) * KDT.r2.len, dir: dir, speed: rr(5, 8), off: -2.6 * dir, col: pick(CARCOL), x: 0, z: 0, yaw: 0, moving: true }); }
    const pk = KDT.parking, ca = Math.cos(pk.ang), sa = Math.sin(pk.ang);
    for (let row = 0; row < 2; row++) for (let k = 0; k < 11; k++) { if (rnd() < 0.4) continue; const lx = -20 + k * 4, lz = row ? 6 : -6; cars.push({ parked: true, x: pk.x + lx * ca - lz * sa, z: pk.z + lx * sa + lz * ca, yaw: (row ? PI : 0) - pk.ang + (rnd() < 0.5 ? 0 : 0), col: pick(CARCOL) }); }
    carMesh = new T.InstancedMesh(geo, new T.MeshLambertMaterial({ color: 0xffffff, vertexColors: true }), cars.length); carMesh.frustumCulled = false; carMesh.castShadow = true; carMesh.receiveShadow = true; scene.add(carMesh);
    cars.forEach((c, i) => carMesh.setColorAt(i, _c.set(c.col))); carMesh.instanceColor.needsUpdate = true; KDN.carMesh = carMesh;
  }
  const _d = new T.Object3D();
  // Xe nhìn phía trước: thấy bạn đứng trên làn hoặc xe khác chạy chậm phía trước thì giảm tốc, dừng hẳn nếu gần.
  function carGap(c) {
    const sy = Math.sin(c.yaw), cy = Math.cos(c.yaw); let gap = 99;
    const see = (x, z, w) => { const rx = x - c.x, rz = z - c.z, a = rx * sy + rz * cy; if (a > 0 && a < gap && Math.abs(rx * cy - rz * sy) < w) gap = a; };
    if (PL.on) see(PL.x, PL.z, 2.0);
    for (const o of KDN.cars) if (o !== c && !o.parked && o.road === c.road && o.dir === c.dir) see(o.x, o.z, 1.4);
    return gap;
  }
  function updateCars(dt) {
    KDN.cars.forEach((c, i) => {
      if (!c.parked) {
        if (c.v === undefined) c.v = c.speed;
        const gap = carGap(c), want = gap < 6 ? 0 : gap < 22 ? c.speed * (gap - 6) / 16 : c.speed;
        c.v += (want - c.v) * Math.min(1, dt * (want < c.v ? 4 : 1.2));
        c.s += c.dir * c.v * dt; if (c.s > c.road.len) c.s = 0; else if (c.s < 0) c.s = c.road.len; const q = c.road.at(c.s, c.off); c.x = q.x; c.z = q.z; c.yaw = Math.atan2(q.tx * c.dir, q.tz * c.dir); }
      _d.position.set(c.x, 0.1, c.z); _d.rotation.set(0, c.yaw, 0); _d.updateMatrix(); carMesh.setMatrixAt(i, _d.matrix);
    });
    carMesh.instanceMatrix.needsUpdate = true;
  }

  // ---------- hướng dẫn viên: dùng lại 8 nhân vật của tòa nhà ----------
  function buildGuides(scene) {
    if (typeof makeAvatar !== "function") return;
    KDT.guides.forEach((d) => {
      const g = makeAvatar(d.av, 0, 1.13); g.position.set(d.x, (d.y || 0) + 0.1, d.z); g.rotation.y = d.ry; g.visible = false; scene.add(g);
      KDN.guides.push({ g: g, d: d, ph: rnd() * 6.28 });
    });
  }
  function updateGuides(t, camPos) {
    KDN.guides.forEach((o) => {
      const dx = o.g.position.x - camPos.x, dz = o.g.position.z - camPos.z, dist = Math.hypot(dx, dz, camPos.y * 0.6); const cur = KDT.amway ? KDT.amway.cur : 0, vis = o.d.floor !== undefined ? (cur === o.d.floor && dist < 150) : dist < 150; if (o.g.visible !== vis) o.g.visible = vis;
      if (vis) { if (typeof animFace === "function") animFace(o.g); const u = o.g.userData; if (u && u.body) { u.body.position.y = Math.sin(t * 1.8 + o.ph) * 0.01; } if (u && u.armR) { u.armR.rotation.x = Math.sin(t * 1.3 + o.ph) * 0.05; u.armL.rotation.x = -Math.sin(t * 1.3 + o.ph) * 0.05; } }
    });
  }

  KDN.build = function (scene, opt) {
    opt = opt || {}; window.__KDT_LOW = !!opt.low; seed = 4242; crowd.length = 0; KDN.cars.length = 0; KDN.guides.length = 0;
    populate(opt); buildCrowd(scene); buildCars(scene, opt); buildGuides(scene);
    return KDN;
  };
  // Đẩy người chơi ra khỏi người đứng yên (người bán, người đang chờ) để không đi xuyên qua nhau. Trả [x, z].
  KDN.pushOut = function (x, z, r) {
    for (const p of crowd) {
      if (p.y < -1 || p.mode === "swim" || p.mode === "lounge") continue;
      const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), m = r + 0.28 * p.sc;
      if (d < m && d > 1e-4) { x = p.x + dx / d * m; z = p.z + dz / d * m; }
    }
    return [x, z];
  };
  // dt tính bằng giây, camPos là vị trí camera, camAlt độ cao camera so với mặt đất
  KDN.update = function (t, dt, camPos) {
    dt = Math.min(dt, 0.1); updateCrowd(t, dt); updateCars(dt); updateGuides(t, camPos);
    const target = camPos.y > 90 ? Math.min(1, (camPos.y - 90) / 80) * 0.95 : 0; beacons.material.opacity += (target - beacons.material.opacity) * Math.min(1, dt * 4);
    beacons.visible = beacons.material.opacity > 0.02;
  };
  return KDN;
})();
