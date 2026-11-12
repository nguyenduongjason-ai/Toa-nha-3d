"use strict";
// ===== Thay công trình khối hộp bằng mô hình dựng trong Blender (.glb, có bóng che khuất nướng sẵn) =====
// Mô hình tạo bởi toa-nha-3d/blender/*.py, nằm ở public/mo-hinh/<tên>.glb và bản nhúng <tên>.glb.js
// (bản nhúng để mở trang bằng file:// vẫn chạy, vì trình duyệt chặn fetch file cục bộ).
// Tải SAU khi cảnh đã hiện (không làm chậm lúc mở trang); lỗi thì giữ nguyên khối hộp cũ.
// Nạp sau kdt-dep.js, trước khu-do-thi.js. Tắt: ?glb=0. Trạng thái: KDT_GLBS (ok/loi từng mô hình).
(function () {
  const T = window.THREE, K = window.KDT;
  if (!T || !K || !K.build) return;
  const Q = new URLSearchParams(location.search);
  const S = (window.KDT_GLBS = {});
  if (Q.get("glb") === "0") return;
  // máy yếu hoặc mạng chậm (kdt-may.js): không tải mô hình nặng, giữ khối hộp nhẹ. ?glb=1 để ép tải.
  if (window.KDT_MAY && !KDT_MAY.taiNang && Q.get("glb") !== "1") { S.boQua = KDT_MAY.mangCham ? "mạng chậm" : "máy yếu"; return; }

  // các công trình thay bằng mô hình: tìm nhóm cũ theo vị trí tâm (toạ độ thế giới)
  const LIST = [
    { ten: "thap-hoc-tap", tim: () => findGroup(92, -118), glow: ["kinh_sang"], glass: ["kinh", "kinh_sang"] }
  ];
  function findGroup(x, z) {
    let best = null;
    (K.world ? K.world.children : []).forEach((o) => { if (o.isGroup && Math.abs(o.position.x - x) < 0.5 && Math.abs(o.position.z - z) < 0.5) best = o; });
    return best;
  }
  function loadScript(src) {
    return new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.async = true; s.onload = ok; s.onerror = () => no(new Error("không tải được " + src)); document.head.appendChild(s); });
  }
  function b64ToBuf(b64) { const bin = atob(b64), n = bin.length, u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = bin.charCodeAt(i); return u.buffer; }

  async function loadOne(it) {
    const g = it.tim(); if (!g) throw new Error("không thấy công trình cũ");
    if (!(window.KDT_GLB && KDT_GLB[it.ten])) await loadScript("mo-hinh/" + it.ten + ".glb.js");
    const gltf = await new Promise((ok, no) => new T.GLTFLoader().parse(b64ToBuf(KDT_GLB[it.ten]), "", ok, no));
    delete KDT_GLB[it.ten];                                            // bỏ chuỗi base64 cho nhẹ bộ nhớ
    const root = gltf.scene, glowNow = K.mats && K.mats.tower ? K.mats.tower.emissiveIntensity : 0;
    root.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true; o.receiveShadow = true;
      const m = o.material;
      if (it.glow.indexOf(m.name) >= 0 && K.glowMats.indexOf(m) < 0) { m.emissiveIntensity = glowNow; K.glowMats.push(m); }   // đèn cửa sổ ban đêm theo nút giờ
      if (it.glass.indexOf(m.name) >= 0) {
        m.aoMapIntensity = 0.5;                                          // kính lõm sau nan: tối nhẹ thôi, không đen
        if (window.KDT_DEP && KDT_DEP.patch) KDT_DEP.patch(m, "glass");
      }
    });
    const old = g.children.slice();
    g.add(root);                                                       // mô hình dựng theo toạ độ cục bộ của nhóm cũ
    old.forEach((c) => { c.visible = false; });
    S[it.ten] = "ok";
  }

  async function run() {
    try { if (!T.GLTFLoader) await loadScript("gltf-loader.js"); }
    catch (e) { LIST.forEach((it) => (S[it.ten] = "loi: " + e.message)); return; }
    for (const it of LIST) { try { await loadOne(it); } catch (e) { S[it.ten] = "loi: " + (e && e.message || e); } }
  }

  const build0 = K.build;
  K.build = function () {
    const r = build0.apply(this, arguments);
    setTimeout(run, 0);
    return r;
  };
})();
