// Hộp quà trên con đường bài học (kiểu Duolingo) cho trang Tiếng Anh người lớn.
// Quà là hình dán trong bộ sưu tập (hình + từ tiếng Anh + nghĩa). KHÔNG có xu, KHÔNG cộng điểm bảng xếp hạng.
//   Hộp nhỏ sau mỗi bài: mở khi xong cả 4 vòng của bài, cho 1 hình dán.
//   Hộp lớn sau "Kiểm tra cuối phần": mở khi đã qua phần (đạt kiểm tra hoặc nhảy cóc qua), cho 3 hình dán.
//   td.ruong[ma] = { t: lúc mở, dan: [chỉ số hình dán] }. Hình đã có = hợp của mọi hộp đã mở.
"use strict";
(function (w) {
  const DAN = [
    ["🦁", "lion", "sư tử"], ["🐘", "elephant", "con voi"], ["🐯", "tiger", "con hổ"], ["🐼", "panda", "gấu trúc"],
    ["🦒", "giraffe", "hươu cao cổ"], ["🐒", "monkey", "con khỉ"], ["🦓", "zebra", "ngựa vằn"], ["🐧", "penguin", "chim cánh cụt"],
    ["🦉", "owl", "cú mèo"], ["🐬", "dolphin", "cá heo"], ["🐢", "turtle", "con rùa"], ["🦋", "butterfly", "con bướm"],
    ["🐃", "buffalo", "con trâu"], ["🐓", "rooster", "gà trống"], ["🐟", "fish", "con cá"], ["🐝", "bee", "con ong"],
    ["☕", "coffee", "cà phê"], ["🍜", "noodle soup", "món phở"], ["🥖", "bread", "bánh mì"], ["🍚", "rice", "cơm"],
    ["🥭", "mango", "quả xoài"], ["🍉", "watermelon", "dưa hấu"], ["🍍", "pineapple", "quả dứa"], ["🥥", "coconut", "quả dừa"],
    ["🍵", "tea", "trà"], ["🍰", "cake", "bánh ngọt"], ["🍦", "ice cream", "kem"], ["🥚", "egg", "quả trứng"],
    ["✈️", "airplane", "máy bay"], ["🚆", "train", "tàu hỏa"], ["🛵", "motorbike", "xe máy"], ["🚲", "bicycle", "xe đạp"],
    ["🚢", "ship", "tàu thủy"], ["🗺️", "map", "bản đồ"], ["🧳", "suitcase", "va li"], ["🏨", "hotel", "khách sạn"],
    ["🏖️", "beach", "bãi biển"], ["⛰️", "mountain", "ngọn núi"], ["🏙️", "city", "thành phố"], ["🌉", "bridge", "cây cầu"],
    ["💼", "briefcase", "cặp công văn"], ["💻", "laptop", "máy tính xách tay"], ["📱", "phone", "điện thoại"], ["📧", "email", "thư điện tử"],
    ["📅", "calendar", "lịch"], ["📊", "chart", "biểu đồ"], ["📝", "note", "ghi chú"], ["🤝", "handshake", "cái bắt tay"],
    ["🎤", "microphone", "micro"], ["🎧", "headphones", "tai nghe"], ["📚", "books", "sách"], ["✏️", "pencil", "bút chì"],
    ["⏰", "alarm clock", "đồng hồ báo thức"], ["🔑", "key", "chìa khóa"], ["☂️", "umbrella", "cái ô"], ["🎁", "gift", "món quà"],
    ["🌞", "sun", "mặt trời"], ["🌙", "moon", "mặt trăng"], ["⭐", "star", "ngôi sao"], ["🌈", "rainbow", "cầu vồng"],
    ["🌸", "flower", "bông hoa"], ["🌳", "tree", "cái cây"], ["🍀", "clover", "cỏ bốn lá"], ["🔥", "fire", "ngọn lửa"],
    ["⚽", "football", "bóng đá"], ["🏸", "badminton", "cầu lông"], ["🎸", "guitar", "đàn ghi-ta"], ["🎨", "painting", "bức tranh"],
    ["🏆", "trophy", "cúp"], ["🥇", "gold medal", "huy chương vàng"], ["🚀", "rocket", "tên lửa"], ["💡", "idea", "ý tưởng"]
  ].map(([e, en, vi]) => ({ e, en, vi }));

  // Danh sách hộp theo thứ tự trên con đường: sau mỗi bài một hộp nhỏ, sau kiểm tra cuối phần một hộp lớn.
  function dsRuong(D) {
    const ds = [];
    D.khoa.phan.forEach((p, i) => {
      const phan = i + 1;
      p.bai.forEach((so) => {
        const b = D.bai.find((x) => x.so === so);
        const vong = (b?.bai_nho || []).map((n) => so + "-" + n.so);
        if (vong.length) ds.push({ ma: "b" + so, loai: "nho", phan, so, vong, so_dan: 1 });
      });
      ds.push({ ma: "p" + phan, loai: "lon", phan, so_dan: 3 });
    });
    return ds;
  }

  // tt = DuongHoc.trangThai(D, td). Gắn mo (đủ điều kiện mở) và da_mo (đã mở) cho từng hộp.
  function trangThai(D, td, tt) {
    return dsRuong(D).map((r) => {
      const mo = r.loai === "nho" ? r.vong.every((k) => !!td.luyen?.[k]) : !!tt.daQua[r.phan];
      return { ...r, mo, da_mo: !!td.ruong?.[r.ma] };
    });
  }

  function daCo(td) {
    const s = new Set();
    for (const r of Object.values(td.ruong || {})) for (const i of r.dan || []) if (DAN[i]) s.add(i);
    return s;
  }

  // Mở hộp: chọn ngẫu nhiên hình chưa có. Hộp đã mở thì trả lại đúng quà cũ. Hộp chưa đủ điều kiện thì trả null.
  function mo(D, td, tt, ma, rnd = Math.random) {
    const r = trangThai(D, td, tt).find((x) => x.ma === ma);
    if (!r || !r.mo) return null;
    if (td.ruong?.[ma]) return { moi: false, dan: td.ruong[ma].dan.map((i) => DAN[i]).filter(Boolean) };
    const co = daCo(td);
    const con = DAN.map((_, i) => i).filter((i) => !co.has(i));
    const chon = [];
    while (chon.length < r.so_dan && con.length) chon.push(con.splice(Math.floor(rnd() * con.length), 1)[0]);
    td.ruong = Object.assign({}, td.ruong, { [ma]: { t: Date.now(), dan: chon } });
    return { moi: true, dan: chon.map((i) => DAN[i]) };
  }

  // Gộp hai bản (hai tab): mỗi hộp giữ bản mở sớm hơn để quà không đổi.
  function gop(a, b) {
    const ra = Object.assign({}, a || {});
    for (const [ma, r] of Object.entries(b || {})) if (!ra[ma] || (r.t || 0) < (ra[ma].t || 0)) ra[ma] = r;
    return ra;
  }

  w.RuongQua = { DAN, dsRuong, trangThai, daCo, mo, gop };
})(typeof window !== "undefined" ? window : globalThis);
