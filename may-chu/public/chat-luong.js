"use strict";
// ===== Mức chất lượng hình ảnh của tòa nhà: nhẹ / vừa / đẹp (2026-11-13) =====
// Nạp TRƯỚC canh.js (canh.js hỏi CL.p() để tạo màn vẽ), index.html gọi CL.ha() khi máy giật.
//   nhẹ : độ phân giải thấp, không đổ bóng, không hậu kỳ, vẽ 30 khung/giây (máy yếu, tiết kiệm pin)
//   vừa : độ phân giải vừa, bóng gọn, không hậu kỳ (điện thoại thường)
//   đẹp : như bản cũ (máy tính)
// Người dùng chọn tay (khung "Chất lượng hình" trong hồ sơ) thì giữ nguyên, không tự đổi.
// Chọn tự động: đoán theo máy; nếu chạy giật thì tự hạ một bậc và nhớ cho lần sau. Địa chỉ thử: ?q=low (ép nhẹ).
(function () {
  const Q = new URLSearchParams(location.search);
  const TOUCH = !!(window.matchMedia && matchMedia("(pointer:coarse)").matches);
  const nav = navigator, conn = nav.connection || {};
  const THU_TU = ["nhe", "vua", "dep"];
  const dpr = () => window.devicePixelRatio || 1;
  const P = {
    nhe: { muc: "nhe", pr: 0.85, bong: false, bongCo: 1024, khuu: false, post: false, khung: 33 },
    vua: { muc: "vua", pr: TOUCH ? 1.25 : 1.5, bong: true, bongCo: 1024, khuu: false, post: false, khung: 0 },
    dep: { muc: "dep", pr: 2, bong: true, bongCo: 2048, khuu: true, post: true, khung: 0 }
  };
  const doc = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const ghi = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } };
  const yeu = (nav.deviceMemory && nav.deviceMemory <= 2) || (TOUCH && nav.hardwareConcurrency && nav.hardwareConcurrency <= 4) || conn.saveData === true;
  const doan = () => (yeu ? "nhe" : TOUCH ? "vua" : "dep");
  const thap = (a, b) => (THU_TU.indexOf(a) <= THU_TU.indexOf(b) ? a : b);

  const tay = doc("toanha_cl");
  let tuDong = !(tay && P[tay]);
  const nho = doc("toanha_cl_auto");
  let muc = Q.get("q") === "low" ? "nhe" : !tuDong ? tay : (nho && P[nho] ? thap(doan(), nho) : doan());

  function ap() {
    const p = P[muc];
    if (typeof renderer === "undefined") return;
    renderer.setPixelRatio(Math.min(dpr(), p.pr));
    if (typeof sun !== "undefined") {
      sun.castShadow = p.bong;
      if (p.bong && sun.shadow.mapSize.x !== p.bongCo) {
        sun.shadow.mapSize.set(p.bongCo, p.bongCo);
        if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
      }
    }
    if (window.HauKy) { if (!p.post) HauKy.on = false; else if (HauKy.comp) HauKy.on = true; }
    if (typeof resize === "function") resize();
  }

  window.CL = {
    muc: () => muc,
    p: () => P[muc],
    khung: () => P[muc].khung,            // mili giây tối thiểu giữa hai lần vẽ (0 = vẽ hết cỡ)
    tuDong: () => tuDong,
    // chọn tay (luu = true: nhớ cho lần sau)
    dat(m, luu) { if (!P[m]) return; muc = m; if (luu) { tuDong = false; ghi("toanha_cl", m); } ap(); },
    // quay về tự động
    tuDongBat() { tuDong = true; ghi("toanha_cl", null); ghi("toanha_cl_auto", null); muc = Q.get("q") === "low" ? "nhe" : doan(); ap(); },
    // máy giật: hạ một bậc, nhớ cho lần sau. Trả về true nếu đã hạ.
    ha() {
      const i = THU_TU.indexOf(muc); if (i <= 0) return false;
      muc = THU_TU[i - 1]; ghi("toanha_cl_auto", muc); ap();
      if (window.toast) window.toast("Máy hơi chậm nên mình giảm chất lượng hình để chạy mượt hơn. Bạn có thể đổi trong mục hồ sơ.");
      return true;
    }
  };
})();
