"use strict";
// ===== Nhân vật người Việt bằng mô hình .glb + TỦ ĐỒ, đắp lên nhân vật khối của avatar.js =====
// Nạp SAU avatar.js, tu-do/tu-do.js (danh mục, tạo bởi blender/tu_do.py) và nhan-vat/ds.js (bộ đồ có sẵn của từng vai).
// makeAvatar(idx, mau, scale, bo) vẫn trả nhân vật khối ngay; tải thân + từng món đồ xong thì gắn vào và giấu khối.
//   bo = chuỗi bộ đồ "dáng|tóc|bộ liền|áo|quần|giày" (xem NVGLB.docBo); không có hoặc sai thì dùng bộ có sẵn của vai idx.
// Lỗi tải hay máy không có WebGL thì nhân vật khối vẫn còn nguyên. Mặc định TẮT (chờ user duyệt); bật bằng ?nv=1.
// Động tác (trong file thân): Idle, Walk, Run, Talk, Sit, Wave, Dance. Tự chọn theo tốc độ di chuyển.
// Khuôn mặt có morph nham/cuoi/noi/buon/gian, chạy theo biểu cảm của nhân vật (setBieuCam trong avatar.js).
(function () {
  const Q = new URLSearchParams(location.search);
  // 2026-11-09: user chưa duyệt nhân vật mới -> MẶC ĐỊNH TẮT, dùng nhân vật khối cũ. Bật thử: ?nv=1 (hoặc window.NV_GLB_BAT = true).
  const TAT = !(Q.get("nv") === "1" || window.NV_GLB_BAT) || window.NV_GLB_TAT || typeof makeAvatar !== "function" || typeof THREE === "undefined";
  const TD = window.TU_DO || { dang: {}, ten: {} };
  const goc = window.NV_GLB_THU_MUC || "tu-do/";
  const bufCache = new Map(), song = new Set();
  let loaderP = null;
  const LOAI = ["t", "b", "a", "q", "g"];           // tóc, bộ liền, áo, quần/váy, giày
  const MUC = { t: "toc", b: "bo", a: "ao", q: "quan", g: "giay" };

  // ---- bộ đồ: đọc, kiểm tra, ghi ----
  function docBo(s) {
    if (typeof s !== "string" || s.length > 220) return null;
    const p = s.split("|"), d = TD.dang[p[0]]; if (!d) return null;
    const o = { d: p[0] };
    LOAI.forEach((k, i) => { const v = p[i + 1] || ""; if (v && (d.muc[MUC[k]] || []).indexOf(v) >= 0) o[k] = v; });
    if (o.b) { delete o.a; delete o.q; }
    if (!o.b && !(o.a && o.q)) {                       // luôn mặc đủ: thiếu thì lấy món đầu danh sách
      if (!o.a && !o.q) o.b = (d.muc.bo || [])[0];
      else { o.a = o.a || (d.muc.ao || [])[0]; o.q = o.q || (d.muc.quan || [])[0]; }
    }
    if (!o.t) o.t = (d.muc.toc || [])[0];
    if (!o.g) o.g = (d.muc.giay || [])[0];
    if (!o.b && !(o.a && o.q)) return null;
    return o;
  }
  function maBo(o) { return [o.d, o.t || "", o.b || "", o.a || "", o.q || "", o.g || ""].join("|"); }
  function boCuaVai(idx) { const n = window.NV_BO || {}; return docBo(n[idx]); }

  // ---- tải file ----
  function canLoader() {
    if (THREE.GLTFLoader) return Promise.resolve();
    if (!loaderP) loaderP = new Promise((res, rej) => {
      const s = document.createElement("script"); s.src = "gltf-loader.js"; s.onload = res; s.onerror = () => rej(new Error("không tải được gltf-loader.js"));
      document.head.appendChild(s);
    });
    return loaderP;
  }
  function napJs(khoa) {   // bản nhúng base64, dùng khi mở trang bằng file://
    return new Promise((res, rej) => {
      const s = document.createElement("script"); s.src = goc + khoa + ".glb.js";
      s.onload = () => { const b = (window.NV_GLB_NHUNG || {})[khoa]; if (!b) { rej(new Error("thiếu " + khoa)); return; }
        const bin = atob(b), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); delete window.NV_GLB_NHUNG[khoa]; res(u.buffer); };
      s.onerror = () => rej(new Error("không tải được " + khoa)); document.head.appendChild(s);
    });
  }
  function napBuf(khoa) {
    if (!bufCache.has(khoa)) {
      const p = location.protocol === "file:" ? napJs(khoa)
        : fetch(goc + khoa + ".glb").then(r => { if (!r.ok) throw new Error(khoa + ".glb " + r.status); return r.arrayBuffer(); });
      p.catch(() => bufCache.delete(khoa));
      bufCache.set(khoa, p);
    }
    return bufCache.get(khoa);
  }
  function doc(buf) {
    return new Promise((res, rej) => new THREE.GLTFLoader().parse(buf.slice(0), "", res, e => rej(e instanceof Error ? e : new Error("không đọc được .glb"))));
  }
  const napGl = khoa => canLoader().then(() => napBuf(khoa)).then(doc);

  // ---- mặc đồ: gắn lưới của món đồ vào khung xương của thân ----
  function mac(than, gl, alt) {
    const xuong = {}; than.traverse(o => { if (o.isBone) xuong[o.name] = o; });
    const luoi = []; gl.scene.traverse(o => { if (o.isSkinnedMesh) luoi.push(o); });
    luoi.forEach(m => {
      const sk = m.skeleton, bones = sk.bones.map(b => xuong[b.name] || b);
      const cha = (m.parent && m.parent.name && than.getObjectByName(m.parent.name)) || than;
      cha.add(m);
      m.bind(new THREE.Skeleton(bones, sk.boneInverses.map(x => x.clone())), m.bindMatrix);
      m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false;   // không nhận bóng: da bị lốm đốm (shadow acne)
      if (alt) {
        const ms = Array.isArray(m.material) ? m.material : [m.material];
        const moi = ms.map(x => { const y = x.clone(); y.color.setHex(alt); if (y.map) y.color.multiplyScalar(1.8); return y; });
        m.material = Array.isArray(m.material) ? moi : moi[0];
      }
    });
  }

  function gan(g, o, colorIdx) {
    const u = g.userData, T = THREE;
    const D = TD.dang[o.d], ds = [o.t, o.b, o.a, o.q, o.g].filter(Boolean);
    const alt = (typeof MAU_AO !== "undefined") ? MAU_AO[(colorIdx | 0) % MAU_AO.length] : null;
    return Promise.all([napGl(o.d + "/than")].concat(ds.map(k => napGl(o.d + "/" + k)))).then(ls => {
      if (u.vrm || u.nvBo !== maBo(o)) return;             // cố vấn đã có VRM, hoặc đã đổi bộ khác trong lúc tải
      const gl = ls[0], m = gl.scene;
      ds.forEach((k, i) => mac(m, ls[i + 1], (k === o.b || k === o.a) ? alt : null));
      // giấu vùng da nằm dưới đồ
      const an = new Set(); ds.forEach(k => ((D.an || {})[k] || []).forEach(v => an.add(v)));
      m.traverse(x => { if (/^vung_/.test(x.name) && an.has(x.name.slice(5))) x.visible = false;
        if (x.isMesh) { x.castShadow = true; x.receiveShadow = false; x.frustumCulled = false; } });
      // nhân vật khối có thể đã thu nhỏ (em bé): bù lại để mô hình giữ đúng chiều cao thật
      const be = (NHAN_VAT[u.idx] && NHAN_VAT[u.idx].be) || 1;
      const wrap = new T.Group(); wrap.scale.setScalar(1 / be); wrap.add(m);
      (u.nvKhoi || []).forEach(c => { c.visible = false; });
      g.add(wrap);
      const mixer = new T.AnimationMixer(m), act = {};
      gl.animations.forEach(c => { act[c.name] = mixer.clipAction(c); });
      const mt = []; m.traverse(x => { if (x.isMesh && x.morphTargetDictionary) mt.push(x); });   // mặt, lông mày, lông mi
      u.nv = { wrap, mixer, act, mt, cur: null, last: null, mat: 0, t: performance.now() / 1000 };
      choi(u.nv, "Idle", 0); mixer.update(Math.random() * 2);
      song.add(g);
    });
  }
  function choi(nv, ten, mo) {
    const a = nv.act[ten] || (ten === "Run" && nv.act.Walk) || nv.act.Idle;
    if (!a || a === nv.cur) return;
    a.reset().setEffectiveWeight(1).play();
    if (nv.cur && mo) nv.cur.crossFadeTo(a, mo, false); else if (nv.cur) nv.cur.stop();
    nv.cur = a;
  }

  // gói makeAvatar: vẫn trả nhân vật khối ngay, gắn mô hình khi tải xong
  if (!TAT) {
    const goc_mk = makeAvatar;
    makeAvatar = function (idx, colorIdx, scale, bo) {
      const g = goc_mk(idx, colorIdx, scale);
      const o = docBo(bo) || boCuaVai(g.userData.idx);
      if (!o) return g;
      g.userData.nvKhoi = g.children.slice();
      g.userData.nvBo = maBo(o);
      gan(g, o, colorIdx).catch(e => console.warn("Nhân vật " + maBo(o) + ": " + (e && e.message || e) + " (giữ nhân vật khối)"));
      return g;
    };
  }

  // biểu cảm khuôn mặt: morph nham (chớp mắt), cuoi, noi (mở miệng), buon, gian — chạy theo u.emo của avatar.js (setBieuCam)
  function matBieuCam(g, nv, now) {
    if (!nv.mt.length) return;
    const u = g.userData;
    if (typeof animFace === "function" && u.face && now - (u.faceT || 0) > 0.1) animFace(g);   // trang không gọi animFace thì tự gọi
    const c = (u.emo && u.emo.cur) || { smile: 0.45, brow: 0, eye: 0.9 };
    const ten = u.emo ? u.emo.name : "content", B = (typeof BIEUCAM !== "undefined" && BIEUCAM[ten]) || {};
    let mo = B.open || 0;
    if (ten === "speaking") mo = 0.2 + 0.3 * Math.abs(Math.sin(now * 11)); else if (ten === "laugh") mo = 0.3 + 0.25 * Math.abs(Math.sin(now * 14));
    else if (nv.cur && nv.cur === nv.act.Talk) mo = 0.12 + 0.18 * Math.abs(Math.sin(now * 9));
    const w = {
      nham: Math.max(u.blinkUntil > now ? 1 : 0, (1 - c.eye) * 0.7),
      cuoi: Math.max(0, c.smile) * 0.7,
      noi: Math.min(1, mo * 1.6),
      buon: Math.max(0, c.brow) * (c.smile < 0 ? 1 : 0.4),
      gian: Math.max(0, -c.brow),
    };
    nv.mt.forEach(x => { const d = x.morphTargetDictionary, f = x.morphTargetInfluences;
      for (const k in w) if (d[k] !== undefined) f[d[k]] = Math.max(0, Math.min(1, w[k])); });
  }

  // mỗi khung hình: chọn động tác theo tốc độ di chuyển thật của nhân vật, cập nhật xương
  const p0 = new THREE.Vector3();
  // Lớp học nhúng (lop-nhung.js) đang phủ kín màn hình: cảnh ngủ, vòng lặp này cũng ngủ; đóng lớp thì dậy.
  let nguTick = false;
  window.addEventListener("lop-dong", () => { if (nguTick) { nguTick = false; requestAnimationFrame(tick); } });
  function tick() {
    if (window.LopNhung && LopNhung.dangMo()) { nguTick = true; return; }
    requestAnimationFrame(tick);
    const now = performance.now() / 1000;
    song.forEach(g => {
      const nv = g.userData.nv; let k = g; while (k.parent) k = k.parent;
      if (!k.isScene) { if (++nv.mat > 300) song.delete(g); return; }   // đã rời cảnh lâu thì thôi theo dõi
      nv.mat = 0;
      const dt = Math.min(0.1, now - nv.t); nv.t = now;
      g.getWorldPosition(p0);
      let v = 0; if (nv.last) v = Math.hypot(p0.x - nv.last.x, p0.z - nv.last.z) / Math.max(dt, 0.001);
      nv.last = (nv.last || new THREE.Vector3()).copy(p0);
      nv.v = (nv.v || 0) * 0.8 + v * 0.2;              // làm mượt để không giật qua lại
      const s = g.scale.x || 1, vt = nv.v / s;
      const u = g.userData, noi = u.emo && (u.emo.name === "speaking" || u.emo.name === "laugh");
      // các trang cũ làm nhân vật bước tại chỗ bằng cách đung đưa chân khối (đã giấu): đọc độ đung đưa đó làm tín hiệu "đang đi"
      const lx = u.legL ? Math.abs(u.legL.rotation.x) : 0;
      nv.dd = Math.max(lx, (nv.dd || 0) * 0.95);
      const ten = u.ngoi ? "Sit" : vt > 3.2 ? "Run" : (vt > 0.35 || nv.dd > 0.2) ? "Walk" : noi ? "Talk" : (nv.ep || "Idle");
      choi(nv, ten, 0.25);
      if (nv.cur && (nv.cur === nv.act.Walk || nv.cur === nv.act.Run)) nv.cur.timeScale = vt > 0.35 ? Math.max(0.6, Math.min(1.6, vt / (ten === "Run" ? 4.5 : 1.4))) : 1;
      else if (nv.cur) nv.cur.timeScale = 1;
      nv.mixer.update(dt);
      matBieuCam(g, nv, now);
    });
  }
  if (!TAT) requestAnimationFrame(tick);

  window.NVGLB = {
    docBo, maBo, boCuaVai: idx => { const o = boCuaVai(idx); return o ? maBo(o) : ""; },
    // làm một động tác khi đứng yên ("Wave", "Dance", "Sit"...); null để về Idle
    dongTac(g, ten) { const nv = g && g.userData.nv; if (nv) nv.ep = ten || null; },
    soDangChay() { return song.size; },
    tat: TAT,
  };
})();
