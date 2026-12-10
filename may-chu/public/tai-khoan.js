// Tài khoản tòa nhà phía trình duyệt (2026-11-20): hộp đăng nhập / tạo tài khoản / quên mật khẩu / cài đặt, dùng chung mọi trang.
// Gắn: <script src="tai-khoan.js"></script>. Máy chủ: src/tai-khoan.js (đường /api/tk/*). Máy chủ chưa bật thì TK.bat = false và mọi thứ im lặng.
//   TK.tai()              → hỏi máy chủ "tôi là ai" (trả thông tin tài khoản hoặc null)
//   TK.mo("vao"|"tao"|"caidat")  → mở hộp
//   TK.khiDoi(fn)         → gọi fn(tk, lyDo) mỗi khi đăng nhập / đăng xuất (tk = null khi là khách; lyDo = "vao" khi vừa đăng nhập ở hộp, "ra" khi chủ động đăng xuất/xóa)
//   TK.cauHinh({ layBanLuu, layTen })  → trang cho biết tiến độ hiện tại, để mang theo khi tạo tài khoản
//   TK.henLuu(banLuu, ten) → lưu tiến độ lên máy chủ (gom lại, gửi sau vài giây)
//   TK.hop(may, chu)      → gộp tiến độ trên máy với tiến độ của tài khoản
// Không dùng localStorage cho mật khẩu hay phiên: phiên là cookie HttpOnly do máy chủ đặt.
(function () {
  "use strict";
  const st = { bat: true, tk: null, nghe: [], hen: null, cho: null, cfg: {}, dlg: null };

  async function api(duong, body) {
    const r = await fetch("/api/tk/" + duong, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : { cache: "no-store" });
    if (r.status === 501) st.bat = false;
    let j = {};
    try { j = await r.json(); } catch (e) { /* để trống */ }
    return Object.assign({ status: r.status }, j);
  }
  function bao(lyDo) { st.nghe.forEach((f) => { try { f(st.tk, lyDo || ""); } catch (e) { console.error(e); } }); }
  function datTk(j) { st.tk = j && j.ok !== false ? { id: j.id, ten_dn: j.ten_dn, ten: j.ten, can_doi: !!j.can_doi, ban_luu: j.ban_luu || null, ban_luu_sua: j.ban_luu_sua || 0 } : null; }

  async function tai() {
    try { const j = await api("toi"); datTk(j.dang_nhap ? j : null); } catch (e) { /* mất mạng: coi như khách, không báo lỗi */ }
    bao();
    if (st.tk && st.tk.can_doi) mo("caidat");
    return st.tk;
  }

  function henLuu(banLuu, ten) {
    if (!st.tk) return;
    st.cho = { ban_luu: banLuu, ten: ten };
    clearTimeout(st.hen);
    st.hen = setTimeout(guiLuu, 4000);
  }
  async function guiLuu(keepalive) {
    const b = st.cho; st.cho = null; clearTimeout(st.hen);
    if (!b || !st.tk) return;
    try {
      const r = await fetch("/api/tk/luu", { method: "POST", keepalive: !!keepalive, headers: { "content-type": "application/json" }, body: JSON.stringify(b) });
      if (r.status === 401) { st.tk = null; bao(); }
      else if (!r.ok) st.cho = st.cho || b;   // mật khẩu tạm (403) hoặc máy chủ bận: giữ bản lưu, gửi lại sau
    } catch (e) { st.cho = st.cho || b; }   // mất mạng: giữ lại để lần sau gửi
  }
  addEventListener("pagehide", () => guiLuu(true));
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") guiLuu(true); });

  // Gộp: điểm kinh nghiệm lấy lớn hơn, tầng đã đến và bài đã học cộng hợp; phần hồ sơ (nhân vật, tên, tuổi...) lấy bản mới hơn,
  // trừ khi uuTienChu = true (vừa đăng nhập: hồ sơ của tài khoản thắng). Mã thầy cô luôn giữ của máy.
  function hop(may, chu, uuTienChu) {
    may = may || {}; chu = chu || {};
    const chuMoiHon = uuTienChu || (chu.sua || 0) > (may.sua || 0);
    const r = chuMoiHon ? Object.assign({}, may, chu) : Object.assign({}, chu, may);
    r.xp = Math.max(+may.xp || 0, +chu.xp || 0);
    for (const k of ["visited", "lessons"]) r[k] = Object.assign({}, chuMoiHon ? may[k] : chu[k], chuMoiHon ? chu[k] : may[k]);
    r.sua = Math.max(may.sua || 0, chu.sua || 0);
    if (may.maGv) r.maGv = may.maGv; else delete r.maGv;
    return r;
  }

  // ---------- hộp thoại ----------
  const CSS = ".tkN{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.5);display:none;align-items:center;justify-content:center;font-family:'Times New Roman',Times,serif}" +
    ".tkH{background:#fffaf0;color:#2b2112;border:1px solid #d8c9a6;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.35);padding:16px;width:min(360px,92vw);max-height:92vh;overflow:auto}" +
    ".tkH h3{margin:0 0 6px;font-size:20px}.tkH p{font-size:15px;margin:0 0 8px;line-height:1.35}.tkH label{display:block;font-size:15px;margin:8px 0 3px}" +
    ".tkH input{font:inherit;font-size:16px;width:100%;box-sizing:border-box;padding:8px;border:1px solid #c9b88f;border-radius:6px;background:#fff;color:#2b2112}" +
    ".tkH button{font:inherit;font-size:16px;min-height:44px;padding:8px 14px;border-radius:7px;border:1px solid #b58a2e;background:#d9a441;color:#2b2112;cursor:pointer;margin:10px 6px 0 0}" +
    ".tkH button.phu{background:#fff;border-color:#c9b88f}.tkH button.nguy{background:#fff;border-color:#b33;color:#a02020}" +
    ".tkH a{color:#8a5a12;cursor:pointer;text-decoration:underline}.tkL{color:#a02020;font-size:15px;min-height:18px;margin-top:6px}" +
    ".tkMa{font-size:26px;letter-spacing:2px;font-weight:bold;text-align:center;padding:10px;border:2px dashed #b58a2e;border-radius:8px;margin:8px 0;user-select:all}" +
    ".tkG{font-size:13px;color:#6b5a3a}";

  function el(tag, attrs, con) {
    const e = document.createElement(tag);
    for (const k in attrs || {}) { if (k === "text") e.textContent = attrs[k]; else if (k.startsWith("on")) e[k] = attrs[k]; else e.setAttribute(k, attrs[k]); }
    (con || []).forEach((c) => e.appendChild(typeof c === "string" ? document.createTextNode(c) : c));
    return e;
  }
  function o(id, nhan, kieu, tuDong, goiY) {
    return [el("label", { for: id, text: nhan }), el("input", { id: id, type: kieu || "text", autocomplete: tuDong || "off", autocapitalize: "none", spellcheck: "false" }), goiY ? el("div", { class: "tkG", text: goiY }) : null].filter(Boolean);
  }
  const $ = (id) => document.getElementById(id);
  const v = (id) => ($(id) ? $(id).value : "");

  function khung() {
    if (st.dlg) return st.dlg;
    document.head.appendChild(el("style", { text: CSS }));
    const n = el("div", { class: "tkN", role: "dialog", "aria-modal": "true" });
    const h = el("div", { class: "tkH" });
    n.appendChild(h);
    n.addEventListener("click", (e) => { if (e.target === n) dong(); });
    n.addEventListener("keydown", (e) => { if (e.key === "Escape") dong(); if (e.key === "Enter" && e.target.tagName === "INPUT") { const b = h.querySelector("button[data-chinh]"); if (b) b.click(); } });
    document.body.appendChild(n);
    st.dlg = { n, h };
    return st.dlg;
  }
  function dong() { if (st.dlg) { st.dlg.n.style.display = "none"; st.dlg.h.textContent = ""; } }
  function nut(chu, fn, lop, chinh) { const b = el("button", { type: "button", text: chu, class: lop || "" }); if (chinh) b.setAttribute("data-chinh", "1"); b.onclick = fn; return b; }
  function ve(tieuDe, phan) {
    const { n, h } = khung();
    h.textContent = "";
    h.appendChild(el("h3", { text: tieuDe }));
    phan.flat().forEach((p) => p && h.appendChild(p));
    h.appendChild(el("div", { class: "tkL", id: "tkLoi", "aria-live": "polite" }));
    n.style.display = "flex";
    const dau = h.querySelector("input"); if (dau) setTimeout(() => dau.focus(), 30);
  }
  const loi = (s) => { const e = $("tkLoi"); if (e) e.textContent = s || ""; };
  async function lam(nutBam, fn) {
    loi(""); const cu = nutBam.textContent; nutBam.disabled = true; nutBam.textContent = "Đang xử lý…";
    try { await fn(); } catch (e) { loi("Không nối được máy chủ. Kiểm tra mạng rồi thử lại."); }
    finally { nutBam.disabled = false; nutBam.textContent = cu; }
  }
  const banLuu = () => { try { return st.cfg.layBanLuu ? st.cfg.layBanLuu() : undefined; } catch (e) { return undefined; } };

  function moVao() {
    ve("Đăng nhập", [
      el("p", { text: "Đăng nhập để giữ nhân vật, điểm và bài đã học trên mọi máy." }),
      o("tkTen", "Tên đăng nhập", "text", "username"),
      o("tkMk", "Mật khẩu", "password", "current-password"),
      nut("Đăng nhập", function () { lam(this, async () => {
        const j = await api("dang-nhap", { ten_dn: v("tkTen"), mat_khau: v("tkMk") });
        if (!j.ok) return loi(j.loi || "Không đăng nhập được.");
        datTk(j); dong(); bao("vao"); if (st.tk.can_doi) moCaiDat("Bạn đang dùng mật khẩu tạm. Hãy đặt mật khẩu mới.");
      }); }, "", true),
      nut("Đóng", dong, "phu"),
      el("p", { style: "margin-top:12px" }, ["Chưa có tài khoản? ", el("a", { onclick: moTao, text: "Tạo tài khoản mới" })]),
      el("p", {}, [el("a", { onclick: moQuen, text: "Quên mật khẩu?" })]),
    ]);
  }

  function moTao() {
    ve("Tạo tài khoản", [
      el("p", { text: "Không cần email hay số điện thoại. Tòa nhà chỉ lưu tên và tiến độ học của bạn." }),
      o("tkTen", "Tên đăng nhập", "text", "username", "3–20 ký tự, chữ không dấu, số, dấu chấm. Ví dụ: lan.anh"),
      o("tkHien", "Tên hiển thị (người khác thấy)", "text", "nickname"),
      o("tkMk", "Mật khẩu", "password", "new-password", "Ít nhất 8 ký tự. Có thể là một câu dễ nhớ, ví dụ: hoa sen nở 2026"),
      o("tkMk2", "Nhập lại mật khẩu", "password", "new-password"),
      nut("Tạo tài khoản", function () { lam(this, async () => {
        if (v("tkMk") !== v("tkMk2")) return loi("Hai lần nhập mật khẩu chưa giống nhau.");
        const j = await api("dang-ky", { ten_dn: v("tkTen"), ten: v("tkHien"), mat_khau: v("tkMk"), ban_luu: banLuu() });
        if (!j.ok) return loi(j.loi || "Không tạo được tài khoản.");
        datTk(j); bao(); moMaKp(j.ma_kp, "Đã tạo tài khoản " + j.ten_dn + ".");
      }); }, "", true),
      nut("Quay lại", moVao, "phu"),
    ]);
    if (st.cfg.layTen) { try { $("tkHien").value = st.cfg.layTen() || ""; } catch (e) { /* bỏ qua */ } }
  }

  function moMaKp(ma, dau) {
    ve("Mã khôi phục của bạn", [
      el("p", { text: (dau ? dau + " " : "") + "Hãy chép ra giấy hoặc chụp màn hình mã dưới đây. Khi quên mật khẩu, mã này giúp bạn lấy lại tài khoản. Mã chỉ hiện MỘT lần." }),
      el("div", { class: "tkMa", text: ma }),
      nut("Sao chép mã", function () { try { navigator.clipboard.writeText(ma).then(() => { this.textContent = "Đã sao chép"; }); } catch (e) { /* bỏ qua */ } }, "phu"),
      nut("Tôi đã lưu mã", dong, "", true),
    ]);
  }

  function moQuen() {
    ve("Quên mật khẩu", [
      el("p", { text: "Nhập tên đăng nhập và mã khôi phục (có lúc tạo tài khoản) để đặt mật khẩu mới." }),
      o("tkTen", "Tên đăng nhập", "text", "username"),
      o("tkKp", "Mã khôi phục", "text", "off", "Ví dụ: ABCD-EFGH-JKMN"),
      o("tkMk", "Mật khẩu mới", "password", "new-password"),
      o("tkMk2", "Nhập lại mật khẩu mới", "password", "new-password"),
      nut("Đặt mật khẩu mới", function () { lam(this, async () => {
        if (v("tkMk") !== v("tkMk2")) return loi("Hai lần nhập mật khẩu chưa giống nhau.");
        const j = await api("khoi-phuc", { ten_dn: v("tkTen"), ma_kp: v("tkKp"), mat_khau: v("tkMk") });
        if (!j.ok) return loi(j.loi || "Không đặt lại được.");
        datTk(j); bao("vao"); moMaKp(j.ma_kp, "Đã đặt mật khẩu mới. Mã khôi phục cũ không dùng được nữa, đây là mã MỚI.");
      }); }, "", true),
      nut("Quay lại", moVao, "phu"),
      el("p", { class: "tkG", style: "margin-top:10px", text: "Mất cả mã khôi phục? Hãy nhắn người quản lý tòa nhà để được cấp mật khẩu tạm." }),
    ]);
  }

  function moCaiDat(nhac) {
    if (!st.tk) return moVao();
    const t = st.tk;
    ve("Tài khoản của bạn", [
      nhac ? el("p", { style: "color:#a02020;font-weight:bold", text: nhac }) : null,
      el("p", { text: "Đang đăng nhập: " + t.ten + " (" + t.ten_dn + ")" }),
      el("h3", { style: "font-size:17px;margin-top:12px", text: "Đổi mật khẩu" }),
      o("tkMk", "Mật khẩu hiện tại", "password", "current-password"),
      o("tkMoi", "Mật khẩu mới", "password", "new-password"),
      o("tkMoi2", "Nhập lại mật khẩu mới", "password", "new-password"),
      nut("Đổi mật khẩu", function () { lam(this, async () => {
        if (v("tkMoi") !== v("tkMoi2")) return loi("Hai lần nhập mật khẩu mới chưa giống nhau.");
        const j = await api("doi-mat-khau", { mat_khau: v("tkMk"), mat_khau_moi: v("tkMoi") });
        if (!j.ok) return loi(j.loi || "Không đổi được.");
        datTk(j); bao(); guiLuu(); ve("Xong", [el("p", { text: "Đã đổi mật khẩu. Các máy khác đang đăng nhập tài khoản này sẽ phải đăng nhập lại." }), nut("Đóng", dong, "", true)]);
      }); }, "", true),
      nut("Tạo mã khôi phục mới", function () { lam(this, async () => {
        if (!v("tkMk")) return loi("Nhập mật khẩu hiện tại ở ô trên trước.");
        const j = await api("ma-khoi-phuc", { mat_khau: v("tkMk") });
        if (!j.ok) return loi(j.loi || "Không tạo được.");
        moMaKp(j.ma_kp, "Mã cũ không dùng được nữa.");
      }); }, "phu"),
      el("h3", { style: "font-size:17px;margin-top:14px", text: "Đăng xuất" }),
      nut("Đăng xuất máy này", function () { lam(this, async () => { await guiLuu(); await api("dang-xuat", {}); st.tk = null; dong(); bao("ra"); }); }, "phu"),
      nut("Đăng xuất mọi máy", function () { lam(this, async () => { await guiLuu(); await api("dang-xuat", { het: true }); st.tk = null; dong(); bao("ra"); }); }, "phu"),
      el("h3", { style: "font-size:17px;margin-top:14px", text: "Xóa tài khoản" }),
      el("p", { class: "tkG", text: "Xóa hẳn tài khoản và tiến độ lưu trên máy chủ. Không lấy lại được. Cần nhập mật khẩu hiện tại ở ô trên." }),
      nut("Xóa tài khoản", function () { lam(this, async () => {
        if (!v("tkMk")) return loi("Nhập mật khẩu hiện tại ở ô trên trước.");
        if (!confirm("Xóa hẳn tài khoản " + t.ten_dn + "? Việc này không hoàn tác được.")) return;
        const j = await api("xoa", { mat_khau: v("tkMk") });
        if (!j.ok) return loi(j.loi || "Không xóa được.");
        st.tk = null; st.cho = null; dong(); bao("ra");
      }); }, "nguy"),
      el("div", {}, [nut("Đóng", dong, "phu")]),
    ]);
  }

  function mo(loai) {
    if (!st.bat) return;
    if (loai === "tao") moTao(); else if (loai === "caidat" || (st.tk && loai !== "vao")) moCaiDat(st.tk && st.tk.can_doi ? "Bạn đang dùng mật khẩu tạm. Hãy đặt mật khẩu mới." : ""); else moVao();
  }

  window.TK = {
    get bat() { return st.bat; },
    get tk() { return st.tk; },
    tai, mo, hop, henLuu, guiLuu,
    khiDoi(fn) { st.nghe.push(fn); },
    cauHinh(c) { Object.assign(st.cfg, c || {}); },
  };
})();
