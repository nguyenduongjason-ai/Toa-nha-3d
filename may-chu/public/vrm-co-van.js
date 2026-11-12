"use strict";
// ===== Cố vấn bằng mô hình VRM (nhân vật làm trong VRoid Studio) =====
// Cách dùng: bỏ file .vrm vào public/vrm/ rồi ghi tên vào public/vrm/manifest.js (xem vrm/HUONG-DAN.md).
// Không có file thì không làm gì: cố vấn vẫn là nhân vật khối như cũ. Thử nhanh một file cho mọi tầng: thêm ?vrm=vrm/ten-file.vrm vào địa chỉ.
// Cần three.min.js và vrm-bundle.js (GLTFLoader + three-vrm đóng gói sẵn). Chỉ dùng mô hình do bạn tự làm hoặc có giấy phép cho phép.
(function () {
  const Q = new URLSearchParams(location.search);
  const bufCache = new Map();
  function urlFor(type) {
    const o = Q.get("vrm"); if (o) return o;
    const m = window.VRM_CO_VAN || {}; return m[type] || m.mac_dinh || null;
  }
  async function nap(url) {
    if (bufCache.has(url)) return bufCache.get(url);
    const r = await fetch(url); if (!r.ok) throw new Error("không tải được " + url + " (" + r.status + ")");
    const b = await r.arrayBuffer(); bufCache.set(url, b); return b;
  }
  function doc(buf) {
    return new Promise((res, rej) => {
      const K = window.VRMKit; if (!K) { rej(new Error("thiếu thư viện VRM")); return; }
      const ld = new K.GLTFLoader(); ld.register(p => new K.VRMLoaderPlugin(p));
      ld.parse(buf.slice(0), "", g => {
        const v = g.userData.vrm; if (!v) { rej(new Error("file không phải mô hình VRM")); return; }
        try { K.VRMUtils.removeUnnecessaryVertices(g.scene); } catch (e) {}
        try { K.VRMUtils.rotateVRM0(v); } catch (e) {}
        v.scene.traverse(o => { o.frustumCulled = false; if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
        res(v);
      }, err => rej(err instanceof Error ? err : new Error("không đọc được file VRM")));
    });
  }
  // gắn mô hình VRM lên nhân vật khối đang đứng làm cố vấn: giấu phần khối, giữ nguyên các khớp giả để điều khiển
  function gan(npc, v) {
    const T = THREE, u = npc.userData, wrap = new T.Group();
    wrap.add(v.scene); npc.add(wrap);
    npc.updateMatrixWorld(true);
    const hp = new T.Vector3(); v.humanoid.getNormalizedBoneNode("hips").getWorldPosition(hp);
    const hy = wrap.worldToLocal(hp).y; if (hy > 0.2) v.scene.scale.setScalar(0.9 / hy);   // hông cao 0,9 như nhân vật khối
    npc.children.forEach(c => { if (c !== wrap) c.visible = false; });
    u.vrm = v; u.vrmWrap = wrap; u.vrmT = 0;
  }
  window.VrmCoVan = {
    gan: async function (npc, type) {
      const url = urlFor(type); if (!url) return false;
      try {
        const v = await doc(await nap(url));
        if (!npc.parent) return false;               // đã sang tầng khác trong lúc đang tải
        gan(npc, v); return true;
      } catch (e) { console.warn("VRM cố vấn:", e.message); return false; }
    }
  };
  // gọi mỗi khung hình (từ TT.npcAnim): đặt tư thế và nét mặt cho mô hình VRM theo các khớp giả và biểu cảm đang có
  window.animVrm = function (g) {
    const u = g.userData, v = u && u.vrm; if (!v) return;
    const now = performance.now() / 1000, dt = Math.min(0.1, u.vrmT ? now - u.vrmT : 0.016); u.vrmT = now;
    const b = n => v.humanoid.getNormalizedBoneNode(n);
    const lu = b("leftUpperLeg"), ru = b("rightUpperLeg"), la = b("leftUpperArm"), ra = b("rightUpperArm"), lf = b("leftLowerArm"), rf = b("rightLowerArm");
    if (lu) lu.rotation.x = u.legL.rotation.x; if (ru) ru.rotation.x = u.legR.rotation.x;
    const al = u.armL.rotation.x, ar = u.armR.rotation.x;
    if (la) { la.rotation.z = -1.28; la.rotation.x = al; } if (ra) { ra.rotation.z = 1.28; ra.rotation.x = ar; }
    if (lf) lf.rotation.x = Math.min(0, al) * 0.45; if (rf) rf.rotation.x = Math.min(0, ar) * 0.45;
    u.vrmWrap.position.y = u.body.position.y;
    const em = v.expressionManager, c = u.emo && u.emo.cur;
    if (em && c) {
      const nm = u.emo.name; let open = (typeof BIEUCAM !== "undefined" && BIEUCAM[nm]) ? BIEUCAM[nm].open : 0;
      if (nm === "speaking") open = 0.2 + 0.3 * Math.abs(Math.sin(now * 11)); else if (nm === "laugh") open = 0.3 + 0.25 * Math.abs(Math.sin(now * 14));
      const set = (n, x) => { try { em.setValue(n, Math.max(0, Math.min(1, x))); } catch (e) {} };
      set("happy", Math.max(0, c.smile) * 0.85); set("sad", (c.smile < 0 && c.brow > 0) ? -c.smile * 0.9 : 0); set("angry", c.brow < 0 ? -c.brow * 0.8 : 0);
      set("aa", open * 0.8); set("blink", Math.max(u.blinkUntil > now ? 1 : 0, (1 - c.eye) * 0.6));
    }
    v.update(dt);
  };
})();
