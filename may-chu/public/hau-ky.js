"use strict";
// ===== Hậu kỳ cho cảnh 3D: ánh sáng toả (bloom), chỉnh màu như phim, tối góc, phản chiếu môi trường =====
// Dùng chung cho tòa nhà (index.html) và khu đô thị (khu-do-thi.html). Cần three.min.js và post-bundle.js (đóng gói sẵn EffectComposer).
// Tự tắt nếu máy yếu (dưới khoảng 28 khung/giây) và mặc định tắt trên điện thoại. Tham số trên địa chỉ:
//   ?hk=0  tắt hết    ?hk=1  ép bật (không tự tắt)    ?q=low  tắt hết (chế độ nhẹ)
(function () {
  const T = THREE;
  const Q = new URLSearchParams(location.search);
  const TOUCH = !!(window.matchMedia && matchMedia("(pointer:coarse)").matches);
  const FORCE = Q.get("hk") === "1";
  const OFF = Q.get("hk") === "0" || Q.get("q") === "low";
  const num = (k, d) => { const v = parseFloat(Q.get(k)); return isFinite(v) ? v : d; };   // hke = độ sáng môi trường, hkb = độ toả, hkt = ngưỡng toả (để chỉnh thử)
  const HK = (window.HauKy = { on: false, ready: false, bloom: null, grade: null });

  // phản chiếu môi trường: một "phòng chụp ảnh" nhỏ (bầu trời dịu + vài hộp đèn) nướng thành bản đồ ánh sáng
  function buildEnv(renderer, scene, k) {
    const es = new T.Scene();
    const cv = document.createElement("canvas"); cv.width = 4; cv.height = 128;
    const g = cv.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, "#9fb8e0"); gr.addColorStop(0.5, "#f1ebe0"); gr.addColorStop(1, "#8a7a62");
    g.fillStyle = gr; g.fillRect(0, 0, 4, 128);
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
    es.add(new T.Mesh(new T.SphereGeometry(40, 32, 16), new T.MeshBasicMaterial({ map: tex, side: T.BackSide, color: new T.Color(1, 1, 1).multiplyScalar(num("hke", 0.2)) })));
    const box = (x, y, z, w, h, c, rx, ry) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(6 * num("hke", 0.2)), side: T.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m);
    };
    box(-14, 18, 10, 14, 10, 0xfff1d6);   // hộp đèn chính, ấm
    box(16, 10, -12, 10, 8, 0xdfe9ff);    // đèn phụ, lạnh
    box(0, 30, 0, 18, 18, 0xffffff);      // trần sáng
    const pm = new T.PMREMGenerator(renderer);
    const rt = pm.fromScene(es, 0.04); pm.dispose();
    scene.environment = rt.texture;
    es.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  }

  HK.init = function (renderer, scene, camera, opt) {
    if (HK.ready || OFF) return HK;
    opt = opt || {};
    HK.renderer = renderer; HK.scene = scene; HK.camera = camera;
    try { buildEnv(renderer, scene); } catch (e) { /* không có thì thôi */ }
    const K = window.PostKit;
    HK.ready = true;
    if (!K || opt.post === false || (TOUCH && !FORCE)) return HK;   // post:false = chỉ dùng phản chiếu môi trường (bầu trời khu đô thị bị nhạt màu khi qua bộ chỉnh sáng nên không bật)           // điện thoại: chỉ dùng phản chiếu, không bật hậu kỳ nặng
    try {
      const size = renderer.getSize(new T.Vector2()), pr = renderer.getPixelRatio();
      const rt = new T.WebGLRenderTarget(Math.max(2, size.x * pr), Math.max(2, size.y * pr), { type: T.HalfFloatType, samples: 4 });
      const comp = new K.EffectComposer(renderer, rt);
      comp.addPass(new K.RenderPass(scene, camera));
      HK.bloom = new K.UnrealBloomPass(new T.Vector2(size.x, size.y), num("hkb", opt.bloom !== undefined ? opt.bloom : 0.3), 0.5, num("hkt", opt.threshold !== undefined ? opt.threshold : 1.0));
      comp.addPass(HK.bloom);
      comp.addPass(new K.OutputPass());
      HK.grade = new K.ShaderPass({
        uniforms: { tDiffuse: { value: null }, vig: { value: opt.vig !== undefined ? opt.vig : 0.3 }, sat: { value: 1.1 }, con: { value: 1.05 }, warm: { value: 0.025 } },
        vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: "varying vec2 vUv; uniform sampler2D tDiffuse; uniform float vig, sat, con, warm;" +
          "void main(){ vec4 c = texture2D(tDiffuse, vUv); vec3 col = c.rgb; float l = dot(col, vec3(0.2126, 0.7152, 0.0722));" +
          " col = mix(vec3(l), col, sat); col = (col - 0.5) * con + 0.5; col += vec3(warm, warm * 0.4, -warm * 0.6) * (1.0 - l * 0.5);" +
          " vec2 d = (vUv - 0.5) * vec2(1.0, 0.85) * 1.25; col *= 1.0 - vig * smoothstep(0.35, 0.85, length(d));" +
          " gl_FragColor = vec4(col, c.a); }"
      });
      comp.addPass(HK.grade);
      HK.comp = comp; HK.on = true; HK.t0 = 0; HK.n = 0; HK.sum = 0;
    } catch (e) { HK.on = false; }
    return HK;
  };

  HK.resize = function (w, h) {
    if (!HK.comp) return;
    HK.comp.setPixelRatio(HK.renderer.getPixelRatio()); HK.comp.setSize(w, h);
  };

  HK.render = function () {
    if (!HK.on) { HK.renderer.render(HK.scene, HK.camera); return; }
    const now = performance.now();
    if (!FORCE && HK.t0) {                              // đo tốc độ: quá chậm thì tắt hậu kỳ
      const dt = now - HK.t0; if (dt < 250) { HK.sum += dt; HK.n++; }
      if (HK.n >= 90) { if (HK.sum / HK.n > 36) { HK.on = false; } HK.n = 0; HK.sum = 0; }
    }
    HK.t0 = now;
    HK.comp.render();
  };
})();
