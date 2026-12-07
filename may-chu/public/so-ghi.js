"use strict";
// Sổ ghi chung, phía trình duyệt (2026-11-15). Một tệp dùng cho MỌI lớp: thêm vào trang lớp một dòng
//   <script src="so-ghi.js" data-lop="nga"></script>
// data-lop: anh | duc | nga | trung | phat-am | noi-tam | suc-khoe | khac (khớp danh sách ở src/su-kien.js).
// Tự làm: ghi "vao_lop" khi mở trang, "nhip" mỗi 30 giây khi trang đang hiện VÀ người học vừa có thao tác (đo thời lượng thật, không đo tab bỏ quên),
// "roi_lop" khi đóng trang. Trang gọi thêm khi cần:
//   SoGhi.xong("bai-3", 80)   hoàn thành bài (điểm 0-100 là tùy chọn)
//   SoGhi.tuongTac("bai-3")   một thao tác đáng kể (nghe, nói, làm bài tập...)
// Chỉ ghi cho người đã đăng nhập. Chưa đăng nhập thì máy chủ báo dang_nhap:false và tệp này im lặng, không làm gì thêm, không báo lỗi.
// Mọi lỗi mạng đều bị nuốt: ghi sổ không bao giờ được làm hỏng bài học.
(function () {
  const me = document.currentScript;
  const LOP = (me && me.dataset && me.dataset.lop) || "khac";
  const URL_API = "/api/su-kien";
  const NHIP_MS = 30000, YEN_MS = 90000;   // quá YEN_MS không thao tác thì ngừng đếm giờ
  let bat = true, thaoTacCuoi = Date.now(), bai = "", nhipCuoi = Date.now();

  function ma() {
    try { if (crypto.randomUUID) return crypto.randomUUID().replace(/-/g, "").slice(0, 24); } catch (e) { /* dùng phương án dưới */ }
    return Math.random().toString(36).slice(2) + Date.now().toString(36);
  }
  function gui(ds, khiDong) {
    if (!bat || !ds.length) return;
    try {
      fetch(URL_API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ds }), keepalive: !!khiDong })
        .then((r) => r.json()).then((j) => { if (j && j.dang_nhap === false) bat = false; if (j && j.loi === "chua_bat") bat = false; }).catch(() => {});
    } catch (e) { /* nuốt lỗi */ }
  }
  const sk = (loai, ex) => Object.assign({ loai, lop: LOP, idem: ma(), bai }, ex || {});

  ["pointerdown", "keydown", "touchstart", "scroll", "click"].forEach((k) => addEventListener(k, () => { thaoTacCuoi = Date.now(); }, { passive: true, capture: true }));

  function nhip() {
    const now = Date.now();
    const giay = Math.min(60, Math.round((now - nhipCuoi) / 1000));
    nhipCuoi = now;
    if (document.visibilityState !== "visible" || now - thaoTacCuoi > YEN_MS || giay <= 0) return;
    gui([sk("nhip", { giay })]);
  }

  gui([sk("vao_lop")]);
  setInterval(nhip, NHIP_MS);
  addEventListener("pagehide", () => { nhip(); gui([sk("roi_lop")], true); });

  window.SoGhi = {
    lop: LOP,
    batDau(tenBai) { bai = String(tenBai || "").slice(0, 40); },
    xong(tenBai, diem) {
      const e = sk("hoan_thanh_bai", { bai: String(tenBai).slice(0, 40) });
      if (diem != null && isFinite(diem)) e.diem = Math.max(0, Math.min(100, Math.round(diem)));
      gui([e]);
    },
    tuongTac(tenBai) { gui([sk("tuong_tac", tenBai ? { bai: String(tenBai).slice(0, 40) } : {})]); },
    // Cho lớp cá nhân hóa và màn "dữ liệu của tôi": trả bản tóm tắt của chính người học, hoặc null nếu chưa đăng nhập.
    xem() { return fetch(URL_API).then((r) => r.json()).then((j) => (j && j.dang_nhap ? j.tom_tat : null)).catch(() => null); }
  };
})();
