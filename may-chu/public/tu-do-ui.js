"use strict";
// ===== Tủ đồ: người dùng tự chọn dáng người, tóc, bộ liền hoặc áo + quần/váy, giày; lưu 3 bộ yêu thích =====
// Cần tu-do/tu-do.js (TU_DO) và nhan-vat-glb.js (NVGLB). Gọi: TuDo.mo(boHienTai, khiDoi(boMoi), boCuaVai)
//   boHienTai: chuỗi "dáng|tóc|bộ liền|áo|quần|giày" (rỗng = đang mặc bộ của vai); khiDoi nhận chuỗi mới ("" = về bộ của vai).
// "Tủ của tôi" (3 ô) lưu trong trình duyệt của người dùng (localStorage "toanha_tudo").
(function () {
  const TD = window.TU_DO || { dang: {}, ten: {} };
  const KHOA = "toanha_tudo";
  const NHOM = [["t", "toc", "Tóc"], ["b", "bo", "Bộ liền"], ["a", "ao", "Áo"], ["q", "quan", "Quần / váy"], ["g", "giay", "Giày"]];
  let el = null;
  function docTu() { try { const v = JSON.parse(localStorage.getItem(KHOA) || "[]"); return Array.isArray(v) ? v.slice(0, 3) : []; } catch (e) { return []; } }
  function ghiTu(v) { try { localStorage.setItem(KHOA, JSON.stringify(v.slice(0, 3))); } catch (e) {} }
  const tenMon = id => (TD.ten && TD.ten[id]) || id;
  function tomTat(s) {
    const o = window.NVGLB && NVGLB.docBo(s); if (!o) return "(trống)";
    const d = TD.dang[o.d];
    return [d ? d.ten : o.d, o.b ? tenMon(o.b) : tenMon(o.a) + " + " + tenMon(o.q)].join(" · ");
  }

  function dung(boHienTai, khiDoi, boVai) {
    if (el) el.remove();
    el = document.createElement("div");
    el.id = "tuDo";
    el.innerHTML = '<div class="td-hop panel"><div class="td-dau"><b>Tủ đồ</b><button class="mini td-dong" title="Đóng">✕</button></div><div class="td-than"></div></div>';
    document.body.appendChild(el);
    const than = el.querySelector(".td-than");
    el.querySelector(".td-dong").onclick = () => { el.remove(); el = null; };
    el.addEventListener("keydown", e => e.stopPropagation());
    let o = NVGLB.docBo(boHienTai) || NVGLB.docBo(boVai) || NVGLB.docBo(Object.keys(TD.dang)[0] + "|");
    function doi(moi) { o = moi; khiDoi(NVGLB.maBo(o)); ve(); }
    function nut(chu, chon, bam) { const b = document.createElement("button"); b.className = "td-nut" + (chon ? " td-chon" : ""); b.textContent = chu; b.onclick = bam; return b; }
    function hang(tieuDe, nuts, ghiChu) {
      const h = document.createElement("div"); h.className = "td-hang";
      const t = document.createElement("div"); t.className = "td-tieu"; t.textContent = tieuDe; h.appendChild(t);
      if (ghiChu) { const g = document.createElement("div"); g.className = "td-ghi"; g.textContent = ghiChu; h.appendChild(g); }
      const w = document.createElement("div"); w.className = "td-nuts"; nuts.forEach(n => w.appendChild(n)); h.appendChild(w);
      than.appendChild(h);
    }
    function ve() {
      than.innerHTML = "";
      hang("Dáng người", Object.keys(TD.dang).map(k => nut(TD.dang[k].ten, k === o.d, () => {
        // đổi dáng: giữ món nào dáng mới cũng có, còn lại lấy mặc định
        doi(NVGLB.docBo([k, o.t || "", o.b || "", o.a || "", o.q || "", o.g || ""].join("|")) || NVGLB.docBo(k + "|"));
      })));
      const d = TD.dang[o.d];
      NHOM.forEach(([k, muc, tieu]) => {
        const ds = (d.muc[muc] || []);
        if (!ds.length) return;
        const ghi = k === "b" ? "Chọn bộ liền, hoặc chọn áo và quần/váy riêng" : "";
        hang(tieu, ds.map(id => nut(tenMon(id), o[k] === id, () => {
          const m = Object.assign({}, o); m[k] = id;
          if (k === "b") { delete m.a; delete m.q; }
          if (k === "a" || k === "q") { delete m.b; m.a = m.a || (d.muc.ao || [])[0]; m.q = m.q || (d.muc.quan || [])[0]; }
          doi(NVGLB.docBo(NVGLB.maBo(m)) || o);
        })), ghi);
      });
      // tủ của tôi
      const tu = docTu(), oNut = [];
      for (let i = 0; i < 3; i++) {
        const s = tu[i] || "", w = document.createElement("div"); w.className = "td-o";
        const t = document.createElement("div"); t.className = "td-ghi"; t.textContent = "Ô " + (i + 1) + ": " + (s ? tomTat(s) : "(trống)"); w.appendChild(t);
        w.appendChild(nut("Lưu bộ đang mặc", false, () => { const v = docTu(); while (v.length < 3) v.push(""); v[i] = NVGLB.maBo(o); ghiTu(v); ve(); }));
        if (s && NVGLB.docBo(s)) w.appendChild(nut("Mặc bộ này", false, () => doi(NVGLB.docBo(s))));
        oNut.push(w);
      }
      hang("Tủ của tôi (lưu trong máy này)", oNut);
      hang("", [nut("Về bộ đồ của vai đã chọn", false, () => { khiDoi(""); o = NVGLB.docBo(boVai) || o; ve(); })]);
    }
    ve();
  }

  if (!document.getElementById("tuDoCss")) {
    const st = document.createElement("style"); st.id = "tuDoCss";
    st.textContent = "#tuDo{position:fixed;inset:0;z-index:60;display:flex;align-items:flex-start;justify-content:flex-end;pointer-events:none;font-family:'Times New Roman',serif}" +
      "#tuDo .td-hop{pointer-events:auto;margin:12px;width:min(420px,calc(100vw - 32px));max-height:calc(100vh - 24px);overflow:auto;padding:10px 12px}" +
      "#tuDo .td-dau{display:flex;align-items:center;justify-content:space-between;font-size:18px;margin-bottom:4px}" +
      "#tuDo .td-dong{width:auto;padding:2px 9px}" +
      "#tuDo .td-hang{border-top:1px solid #d8c9a6;padding:7px 0}#tuDo .td-tieu{font-weight:bold;font-size:15px;margin-bottom:4px}" +
      "#tuDo .td-ghi{font-size:13px;color:#6b5a3a;margin-bottom:4px}#tuDo .td-nuts{display:flex;flex-wrap:wrap;gap:5px}" +
      "#tuDo .td-nut{font:14px 'Times New Roman',serif;padding:4px 8px;border-radius:7px;border:1px solid #c9b48a;background:#fffaf0;color:#2b2418;cursor:pointer}" +
      "#tuDo .td-chon{background:#e8b84a;border-color:#a8781a;font-weight:bold}#tuDo .td-o{width:100%;padding:3px 0}" +
      // điện thoại: bảng ở nửa dưới để vẫn thấy nhân vật đang thay đồ
      "@media (max-width:640px){#tuDo{align-items:flex-end;justify-content:center}#tuDo .td-hop{margin:8px 16px;max-height:52vh}}";
    document.head.appendChild(st);
  }
  window.TuDo = { mo: dung, dong() { if (el) { el.remove(); el = null; } }, dangMo: () => !!el };
})();
