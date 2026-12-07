"use strict";
// Nhúng lớp học vào tòa nhà: mở một trang học (noi-tam.html, tieng-anh-nguoi-lon.html, suc-khoe.html…) trong khung phủ cả màn hình,
// người học vẫn đứng nguyên trong cảnh 3D, bấm ✕ là quay lại đúng chỗ. Dùng chung cho index.html và khu-do-thi.html.
//   LopNhung.mo(url, ten)           mở thẳng một lớp
//   LopNhung.chonLop(ten, dsLop)    hiện bảng chọn lớp trước (dsLop: [{ten, mo_ta, url, icon}])
//   LopNhung.dangMo()               true khi khung đang mở
// Ở tòa nhà chính (có biến player): tầng nào có trong TANG thì hiện nút học ở góc phải (thay nút video của hoc-video.js).
(function () {
  const LOP = {
    noiTam: { icon: "🕯", ten: "Thấu hiểu nội tâm · 7 chặng", mo_ta: "Phòng tĩnh tâm: làm trước, hiểu sau. Bản nháp chờ thầy Toàn duyệt.", url: "noi-tam.html" },
    tiengAnh: { icon: "🗣", ten: "Tiếng Anh giao tiếp cho người đi làm", mo_ta: "24 bài (A1 đến B1), cô giáo dạy trực tiếp, bấm câu để nghe. Bản nháp.", url: "tieng-anh-nguoi-lon.html" },
    tiengNga: { icon: "🇷🇺", ten: "Tiếng Nga từ số 0 đến B2", mo_ta: "Bảng chữ cái bấm nghe + 48 bài (A1 đến B2), cô giáo dạy trực tiếp. Bản nháp.", url: "tieng-nga.html" },
    tiengTrung: { icon: "🇨🇳", ten: "Tiếng Trung qua truyện", mo_ta: "29 truyện ngắn, người Trung đọc thật, chữ Hán kèm nghĩa tiếng Anh. Bản nháp.", url: "tieng-trung.html" },
    tiengAnhBe: { icon: "🧒", ten: "Tiếng Anh cho bé", mo_ta: "Học từ, nghe và chạm, nói theo, góc truyện song ngữ.", url: "tieng-anh.html" },
    phatAm: { icon: "🔤", ten: "Lớp phát âm: cơ bản + IPA giọng Mỹ", mo_ta: "24 bài, từ ví dụ do người thật đọc, có bài nghe chọn đúng. Bản nháp.", url: "phat-am.html" },
    hocSucKhoe: { icon: "🥗", ten: "Dinh dưỡng học · các buổi của thầy Vũ", mo_ta: "Lớp chính về sức khỏe (Mentor dinh dưỡng K03): ý chính từng buổi, lưu ý thận trọng, gợi ý thực hành. Không thay thế bác sĩ. Bản nháp.", url: "hoc-suc-khoe.html" },
    tongHopSucKhoe: { icon: "📚", ten: "Bổ sung: đối chiếu nhiều nguồn · 12 bài", mo_ta: "Gom thầy Vũ, bác sĩ Phúc, thầy Thắng và Đông y, có đối chiếu y học hiện đại. Bản nháp.", url: "hoc-suc-khoe.html?khoa=tong-hop" },
    hocAI: { icon: "🤖", ten: "AI cho người đi làm và chủ doanh nghiệp · 8 bài", mo_ta: "Tư duy làm việc với AI, viết câu lệnh, project, skill, nối thư/lịch an toàn, tự động hóa, kiểm chứng và dự án thí điểm. Bản nháp.", url: "hoc-ai.html" },
    // 5 lớp mới 2026-11-20, cùng một trang hoc-khoa.html (dữ liệu hoc-khoa/<mã>.json, dựng bằng tools/xay-hoc-khoa.py)
    teamworkAI: { icon: "👥", ten: "Dùng AI làm việc nhóm · Teamwork với AI", mo_ta: "6 buổi: từ hỏi AI đến làm cùng AI, skill, nhiều AI cùng làm, kho kiến thức, bộ chuẩn, chọn việc đáng làm. Bản nháp.", url: "hoc-khoa.html?khoa=teamwork-ai" },
    vibeCoding: { icon: "💻", ten: "Làm web và app bằng AI (vibe coding)", mo_ta: "8 bài: kế hoạch trước code sau, giao diện, năm bức tường vô hình, Git, kiểm thử, đưa lên mạng, bảo mật. Bản nháp.", url: "hoc-khoa.html?khoa=vibe-coding" },
    duAnSach: { icon: "📖", ten: "Khởi tạo dự án · Phước trước, tiền sau", mo_ta: "26 chương từ buổi giảng Khởi tạo dự án: tiền, phước, con người, cách làm, nhân rộng. Bản nháp.", url: "hoc-khoa.html?khoa=du-an-sach" },
    dongY: { icon: "🏮", ten: "Đông y nhập môn và Nội Kinh", mo_ta: "Ngôn ngữ Đông y, Hoàng Đế Nội Kinh gom 14 chủ đề, kinh điển mở rộng. Có đối chiếu y học hiện đại. Không thay bác sĩ.", url: "hoc-khoa.html?khoa=dong-y" },
    dinhDuongGoc: { icon: "🥣", ten: "Dinh dưỡng từ gốc · thầy Ngọc Thắng · 45 buổi", mo_ta: "Lục vị, trẻ em, xương khớp, mật và đờm, năng lượng, bốn mùa; có phần đính chính. Không thay bác sĩ. Bản nháp.", url: "hoc-khoa.html?khoa=dinh-duong" },
    sucKhoe: { icon: "🌿", ten: "Phòng sức khỏe", mo_ta: "10 hoạt động tương tác: tự chấm, uống nước, tập thở, đĩa ăn, đố vui. Không thay thế bác sĩ.", url: "suc-khoe.html" },
    // Phòng họp kiểu Zoom chạy riêng trên máy Xeon (LiveKit); nhúng vào khung, cần mã vào phòng
    // Bảng tin trao đổi: cần / có / tặng / đổi / tìm người. Chỉ kết nối, không giữ tiền (src/bang-tin.js)
    bangTin: { icon: "📌", ten: "Phòng kết nối", mo_ta: "Nhờ giúp, góp sức, tặng nhau, đổi đồ, tìm người cùng làm. Chỉ kết nối, không giữ tiền.", url: "bang-tin.html" },
    phongHop: { icon: "📹", ten: "Phòng họp trực tuyến", mo_ta: "Họp hình + tiếng, chia sẻ màn hình, nền ảo. Cần mã vào phòng.", url: "https://toanha3d.duckdns.org/hop/" }
  };
  // tầng của Tòa nhà tri thức -> lớp mở bằng nút ở góc phải
  // Tầng có nhiều lớp thì dùng "chon" (hiện bảng chọn lớp) thay vì "lop".
  const TANG = {
    1: { nut: "📌 Phòng kết nối", lop: LOP.bangTin },
    3: { nut: "🥗 Học sức khỏe", ten: "Tầng 3 · Sức khỏe", chon: [LOP.hocSucKhoe, LOP.sucKhoe, LOP.tongHopSucKhoe, LOP.dongY, LOP.dinhDuongGoc] },
    6: { nut: "🤖 Học AI và dự án", ten: "Tầng 6 · AI, làm app, khởi tạo dự án", chon: [LOP.hocAI, LOP.teamworkAI, LOP.vibeCoding, LOP.duAnSach] },
    7: { nut: "🕯 Bắt đầu học · Nội tâm", lop: LOP.noiTam },
    8: { nut: "🇬🇧 Học tiếng Anh", ten: "Tầng 8 · Tiếng Anh", chon: [LOP.tiengAnh, LOP.phatAm, LOP.tiengAnhBe] },
    9: { nut: "🇨🇳 Học tiếng Trung", ten: "Tầng 9 · Tiếng Trung", lop: LOP.tiengTrung },
    10: { nut: "🇷🇺 Học tiếng Nga", ten: "Tầng 10 · Tiếng Nga", lop: LOP.tiengNga }
  };

  const css = document.createElement("style");
  css.textContent =
    "#lnh{position:fixed;inset:0;z-index:60;display:none;flex-direction:column;background:#1b1610}" +
    "#lnh .lbar{display:flex;align-items:center;gap:10px;padding:6px 10px;padding-top:max(6px,env(safe-area-inset-top));background:#2a3f5c;color:#fff;font-family:'Times New Roman',Times,serif}" +
    "#lnh .lbar b{flex:1;font-size:17px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    "#lnh .lbar button{min-height:40px;padding:4px 14px;font-size:16px;border:0;border-radius:20px;background:#ffd36b;color:#2b1d08;font-weight:bold;cursor:pointer;font-family:inherit}" +
    "#lnh iframe{flex:1;width:100%;border:0;background:#fff}" +
    "#lnh .chon{flex:1;overflow:auto;padding:16px;background:#f6f1e7;font-family:'Times New Roman',Times,serif;color:#2a2118}" +
    "#lnh .chon h2{margin:4px 0 12px;font-size:22px}" +
    "#lnh .chon button{display:flex;gap:12px;align-items:center;width:100%;max-width:640px;text-align:left;margin:0 0 10px;padding:12px 14px;border:1px solid #e2d6c0;border-radius:12px;background:#fffdf8;cursor:pointer;font-family:inherit;font-size:18px;color:inherit;min-height:60px}" +
    "#lnh .chon button i{font-style:normal;font-size:30px}#lnh .chon small{display:block;font-size:15px;color:#6d5f4f}" +
    "#lnhNut{position:fixed;right:12px;top:118px;z-index:5;display:none;padding:10px 16px;font-size:16px;min-height:44px;border-radius:10px;border:1px solid #6a5a9a;background:#ece6fb;color:#2b2050;font-weight:bold;font-family:'Times New Roman',Times,serif;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.25)}";
  document.head.appendChild(css);

  const ov = document.createElement("div");
  ov.id = "lnh";
  ov.innerHTML = '<div class="lbar"><b id="lnhT"></b><button id="lnhX">✕ Đóng, về tòa nhà</button></div><div id="lnhB" style="flex:1;display:flex;min-height:0"></div>';
  document.body.appendChild(ov);
  const body = ov.querySelector("#lnhB");
  // phím bấm trong khung không làm nhân vật đi bộ
  ["keydown", "keyup"].forEach((k) => ov.addEventListener(k, (e) => { if (e.key === "Escape") dong(); e.stopPropagation(); }));

  // Lớp mở = cảnh 3D phía sau ngủ (không vẽ, không chạy vòng lặp), gọi thoại tắt. Chỉ ảnh hưởng máy của người đang học.
  let dangHoc = false;
  function baoMo() {
    if (dangHoc) return;
    dangHoc = true;
    try { window.Giong && Giong.hoc && Giong.hoc(true); } catch (e) { /* bỏ qua */ }
    try { window.dispatchEvent(new Event("lop-mo")); } catch (e) { /* bỏ qua */ }
  }
  function baoDong() {
    if (!dangHoc) return;
    dangHoc = false;
    try { window.Giong && Giong.hoc && Giong.hoc(false); } catch (e) { /* bỏ qua */ }
    try { window.dispatchEvent(new Event("lop-dong")); } catch (e) { /* bỏ qua */ }
  }
  function voiNhung(url) { return url + (url.indexOf("?") >= 0 ? "&" : "?") + "nhung=1"; }
  function mo(url, ten) {
    body.innerHTML = "";
    const f = document.createElement("iframe");
    f.src = voiNhung(url); f.title = ten || ""; f.allow = "autoplay; microphone; camera; display-capture; fullscreen";
    f.onload = () => {   // cùng nguồn: ẩn link "← Tòa nhà" của trang con, vì đã có nút Đóng ở trên
      try { f.contentDocument.querySelectorAll('a[href="index.html"]').forEach((a) => { a.style.display = "none"; }); } catch (e) { /* khác nguồn: bỏ qua */ }
    };
    body.appendChild(f);
    ov.querySelector("#lnhT").textContent = ten || "Lớp học";
    ov.style.display = "flex";
    baoMo();
    try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) { /* không khóa chuột */ }
    try { f.focus(); } catch (e) { /* bỏ qua */ }
  }
  function chonLop(ten, ds) {
    body.innerHTML = '<div class="chon"><h2>' + ten + "</h2></div>";
    const c = body.firstChild;
    ds.forEach((l) => {
      const b = document.createElement("button");
      b.innerHTML = "<i>" + l.icon + "</i><span>" + l.ten + "<small>" + l.mo_ta + "</small></span>";
      b.onclick = () => (l.chay ? (dong(), l.chay()) : mo(l.url, l.ten));
      c.appendChild(b);
    });
    ov.querySelector("#lnhT").textContent = ten;
    ov.style.display = "flex";
    baoMo();
    try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) { /* bỏ qua */ }
  }
  function dong() {
    const f = body.querySelector("iframe");
    if (f) { try { f.contentWindow.speechSynthesis && f.contentWindow.speechSynthesis.cancel(); } catch (e) { /* bỏ qua */ } }
    body.innerHTML = ""; ov.style.display = "none";
    baoDong();
    if (window.LopNhung.khiDong) window.LopNhung.khiDong();
  }
  ov.querySelector("#lnhX").onclick = dong;
  const dangMo = () => ov.style.display === "flex";
  window.LopNhung = { mo: mo, chonLop: chonLop, dong: dong, dangMo: dangMo, LOP: LOP, TANG: TANG, khiDong: null };

  // ---------- Tòa nhà tri thức (index.html): nút học theo tầng ----------
  if (typeof player === "undefined" && !document.getElementById("cityNav")) return;
  const nut = document.createElement("button");
  nut.id = "lnhNut"; document.body.appendChild(nut);
  nut.onclick = () => { const t = TANG[tangNay()]; if (!t) return; if (t.chon) chonLop(t.ten, t.chon); else mo(t.lop.url, t.lop.ten); };
  function tangNay() { return (typeof player !== "undefined" && player ? player.floor : -1) + 1; }
  // ---------- Nút "Học tiếp": đọc sổ ghi chung (/api/su-kien), đưa người học về đúng lớp họ học gần nhất ----------
  // Chỉ hiện khi đã đăng nhập hệ điểm VÀ sổ có lớp gần nhất. Không đăng nhập / lỗi mạng thì im lặng. Trang lớp tự nhớ bài đang dở (td.gan), nên chỉ cần mở lớp.
  const LOP_THEO_MA = { anh: "tiengAnh", nga: "tiengNga", "phat-am": "phatAm", trung: "tiengTrung", "noi-tam": "noiTam", "suc-khoe": "hocSucKhoe" };
  const tiep = document.createElement("button");
  tiep.id = "lnhTiep"; document.body.appendChild(tiep);
  tiep.style.cssText = "position:fixed;right:12px;top:170px;z-index:5;display:none;padding:10px 16px;font-size:16px;min-height:44px;max-width:min(78vw,340px);border-radius:10px;border:1px solid #2f7a4a;background:#e6f6ea;color:#12331d;font-weight:bold;font-family:'Times New Roman',Times,serif;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.25);text-align:left";
  let lopTiep = null;
  function nhanBai(b) { return b ? " · " + b.replace(/^bai-/, "Bài ").replace(/^buoi-/, "Buổi ").replace(/^doichieu-/, "Bài ").replace(/^(co_ban|ipa)-/, (m, k) => (k === "ipa" ? "IPA " : "Cơ bản ") ) : ""; }
  function napHocTiep() {
    fetch("/api/su-kien").then((r) => r.json()).then((j) => {
      const h = j && j.dang_nhap && j.tom_tat && j.tom_tat.hoc_tiep;
      const l = h && LOP[LOP_THEO_MA[h.lop]];
      lopTiep = l ? l : null;
      if (l) tiep.textContent = "▶ Học tiếp: " + l.ten.split(" · ")[0].replace(/ cho .*$/, "") + nhanBai(h.bai);
    }).catch(() => { lopTiep = null; });
  }
  tiep.onclick = () => { if (lopTiep) mo(lopTiep.url, lopTiep.ten); };
  napHocTiep();
  window.addEventListener("lop-dong", () => setTimeout(napHocTiep, 1500));   // học xong một lớp thì cập nhật gợi ý
  setInterval(() => {
    const t = TANG[tangNay()];
    if (t) nut.textContent = t.nut;
    nut.style.display = t && !dangMo() ? "block" : "none";
    tiep.style.display = lopTiep && !dangMo() ? "block" : "none";
  }, 400);
})();
