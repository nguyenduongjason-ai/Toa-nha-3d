"use strict";
// ===== Nhận diện máy người xem → chọn mức hình: "nhe" | "vua" | "dep" =====
// Đồ họa vẽ trên máy người xem, nên máy yếu phải nhận bản nhẹ (ít cây, không bóng, không tải mô hình Blender),
// máy mạnh nhận bản đẹp. Nạp NGAY SAU three.min.js, trước mọi kdt-*.js. Kết quả: window.KDT_MAY.
// Thứ tự ưu tiên: 1) địa chỉ ?q=nhe|vua|dep (q=low = nhe)  2) người xem tự chọn trong ⚙ Tùy chỉnh (localStorage kdt_muc)
//                 3) lần trước máy bị chậm (kdt_muc_hoc, nhớ 14 ngày)  4) tự đoán theo card đồ họa, RAM, số nhân, mạng.
// Mạng chậm / bật tiết kiệm dữ liệu: không tải mô hình nặng (taiNang = false) dù mức hình là gì.
(function () {
  const MUC = ["nhe", "vua", "dep"], TEN = { nhe: "Nhẹ", vua: "Vừa", dep: "Đẹp" };
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} } };
  const Q = new URLSearchParams(location.search);
  const TOUCH = !!(window.matchMedia && matchMedia("(pointer:coarse)").matches);
  const nhan = navigator.hardwareConcurrency || 4, ram = navigator.deviceMemory || 0;   // deviceMemory: Chrome/Android mới có
  const net = navigator.connection || {};
  const mangCham = !!net.saveData || /(^|-)2g|3g/.test(net.effectiveType || "");

  function gpuTen() {
    try {
      const c = document.createElement("canvas"), gl = c.getContext("webgl2") || c.getContext("webgl");
      if (!gl) return "";
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      const s = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
      const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext();
      return String(s || "");
    } catch (e) { return ""; }
  }

  function doan(gpu) {
    const ly = [];
    let muc = TOUCH ? "vua" : "dep";
    const ha = (m, l) => { if (MUC.indexOf(m) < MUC.indexOf(muc)) { muc = m; } ly.push(l); };
    if (/swiftshader|llvmpipe|softpipe|microsoft basic|software/i.test(gpu)) ha("nhe", "không có card đồ họa (vẽ bằng CPU)");
    else if (/mali-(4|t\d)|adreno[^0-9]*[2-5]\d\d\b|powervr|sgx|videocore/i.test(gpu)) ha("nhe", "card đồ họa điện thoại đời cũ");
    else if (/intel/i.test(gpu) && !/arc/i.test(gpu)) ha("vua", "card đồ họa tích hợp Intel");
    if (ram && ram <= 2) ha("nhe", "RAM " + ram + " GB");
    else if (ram && ram <= 4) ha("vua", "RAM " + ram + " GB");
    if (nhan <= 2) ha("nhe", nhan + " nhân CPU");
    else if (TOUCH && nhan <= 4) ha("nhe", "điện thoại " + nhan + " nhân");
    if (TOUCH) ly.push("màn hình cảm ứng");
    return { muc: muc, ly: ly };
  }

  const qmap = { low: "nhe", nhe: "nhe", mid: "vua", vua: "vua", high: "dep", dep: "dep" };
  const gpu = gpuTen(), d = doan(gpu);
  let muc = d.muc, nguon = "tự đoán";
  let hoc = null;
  try { hoc = JSON.parse(store.get("kdt_muc_hoc") || "null"); } catch (e) {}
  if (hoc && (!hoc.t || Date.now() - hoc.t > 14 * 864e5 || MUC.indexOf(hoc.muc) < 0)) { store.set("kdt_muc_hoc", null); hoc = null; }
  if (hoc && MUC.indexOf(hoc.muc) < MUC.indexOf(muc)) { muc = hoc.muc; nguon = "lần trước máy chậm"; }
  const chon = store.get("kdt_muc");
  if (MUC.indexOf(chon) >= 0) { muc = chon; nguon = "người xem chọn"; }
  if (qmap[Q.get("q")]) { muc = qmap[Q.get("q")]; nguon = "địa chỉ ?q="; }

  const M = window.KDT_MAY = {
    muc: muc, ten: TEN[muc], nguon: nguon, tuDong: nguon === "tự đoán" || nguon === "lần trước máy chậm",
    doan: d.muc, lyDo: d.ly, gpu: gpu, nhan: nhan, ram: ram, touch: TOUCH, mangCham: mangCham,
    taiNang: muc !== "nhe" && !mangCham,                          // có tải mô hình Blender (.glb) không
    // thông số dùng chung cho các file khác
    pr: muc === "nhe" ? 1 : Math.min(window.devicePixelRatio || 1, muc === "vua" ? (TOUCH ? 1.75 : 1.5) : 2),
    bong: muc !== "nhe", bongCo: muc === "dep" ? 2048 : 1024, bongMem: muc === "dep",
    khuu: muc !== "nhe",                                             // khử răng cưa
    it: muc !== "dep",                                               // ít cây/bóng cây như điện thoại
    TEN: TEN, MUC: MUC,
    // người xem tự chọn: "tu-dong" | "nhe" | "vua" | "dep"; trả về true nếu cần tải lại trang
    chon(m) { store.set("kdt_muc", MUC.indexOf(m) >= 0 ? m : null); if (m === "tu-dong") store.set("kdt_muc_hoc", null); return true; },
    dangChon() { const c = store.get("kdt_muc"); return MUC.indexOf(c) >= 0 ? c : "tu-dong"; },
    // máy chạy chậm dù đã giảm hết: lần sau mở thẳng mức thấp hơn (chỉ khi đang tự động)
    ghiCham() {
      if (!M.tuDong) return;
      const i = MUC.indexOf(M.muc); if (i <= 0) return;
      store.set("kdt_muc_hoc", JSON.stringify({ muc: MUC[i - 1], t: Date.now() }));
    }
  };
})();
