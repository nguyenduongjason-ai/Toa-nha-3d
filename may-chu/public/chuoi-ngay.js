// Điểm, mục tiêu ngày, chuỗi ngày và lịch ôn cho trang Tiếng Anh người lớn (giai đoạn 4).
// Chỉ tính toán trên đối tượng tiến độ td, không vẽ gì. Ngày là chuỗi "YYYY-MM-DD" theo giờ của máy người học.
//   td.xp_ngay[ngày]  = điểm trong ngày (mỗi câu đúng 1 điểm, xong một lượt làm bài thêm 5)
//   td.dat_ngay[ngày] = 1 khi ngày đó đạt mục tiêu (giữ lại cả khi sau này đổi mục tiêu)
//   td.muc_tieu       = 10 | 20 | 30 điểm mỗi ngày (mặc định 20)
//   td.on[mã câu]     = { m: mức nhớ 0-5, h: ngày đến hạn ôn, t: lúc cập nhật (ms) }
// Chuỗi ngày không lưu sẵn mà tính lại từ dat_ngay, nên gộp tiến độ hai máy/hai tab không bao giờ làm sai chuỗi.
"use strict";
(function (w) {
  const MUC_TIEU = [10, 20, 30], MUC_TIEU_MAC_DINH = 20;
  const THUONG_XONG = 5;
  const KHOANG = [1, 3, 7, 14, 30];      // số ngày tới lần ôn sau, theo mức nhớ
  const NGAY_MS = 86400000;
  const dangNgay = /^\d{4}-\d{2}-\d{2}$/;

  const hai = (n) => String(n).padStart(2, "0");
  const ngayCua = (d = new Date()) => d.getFullYear() + "-" + hai(d.getMonth() + 1) + "-" + hai(d.getDate());
  const msCua = (ngay) => Date.parse(ngay + "T00:00:00Z");
  const congNgay = (ngay, n) => new Date(msCua(ngay) + n * NGAY_MS).toISOString().slice(0, 10);

  // Tuần ISO (bắt đầu thứ Hai), ví dụ "2026-W50".
  function tuanCua(ngay) {
    const d = new Date(msCua(ngay));
    const thu = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - thu);          // thứ Năm của tuần quyết định năm
    const dauNam = Date.UTC(d.getUTCFullYear(), 0, 1);
    return d.getUTCFullYear() + "-W" + hai(Math.ceil(((d - dauNam) / NGAY_MS + 1) / 7));
  }

  const mucTieu = (td) => MUC_TIEU.includes(td.muc_tieu) ? td.muc_tieu : MUC_TIEU_MAC_DINH;
  const diemLuot = (kq) => kq && kq.tong > 0 ? Math.max(0, Math.min(kq.dung | 0, kq.tong)) + THUONG_XONG : 0;

  // Cộng điểm một lượt làm bài vào ngày hôm nay. Trả số điểm vừa cộng.
  function congDiem(td, kq, ngay = ngayCua()) {
    const xp = diemLuot(kq);
    if (!xp) return 0;
    td.xp_ngay ??= {};
    td.dat_ngay ??= {};
    td.xp_ngay[ngay] = (td.xp_ngay[ngay] || 0) + xp;
    if (td.xp_ngay[ngay] >= mucTieu(td)) td.dat_ngay[ngay] = 1;
    return xp;
  }

  // Đổi mục tiêu: nếu hôm nay đã đủ điểm theo mục tiêu mới thì tính là đạt luôn.
  function datMucTieu(td, so, ngay = ngayCua()) {
    if (!MUC_TIEU.includes(so)) return false;
    td.muc_tieu = so;
    if ((td.xp_ngay?.[ngay] || 0) >= so) (td.dat_ngay ??= {})[ngay] = 1;
    return true;
  }

  // Chuỗi ngày: đếm ngược từ hôm nay những ngày đạt mục tiêu liền nhau.
  // Hôm nay chưa đạt thì chưa làm đứt chuỗi. Mỗi tuần được nghỉ 1 ngày (ngày nghỉ phép) mà không mất chuỗi.
  function chuoi(td, homNay = ngayCua()) {
    const dat = td.dat_ngay || {};
    const cacNgay = Object.keys(dat).filter((k) => dangNgay.test(k) && dat[k] && k <= homNay).sort();
    const ketQua = { so: 0, homNayDat: !!dat[homNay], nghi: [], conNghiTuanNay: true };
    if (!cacNgay.length) return ketQua;
    const tuanDaNghi = new Set();
    let d = ketQua.homNayDat ? homNay : congNgay(homNay, -1);
    while (d >= cacNgay[0]) {
      if (dat[d]) ketQua.so++;
      else {
        const t = tuanCua(d);
        if (tuanDaNghi.has(t)) break;
        tuanDaNghi.add(t);
        ketQua.nghi.push(d);
      }
      d = congNgay(d, -1);
    }
    if (!ketQua.so) ketQua.nghi = [];
    ketQua.conNghiTuanNay = !ketQua.nghi.some((x) => tuanCua(x) === tuanCua(homNay));
    return ketQua;
  }

  // Sau một lượt làm bài: câu đúng ngay lần đầu thì lần ôn sau xa hơn, câu sai thì mai ôn lại.
  function capNhatOn(td, cauHoi, saiIds, homNay = ngayCua(), luc = Date.now()) {
    td.on ??= {};
    const sai = new Set(saiIds || []);
    for (const q of cauHoi || []) {
      if (!q?.id) continue;
      const cu = td.on[q.id];
      if (sai.has(q.id)) td.on[q.id] = { m: 0, h: congNgay(homNay, 1), t: luc };
      else {
        const m = Math.min(cu?.m || 0, KHOANG.length - 1);
        td.on[q.id] = { m: Math.min(m + 1, KHOANG.length), h: congNgay(homNay, KHOANG[m]), t: luc };
      }
    }
  }

  const denHan = (td, homNay = ngayCua()) => Object.entries(td.on || {}).filter(([, v]) => v && v.h <= homNay);
  const soCanOn = (td, homNay) => denHan(td, homNay).length;

  // Câu ôn hôm nay: câu quá hạn lâu nhất trước, mức nhớ thấp trước; bỏ câu nói theo (cần micro).
  function cauOn(D, td, homNay = ngayCua(), n = 15) {
    const theoMa = new Map();
    for (const b of D.bai) for (const bn of b.bai_nho || []) for (const q of bn.cau_hoi) theoMa.set(q.id, q);
    return denHan(td, homNay)
      .filter(([id]) => theoMa.has(id) && theoMa.get(id).loai !== "noi_theo")
      .sort(([a, x], [b, y]) => x.h.localeCompare(y.h) || x.m - y.m || a.localeCompare(b))
      .slice(0, n)
      .map(([id]) => theoMa.get(id));
  }

  // Gộp phần điểm/chuỗi/ôn của hai bản tiến độ (bản đã lưu và bản đang mở): không bao giờ làm mất điểm.
  function gop(cu = {}, moi = {}) {
    const xp = { ...cu.xp_ngay };
    for (const [k, v] of Object.entries(moi.xp_ngay || {})) xp[k] = Math.max(xp[k] || 0, v || 0);
    const on = { ...cu.on };
    for (const [k, v] of Object.entries(moi.on || {})) if (!on[k] || (v?.t || 0) >= (on[k].t || 0)) on[k] = v;
    return {
      xp_ngay: xp,
      dat_ngay: { ...cu.dat_ngay, ...moi.dat_ngay },
      on,
      muc_tieu: MUC_TIEU.includes(moi.muc_tieu) ? moi.muc_tieu : cu.muc_tieu,
    };
  }

  w.ChuoiNgay = { MUC_TIEU, KHOANG, ngayCua, congNgay, tuanCua, mucTieu, diemLuot, congDiem, datMucTieu, chuoi, capNhatOn, soCanOn, cauOn, gop };
})(typeof window !== "undefined" ? window : globalThis);
