"use strict";
// Bộ não kịch bản của cố vấn mỗi tầng. Chạy ngay trong trình duyệt: không cần mạng, không tốn phí.
// KHÔNG phải AI: hiểu câu bằng từ khóa, tra bài học của tầng (bai-hoc.js), và biết điều khiển tòa nhà
// (lên tầng, mở bài học, mở thang máy). Muốn nói chuyện tự nhiên hơn thì thay hàm traLoi bằng AI thật;
// tuong-tac.js gọi traLoi qua Promise nên đổi sang bản gọi máy chủ vẫn chạy.
// Hàm thuần (không đụng DOM) để kiểm tra bằng test/co-van.test.js.
(function (goc) {
  // bỏ dấu, chữ thường, chỉ giữ chữ số và chữ cái: "Tầng Sức khỏe!" -> "tang suc khoe"
  const bo = (s) => String(s == null ? "" : s).toLowerCase().replace(/đ/g, "d").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const co = (t, kw) => (" " + t + " ").indexOf(" " + kw + " ") >= 0;
  const coMot = (t, ds) => ds.some((k) => co(t, k));

  const SO_CHU = { mot: 1, hai: 2, ba: 3, bon: 4, tu: 4, nam: 5, sau: 6, bay: 7, tam: 8, chin: 9, muoi: 10 };
  const TEN_TANG = [
    [1, ["sanh don tiep", "sanh"]], [2, ["hoi truong lon", "hoi truong"]], [3, ["suc khoe"]], [4, ["sac dep"]],
    [5, ["moi quan he", "quan he"]], [6, ["tai chinh"]], [7, ["noi tam"]], [8, ["cho"]],
    [9, ["bao tang va bang cap", "bao tang"]], [10, ["san thuong"]],
  ];
  // Chủ đề nói tới thì gợi ý tầng tương ứng
  const CHU_DE = [
    [1, ["lo trinh", "danh gia dau vao"]],
    [2, ["hoi truong", "buoi giang", "giang truc tiep", "xem truc tiep", "ban ghi"]],
    [3, ["suc khoe", "an uong", "dinh duong", "giac ngu", "dong y", "van dong", "the duc", "thuc pham", "uong nuoc"]],
    [4, ["sac dep", "lam dep", "cham soc da", "phong thai", "hinh the", "dang nguoi"]],
    [5, ["quan he", "giao tiep", "gia dinh", "dong nghiep", "lang nghe", "vo chong", "cai nhau", "xung dot"]],
    [6, ["tai chinh", "chi tieu", "tiet kiem", "thu nhap", "tien bac", "tien", "so tay gia dinh"]],
    [7, ["noi tam", "thien", "cang thang", "lo au", "tam trang", "nhat ky", "hit tho", "binh an", "stress"]],
    [8, ["gian hang", "mua hang", "mua sam", "san pham", "nha ban"]],
    [9, ["chung nhan", "bang cap", "chung chi", "bao tang", "xac thuc"]],
    [10, ["ca phe", "san thuong", "vuon thien", "ban moi"]],
  ];
  // Câu trả lời có sẵn cho các tầng chưa có bài học. Chỉ nói điều chắc chắn hoặc nói thẳng là đang xây dựng.
  const DAP = {
    lobby: [
      [["lo trinh", "bat dau", "hoc gi", "nen hoc", "goi y"], "Để chọn lộ trình, hãy cho tôi biết hiện giờ bạn muốn cải thiện điều gì nhất: sức khỏe, mối quan hệ, tiền bạc hay nội tâm. Bạn nói một chủ đề, tôi chỉ đường lên đúng tầng.", ["Sức khỏe", "Mối quan hệ", "Tiền bạc", "Nội tâm"]],
      [["danh gia", "bai danh gia", "dau vao"], "Bài đánh giá đầu vào đang được chuẩn bị. Trong lúc chờ, bạn chỉ cần nói chủ đề quan tâm nhất, tôi sẽ gợi ý tầng phù hợp.", ["Sức khỏe", "Tiền bạc", "Nội tâm"]],
      [["nhan vat", "doi ao", "mau ao", "doi mau"], "Bạn đổi nhân vật và màu áo ở bảng bên phải màn hình, bằng nút mũi tên và các chấm màu."],
    ],
    hall: [
      [["lich", "khi nao", "may gio", "buoi giang", "giang tiep", "truc tiep"], "Phần xem giảng trực tiếp đang được xây dựng nên chưa có lịch thật. Khi có, lịch sẽ được ghi rõ ở tầng này."],
      [["ban ghi", "xem lai", "video"], "Bản ghi các buổi giảng sẽ được lưu để xem lại. Hiện chưa có buổi nào vì phần video đang được xây dựng."],
    ],
    health: [
      [["giac ngu", "ngu"], "Tôi chưa có bài học riêng về giấc ngủ. Gợi ý chung là đi ngủ và dậy đúng giờ mỗi ngày. Đây là thông tin tham khảo, không thay thế bác sĩ."],
    ],
    beauty: [
      [["thoi quen", "bat dau", "chon", "hom nay"], "Hãy chọn một thói quen thật nhỏ, ví dụ uống đủ nước hay ngủ đúng giờ, rồi tối đánh dấu đã làm hay chưa. Bài học chi tiết của tầng này đang được soạn.", ["Tầng này có gì?"]],
      [["cham soc da", "da mat", "lan da", "nam", "mun", "tri mun"], "Phần chăm sóc da chưa có bài học được duyệt nên tôi chưa tư vấn cụ thể. Nếu da bạn có vấn đề, hãy hỏi bác sĩ da liễu."],
    ],
    relation: [
      [["lang nghe", "giao tiep", "noi chuyen", "cai nhau", "xung dot", "kho noi", "kho chiu", "khong hop", "gian"], "Cảm ơn bạn đã chia sẻ. Gợi ý chung: nghe hết câu của người kia, nhắc lại điều bạn nghe được, rồi hỏi họ đang cần gì. Đây là gợi ý chung, chưa phải bài học đã được giảng viên duyệt."],
    ],
    finance: [
      [["chi tieu", "ghi chep", "tiet kiem", "bat dau", "so tay"], "Bước đầu tiên: ghi lại mọi khoản chi trong bảy ngày, chưa cần đầu tư gì cả. Sang ngày thứ tám, bạn nhìn xem tiền đã đi đâu.", ["Mở bài học"]],
    ],
    inner: [
      [["tho", "hit tho", "ngoi yen", "thien", "bat dau"], "Ngồi yên năm phút, chỉ theo dõi hơi thở. Khi thấy đầu óc chạy đi đâu, nhẹ nhàng đưa nó về hơi thở, không cần trách mình."],
      [["cang thang", "stress", "lo au", "buon", "met", "ap luc"], "Nghe bạn đang không dễ chịu. Thử dừng lại một nhịp thở trước khi làm việc tiếp theo. Nếu cảm giác này kéo dài nhiều ngày, hãy nói chuyện với người thân hoặc chuyên gia."],
    ],
    market: [
      [["mua", "gian hang", "san pham", "thanh toan", "xu", "gia", "ban hang", "cho co gi", "cho la gi", "cho nay"], "Chợ đang ở giai đoạn thử, chưa có gian hàng và chưa nhận thanh toán thật. Khi mở, mỗi gian hàng sẽ ghi rõ nhà bán và mô tả sản phẩm."],
    ],
    museum: [
      [["chung nhan", "bang cap", "chung chi", "xac thuc", "la gi"], "Chứng nhận ở tầng này là chứng nhận nội bộ của tòa nhà, không phải văn bằng nhà nước. Mỗi chứng nhận sẽ có mã để người khác kiểm tra. Phần cấp chứng nhận đang được xây dựng."],
    ],
    garden: [
      [["ca phe", "ban moi", "gap go", "lam gi", "o day", "thien"], "Sân thượng là nơi nghỉ: vườn thiền, quán cà phê và gặp bạn mới. Bạn có thể nhắn trong khung chat bên trái màn hình để làm quen với người đang ở đây."],
    ],
  };
  const GOI_Y = {
    lobby: ["Gợi ý lộ trình cho tôi", "Tầng này có gì?", "Mở thang máy"],
    hall: ["Khi nào có buổi giảng?", "Xem lại bản ghi", "Mở thang máy"],
    health: ["Ăn uống thế nào cho lành mạnh?", "Mở bài học", "Bài tập hôm nay"],
    beauty: ["Tôi nên bắt đầu từ đâu?", "Tầng này có gì?", "Mở thang máy"],
    relation: ["Tôi hay cãi nhau với người thân", "Tầng này có gì?", "Mở thang máy"],
    finance: ["Tôi nên bắt đầu từ đâu?", "Mở bài học", "Bài tập hôm nay"],
    inner: ["Tôi bị căng thẳng", "Mở bài học", "Bài tập hôm nay"],
    market: ["Chợ có gì?", "Tầng này có gì?", "Mở thang máy"],
    museum: ["Chứng nhận là gì?", "Tầng này có gì?", "Mở thang máy"],
    garden: ["Ở đây làm gì?", "Tầng này có gì?", "Mở thang máy"],
  };
  const DUNG_TU = new Set("la va cua nhung nhu the nao khong co de cho toi ban minh duoc gi nay do mot cac nhieu lam sao hay voi trong khi thi ma nen can muon biet noi hoi ve o tai tu ra vao len xuong rat qua nua cung da dang se bi anh chi em oi a nhe nha vay thay cai ai".split(" "));

  function tl(kieu, noi, o) { return Object.assign({ kieu: kieu, noi: noi, goiY: [] }, o || {}); }
  const ten = (F, n) => (F[n - 1] ? F[n - 1].name : "");

  // Tìm số tầng trong câu: "tầng 6", "tầng sáu", "tầng mười". 0 nếu không có.
  function timSoTang(t) {
    const m = / tang (\d{1,2}|mot|hai|ba|bon|tu|nam|sau|bay|tam|chin|muoi) /.exec(" " + t + " ");
    if (!m) return 0;
    return /^\d/.test(m[1]) ? parseInt(m[1], 10) : SO_CHU[m[1]];
  }
  // Tìm tầng theo tên khi có động từ đi lại: "lên sân thượng", "đưa tôi đến chợ"
  function timTenTang(t) {
    const dong = "(?:len|xuong|den|di|qua|sang|chuyen|dua|dan|quay ve|muon toi|can toi)(?: toi| minh| ban)?";
    for (const [n, ds] of TEN_TANG) {
      const re = new RegExp(" " + dong + " (?:tang )?(?:" + ds.join("|") + ") ");
      if (re.test(" " + t + " ")) return n;
    }
    return 0;
  }
  function chuDe(t, rawLow) {
    let tot = 0, diem = 0;
    for (const [n, ds] of CHU_DE) {
      let d = 0;
      for (const k of ds) if (co(t, k)) d++;
      if (n === 6 && /tiền/.test(rawLow)) d++;
      if (d > diem) { diem = d; tot = n; }
    }
    return tot;
  }

  // Tra đoạn bài học khớp nhất với câu hỏi (đếm âm tiết chung + cụm hai âm tiết chung)
  function timDoan(L, t) {
    const tu = t.split(" ").filter((w) => w.length >= 2);
    const q = new Set(tu.filter((w) => !DUNG_TU.has(w)));
    if (!q.size) return null;
    const cap = [];
    for (let i = 0; i + 1 < tu.length; i++) if (!DUNG_TU.has(tu[i]) && !DUNG_TU.has(tu[i + 1])) cap.push(tu[i] + " " + tu[i + 1]);
    const tieuDe = new Set(bo(L.tieu_de).split(" "));
    // hỏi chung về cả bài (mọi từ đều nằm trong tiêu đề): trả phần mở đầu + ý chính
    if (q.size >= 2 && Array.from(q).every((w) => tieuDe.has(w))) return 0;
    let tot = -1, diem = 0;
    L.doan.forEach((p, i) => {
      const bp = bo(p), tp = new Set(bp.split(" "));
      let d = 0;
      q.forEach((w) => { if (tp.has(w)) d += 1; else if (tieuDe.has(w)) d += 0.5; });
      cap.forEach((c) => { if ((" " + bp + " ").indexOf(" " + c + " ") >= 0) d += 2; });
      // hòa điểm thì ưu tiên đoạn ngắn, cụ thể hơn (không vượt quá nửa điểm)
      const xet = d >= 2 ? d + (1 - Math.min(p.length, 600) / 600) * 0.4 : d;
      if (xet > diem) { diem = xet; tot = i; }
    });
    if (tot < 0 || diem < 2) return null;
    return tot;
  }
  function catNgan(s, max) {
    if (s.length <= max) return s;
    const c = s.slice(0, max), k = Math.max(c.lastIndexOf(". "), c.lastIndexOf("; "));
    return (k > max * 0.5 ? c.slice(0, k + 1) : c.replace(/\s+\S*$/, "") + "...");
  }

  function goiY(ctx) {
    const f = ctx.floors[ctx.tang - 1], g = (GOI_Y[f && f.type] || ["Tầng này có gì?", "Mở thang máy"]).slice();
    const L = ctx.baiHoc && ctx.baiHoc[ctx.tang];
    return L ? g : g.filter((x) => x !== "Mở bài học" && x !== "Bài tập hôm nay");
  }

  function traLoi(ctx) {
    const F = ctx.floors, tang = ctx.tang, f = F[tang - 1], loai = f ? f.type : "";
    const BH = ctx.baiHoc || {}, L = BH[tang];
    const raw = String(ctx.text || "").trim().slice(0, 300), rawLow = raw.toLowerCase(), t = bo(raw);
    const GY = () => goiY(ctx);
    const khacTang = (n) => n >= 1 && n <= F.length;

    if (!t) return tl("trong", "Tôi chưa nghe rõ. Bạn nói lại giúp tôi nhé.", { goiY: GY() });

    // 1. An toàn trước hết (tự hại)
    if (/tự\s*(tử|sát|vẫn)/.test(rawLow) || coMot(t, ["khong muon song", "muon chet", "ket thuc cuoc song", "ket thuc cuoc doi", "khong muon con song"])) {
      return tl("khan_cap", "Tôi rất tiếc khi nghe bạn nói vậy, và bạn không phải chịu một mình. Hãy nói ngay với người thân hoặc người bạn tin cậy, hoặc đến cơ sở y tế gần nhất. Nếu bạn đang gặp nguy hiểm, hãy gọi 115 ngay.");
    }

    // 2. Dừng, tạm biệt
    if (["dung", "thoi", "du roi", "thoi du roi", "im", "stop"].indexOf(t) >= 0) return tl("dung", "Vâng, tôi dừng ở đây. Cần gì bạn cứ gọi tôi.");
    if (coMot(t, ["tam biet", "hen gap lai", "bye", "chao nhe", "di day"])) return tl("tam_biet", "Hẹn gặp lại bạn. Chúc bạn học tốt.");

    // 3. Đồng ý với lời mời vừa rồi
    if (ctx.dangCho && ["co", "vang", "uh", "u", "duoc", "ok", "oke", "dong y", "dua di", "dua toi di", "di di", "co nhe", "co chu", "vang a", "da vang", "duoc roi", "di thoi", "ung"].indexOf(t) >= 0) {
      const a = ctx.dangCho;
      if (a.loai === "len_tang") return tl("di_chuyen", "Được, tôi đưa bạn lên tầng " + a.tang + ", " + ten(F, a.tang) + ".", { hanhDong: { loai: "len_tang", tang: a.tang } });
      if (a.loai === "mo_bai") return tl("mo_bai", "Tôi mở bài học cho bạn.", { hanhDong: { loai: "mo_bai" } });
    }

    // 4. Đi lại: thang máy, lên tầng
    const soTang = timSoTang(t), tenTang = soTang ? 0 : timTenTang(t);
    const hoiThongTin = coMot(t, ["co gi", "la gi", "noi gi", "nhu the nao", "the nao", "gom", "gioi thieu", "mo ta", "bao nhieu"]);
    if (coMot(t, ["thang may"]) && !hoiThongTin) return tl("thang_may", "Tôi mở thang máy cho bạn.", { hanhDong: { loai: "mo_thang_may" } });
    if (soTang && !hoiThongTin) {
      if (!khacTang(soTang)) return tl("di_chuyen", "Tòa nhà có " + F.length + " tầng. Bạn chọn từ 1 đến " + F.length + " nhé.");
      if (soTang === tang) return tl("di_chuyen", "Bạn đang ở tầng " + tang + ", " + f.name + " rồi.", { goiY: GY() });
      return tl("di_chuyen", "Được, tôi đưa bạn lên tầng " + soTang + ", " + ten(F, soTang) + ".", { hanhDong: { loai: "len_tang", tang: soTang } });
    }
    if (tenTang) {
      if (tenTang === tang) return tl("di_chuyen", "Bạn đang ở tầng " + tang + ", " + f.name + " rồi.", { goiY: GY() });
      return tl("di_chuyen", "Được, tôi đưa bạn lên tầng " + tenTang + ", " + ten(F, tenTang) + ".", { hanhDong: { loai: "len_tang", tang: tenTang } });
    }
    if (soTang && hoiThongTin && soTang !== tang && khacTang(soTang)) {
      const g = F[soTang - 1];
      return tl("gioi_thieu_tang", "Tầng " + soTang + " là " + g.name + ". " + g.desc + " Bạn muốn tôi đưa lên không?", { moi: { loai: "len_tang", tang: soTang }, goiY: ["Đưa tôi lên tầng " + soTang] });
    }
    if (co(t, "tang") && coMot(t, ["may", "nao"]) && coMot(t, ["dang o", "o tang", "toi o"])) return tl("o_dau", "Bạn đang ở tầng " + tang + ", " + f.name + ".", { goiY: GY() });
    if (coMot(t, ["len", "xuong", "di", "den"]) && co(t, "tang") && !soTang) return tl("hoi_tang", "Bạn muốn đến tầng mấy? Hãy nói số tầng, ví dụ \"lên tầng 6\", hoặc nói tên như \"lên sân thượng\".", { goiY: ["Mở thang máy"] });

    // 5. Sức khỏe và tiền bạc: luôn kèm lời cảnh báo
    if (/thuốc|bệnh|điều trị|triệu chứng|huyết áp|tiểu đường|ung thư|đau (bụng|đầu|ngực|lưng)|bác sĩ|chữa/.test(rawLow) || coMot(t, ["benh", "trieu chung", "dieu tri", "huyet ap", "tieu duong", "ung thu"])) {
      return tl("canh_bao_y_te", "Tôi chỉ chia sẻ thông tin giáo dục chung, không thay thế bác sĩ, không chẩn đoán và không kê thuốc. Nếu bạn đang có triệu chứng, hãy đi khám. Nếu nặng hoặc xảy ra đột ngột, gọi 115 ngay.", { goiY: GY() });
    }
    if (/đầu tư|cổ phiếu|tiền ảo|chứng khoán|lãi suất|vay/.test(rawLow) || coMot(t, ["dau tu", "co phieu", "tien ao", "coin", "chung khoan", "lai suat"])) {
      return tl("canh_bao_tai_chinh", "Tôi không tư vấn mua bán hay đầu tư cụ thể. Bước đầu nên làm là ghi lại chi tiêu bảy ngày để biết tiền đi đâu, rồi mới tính tiếp.", { goiY: GY() });
    }

    // 6. Chào hỏi, giới thiệu, hướng dẫn
    const ngan = t.split(" ").length <= 6;
    if (co(t, "cam on")) return tl("cam_on", "Không có gì. Cần gì bạn cứ hỏi tiếp.", { goiY: GY() });
    if (/^(xin chao|chao|hello|hi|alo|hey)( |$)/.test(t) && ngan) {
      const npc = f ? f.npc.replace(/^Chào mừng bạn\.\s*/, "") : "";
      return tl("chao", "Chào " + (ctx.ten || "bạn") + ". " + npc, { goiY: GY() });
    }
    if (coMot(t, ["ban la ai", "ten gi", "ai day", "ai vay", "gioi thieu ban"])) {
      const ten_ = "Tôi là cố vấn của tầng " + tang + ", " + (f ? f.name : "") + ". ";
      return tl("la_ai", ctx.ai
        ? ten_ + "Tôi là cố vấn ảo, không phải người thật hay giảng viên. Với câu hỏi tự do tôi dùng trí tuệ nhân tạo để trả lời nên có thể sai."
        : ten_ + "Tôi là chương trình trả lời tự động theo kịch bản, chưa phải giảng viên thật nên chỉ trả lời được những điều đơn giản.", { goiY: GY() });
    }
    if ((ngan && /tang nay|o day co|ban lam duoc|giup gi|huong dan|co the lam|lam gi o day|o day lam gi/.test(t)) || (hoiThongTin && co(t, "tang"))) {
      const g = f.desc + " Bạn có thể hỏi tôi về chủ đề của tầng" + (L ? ", nói \"mở bài học\"" : "") + ", hoặc nói \"lên tầng 6\" để tôi đưa bạn đi.";
      return tl("tang_nay", "Đây là tầng " + tang + ", " + f.name + ". " + g, { goiY: GY() });
    }

    // 7. Bài học
    const nhacBai = co(t, "bai") || co(t, "hoc");
    if (L && /doc bai|doc to|doc cho/.test(t)) {
      return tl("doc_bai", L.tieu_de + ". " + L.doan.join(" ") + " Bài tập nhỏ: " + L.bai_tap, { goiY: ["Mở bài học", "Bài tập hôm nay"] });
    }
    if (L && co(t, "bai tap")) return tl("bai_tap", "Bài tập nhỏ: " + L.bai_tap, { goiY: ["Mở bài học"] });
    if (L && nhacBai && coMot(t, ["tom tat", "noi gi", "noi ve", "giai thich"])) {
      return tl("tom_tat", L.tieu_de + ". " + catNgan(L.doan.slice(0, 2).join(" "), 520), { goiY: ["Mở bài học", "Bài tập hôm nay"], moi: { loai: "mo_bai" } });
    }
    if (nhacBai && /bai hoc|mo bai|hoc bai|vao hoc|hom nay hoc|hoc gi|xem bai/.test(t)) {
      if (L) return tl("mo_bai", "Bài học ở tầng này là \"" + L.tieu_de + "\". Tôi mở bài cho bạn đọc nhé.", { hanhDong: { loai: "mo_bai" } });
      const coBai = Object.keys(BH).map(Number).filter((n) => khacTang(n)).sort((a, b) => a - b);
      return tl("khong_co_bai", "Tầng này chưa có bài học." + (coBai.length ? " Hiện có bài ở " + coBai.map((n) => "tầng " + n + " " + ten(F, n)).join(", ") + "." : ""), { goiY: coBai.slice(0, 3).map((n) => "Đưa tôi lên tầng " + n) });
    }

    // 8. Chủ đề thuộc tầng khác: gợi ý đi tới đó
    const cd = chuDe(t, rawLow);
    if (cd && cd !== tang) {
      const g = F[cd - 1];
      return tl("goi_y_tang", "Chủ đề này ở tầng " + cd + ", " + g.name + ". " + g.desc + " Bạn muốn tôi đưa lên không?", { moi: { loai: "len_tang", tang: cd }, goiY: ["Đưa tôi lên tầng " + cd] });
    }

    // 9. Câu trả lời riêng của tầng
    for (const [ds, noi, gy] of DAP[loai] || []) {
      if (coMot(t, ds)) return tl("tang", noi, { goiY: gy || GY() });
    }

    // 10. Tra bài học của tầng
    if (L) {
      const i = timDoan(L, t);
      if (i !== null) {
        const noi = i === 0 && L.doan[1] ? L.doan[0] + " " + L.doan[1] : L.doan[i];
        return tl("tra_bai", catNgan(noi, 560), { goiY: ["Mở bài học", "Bài tập hôm nay"], moi: { loai: "mo_bai" } });
      }
    }

    // 11. Chưa hiểu
    return tl("khong_hieu", "Tôi chưa hiểu rõ ý bạn. Bạn thử hỏi \"tầng này có gì\"" + (L ? ", nói \"mở bài học\"" : "") + " hoặc nói \"lên tầng 6\" nhé.", { goiY: GY() });
  }

  goc.CoVan = { traLoi: traLoi, goiY: goiY, chuanHoa: bo };
})(typeof globalThis !== "undefined" ? globalThis : window);
