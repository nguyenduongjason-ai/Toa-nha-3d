"use strict";
// ===== Quán cà phê: đồ dùng thật (2026-11-21) =====
// Thay bàn ghế bản khối (kdt-ca-phe.js, mesh "furnMesh") bằng mô hình Kenney Furniture Kit (CC0, ca-phe/do/*.glb, ~400 KB)
// và thêm quầy bar có ghế cao, máy pha, sô-pha, kệ sách, đèn sàn, thảm. Máy yếu / mạng chậm: giữ bản khối (thêm ?glb=1 để ép bật).
// Mô hình nạp lỗi -> vẫn giữ bản khối, quán không bao giờ trống.
(function () {
  const BASE = "ca-phe/do/", V = "?v=20261121c";
  const wrap = window.KDT && KDT.buildCafe; if (!wrap) return;
  const FLIP_CHAIR = 0;   // đổi thành Math.PI nếu ghế bị quay lưng về bàn
  KDT.buildCafe = function (c) {
    const cf = wrap.apply(this, arguments);
    try {
      if (window.KDT_MAY && !KDT_MAY.taiNang && !/glb=1/.test(location.search)) return cf;
      setTimeout(function () { start(c, cf); }, 0);
    } catch (e) { console.error(e); }
    return cf;
  };

  const NAMES = ["table", "tableRound", "tableCoffee", "chair", "chairCushion", "chairRounded", "loungeSofa", "stoolBar", "kitchenCoffeeMachine", "toaster", "kitchenBlender",
    "lampSquareFloor", "pottedPlant", "plantSmall1", "plantSmall2", "bookcaseClosedWide", "rugRound", "radio", "books", "cabinetTelevision"];

  function start(c, cf) {
    const T = c.T;
    const go = function () { load(T, c, cf); };
    if (T.GLTFLoader) return go();
    const s = document.createElement("script"); s.src = "gltf-loader.js"; s.onload = function () { if (T.GLTFLoader) go(); }; s.onerror = function () { console.warn("quán cà phê: không nạp được gltf-loader"); };
    document.head.appendChild(s);
  }

  function load(T, c, cf) {
    const loader = new T.GLTFLoader(), tpl = {}; let left = NAMES.length;
    NAMES.forEach(function (n) {
      loader.load(BASE + n + ".glb" + V, function (g) { tpl[n] = g.scene; if (!--left) build(T, c, cf, tpl); }, undefined, function () { if (!--left) build(T, c, cf, tpl); });
    });
  }

  // đặt về kích thước thật: w/h/d (mét) -> co từng trục; chỉ cho một số thì co đều. Chân vật dựa y = 0, giữa theo x,z.
  function fit(T, src, spec) {
    const o = src.clone(true), b = new T.Box3().setFromObject(o), sz = b.getSize(new T.Vector3()), ct = b.getCenter(new T.Vector3());
    const k = [spec.w ? spec.w / sz.x : 0, spec.h ? spec.h / sz.y : 0, spec.d ? spec.d / sz.z : 0];
    const u = k[0] || k[1] || k[2] || 1;
    const sx = k[0] || u, sy = k[1] || u, sz2 = k[2] || u;
    const wrapG = new T.Group(); o.position.set(-ct.x, -b.min.y, -ct.z);
    const inner = new T.Group(); inner.scale.set(sx, sy, sz2); inner.add(o); wrapG.add(inner);
    wrapG.traverse(function (m) { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; tint(T, m); } });
    return wrapG;
  }

  // gỗ Kenney rất nhạt -> nhuộm ấm đậm cho hợp quán; mỗi loại vật liệu chỉ nhân bản một lần
  const TINT = { wood: 0x6a4a32, woodDark: 0x3f2a1e, carpet: 0x35353a }, cacheM = {};
  function tint(T, m) {
    const mt = m.material; if (!mt || !mt.name || !TINT[mt.name]) return;
    const k = mt.uuid; if (!cacheM[k]) { const c2 = mt.clone(); c2.color.setHex(TINT[mt.name]); cacheM[k] = c2; } m.material = cacheM[k];
  }

  function build(T, c, cf, tpl) {
    if (!tpl.table || !tpl.chair) { console.warn("quán cà phê: thiếu mô hình bàn/ghế, giữ bản khối"); return; }
    const grp = new T.Group(); grp.name = "ca-phe-do"; cf.root.add(grp);
    const put = function (name, x, z, ry, spec, y0, col) {
      if (!tpl[name]) return null;
      const o = fit(T, tpl[name], spec);
      if (col) o.traverse(function (m) { if (m.isMesh) { m.material = m.material.clone(); m.material.color.setHex(col); } }); o.position.set(x, y0 || 0, z); o.rotation.y = ry || 0; grp.add(o); return o;
    };
    const solid = function (x, z, ry, hx, hz) { try { const w = cf.toW(x, z); c.obb(w[0], w[1], cf.ry + (ry || 0), hx, hz, "ca-phe"); } catch (e) { } };
    const PI = Math.PI;

    // ----- bàn + ghế -----
    KDT.CAFE_TABLES.forEach(function (t, i) {
            if (t.k === "dai") { put("table", t.x - 0.9, t.z, 0, { w: 1.8, h: 0.76, d: 1.0 }); put("table", t.x + 0.9, t.z, 0, { w: 1.8, h: 0.76, d: 1.0 }); }
      else if (t.k === "via-he") put("tableRound", t.x, t.z, 0, { w: 0.95, h: 0.5, d: 0.95 });
      else if (t.k === "tron" || t.k === "may") put("tableRound", t.x, t.z, 0, { w: 1.15, h: 0.76, d: 1.15 });
      else put("table", t.x, t.z, 0, { w: 1.3, h: 0.76, d: 0.9 });
      if (t.k === "trong") put("rugRound", t.x, t.z, 0, { w: 3.0, d: 3.0 }, 0.1, 0xcfc8b8);
      const ch = cf.tables[i].chairs, nm = t.k === "may" ? "chairRounded" : t.k === "tron" ? "chairCushion" : "chair";
      ch.forEach(function (q) { put(nm, q.lx, q.lz, q.ry + FLIP_CHAIR, { h: t.k === "via-he" ? 0.62 : 0.9 }); });
    });

    // ----- quầy bar: ghế cao, máy pha, lò nướng, máy xay, radio, sách, cây nhỏ -----
    [-3.6, -1.2, 1.2, 3.6].forEach(function (x) { put("stoolBar", x, -12.35, 0, { h: 0.78 }); solid(x, -12.35, 0, 0.28, 0.28); });
    const top = 1.17;
    put("kitchenCoffeeMachine", -2.5, -13.7, 0, { h: 0.55 }, top);
    put("toaster", -3.9, -13.6, 0, { h: 0.3 }, top);
    put("kitchenBlender", -1.2, -13.7, 0, { h: 0.5 }, top);
    put("radio", 4.2, -13.7, PI, { h: 0.35 }, top);
    put("books", 3.1, -13.6, 0.3, { w: 0.5 }, top);
    put("plantSmall1", 1.7, -13.6, 0, { h: 0.45 }, top);
    put("plantSmall2", 0.6, -13.6, 0, { h: 0.4 }, top);

    // ----- góc ngồi thư giãn hai bên: sô-pha + bàn nước + đèn sàn; kệ sách; chậu cây góc -----
    [[-1, 1], [1, -1]].forEach(function (p) {
      const s = p[0], ry = p[1] * PI / 2;   // s = -1: tường trái (mặt về +x), s = +1: tường phải
      put("loungeSofa", s * 13.15, -7.4, ry, { h: 0.9, w: 2.2 });
      solid(s * 13.0, -7.4, 0, 0.55, 1.1);
      put("tableCoffee", s * 11.5, -7.4, 0, { w: 0.9, h: 0.42, d: 0.6 });
      put("lampSquareFloor", s * 13.3, -9.4, 0, { h: 1.7 }); solid(s * 13.3, -9.4, 0, 0.2, 0.2);
      put("bookcaseClosedWide", s * 13.6, -13.6, ry, { w: 1.6, h: 2.0, d: 0.45 }); solid(s * 13.5, -13.6, 0, 0.3, 0.8);
      put("pottedPlant", s * 13.2, -15.2, 0, { h: 1.1 });
    });

    // đã có mô hình thật -> ẩn bản khối của bàn ghế/máy pha
    if (cf.furnMesh) cf.furnMesh.visible = false;
    cf.glb = grp;
  }
})();
