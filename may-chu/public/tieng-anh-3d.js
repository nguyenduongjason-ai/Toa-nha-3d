"use strict";
// Lớp tiếng Anh cho bé: phòng học 3D (bảng xanh, cô giáo áo dài, bàn ghế nhỏ, cờ màu, tranh chữ cái).
// Cần THREE (three.min.js) và makeAvatar/animFace/setBieuCam (avatar.js). Không có WebGL thì trang vẫn chạy, chỉ ẩn phần 3D.
// Dùng: Lop3D.bang(hinh, chu, mau) đổi nội dung trên bảng; Lop3D.noi(true/false) cô mấp máy môi; Lop3D.vui() cô vui + nhún.
window.Lop3D = (function () {
  const khung = document.getElementById("canh3d");
  const rong = { bang() {}, noi() {}, vui() {}, buon() {} };
  if (!khung || typeof THREE === "undefined") return rong;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch (e) { khung.classList.add("khong3d"); return rong; }
  renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  khung.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xfff6e0);
  const cam = new THREE.PerspectiveCamera(42, 1, 0.1, 60);

  const M = (c, r) => new THREE.MeshStandardMaterial({ color: c, roughness: r === undefined ? 0.85 : r });
  const hop = (w, h, d, mat, x, y, z, bong) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); if (bong) { m.castShadow = true; m.receiveShadow = true; }
    scene.add(m); return m;
  };
  // ánh sáng
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9c49a, 1.6));
  const den = new THREE.DirectionalLight(0xffffff, 1.6);
  den.position.set(3, 6, 5); den.castShadow = true; den.shadow.mapSize.set(1024, 1024);
  Object.assign(den.shadow.camera, { left: -6, right: 6, top: 6, bottom: -2 });
  scene.add(den);

  // phòng
  const san = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), M(0xd9a86a, 0.7));
  san.rotation.x = -Math.PI / 2; san.receiveShadow = true; scene.add(san);
  const tham = new THREE.Mesh(new THREE.CircleGeometry(1.7, 40), M(0x7ec8e3));
  tham.rotation.x = -Math.PI / 2; tham.position.set(0, 0.005, 0); tham.receiveShadow = true; scene.add(tham);
  const vong = ["#ff6b6b", "#ffd93d", "#6bcB77", "#4d96ff"];
  vong.forEach((c, i) => { const r = new THREE.Mesh(new THREE.RingGeometry(0.35 + i * 0.32, 0.5 + i * 0.32, 40), M(new THREE.Color(c)));
    r.rotation.x = -Math.PI / 2; r.position.set(0, 0.008, 0); scene.add(r); });
  hop(14, 5, 0.2, M(0xfff1c1), 0, 2.5, -2.6);                 // tường sau vàng kem
  hop(0.2, 5, 10, M(0xc9ecd9), -6, 2.5, 2.4);                 // tường trái xanh bạc hà
  hop(0.2, 5, 10, M(0xffd6e0), 6, 2.5, 2.4);                  // tường phải hồng
  hop(14, 0.25, 0.1, M(0xff9f43), 0, 0.12, -2.48);            // chân tường
  // cửa sổ có trời xanh, mây
  const so = hop(0.1, 1.6, 2.2, M(0x9fdcff, 0.3), -5.88, 2.4, 0.6);
  hop(0.12, 0.08, 2.3, M(0xffffff), -5.86, 2.4, 0.6); hop(0.12, 1.7, 0.08, M(0xffffff), -5.86, 2.4, 0.6);
  so.material.emissive = new THREE.Color(0x4aa8e8); so.material.emissiveIntensity = 0.25;

  // Không còn bảng: hình và chữ nằm ở vùng chạm bên phải. Giữ hàm bang() rỗng để các bước bài học gọi vẫn chạy.
  function veBang() {}


  // cô giáo (áo dài, mẫu số 7 trong avatar.js)
  let co = null, coCao = 1.7;
  if (typeof makeAvatar === "function") {
    co = makeAvatar(7, 0, 1);
    co.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    const box = new THREE.Box3().setFromObject(co); coCao = Math.max(0.5, box.max.y - box.min.y);
    const s = 1.62 / coCao; co.scale.multiplyScalar(s); coCao = 1.62;
    co.position.set(0, 0, 0); co.rotation.y = 0.2; scene.add(co);
  }

  let dangNoi = false, vt = 0;      // vt: thời gian còn lại của lượt vỗ tay (giây)
  function coThe() { return co && co.userData && co.userData.face; }
  // Vỗ tay: hai tay đưa ra trước ngực rồi chụm vào nhau VO_LAN lần; mỗi lần chạm có tiếng "bốp" tạo bằng Web Audio
  // (không cần file âm thanh). Âm lượng nhỏ hơn giọng cô để không lấn lời khen.
  const VO_LAN = 4, VO_NHIP = 0.26, VO_DAI = 0.35 + VO_LAN * VO_NHIP + 0.3;
  let ac = null, voDaKeu = 0;
  const moTieng = () => { try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch (e) { ac = null; } };
  ["pointerdown", "touchend", "keydown"].forEach((ev) => document.addEventListener(ev, moTieng, { passive: true }));
  function tiengBop() {
    if (!ac || ac.state !== "running") return;
    const n = Math.floor(ac.sampleRate * 0.09), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 5);
    const src = ac.createBufferSource(); src.buffer = buf;
    const loc = ac.createBiquadFilter(); loc.type = "bandpass"; loc.frequency.value = 1400 + Math.random() * 500; loc.Q.value = 0.8;
    const g = ac.createGain(); g.gain.value = 0.32;
    src.connect(loc).connect(g).connect(ac.destination); src.start();
  }
  function tayVoTay(dt) {
    const u = co.userData, L = u.armL, R = u.armR;
    if (!L || !R) return;
    if (vt <= 0) { L.rotation.set(0, 0, -0.04); R.rotation.set(0, 0, 0.04); return; }
    vt = Math.max(0, vt - dt);
    const t = VO_DAI - vt;                                   // thời gian đã vỗ
    const len = Math.min(1, t / 0.3, vt / 0.3);               // đưa tay lên / hạ tay xuống
    const pha = Math.max(0, t - 0.35) / VO_NHIP;               // nhịp chụm tay
    const chum = t < 0.35 || pha >= VO_LAN ? 0 : (1 - Math.cos(pha * Math.PI * 2)) / 2;   // 0 = mở, 1 = chạm
    if (t >= 0.35 && pha < VO_LAN && Math.floor(pha + 0.5) > voDaKeu && (pha % 1) >= 0.5) { voDaKeu++; tiengBop(); }
    const z = (0.06 + 0.15 * chum) * len;                     // 0.25 rad: hai bàn tay vừa chạm nhau (vai cách giữa ~0.19)
    L.rotation.set(-1.45 * len, 0, -0.04 + z + 0.04 * len);
    R.rotation.set(-1.45 * len, 0, 0.04 - z - 0.04 * len);
  }
  function resize() {
    const w = khung.clientWidth || 1, h = khung.clientHeight || 1;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    // Chỉ khung cô giáo toàn thân. Dải ngang (điện thoại dọc): cô đứng lệch trái, chừa chỗ bên phải cho lời cô nói.
    const dai = w / h > 1.5;
    // khung hẹp (dọc): lùi camera để thấy đủ bề ngang ~1,3 m (cô chibi đầu to)
    const xa = Math.max(3.6, 0.65 / (Math.tan(18 * Math.PI / 180) * cam.aspect));
    cam.fov = 36; cam.position.set(dai ? 0.9 : 0, 1.0, xa);
    cam.lookAt(dai ? 0.9 : 0, 0.92, 0); cam.updateProjectionMatrix();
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
    const t = clock.elapsedTime, dt = clock.getDelta();
    if (co) {
      co.rotation.y = 0.2 + Math.sin(t * 0.6) * 0.08;
      tayVoTay(dt);
      if (typeof animFace === "function" && coThe()) animFace(co);
    }
    renderer.render(scene, cam);
  }
  loop();

  return {
    bang: veBang,
    noi(on) { dangNoi = on; if (coThe() && typeof setBieuCam === "function") setBieuCam(co, on ? "speaking" : "happy", on ? 0 : 2); },
    vui() { if (co) { vt = VO_DAI; voDaKeu = 0; } if (coThe() && typeof setBieuCam === "function") setBieuCam(co, "laugh", 1.4); },
    buon() { if (coThe() && typeof setBieuCam === "function") setBieuCam(co, "worried", 1.2); },
  };
})();
