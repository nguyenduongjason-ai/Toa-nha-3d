"use strict";
// ===== Làm đẹp sảnh (tầng 1) theo kiểu game: vật liệu thật, nắng chiều xiên qua cửa sổ, tia sáng, bóng tối ở chân đồ vật và góc tường =====
// Nạp SAU canh.js. canh.js gọi SanhDep.datLai() đầu mỗi lần dựng tầng và SanhDep.lam(S) cuối nhánh "lobby".
// Vật liệu: public/vat-lieu/ (Poly Haven, CC0, xem NGUON.md). Điện thoại chỉ tải ảnh màu (bỏ ảnh vân nổi, độ nhám) cho nhẹ.
// Tắt để so sánh: ?dep=0
(function () {
  const T = THREE, Q = new URLSearchParams(location.search);
  if (Q.get("dep") === "0") return;
  const TOUCH = !!(window.matchMedia && matchMedia("(pointer:coarse)").matches);
  const NHE = TOUCH || Q.get("q") === "low";
  const tl = new T.TextureLoader(), kho = {};

  // ảnh vật liệu, giữ lại để đổi tầng qua lại không phải tải lại (disposeWorld chỉ giải phóng bộ nhớ card, dùng lại thì tự nạp lên)
  function anh(ten, loai, rx, ry) {
    const k = ten + loai + rx + "x" + ry;
    if (kho[k]) return kho[k];
    const t = tl.load("vat-lieu/" + ten + "_" + loai + "_1k.jpg");
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry);
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    if (loai === "diff") t.colorSpace = T.SRGBColorSpace;
    return (kho[k] = t);
  }
  // tùy chọn vật liệu dùng với hàm M() của canh.js: map, nm (vân nổi), rm (độ nhám)
  function vl(ten, rx, ry, them) {
    const o = { map: anh(ten, "diff", rx, ry || rx) };
    if (!NHE) { o.nm = anh(ten, "nor_gl", rx, ry || rx); o.rm = anh(ten, "rough", rx, ry || rx); }
    return Object.assign(o, them || {});
  }

  // ---------- ảnh vẽ bằng canvas ----------
  function cv(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function texCv(c) { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
  let _bong = null, _vet = null, _nang = null;
  function anhBong() {     // bóng mờ dưới chân đồ vật
    if (_bong) return _bong;
    const c = cv(128, 128), g = c.getContext("2d");
    g.filter = "blur(14px)"; g.fillStyle = "#fff"; g.fillRect(30, 30, 68, 68);
    return (_bong = new T.CanvasTexture(c));
  }
  function anhVet() {      // dải tối dần ở chân tường
    if (_vet) return _vet;
    const c = cv(4, 128), g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 4, 128);
    return (_vet = new T.CanvasTexture(c));
  }
  function anhNang() {     // vệt nắng hình khung cửa sổ 4 ô, mép mềm
    if (_nang) return _nang;
    const c = cv(256, 320), g = c.getContext("2d");
    g.fillStyle = "#000"; g.fillRect(0, 0, 256, 320);
    g.filter = "blur(5px)"; g.fillStyle = "#fff";
    const o = 14, gap = 10, w = (256 - o * 2 - gap) / 2, h = (320 - o * 2 - gap) / 2;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) g.fillRect(o + i * (w + gap), o + j * (h + gap), w, h);
    return (_nang = new T.CanvasTexture(c));
  }
  function anhTham(nen, vien, hoa) {   // thảm tròn hoa văn
    const c = cv(1024, 1024), g = c.getContext("2d"), C = 512;
    const vong = (r, col) => { g.fillStyle = col; g.beginPath(); g.arc(C, C, r, 0, 6.2832); g.fill(); };
    vong(512, vien); vong(470, nen); vong(452, hoa); vong(440, nen);
    // dải hoa văn quanh mép
    g.save(); g.translate(C, C);
    for (let i = 0; i < 48; i++) {
      g.rotate(6.2832 / 48); g.fillStyle = i % 2 ? hoa : vien;
      g.beginPath(); g.moveTo(0, -495); g.lineTo(14, -480); g.lineTo(0, -465); g.lineTo(-14, -480); g.closePath(); g.fill();
    }
    // bông hoa giữa
    for (let k = 0; k < 3; k++) {
      const n = [16, 12, 8][k], r = [330, 230, 130][k], col = [hoa, "#c9b08a", vien][k];
      for (let i = 0; i < n; i++) {
        g.rotate(6.2832 / n); g.fillStyle = col;
        g.beginPath(); g.ellipse(0, -r * 0.62, r * 0.13, r * 0.38, 0, 0, 6.2832); g.fill();
      }
    }
    g.restore();
    vong(70, hoa); vong(44, nen); vong(22, vien);
    // sợi vải li ti cho đỡ phẳng
    const im = g.getImageData(0, 0, 1024, 1024), d = im.data;
    for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 22; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    g.putImageData(im, 0, 0);
    return texCv(c);
  }

  // ---------- các lớp làm đẹp ----------
  function phang(w, h, mat, x, y, z, rx, ry, rz) {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), mat);
    m.position.set(x, y, z); m.rotation.order = "YXZ"; m.rotation.y = ry || 0; m.rotation.x = rx || 0; m.rotation.z = rz || 0;
    m.renderOrder = 1; world.add(m); return m;
  }
  function matToi(map, op) {
    return new T.MeshBasicMaterial({ color: 0x000000, alphaMap: map, transparent: true, opacity: op, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  }

  // bóng mờ dưới mọi đồ vật có va chạm (sofa, bàn, chậu cây, quầy...)
  function bongChan() {
    const mt = matToi(anhBong(), 0.55);
    for (const c of colliders) {
      const w = Math.max(0.5, (c.hw - 0.35) * 2) * 1.55, d = Math.max(0.5, (c.hd - 0.35) * 2) * 1.55;
      phang(w, d, mt, c.x, 0.012, c.z, -Math.PI / 2);
    }
  }
  // tối dần ở chỗ sàn gặp tường và chân tường (ambient occlusion giả)
  function gocTuong() {
    const mt = matToi(anhVet(), 0.42), R = ROOM, L = R * 2;
    // trên sàn (dải 1,6 m, đậm sát tường)
    phang(L, 1.6, mt, 0, 0.011, -R + 0.8, -Math.PI / 2, 0);
    phang(L, 1.6, mt, -R + 0.8, 0.011, 0, -Math.PI / 2, Math.PI / 2);
    phang(L, 1.6, mt, R - 0.8, 0.011, 0, -Math.PI / 2, -Math.PI / 2);
    // trên tường (dải 1,4 m từ chân lên)
    const mw = matToi(anhVet(), 0.3);
    phang(L, 1.4, mw, 0, 0.7, -R + 0.005, 0, 0, Math.PI);
    phang(L, 1.4, mw, -R + 0.005, 0.7, 0, 0, Math.PI / 2, Math.PI);
    phang(L, 1.4, mw, R - 0.005, 0.7, 0, 0, -Math.PI / 2, Math.PI);
  }

  // tia nắng: khối hình hộp xiên từ khung cửa sổ xuống vệt nắng trên sàn, sáng ở cửa, nhạt dần về sàn, mờ ở mép
  function matTia(col) {
    return new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
      uniforms: { c: { value: new T.Color(col) }, a: { value: 0.09 }, t: { value: 0 } },
      vertexShader: "attribute float f; varying float vF; varying vec3 vN; varying vec3 vV; varying vec3 vW;" +
        "void main(){ vF=f; vec4 wp=modelMatrix*vec4(position,1.0); vW=wp.xyz; vN=normalize(mat3(modelMatrix)*normal); vV=normalize(cameraPosition-wp.xyz); gl_Position=projectionMatrix*viewMatrix*wp; }",
      fragmentShader: "uniform vec3 c; uniform float a; uniform float t; varying float vF; varying vec3 vN; varying vec3 vV; varying vec3 vW;" +
        "void main(){ float e=abs(dot(normalize(vN),normalize(vV))); float s=0.85+0.15*sin(vW.z*3.1+vW.x*1.7+t*0.6);" +
        " gl_FragColor=vec4(c*a*vF*e*e*s,1.0);" +
        "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}"
    });
  }
  function tiaNang(L, col) {
    const day = -0.06, tren = 3.3, duoi = 0.8, nua = 0.98, xw = -ROOM + 0.05;   // ô kính cửa sổ tường tây
    const veFloor = (p) => { const t = p.y / -L.y; return new T.Vector3(p.x + L.x * t, 0.016, p.z + L.z * t); };
    const mtTia = matTia(col), mtNang = new T.MeshBasicMaterial({ map: anhNang(), color: new T.Color(col).multiplyScalar(0.28), transparent: true, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    const ds = [];
    [-6, 0, 6].forEach((zc) => {
      // 4 góc khung kính: dưới-bắc, dưới-nam, trên-nam, trên-bắc
      const W = [new T.Vector3(xw, duoi, zc - nua), new T.Vector3(xw, duoi, zc + nua), new T.Vector3(xw, tren, zc + nua), new T.Vector3(xw, tren, zc - nua)];
      const P = W.map(veFloor);
      // vệt nắng trên sàn
      const gN = new T.BufferGeometry();
      gN.setAttribute("position", new T.Float32BufferAttribute([P[0], P[1], P[2], P[3]].flatMap((v) => [v.x, v.y, v.z]), 3));
      gN.setAttribute("uv", new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
      gN.setIndex([0, 2, 1, 0, 3, 2]); gN.computeVertexNormals();
      const mN = new T.Mesh(gN, mtNang); mN.renderOrder = 2; world.add(mN);
      // khối tia: 4 mặt bên nối cạnh cửa sổ với cạnh vệt nắng
      const pos = [], f = [];
      for (let i = 0; i < 4; i++) {
        const a = W[i], b = W[(i + 1) % 4], pa = P[i], pb = P[(i + 1) % 4];
        [[a, 1], [b, 1], [pb, 0.12], [a, 1], [pb, 0.12], [pa, 0.12]].forEach(([v, k]) => { pos.push(v.x, v.y, v.z); f.push(k); });
      }
      const gT = new T.BufferGeometry();
      gT.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      gT.setAttribute("f", new T.Float32BufferAttribute(f, 1));
      gT.computeVertexNormals();
      const mT = new T.Mesh(gT, mtTia); mT.renderOrder = 3; mT.frustumCulled = false; world.add(mT);
      ds.push(P);
    });
    anim.push((t) => { mtTia.uniforms.t.value = t; });
    // bụi lấp lánh trong tia nắng
    const N = NHE ? 60 : 160, pa = new Float32Array(N * 3), sp = [];
    for (let k = 0; k < N; k++) {
      const P = ds[k % 3], u = Math.random(), v = Math.random(), h = Math.random();
      const sx = P[0].x + (P[1].x - P[0].x) * u + (P[3].x - P[0].x) * v, sz = P[0].z + (P[1].z - P[0].z) * u + (P[3].z - P[0].z) * v;
      // lùi ngược tia lên một độ cao ngẫu nhiên
      const y = 0.2 + h * 3.0, t = y / -L.y;
      sp.push([sx - L.x * t, y, sz - L.z * t, Math.random() * 6.28]);
    }
    const pg = new T.BufferGeometry(); pg.setAttribute("position", new T.BufferAttribute(pa, 3));
    const pts = new T.Points(pg, new T.PointsMaterial({ color: 0xffe6b8, size: 0.06, transparent: true, opacity: 0.9, depthWrite: false, blending: T.AdditiveBlending }));
    pts.frustumCulled = false; world.add(pts);
    anim.push((t) => {
      for (let k = 0; k < N; k++) { const s = sp[k]; pa[k * 3] = s[0] + Math.sin(t * 0.3 + s[3]) * 0.15; pa[k * 3 + 1] = s[1] + Math.sin(t * 0.2 + s[3] * 2) * 0.2; pa[k * 3 + 2] = s[2] + Math.cos(t * 0.25 + s[3]) * 0.15; }
      pg.attributes.position.needsUpdate = true;
    });
  }

  // ---------- giao diện cho canh.js ----------
  const GOC = { sun: [-9, 22, 10], sunCol: 0xfff1d6, sunI: 2.3, hemiI: 0.9, exp: 1.3, warm: 0.025, vig: 0.3 };
  const SanhDep = (window.SanhDep = {
    vl,
    // đưa ánh sáng chung về mặc định (các tầng khác giữ nguyên như cũ)
    datLai() {
      sun.position.set(GOC.sun[0], GOC.sun[1], GOC.sun[2]); sun.color.setHex(GOC.sunCol); sun.intensity = GOC.sunI;
      hemi.intensity = GOC.hemiI; renderer.toneMappingExposure = GOC.exp;
      const H = window.HauKy; if (H && H.grade) { H.grade.uniforms.warm.value = GOC.warm; H.grade.uniforms.vig.value = GOC.vig; }
    },
    tham(x, z, d) {
      const t = anhTham("#5a2228", "#a8864e", "#27384a");
      cyl(d / 2, d / 2, 0.03, 0xffffff, x, 0.02, z, false, { r: 1, ns: true, seg: 64, map: t }).castShadow = false;
    },
    // gọi cuối nhánh lobby trong furnish()
    lam(S) {
      const u = world.userData;
      // sàn gỗ xương cá
      if (u.san) {
        const o = vl("herringbone_parquet", 5, 5);   // bỏ ảnh độ nhám: sàn bóng làm hiện đốm sáng chói dưới đèn
        const m = u.san.material; m.map = o.map; m.normalMap = o.nm || null; m.roughnessMap = null;
        m.roughness = 0.78; m.normalScale.set(0.7, 0.7); m.color.setHex(0xe6dccd); m.needsUpdate = true;
      }
      // tường trát vữa nhuộm màu tầng
      (u.tuong || []).forEach((w) => {
        const o = vl("plastered_wall_04", 6, 1.1), m = w.material;
        m.map = o.map; m.normalMap = o.nm || null; m.roughnessMap = o.rm || null; m.color.setHex(S.wall); m.roughness = 1; m.needsUpdate = true;
      });
      // nắng chiều thấp từ phía tây: bóng đổ dài, tường tây tạo vùng râm, cửa sổ hắt vệt nắng
      sun.position.set(-20, 12.5, 4); sun.color.setHex(0xffc58a); sun.intensity = 2.6;
      hemi.intensity = 0.72; renderer.toneMappingExposure = 1.12;
      anim.push(() => { const H = window.HauKy; if (H && H.grade) { H.grade.uniforms.warm.value = 0.045; H.grade.uniforms.vig.value = 0.42; } });
      const L = new T.Vector3().copy(sun.position).negate().normalize();
      gocTuong(); bongChan(); tiaNang(L, 0xffcf96);
    }
  });
})();
