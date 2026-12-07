"use strict";
// ===== Lớp làm đẹp cho khu đô thị: "nướng" ánh sáng một lần khi mở trang =====
// Giống cách các trang 3D đẹp tính sẵn ánh sáng trong Blender, nhưng làm ngay trong trình duyệt và chỉ một lần:
//  1. Che khuất (AO): chụp bản đồ độ cao cả khu từ trên xuống, tính sẵn chỗ nào bị nhà/cây che → chân tường, khe nhà,
//     mặt đất quanh gốc cây tối dịu. Mỗi điểm ảnh chỉ đọc thêm MỘT ảnh, nên điện thoại vẫn chạy được.
//  2. Mặt hồ và kính phản chiếu bầu trời theo góc nhìn (nhìn xiên phản chiếu nhiều, nhìn thẳng thấy màu nước), mặt hồ gợn sóng, lấp lánh nắng.
//  3. Vân bề mặt rất nhẹ để tường, mái, đường không còn một màu trơn.
// Nạp SAU kdt-the-gioi.js / kdt-amway.js và TRƯỚC khu-do-thi.js. Không sửa file nào khác.
// Tham số địa chỉ: ?dep=0 tắt hẳn (để so trước/sau). Trong trang: KDT_DEP.set(false|true) bật tắt tức thì.
(function () {
  const T = window.THREE, K = window.KDT;
  if (!T || !K || !K.build) return;
  const Q = new URLSearchParams(location.search);
  const D = (window.KDT_DEP = { on: false, baked: false, ms: 0 });
  if (Q.get("dep") === "0") return;
  const TOUCH = !!(window.matchMedia && matchMedia("(pointer:coarse)").matches);
  const WEAK = window.KDT_MAY ? KDT_MAY.muc === "nhe" : (Q.get("q") === "low" || (TOUCH && (navigator.hardwareConcurrency || 4) <= 4));   // mức hình từ kdt-may.js

  // uniform dùng chung cho mọi vật liệu đã vá (đổi một chỗ là cả khu đổi theo)
  const U = {
    depAO: { value: null }, depBox: { value: new T.Vector4(0, 0, 1, 1) }, depK: { value: 0.85 }, depN: { value: 0.1 },
    depSky: { value: null }, depTime: { value: 0 }, depW: { value: 1 }, depG: { value: 1 },
    depSunDir: { value: new T.Vector3(-0.6, 0.55, -0.55) }, depSunCol: { value: new T.Color(0xfff0c0) }, depNight: { value: 0 }
  };
  D.U = U;

  // ---------- vá shader ----------
  const VERT_HEAD = "varying vec3 vDepW; varying vec3 vDepN;\n";
  const VERT_BODY = "#include <fog_vertex>\n{ vec4 dp = vec4(transformed, 1.0); vec3 dn = objectNormal;\n" +
    "#ifdef USE_INSTANCING\n dp = instanceMatrix * dp; dn = mat3(instanceMatrix) * dn;\n#endif\n" +
    " vDepW = (modelMatrix * dp).xyz; vDepN = normalize(mat3(modelMatrix) * dn); }\n";
  const FRAG_HEAD = "varying vec3 vDepW; varying vec3 vDepN;\n" +
    "uniform sampler2D depAO; uniform vec4 depBox; uniform float depK, depN, depTime, depW, depG, depNight;\n" +
    "uniform samplerCube depSky; uniform vec3 depSunDir, depSunCol;\n" +
    "float depHash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\n" +
    "float depNoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);\n" +
    " return mix(mix(depHash(i), depHash(i + vec2(1.0, 0.0)), f.x), mix(depHash(i + vec2(0.0, 1.0)), depHash(i + vec2(1.0, 1.0)), f.x), f.y); }\n" +
    "vec3 depSkyAt(vec3 r){ return r.y > 0.0 ? pow(textureCube(depSky, r).rgb, vec3(2.2)) : vec3(0.16, 0.19, 0.15); }\n";
  // che khuất + vân bề mặt
  const FRAG_AO = "{ vec3 nW = normalize(vDepN);\n" +
    " vec2 auv = vec2((vDepW.x + nW.x * 0.7 - depBox.x) / depBox.z, (depBox.y - (vDepW.z + nW.z * 0.7)) / depBox.w);\n" +
    " float k = 1.0;\n" +
    " if (auv.x > 0.0 && auv.x < 1.0 && auv.y > 0.0 && auv.y < 1.0) { vec4 a = texture2D(depAO, auv); float above = vDepW.y - a.g;\n" +
    "   k = mix(a.b, mix(a.r, 1.0, smoothstep(0.0, 4.0, max(above, 0.0))), smoothstep(-1.5, -0.3, above)); }\n" +
    " vec2 q = abs(nW.y) > 0.6 ? vDepW.xz : vec2(vDepW.x + vDepW.z, vDepW.y * 1.6);\n" +
    " float n = depNoise(q * 0.45) * 0.6 + depNoise(q * 2.3) * 0.4;\n" +
    " outgoingLight *= mix(1.0, k, depK) * (1.0 - depN * 0.5 + depN * n); }\n";
  // mặt nước: sóng nhỏ, phản chiếu trời theo Fresnel, ánh nắng lấp lánh
  const FRAG_WATER = "{ vec3 V = normalize(cameraPosition - vDepW); vec2 p = vDepW.xz; float t = depTime; vec2 g = vec2(0.0);\n" +
    " g += vec2(0.8, 0.6) * cos(dot(p, vec2(0.8, 0.6)) * 0.9 + t * 1.3) * 0.9;\n" +
    " g += vec2(-0.5, 0.85) * cos(dot(p, vec2(-0.5, 0.85)) * 1.7 + t * 1.9) * 0.5;\n" +
    " g += vec2(0.3, -0.95) * cos(dot(p, vec2(0.3, -0.95)) * 3.3 + t * 2.6) * 0.25;\n" +
    " g += vec2(0.95, 0.3) * cos(dot(p, vec2(0.95, 0.3)) * 6.1 + t * 3.4) * 0.12;\n" +
    " vec3 N = normalize(vec3(-g.x * 0.05, 1.0, -g.y * 0.05));\n" +
    " float fr = 0.02 + 0.98 * pow(1.0 - max(dot(N, V), 0.0), 5.0);\n" +
    " vec3 R = reflect(-V, N); R.y = abs(R.y);\n" +
    " vec3 deep = outgoingLight * vec3(0.6, 0.78, 0.85);\n" +
    " vec3 col = mix(deep, depSkyAt(R), clamp(0.08 + fr * depW, 0.0, 0.9));\n" +
    " col += depSunCol * pow(max(dot(R, normalize(depSunDir)), 0.0), 350.0) * 4.0 * (1.0 - depNight) * depW;\n" +
    " outgoingLight = mix(outgoingLight, col, step(0.001, depW)); }\n";
  // kính: phản chiếu trời theo góc nhìn, giữ ánh đèn cửa sổ ban đêm
  const FRAG_GLASS = "{ vec3 N = normalize(vDepN); vec3 V = normalize(cameraPosition - vDepW);\n" +
    " float fr = 0.04 + 0.96 * pow(1.0 - abs(dot(N, V)), 5.0); vec3 R = reflect(-V, N);\n" +
    " float m = clamp(0.04 + fr * 0.6, 0.0, 0.55) * depG * (1.0 - depNight * 0.75);\n" +
    " outgoingLight = mix(outgoingLight, depSkyAt(R), m);\n" +
    " outgoingLight += depSunCol * pow(max(dot(R, normalize(depSunDir)), 0.0), 600.0) * 3.0 * (1.0 - depNight) * depG; }\n";

  function patch(mat, kind) {
    if (mat.userData.dep) return; mat.userData.dep = kind;
    const prev = mat.onBeforeCompile;
    mat.onBeforeCompile = function (sh, r) {
      if (prev) prev.call(this, sh, r);
      Object.assign(sh.uniforms, U);
      sh.vertexShader = VERT_HEAD + sh.vertexShader.replace("#include <fog_vertex>", VERT_BODY);
      const body = kind === "water" ? FRAG_WATER : kind === "glass" ? FRAG_AO + FRAG_GLASS : FRAG_AO;
      sh.fragmentShader = FRAG_HEAD + sh.fragmentShader.replace("#include <opaque_fragment>", body + "#include <opaque_fragment>");
    };
    const key = mat.customProgramCacheKey ? mat.customProgramCacheKey.bind(mat) : () => "";
    mat.customProgramCacheKey = () => key() + "|dep-" + kind;
    mat.needsUpdate = true;
  }

  // ---------- nướng che khuất ----------
  function bounds() {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    const add = (x, z) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); };
    (K.roads || []).forEach((r) => (r.p || []).forEach((q) => add(q[0], q[1])));
    (K.addr || []).forEach((h) => add(h.hx, h.hz));
    if (K.tower) add(K.tower.x, K.tower.z); if (K.amway) add(K.amway.x, K.amway.z);
    if (x0 > x1) { x0 = -500; x1 = 500; z0 = -700; z1 = 300; }
    const pad = 90; x0 -= pad; x1 += pad; z0 -= pad; z1 += pad;
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, s = Math.min(2200, Math.max(x1 - x0, z1 - z0));   // vuông, tối đa 2,2 km
    return { x0: cx - s / 2, z1: cz + s / 2, s: s, cx: cx, cz: cz };
  }
  function bake(renderer, scene) {
    const t0 = performance.now(), world = K.world, B = bounds(), RES = WEAK ? 1024 : 2048;
    const hide = [];
    scene.children.forEach((o) => { if (o !== world && o.visible && !o.isLight) { o.visible = false; hide.push(o); } });
    world.traverse((o) => {
      if (!o.visible || o === world) return;
      const g = o.geometry; if (g && !g.boundingSphere) g.computeBoundingSphere();
      if (o === K.sky || (g && g.boundingSphere && g.boundingSphere.radius > 1500 && !o.isInstancedMesh)) { o.visible = false; hide.push(o); }
    });
    const hRT = new T.WebGLRenderTarget(RES, RES, { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: true });
    const hMat = new T.ShaderMaterial({
      vertexShader: "varying float vY; void main(){ vec4 p = vec4(position, 1.0);\n#ifdef USE_INSTANCING\n p = instanceMatrix * p;\n#endif\n vec4 w = modelMatrix * p; vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: "varying float vY; void main(){ gl_FragColor = vec4(max(vY, 0.0), 0.0, 0.0, 1.0); }",
      side: T.DoubleSide
    });
    const cam = new T.OrthographicCamera(-B.s / 2, B.s / 2, B.s / 2, -B.s / 2, 1, 600);
    cam.up.set(0, 0, -1); cam.position.set(B.cx, 400, B.cz); cam.lookAt(B.cx, 0, B.cz); cam.updateMatrixWorld();
    const st = { rt: renderer.getRenderTarget(), cc: renderer.getClearColor(new T.Color()), ca: renderer.getClearAlpha(), au: renderer.shadowMap.autoUpdate, ov: scene.overrideMaterial, bg: scene.background, fog: scene.fog };
    renderer.shadowMap.autoUpdate = false; scene.overrideMaterial = hMat; scene.background = null; scene.fog = null;
    if (K.cayLod) K.cayLod.forBake(true);   // cây phải là khối thật khi chụp từ trên xuống (kdt-cay.js)
    renderer.setRenderTarget(hRT); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, cam);
    if (K.cayLod) K.cayLod.forBake(false);
    scene.overrideMaterial = st.ov; scene.background = st.bg; scene.fog = st.fog;
    hide.forEach((o) => (o.visible = true));
    // tính che khuất theo đường chân trời (horizon AO) từ bản đồ độ cao
    const aoRT = new T.WebGLRenderTarget(RES, RES, { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false });
    const aoMat = new T.ShaderMaterial({
      uniforms: { hMap: { value: hRT.texture }, mpt: { value: B.s / RES }, texel: { value: 1 / RES } },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: "uniform sampler2D hMap; uniform float mpt, texel; varying vec2 vUv;\n" +
        "void main(){ float h0 = texture2D(hMap, vUv).r; float occ = 0.0;\n" +
        " float jit = fract(sin(dot(vUv, vec2(12.9898, 78.233))) * 43758.5453) * 0.39;\n" +
        // R: che khuất ở độ cao của chính điểm đó (mái, mặt đất trống); B: che khuất nếu đứng ở MẶT ĐẤT tại đó (dưới tán cây, dưới mái)
        " float occG = 0.0;\n" +
        " for (int i = 0; i < 16; i++) { float a = float(i) * 0.3927 + jit; vec2 d = vec2(cos(a), sin(a)); float mx = 0.0, mg = 0.0;\n" +
        "  for (int j = 1; j <= 6; j++) { float r = float(j * j) * 0.6; float H = texture2D(hMap, vUv + d * (r / mpt) * texel).r; float h = H - h0;\n" +
        "   float f = 1.0 - r / 30.0; mx = max(mx, h / sqrt(h * h + r * r) * f); mg = max(mg, H / sqrt(H * H + r * r) * f); }\n" +
        "  occ += mx; occG += mg; }\n" +
        " float ao = clamp(1.0 - occ / 16.0 * 1.3, 0.0, 1.0), aoG = clamp(1.0 - occG / 16.0 * 1.3, 0.0, 1.0);\n" +
        " if (h0 > 1.5) aoG = min(aoG, 0.5);\n" +
        " gl_FragColor = vec4(ao, h0, aoG, 1.0); }",
      depthTest: false, depthWrite: false
    });
    const quad = new T.Mesh(new T.PlaneGeometry(2, 2), aoMat), qs = new T.Scene(); quad.frustumCulled = false; qs.add(quad);
    renderer.setRenderTarget(aoRT); renderer.render(qs, cam);
    renderer.setRenderTarget(st.rt); renderer.setClearColor(st.cc, st.ca); renderer.shadowMap.autoUpdate = st.au; renderer.shadowMap.needsUpdate = true;
    hRT.dispose(); hMat.dispose(); aoMat.dispose(); quad.geometry.dispose();
    U.depAO.value = aoRT.texture; U.depBox.value.set(B.x0, B.z1, B.s, B.s);
    D.aoRT = aoRT; D.box = B; D.res = RES;

    // bầu trời để phản chiếu: khối lập phương nhỏ chỉ chứa vòm trời (dùng chung shader trời nên sáng/chiều/tối tự đổi theo)
    const cubeRT = new T.WebGLCubeRenderTarget(WEAK ? 64 : 128, { type: T.HalfFloatType });
    D.cubeCam = new T.CubeCamera(1, 5000, cubeRT); D.skyScene = new T.Scene();
    const skyM = new T.Mesh(K.sky.geometry, K.skyMat); skyM.frustumCulled = false; D.skyScene.add(skyM);
    U.depSky.value = cubeRT.texture;
    if (K.skyMat && K.skyMat.uniforms) { U.depSunDir = K.skyMat.uniforms.sunDir; U.depSunCol = K.skyMat.uniforms.sunCol; U.depNight = K.skyMat.uniforms.night; D.U = U; }
    D.renderer = renderer; D.cubeCam.update(renderer, D.skyScene); D.cubeT = 0;

    // vá vật liệu của mọi thứ đứng yên trong khu (không đụng người, xe, hướng dẫn viên)
    const M = K.mats || {}, water = [M.water, M.pool, M.kid].filter(Boolean);
    let n = 0;
    world.traverse((o) => {
      if (!o.isMesh || o === K.sky) return;
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
        if (!m || m.userData.dep) return;
        if (water.indexOf(m) >= 0) { patch(m, "water"); n++; }
        else if (m.isMeshPhongMaterial && m.shininess >= 70) { patch(m, "glass"); n++; }
        else if (m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshStandardMaterial) { patch(m, "ao"); n++; }
      });
    });
    D.patched = n; D.baked = true; D.on = true; D.ms = Math.round(performance.now() - t0);
  }

  // ---------- móc vào vòng vẽ có sẵn (không sửa khu-do-thi.js) ----------
  // renderer là biến riêng trong khu-do-thi.js; lấy nó qua scene.onBeforeRender (Three.js gọi mỗi lần vẽ), rồi nướng ở khung kế tiếp
  const update0 = K.update;
  K.update = function (t) {
    update0.apply(this, arguments);
    U.depTime.value = t;
    const sc = K.world && K.world.parent;
    if (sc && sc.isScene && !sc.userData.depHook) {
      sc.userData.depHook = true; const ob = sc.onBeforeRender;
      sc.onBeforeRender = function (r) { if (!D.renderer) D.renderer = r; return ob.apply(this, arguments); };
    }
    if (!D.baked && !D.failed && D.renderer && sc) {
      try { bake(D.renderer, sc); } catch (e) { D.failed = String(e && e.message || e); try { D.renderer.setRenderTarget(null); } catch (x) {} }
    }
    if (D.baked && D.renderer) { D.cubeT++; if (D.cubeT >= 30) { D.cubeT = 0; D.cubeCam.update(D.renderer, D.skyScene); } }   // trời đổi màu theo giờ: cập nhật ~2 lần/giây
  };
  const build0 = K.build;
  K.build = function () { D.baked = false; return build0.apply(this, arguments); };

  D.patch = patch;   // kdt-glb.js dùng để vá kính của mô hình Blender

  // bật/tắt tức thì để so sánh
  D.set = function (on) { D.on = !!on; U.depK.value = on ? 0.85 : 0; U.depN.value = on ? 0.1 : 0; U.depW.value = on ? 1 : 0; U.depG.value = on ? 1 : 0; };
})();
