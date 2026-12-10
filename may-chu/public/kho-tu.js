// Kho từ cho trang Tiếng Anh người lớn (giai đoạn 4b): mỗi ngày học vài từ mới trong danh sách NGSL
// và ôn từ cũ theo lịch. Chỉ tính toán trên tiến độ td, không vẽ gì. Cần nạp chuoi-ngay.js trước.
//   K (kho-tu.json)  = { nhom: [{ so, ten, tu: [{ tu, nghia, vd, vd_vi, hang }] }] }
//   td.kho.moi_ngay  = 5 | 10 | 15 từ mới mỗi ngày (mặc định 10)
//   td.kho.tu[từ]    = { m: mức nhớ 0-5, h: ngày đến hạn ôn, d: ngày học lần đầu, t: lúc cập nhật (ms) }
// Từ "đã thuộc" khi mức nhớ từ 3 trở lên (đã nhớ đúng qua các lần ôn sau 1, 3 và 7 ngày).
"use strict";
(function (w) {
  const MOI_NGAY = [5, 10, 15], MOI_NGAY_MAC_DINH = 10;
  const TOI_DA_ON = 20;          // số từ ôn tối đa mỗi lượt
  const MUC_THUOC = 3;
  const CN = () => w.ChuoiNgay;

  const moiNgay = (td) => MOI_NGAY.includes(td.kho?.moi_ngay) ? td.kho.moi_ngay : MOI_NGAY_MAC_DINH;
  function datMoiNgay(td, so) {
    if (!MOI_NGAY.includes(so)) return false;
    (td.kho ??= {}).moi_ngay = so;
    return true;
  }

  const dsTu = (K) => (K?.nhom || []).flatMap((g) => g.tu || []);
  const trangThaiTu = (td) => td.kho?.tu || {};
  const soDaThuoc = (td) => Object.values(trangThaiTu(td)).filter((v) => (v?.m || 0) >= MUC_THUOC).length;
  const soDaHoc = (td) => Object.keys(trangThaiTu(td)).length;
  const moiHomNay = (td, homNay = CN().ngayCua()) => Object.values(trangThaiTu(td)).filter((v) => v?.d === homNay).length;
  const tuDenHan = (td, homNay) => Object.entries(trangThaiTu(td)).filter(([, v]) => v && v.h <= homNay);

  // Xáo trộn có thể truyền hàm ngẫu nhiên (để phép thử chạy cố định).
  function xao(a, rnd) {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  }

  // Ba phương án nhiễu: khác từ, khác nghĩa, không trùng nhau.
  function nhieu(ds, muc, lay, rnd) {
    const dung = lay(muc), ra = [], thay = new Set([dung]);
    for (const x of xao(ds, rnd)) {
      const v = lay(x);
      if (!v || thay.has(v) || x.tu === muc.tu || x.nghia === muc.nghia) continue;
      thay.add(v);
      ra.push(v);
      if (ra.length === 3) break;
    }
    return ra;
  }

  // Câu điền chỗ trống từ câu ví dụ: chỉ khi từ (hoặc dạng chia bắt đầu bằng từ đó) xuất hiện đúng một lần.
  function dienTrong(muc, ds, rnd) {
    if (!muc.vd || /\s/.test(muc.tu)) return null;
    const goc = muc.tu.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const khop = [...muc.vd.matchAll(new RegExp("\\b" + goc + "[a-z]{0,3}\\b", "gi"))];
    if (khop.length !== 1) return null;
    const dang = khop[0][0];
    const chon = nhieu(ds.filter((x) => !/\s/.test(x.tu)), muc, (x) => x.tu, rnd);
    if (chon.length < 3) return null;
    return {
      loai: "dien_trong",
      cau: muc.vd.slice(0, khop[0].index) + "___" + muc.vd.slice(khop[0].index + dang.length),
      dung: dang,
      chon: xao([dang, ...chon], rnd),
      goi_y: muc.nghia,
    };
  }

  function chonNghia(muc, ds, rnd) {
    const chon = nhieu(ds, muc, (x) => x.nghia, rnd);
    return chon.length < 3 ? null : { loai: "chon_nghia", hoi: muc.tu, dung: muc.nghia, chon: xao([muc.nghia, ...chon], rnd) };
  }

  function chonTu(muc, ds, rnd) {
    const chon = nhieu(ds, muc, (x) => x.tu, rnd);
    return chon.length < 3 ? null : { loai: "chon_tu", hoi: muc.nghia, dung: muc.tu, chon: xao([muc.tu, ...chon], rnd) };
  }

  const gan = (q, muc, kieu) => q && Object.assign(q, { id: "k:" + muc.tu + ":" + kieu, tu: muc.tu });

  // Một lượt Kho từ hôm nay: từ đến hạn ôn trước (quá hạn lâu nhất, mức nhớ thấp trước), rồi từ mới theo thứ tự danh sách.
  // Từ mới: câu chọn nghĩa + câu điền chỗ trống (không được thì chọn từ). Từ ôn: một câu, đổi kiểu theo mức nhớ.
  // Cuối lượt có một câu ghép cặp với tối đa 5 từ mới (chỉ để luyện, không tính vào lịch ôn).
  function phien(K, td, homNay = CN().ngayCua(), rnd = Math.random) {
    const ds = dsTu(K), theoTu = new Map(ds.map((x) => [x.tu, x]));
    const tt = trangThaiTu(td);
    const on = tuDenHan(td, homNay)
      .filter(([tu]) => theoTu.has(tu))
      .sort(([a, x], [b, y]) => x.h.localeCompare(y.h) || x.m - y.m || a.localeCompare(b))
      .slice(0, TOI_DA_ON)
      .map(([tu]) => theoTu.get(tu));
    const conMoi = Math.max(0, moiNgay(td) - moiHomNay(td, homNay));
    const moi = ds.filter((x) => !tt[x.tu]).slice(0, conMoi);
    const cau = [];
    for (const muc of on) {
      const m = tt[muc.tu].m || 0;
      const q = (m % 3 === 0 ? chonTu(muc, ds, rnd) : m % 3 === 1 ? dienTrong(muc, ds, rnd) : chonNghia(muc, ds, rnd))
        || chonNghia(muc, ds, rnd);
      if (q) cau.push(gan(q, muc, "on"));
    }
    for (const muc of moi) {
      const a = chonNghia(muc, ds, rnd), b = dienTrong(muc, ds, rnd) || chonTu(muc, ds, rnd);
      if (a) cau.push(gan(a, muc, "nghia"));
      if (b) cau.push(gan(b, muc, b.loai === "dien_trong" ? "dien" : "tu"));
    }
    const cap = moi.slice(0, 5);
    if (cap.length >= 3 && new Set(cap.map((x) => x.nghia)).size === cap.length)
      cau.push({ id: "k:cap:" + homNay, loai: "ghep_cap", cap: cap.map((x) => [x.tu, x.nghia]) });
    return { on, moi, cau };
  }

  // Sau một lượt: từ nào có câu sai thì mai ôn lại; từ nào đúng hết thì lần ôn sau xa hơn (1, 3, 7, 14, 30 ngày).
  // Mỗi từ chỉ cập nhật một lần mỗi lượt, kể cả khi có hai câu.
  function capNhat(td, cauHoi, saiIds, homNay = CN().ngayCua(), luc = Date.now()) {
    const { KHOANG, congNgay } = CN();
    const sai = new Set(saiIds || []);
    const ketQua = new Map();
    for (const q of cauHoi || []) {
      if (!q?.tu) continue;
      ketQua.set(q.tu, (ketQua.get(q.tu) ?? true) && !sai.has(q.id));
    }
    const kho = (td.kho ??= {});
    kho.tu ??= {};
    for (const [tu, dung] of ketQua) {
      const cu = kho.tu[tu];
      const d = cu?.d || homNay;
      if (!dung) kho.tu[tu] = { m: 0, h: congNgay(homNay, 1), d, t: luc };
      else {
        const m = Math.min(cu?.m || 0, KHOANG.length - 1);
        kho.tu[tu] = { m: Math.min(m + 1, KHOANG.length), h: congNgay(homNay, KHOANG[m]), d, t: luc };
      }
    }
  }

  // Gộp phần Kho từ của hai bản tiến độ: mỗi từ lấy bản cập nhật sau cùng.
  function gop(cu = {}, moi = {}) {
    const tu = { ...cu.tu };
    for (const [k, v] of Object.entries(moi.tu || {})) if (!tu[k] || (v?.t || 0) >= (tu[k].t || 0)) tu[k] = v;
    return { tu, moi_ngay: MOI_NGAY.includes(moi.moi_ngay) ? moi.moi_ngay : cu.moi_ngay };
  }

  w.KhoTu = { MOI_NGAY, MUC_THUOC, moiNgay, datMoiNgay, dsTu, soDaThuoc, soDaHoc, moiHomNay,
    soCanOn: (td, homNay = CN().ngayCua()) => tuDenHan(td, homNay).length, phien, capNhat, gop };
})(typeof window !== "undefined" ? window : globalThis);
