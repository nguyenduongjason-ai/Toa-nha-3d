// Con đường bài học kiểu Duolingo cho trang Tiếng Anh người lớn.
// Chỉ tính trạng thái (vòng nào xong, vòng nào mở), không vẽ gì: trang tự vẽ.
//   td.luyen["bài-phần"]  = kết quả một vòng (bài nhỏ); có là coi như xong vòng.
//   td.kiem[i]           = {tot, tong} điểm cao nhất của "Kiểm tra cuối phần i".
//   td.mo_phan = k       = đã đạt kiểm tra nhảy cóc tới Phần k: các phần trước k coi như đã qua.
"use strict";
(function (w) {
  const DAT = 0.8;                 // đạt 80% thì qua kiểm tra
  const SO_CAU_KIEM = 15, SO_CAU_NHAY = 20;
  const datDiem = (kq) => !!kq && kq.tong > 0 && kq.tot / kq.tong >= DAT;

  // Danh sách vòng theo đúng thứ tự học: mỗi phần gồm các vòng của 4 bài, rồi 1 vòng kiểm tra.
  function dsVong(D) {
    const ds = [];
    D.khoa.phan.forEach((p, i) => {
      const so = i + 1;
      p.bai.forEach((sb) => {
        const b = D.bai.find((x) => x.so === sb);
        (b?.bai_nho || []).forEach((n) => ds.push({ loai: "vong", phan: so, so: sb, buoc: n.so, khoa: sb + "-" + n.so, ten: n.ten }));
      });
      ds.push({ loai: "kiem", phan: so, khoa: "k" + so, ten: "Kiểm tra cuối phần " + so });
    });
    return ds;
  }

  // Gắn xong/mo cho từng vòng và cho biết vòng nên học tiếp.
  function trangThai(D, td) {
    const ds = dsVong(D), moPhan = +td.mo_phan || 0, soPhan = D.khoa.phan.length;
    const xong = (v) => v.loai === "vong" ? !!td.luyen?.[v.khoa] : datDiem(td.kiem?.[v.phan]);
    const daQua = [];              // daQua[i]: phần i đã qua (đạt kiểm tra hoặc đã nhảy cóc qua)
    const phanMo = [];
    for (let i = 1; i <= soPhan; i++) {
      phanMo[i] = i === 1 || daQua[i - 1];
      const cuaPhan = ds.filter((v) => v.phan === i);
      let truocXong = true;
      for (const v of cuaPhan) {
        v.xong = xong(v);
        if (!phanMo[i]) v.mo = false;
        else if (i < moPhan) v.mo = true;                       // phần đã nhảy cóc qua: mở hết
        else if (v.loai === "kiem") v.mo = cuaPhan.every((x) => x.loai === "kiem" || x.xong);
        else v.mo = truocXong || v.xong;                       // vòng đã làm thì luôn mở lại được
        if (v.loai === "vong") truocXong = truocXong && v.xong;
      }
      daQua[i] = i < moPhan || cuaPhan.find((v) => v.loai === "kiem").xong;
    }
    // Sau khi nhảy cóc thì học tiếp từ phần mới; các vòng bỏ qua vẫn mở nếu muốn ôn.
    const tiep = ds.find((v) => v.mo && !v.xong && v.phan >= moPhan) || ds.find((v) => v.mo && !v.xong) || null;
    return { ds, tiep, phanMo, daQua, xongHet: !tiep };
  }

  // Lấy n câu rải đều trên các vòng của những phần đã chọn; bỏ câu nói theo (cần micro).
  function layCau(D, dsPhan, n, rand = Math.random) {
    const nhom = [];
    for (const i of dsPhan) {
      for (const sb of D.khoa.phan[i - 1]?.bai || []) {
        for (const bn of D.bai.find((x) => x.so === sb)?.bai_nho || []) {
          const cau = bn.cau_hoi.filter((q) => q.loai !== "noi_theo");
          if (cau.length) nhom.push(tron(cau, rand));
        }
      }
    }
    tron(nhom, rand);
    const ra = [];
    for (let vong = 0; ra.length < n && nhom.some((g) => g.length > vong); vong++) {
      for (const g of nhom) if (g[vong] && ra.length < n) ra.push(g[vong]);
    }
    return tron(ra, rand);
  }
  function tron(a, rand) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  const deKiem = (D, phan, rand) => layCau(D, [phan], SO_CAU_KIEM, rand);
  // Nhảy cóc tới phần k: hỏi nội dung các phần từ phần đang mở cao nhất tới k-1.
  function deNhay(D, td, k, rand) {
    const { phanMo } = trangThai(D, td);
    let tu = 1;
    for (let i = 1; i < k; i++) if (phanMo[i]) tu = i;
    const ds = [];
    for (let i = tu; i < k; i++) ds.push(i);
    return layCau(D, ds, SO_CAU_NHAY, rand);
  }

  w.DuongHoc = { DAT, dsVong, trangThai, layCau, deKiem, deNhay, datDiem };
})(typeof window !== "undefined" ? window : globalThis);
