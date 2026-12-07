"use strict";
// Phòng tĩnh tâm (tầng 7 Nội tâm) - BẢN XEM THỬ: phòng ấm, người dẫn đứng giữa, bảy ngọn đèn treo phía trên (mỗi chặng một ngọn).
// Cần THREE (three.min.js) và makeAvatar/animFace/setBieuCam (avatar.js). Không có WebGL thì trang vẫn chạy, chỉ ẩn phần 3D.
// Dùng: NoiTam3D.den(n, true) thắp ngọn đèn thứ n (1..7); NoiTam3D.noi(true/false) người dẫn mấp máy môi; NoiTam3D.vui() người dẫn mỉm cười.
window.NoiTam3D = (function () {
  const khung = document.getElementById("canh3d");
  const rong = { den() {}, noi() {}, vui() {}, buon() {}, chiaSang() {} };
  if (!khung || typeof THREE === "undefined") return rong;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: /[?&]chup=1/.test(location.search) }); } catch (e) { khung.classList.add("khong3d"); return rong; }
  renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  khung.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x2a2233);
  scene.fog = new THREE.Fog(0x2a2233, 9, 18);
  const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 60);

  const M = (c, r, e) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: r === undefined ? 0.85 : r }); if (e) { m.emissive = new THREE.Color(e); m.emissiveIntensity = 0.6; } return m; };
  const hop = (w, h, d, mat, x, y, z, bong) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); if (bong) { m.castShadow = true; m.receiveShadow = true; }
    scene.add(m); return m;
  };

  // ánh sáng nền dịu (tối hơn lớp tiếng Anh để ngọn đèn nổi bật)
  const nen = new THREE.HemisphereLight(0xffe7c2, 0x40324a, 0.9); scene.add(nen);
  const chinh = new THREE.DirectionalLight(0xffe2b0, 0.9);
  chinh.position.set(2.5, 5, 5); chinh.castShadow = true; chinh.shadow.mapSize.set(1024, 1024);
  Object.assign(chinh.shadow.camera, { left: -6, right: 6, top: 6, bottom: -2 });
  scene.add(chinh);

  // phòng: sàn gỗ, thảm tròn, tường sau, hai tường bên
  const san = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), M(0x9a6b3e, 0.75));
  san.rotation.x = -Math.PI / 2; san.receiveShadow = true; scene.add(san);
  for (let i = -7; i <= 7; i++) hop(0.02, 0.004, 12, M(0x7d552f), i * 1.0, 0.003, 0);   // khe ván sàn
  const tham = new THREE.Mesh(new THREE.CircleGeometry(1.9, 48), M(0x6b4a7a));
  tham.rotation.x = -Math.PI / 2; tham.position.y = 0.006; tham.receiveShadow = true; scene.add(tham);
  const viền = new THREE.Mesh(new THREE.RingGeometry(1.9, 2.05, 48), M(0xe8c26a));
  viền.rotation.x = -Math.PI / 2; viền.position.y = 0.008; scene.add(viền);
  hop(16, 6, 0.2, M(0xd9c3a0), 0, 3, -2.8);                   // tường sau màu kem
  hop(16, 0.5, 0.25, M(0x6b4a2b), 0, 0.25, -2.65);            // chân tường gỗ
  hop(0.2, 6, 12, M(0xcfb78f), -5, 3, 2);                     // tường trái
  hop(0.2, 6, 12, M(0xcfb78f), 5, 3, 2);                      // tường phải
  // cửa sổ có trời đêm + trăng (bên phải), kệ sách (bên trái)
  const so = hop(2.0, 1.7, 0.08, M(0x20305a, 0.4, 0x2a3f78), 3.2, 2.5, -2.68);
  hop(2.14, 0.08, 0.1, M(0x6b4a2b), 3.2, 2.5, -2.66); hop(0.08, 1.84, 0.1, M(0x6b4a2b), 3.2, 2.5, -2.66);
  const trang = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), new THREE.MeshBasicMaterial({ color: 0xfff1c1 }));
  trang.position.set(3.65, 2.95, -2.62); scene.add(trang);
  hop(1.6, 2.2, 0.35, M(0x6b4a2b), -3.4, 1.1, -2.5, true);
  [0.45, 1.05, 1.65].forEach((y) => hop(1.5, 0.05, 0.3, M(0x4f351c), -3.4, y, -2.45));
  [[-3.9, 0xc0504d], [-3.75, 0x4f81bd], [-3.6, 0x9bbb59], [-3.45, 0xe8c26a], [-3.3, 0x8064a2]].forEach((a) => hop(0.1, 0.4, 0.22, M(a[1]), a[0], 0.68, -2.45));
  // cây trong chậu
  const chau = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.2, 0.4, 16), M(0xb5652b)); chau.position.set(-4.2, 0.2, -1.2); scene.add(chau);
  [[0, 0.75, 0, 0.32], [-0.12, 0.62, 0.05, 0.22], [0.14, 0.68, -0.05, 0.24]].forEach((a) => {
    const l = new THREE.Mesh(new THREE.SphereGeometry(a[3], 14, 12), M(0x4d8f4a)); l.position.set(-4.2 + a[0], a[1], -1.2 + a[2]); l.castShadow = true; scene.add(l); });
  // gối ngồi quanh thảm
  [[-1.5, 1.2, 0x4d96ff], [1.5, 1.2, 0xe8c26a], [-2.1, -0.2, 0x6bcb77], [2.1, -0.2, 0xff8c8c]].forEach((a) => {
    const g = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.14, 24), M(a[2])); g.position.set(a[0], 0.07, a[1]); g.castShadow = true; scene.add(g); });

  // bảy ngọn đèn: dây treo từ xà ngang, quả đèn sáng khi học xong chặng
  hop(5.0, 0.1, 0.12, M(0x4f351c), 0, 3.5, -0.6);
  const TEN = ["Mở đèn", "Cội nguồn", "Bên trong vận hành", "Tam giác hiện thực", "Trí tuệ tầng bậc", "Ba tâm thái", "Nhân cách"];
  const MAU = [0xffd36b, 0xffb35c, 0xff8c8c, 0xc79bff, 0x7fb8ff, 0x7be0a8, 0xfff0a0];
  const den = [];
  for (let i = 0; i < 7; i++) {
    const x = -2.16 + i * 0.72, y = 2.75 - (i % 2) * 0.18;
    hop(0.015, 3.5 - y, 0.015, M(0x333333), x, (3.5 + y) / 2, -0.6);
    const cau = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 16), new THREE.MeshStandardMaterial({ color: 0x555060, roughness: 0.4, emissive: new THREE.Color(MAU[i]), emissiveIntensity: 0 }));
    cau.position.set(x, y, -0.6); scene.add(cau);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), new THREE.MeshBasicMaterial({ color: MAU[i], transparent: true, opacity: 0, depthWrite: false }));
    halo.position.copy(cau.position); scene.add(halo);
    const pl = new THREE.PointLight(MAU[i], 0, 4.5); pl.position.set(x, y - 0.1, -0.2); scene.add(pl);
    den.push({ cau, halo, pl, bat: 0, dich: 0 });
  }
  function datDen(n, on) { const d = den[n - 1]; if (d) d.dich = on ? 1 : 0; }

  // người dẫn: mẫu số 6 trong avatar.js (nam, tóc bạc), đứng giữa thảm
  let ng = null, ngCao = 1.7;
  if (typeof makeAvatar === "function") {
    ng = makeAvatar(6, 0, 1);
    ng.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    const box = new THREE.Box3().setFromObject(ng); ngCao = Math.max(0.5, box.max.y - box.min.y);
    ng.scale.multiplyScalar(1.7 / ngCao); ng.position.set(0, 0.012, 0.2); ng.rotation.y = 0.12; scene.add(ng);
  }
  const mat = () => ng && ng.userData && ng.userData.face;
  let hoi = 0;   // đếm lùi thời gian cười
  function resize() {
    const w = khung.clientWidth || 1, h = khung.clientHeight || 1;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    // khung rộng: thấy đủ bảy ngọn đèn và người dẫn; khung hẹp/dọc: lùi xa hơn để vẫn đủ bề ngang
    // Lùi máy quay đủ xa để cả bề ngang (7 ngọn đèn, nửa rộng ~2.7) lẫn bề cao (sàn tới xà, ~3.7) đều lọt khung.
    cam.fov = 40;
    const t = Math.tan(cam.fov * Math.PI / 360);
    const xa = Math.max(2.0 / t, 2.7 / (t * cam.aspect));
    cam.position.set(0, 1.75, xa);
    cam.lookAt(0, 1.75, 0); cam.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(khung); resize();

  const clock = new THREE.Clock();
  let chay = true;
  document.addEventListener("visibilitychange", () => { chay = !document.hidden; if (chay) { clock.getDelta(); loop(); } });
  let tr = 0;   // giới hạn ~30 khung/giây: người học chỉ cần cô/người dẫn cử động nhẹ, không cần 60
  function loop(now) {
    if (!chay) return;
    requestAnimationFrame(loop);
    if (now - tr < 30) return;
    tr = now || 0;
    const dt = Math.min(0.1, clock.getDelta()), t = clock.elapsedTime;
    den.forEach((d, i) => {
      d.bat += (d.dich - d.bat) * Math.min(1, dt * 3);                       // sáng dần cho mượt
      const nhap = 1 + 0.06 * Math.sin(t * 2 + i);                          // lung linh nhẹ
      d.cau.material.emissiveIntensity = d.bat * 1.4 * nhap;
      d.halo.material.opacity = d.bat * 0.28; d.pl.intensity = d.bat * 1.1;
    });
    if (ng) {
      ng.rotation.y = 0.12 + Math.sin(t * 0.5) * 0.06;
      ng.position.y = 0.012 + Math.sin(t * 1.4) * 0.004;                    // nhịp thở
      if (typeof animFace === "function" && mat()) animFace(ng);
    }
    renderer.render(scene, cam);
  }
  loop();

  return {
    den: datDen,
    ten: TEN,
    noi(on) { if (mat() && typeof setBieuCam === "function") setBieuCam(ng, on ? "speaking" : "happy", on ? 0 : 2); },
    vui() { if (mat() && typeof setBieuCam === "function") setBieuCam(ng, "laugh", 1.4); },
    buon() { if (mat() && typeof setBieuCam === "function") setBieuCam(ng, "worried", 1.2); },
    chiaSang(v) { v = Math.max(0, Math.min(1, v)); nen.intensity = 0.35 + 0.55 * v; chinh.intensity = 0.3 + 0.6 * v; },
  };
})();
