"use strict";
// ===== Học tại màn hình: mỗi tầng một khóa học ngắn (kiểu "learning" của hệ thống) =====
// Nội dung lấy từ chính tài liệu dự án 7Well (KDT.AMWAY_FLOORS) — không thêm số liệu hay lời hứa nào ngoài tài liệu.
// Mỗi khóa: các bài (m) -> bài kiểm tra 3 câu (q) -> đạt từ 2/3 thì hoàn thành tầng. Tiến độ lưu trong trình duyệt của người học.
(function () {
  const LEARN = [
    { n: 1, goal: "Hiểu sứ mệnh, tuyên bố và tầm nhìn của hệ thống 7Well.",
      m: [
        { t: "Slogan và sứ mệnh", p: ["Slogan: “Giúp mọi người có cuộc sống tốt đẹp hơn, khỏe mạnh hơn.”", "Sứ mệnh: trao đi giá trị làm chủ kinh doanh sức khỏe, sắc đẹp cho mọi người để xây dựng sự nghiệp kinh doanh Amway trường tồn."] },
        { t: "Tuyên bố của hệ thống", p: ["Tôi là người có giá trị.", "Quảng bá chuyển hiện thực là việc tôi làm suốt đời.", "Hỗ trợ người khác đạt được ước nguyện cuộc đời, tôi nâng cao cảnh giới cuộc sống.", "Quan niệm chuẩn, tâm thái đúng, năng lực phù hợp, tôi đơn giản có được thành công.", "Triết lý kinh doanh của hệ thống dựa trên triết lý giáo dục tận gốc."] },
        { t: "Tầm nhìn 2026 – 2028", p: ["10.000 nhà phân phối, 500 Founder Platinum và 20 Diamond.", "Đây là mục tiêu của hệ thống, không phải cam kết thu nhập cho bất kỳ cá nhân nào."] }
      ],
      q: [
        { q: "Slogan của hệ thống là gì?", o: ["Giúp mọi người có cuộc sống tốt đẹp hơn, khỏe mạnh hơn", "Làm giàu thật nhanh", "Bán hàng mọi lúc mọi nơi"], a: 0 },
        { q: "Tầm nhìn 2026 – 2028 có bao nhiêu Diamond?", o: ["5", "20", "500"], a: 1 },
        { q: "Tầm nhìn 2026 – 2028 là gì?", o: ["Cam kết thu nhập cho mọi người", "Mục tiêu của hệ thống", "Quy định bắt buộc"], a: 1 }
      ] },
    { n: 2, goal: "Biết tầng Chăm sóc dành cho ai và các chương trình theo ngày.",
      m: [
        { t: "Tầng này dành cho ai", p: ["Người đang gặp vấn nạn về sức khỏe: thiếu năng lượng, suy dinh dưỡng, bệnh lý nhẹ (hệ tiêu hóa, miễn dịch, tim mạch…).", "Người có vấn đề về sắc đẹp: da sạm, lão hóa sớm, rụng tóc, cơ thể thiếu cân đối.", "Mục tiêu: xử lý vấn đề hiện tại bằng giải pháp dinh dưỡng từ sản phẩm Nutrilite, Artistry; giúp khách hàng thấy kết quả rõ ràng để tạo lòng tin và sự gắn kết."] },
        { t: "Các chương trình chăm sóc", p: ["21 ngày nâng cao hệ miễn dịch.", "30 ngày cải thiện hệ tiêu hóa.", "10 ngày bổ sung Collagen làm sáng da.", "15 ngày cải thiện tóc và da."] },
        { t: "Theo dõi và chia sẻ", p: ["Lên kế hoạch sử dụng sản phẩm phù hợp với từng nhóm khách hàng.", "Nhà phân phối hoặc chuyên gia theo dõi kết quả từng giai đoạn, tổ chức các buổi minh họa và chia sẻ hiện thực sử dụng sản phẩm.", "Lưu ý: Nutrilite là thực phẩm bảo vệ sức khỏe, không phải thuốc và không thay thế thuốc chữa bệnh."] }
      ],
      q: [
        { q: "Chương trình nào kéo dài 10 ngày?", o: ["Nâng cao hệ miễn dịch", "Bổ sung Collagen làm sáng da", "Cải thiện tóc và da"], a: 1 },
        { q: "Nâng cao hệ miễn dịch kéo dài bao nhiêu ngày?", o: ["21 ngày", "30 ngày", "15 ngày"], a: 0 },
        { q: "Nutrilite là gì?", o: ["Thuốc chữa bệnh", "Thực phẩm bảo vệ sức khỏe", "Mỹ phẩm"], a: 1 }
      ] },
    { n: 3, goal: "Nắm các lớp học nâng tầm nhận thức về sức khỏe, sắc đẹp.",
      m: [
        { t: "Mục đích của tầng", p: ["Dành cho khách hàng muốn hiểu rõ vai trò của dinh dưỡng và khoa học chăm sóc sức khỏe, sắc đẹp, và cho Nhà phân phối mới.", "Mục tiêu: trang bị kiến thức cơ bản và chuyên sâu; giúp khách hàng chủ động hơn trong việc chăm sóc bản thân.", "Lớp định kỳ: Nhận thức đủ đầy về dinh dưỡng Nutrilite ứng dụng vào ăn uống hằng ngày; Nhận thức đủ đầy về sản phẩm Artistry trong chăm sóc da hằng ngày."] },
        { t: "Các lớp học", p: ["Chuyên gia dinh dưỡng Nutrilite: đào tạo Nhà phân phối thành chuyên gia tư vấn dinh dưỡng đáng tin cậy.", "Thấu hiểu làn da: kết hợp sản phẩm Artistry trong quy trình chăm sóc da.", "Khoa học thể thao và vận động: kết hợp Nutrilite để tăng hiệu quả tập luyện.", "Dinh dưỡng chế biến món ăn: dùng nồi, nước rửa chén của Amway khi nấu ăn.", "Nhận thức về Khí trong đời sống, nhận thức về Nước trong cuộc sống, và các workshop theo chuyên đề."] },
        { t: "Cách học", p: ["Sự kiện trực tiếp và trực tuyến cho cộng đồng.", "Nền tảng học trực tuyến có tài liệu, video giảng dạy, cẩm nang dinh dưỡng Nutrilite.", "Các nhóm học tập để chia sẻ kiến thức và kinh nghiệm."] }
      ],
      q: [
        { q: "Lớp “Thấu hiểu làn da” gắn với thương hiệu nào?", o: ["Nutrilite", "Artistry", "Khí và Nước"], a: 1 },
        { q: "Có thể học bằng hình thức nào?", o: ["Chỉ trực tiếp", "Chỉ trực tuyến", "Trực tiếp và trực tuyến"], a: 2 },
        { q: "Tầng 3 nhằm mục đích gì?", o: ["Nâng tầm nhận thức", "Điều hành tài chính", "Họp Hội đồng"], a: 0 }
      ] },
    { n: 4, goal: "Biết các chương trình chuyên đề để chủ động giữ sức khỏe, sắc đẹp lâu dài.",
      m: [
        { t: "Dành cho ai", p: ["Người đã giải quyết được vấn đề sức khỏe, sắc đẹp ban đầu và mong muốn chăm sóc lâu dài; người có ý thức cao về lối sống lành mạnh và sắc đẹp bền vững.", "Mục tiêu: xây dựng lối sống bền vững, tự tin làm chủ sức khỏe và sắc đẹp; giải pháp cá nhân hóa để duy trì kết quả."] },
        { t: "Chương trình chuyên đề", p: ["60 ngày chuẩn hóa tế bào.", "30 ngày trẻ hóa làn da.", "21 ngày cải thiện vóc dáng.", "100 ngày vận động nâng tầm sức khỏe.", "100 ngày thay đổi sức khỏe gia đình bạn."] },
        { t: "Lộ trình cá nhân", p: ["Thiết kế lộ trình dài hạn: mỗi nhóm khách hàng có kế hoạch cụ thể theo tháng hoặc quý.", "Tạo động lực bằng câu chuyện thực tế từ khách hàng và Nhà phân phối; tư vấn liên tục để khách hàng gắn bó với lộ trình."] }
      ],
      q: [
        { q: "Chương trình nào kéo dài 60 ngày?", o: ["Chuẩn hóa tế bào", "Trẻ hóa làn da", "Cải thiện vóc dáng"], a: 0 },
        { q: "Có bao nhiêu chương trình kéo dài 100 ngày?", o: ["1", "2", "3"], a: 1 },
        { q: "Tầng 4 dành cho người ở giai đoạn nào?", o: ["Đã xử lý xong vấn đề ban đầu", "Mới bắt đầu có vấn đề", "Chỉ là khách tham quan"], a: 0 }
      ] },
    { n: 5, goal: "Làm quen với lớp Thấu hiểu nội tâm qua các câu tuyên bố của hệ thống.",
      m: [
        { t: "Lớp thấu hiểu nội tâm", p: ["Mở lớp thấu hiểu nội tâm là hoạt động đầu tiên trong cấu trúc hoạt động của hệ thống.", "Tuyên bố: “Trân trọng biết ơn ở tình, bao dung ở tánh, an vui ở tâm, tôi bảo hộ mình và thân hữu xung quanh.”"] },
        { t: "Biết – Tin – Hiểu", p: ["Tam giác hiện thực.", "Cấu trúc con người.", "Công thức cội nguồn."] },
        { t: "Bốn lĩnh vực làm chủ", p: ["Tuyên bố: “Biết – Tin – Hiểu tam giác hiện thực, cấu trúc con người, công thức cội nguồn, tôi làm chủ tài chính, làm chủ sức khỏe, làm chủ mối quan hệ, làm chủ nội tâm.”"] }
      ],
      q: [
        { q: "Ba chữ của lớp nội tâm là gì?", o: ["Biết – Tin – Hiểu", "Nghe – Nói – Làm", "Học – Hành – Giữ"], a: 0 },
        { q: "Theo tuyên bố, Biết – Tin – Hiểu giúp làm chủ những gì?", o: ["Chỉ tài chính", "Tài chính, sức khỏe, mối quan hệ, nội tâm", "Chỉ sắc đẹp"], a: 1 },
        { q: "Điền vào tuyên bố: “Trân trọng biết ơn ở tình, bao dung ở tánh, an vui ở …”", o: ["tâm", "nhà", "việc"], a: 0 }
      ] },
    { n: 6, goal: "Nhớ 7 sự giàu và hiểu vì sao cộng đồng là nơi củng cố niềm tin.",
      m: [
        { t: "Làm giàu toàn diện", p: ["Hỗ trợ phát triển toàn diện về Sức khỏe, Nội tâm, Mối quan hệ và Tài chính thông qua cộng đồng gắn kết."] },
        { t: "7 sự giàu", p: ["Giàu trí tuệ · giàu tâm thái · giàu nhân cách · giàu phẩm chất · giàu năng lực · giàu thể chất · giàu vật chất.", "Giàu vật chất đi cùng nhận thức đủ đầy về tiền."] },
        { t: "Cộng đồng", p: ["Sinh hoạt cộng đồng củng cố niềm tin, thúc đẩy hợp tác bền vững."] }
      ],
      q: [
        { q: "Có bao nhiêu sự giàu?", o: ["4", "7", "10"], a: 1 },
        { q: "Sự giàu nào đi cùng nhận thức đủ đầy về tiền?", o: ["Giàu trí tuệ", "Giàu thể chất", "Giàu vật chất"], a: 2 },
        { q: "Sinh hoạt cộng đồng giúp gì?", o: ["Củng cố niềm tin, hợp tác bền vững", "Giảm chi phí", "Thay thế đào tạo"], a: 0 }
      ] },
    { n: 7, goal: "Nắm lộ trình đào tạo của Ban Đào tạo và Phát triển.",
      m: [
        { t: "Vai trò của ban", p: ["Lộ trình đào tạo rõ ràng cho Nhà phân phối mới và Nhà lãnh đạo 7Well."] },
        { t: "Lộ trình", p: ["Từ kiến thức sản phẩm cơ bản đến kỹ năng bán hàng và phát triển đội nhóm, cùng với bài học làm người."] },
        { t: "Chuyên gia và thương hiệu cá nhân", p: ["Đào tạo chuyên gia dinh dưỡng Nutrilite và kỹ năng tư vấn, giúp Nhà phân phối trở thành người dẫn dắt đáng tin cậy trong lĩnh vực sức khỏe và sắc đẹp.", "Xây thương hiệu cá nhân cho Nhà phân phối, giao lưu học hỏi giữa các hệ thống."] }
      ],
      q: [
        { q: "Bước đầu tiên của lộ trình là gì?", o: ["Phát triển đội nhóm", "Kiến thức sản phẩm cơ bản", "Làm người"], a: 1 },
        { q: "Ngoài kiến thức và kỹ năng, lộ trình còn dạy điều gì?", o: ["Làm người", "Đầu tư chứng khoán", "Không dạy thêm gì"], a: 0 },
        { q: "Ban Đào tạo đào tạo cho ai?", o: ["Chỉ khách tham quan", "Nhà phân phối mới và Nhà lãnh đạo", "Chỉ nhân viên văn phòng"], a: 1 }
      ] },
    { n: 8, goal: "Hiểu Ban Vận hành và Hỗ trợ Kinh doanh làm gì cho mỗi thành viên.",
      m: [
        { t: "Nhiệm vụ của ban", p: ["Quy chế, quy trình, quy định hoạt động; kế hoạch tài chính phát triển và vận hành hệ thống."] },
        { t: "Hỗ trợ cá nhân hóa", p: ["Mỗi thành viên có lộ trình phát triển riêng theo nhu cầu và mục tiêu.", "Hỗ trợ liên tục giữa các tuyến để phát triển đồng đều."] },
        { t: "Bốn mảng làm việc", p: ["Quy chế, quy trình, quy định hoạt động.", "Lộ trình đào tạo cho Nhà phân phối mới và Nhà lãnh đạo.", "Chiến lược phát triển khách hàng: chân dung khách hàng; thu hút, kết nối, gắn kết khách hàng.", "Kế hoạch tài chính phát triển và vận hành hệ thống."] }
      ],
      q: [
        { q: "Mỗi thành viên có lộ trình thế nào?", o: ["Giống nhau cho mọi người", "Riêng theo nhu cầu và mục tiêu", "Không cần lộ trình"], a: 1 },
        { q: "Hỗ trợ giữa các tuyến nhằm?", o: ["Phát triển đồng đều", "Cạnh tranh nội bộ", "Giảm số người"], a: 0 },
        { q: "Ban này phụ trách điều gì?", o: ["Quy chế, quy trình vận hành", "Biên tập video", "Thiết kế sản phẩm"], a: 0 }
      ] },
    { n: 9, goal: "Biết môi trường 7Well và 6 chữ vàng trong hành động.",
      m: [
        { t: "Môi trường thích ở gần", p: ["Vui vẻ · hy vọng · niềm tin · trí tuệ · trân trọng biết ơn · yêu thương · bao dung · khiêm tốn · chân thật."] },
        { t: "6 chữ vàng", p: ["Đơn giản mà làm · vui vẻ mà làm · tin tưởng mà làm · nhẹ nhàng mà làm · thường xuyên làm · dụng tâm làm."] },
        { t: "Truyền thông", p: ["Quảng bá và công bố dự án, sự kiện trực tiếp và trực tuyến; xây văn hóa gắn kết toàn diện."] }
      ],
      q: [
        { q: "Có bao nhiêu chữ vàng?", o: ["3", "6", "9"], a: 1 },
        { q: "Chữ nào là một trong các chữ vàng?", o: ["Dụng tâm", "Vội vàng", "Cạnh tranh"], a: 0 },
        { q: "Ban Văn hóa và Truyền thông xây môi trường như thế nào?", o: ["Thích ở gần", "Nghiêm khắc", "Khép kín"], a: 0 }
      ] },
    { n: 10, goal: "Hiểu vai trò của Hội đồng Lãnh đạo, tầm nhìn và tôn chỉ.",
      m: [
        { t: "Hội đồng và Cố vấn", p: ["Hội đồng lãnh đạo hệ thống gồm 10 thành viên, định hướng 20, cùng Cố vấn chiến lược; đặt tầm nhìn và theo dõi mục tiêu."] },
        { t: "Chân dung nhà lãnh đạo", p: ["Trí tuệ học giả · Tâm thái an vui · Nhân cách kiện toàn · Phẩm chất ưu tú · Năng lực xuất chúng.", "Thân hình người mẫu · Sức khỏe người sắt · Quảng bá siêu phàm · Giao tiếp thông thái · Luật sắt bản thân.", "Tầm nhìn thấu suốt · Thấu hiểu nhân sinh · Bác ái lĩnh chúng · Đức hành thiên hạ.", "Tóm lại: Doanh nhân văn hóa – Lãnh đạo toàn năng."] },
        { t: "Tôn chỉ và tầm nhìn", p: ["Tôn chỉ: Doanh chủ xây dựng con người – con người xây dựng kinh doanh.", "Công thức kinh doanh: Chuồng bồ câu – Bướm tụ.", "Tầm nhìn 2026 – 2028: 10.000 nhà phân phối, 500 Founder Platinum, 20 Diamond (mục tiêu của hệ thống, không phải cam kết thu nhập)."] }
      ],
      q: [
        { q: "Hội đồng lãnh đạo hệ thống có bao nhiêu thành viên?", o: ["5", "10", "20"], a: 1 },
        { q: "Tôn chỉ của hệ thống là gì?", o: ["Doanh chủ xây dựng con người – con người xây dựng kinh doanh", "Bán thật nhiều", "Đi nhanh hơn người khác"], a: 0 },
        { q: "Chân dung nhà lãnh đạo 7Well là?", o: ["Doanh nhân văn hóa – Lãnh đạo toàn năng", "Nhà đầu tư ngắn hạn", "Chuyên gia kỹ thuật"], a: 0 }
      ] }
  ];
  KDT.AMWAY_LEARN = LEARN;

  // ---------- tiến độ (lưu trong trình duyệt, không gửi đi đâu) ----------
  const KEY = "kdtAmwayLearn"; let mem = null;
  function load() { if (mem) return mem; try { mem = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { mem = {}; } return mem; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }
  function rec(n) { const d = load(); if (!d[n]) d[n] = { v: [], s: -1 }; return d[n]; }
  function info(n) { const L = LEARN[n - 1], r = rec(n), done = L.m.filter((x, i) => r.v[i]).length; return { mods: L.m.length, done: done, score: r.s, passed: r.s >= 2, total: L.q.length }; }
  function floorsDone() { let c = 0; for (let n = 1; n <= LEARN.length; n++) if (info(n).passed) c++; return c; }
  KDT.amwayLearnInfo = info; KDT.amwayLearnDone = floorsDone;

  // ---------- giao diện (tự dựng DOM + CSS) ----------
  const css = document.createElement("style");
  css.textContent = "#learn{position:fixed;inset:0;z-index:45;display:none;align-items:center;justify-content:center;background:rgba(5,14,20,.78);padding:10px}" +
    "#learn .lbox{width:min(900px,100%);max-height:94vh;display:flex;flex-direction:column;border-radius:20px;overflow:hidden;background:#12232d;border:1px solid rgba(255,255,255,.14);color:#eef5f8;font-family:'Times New Roman',serif}" +
    "#learn .lh{display:flex;align-items:center;gap:12px;padding:12px 16px;background:var(--lc,#2f8fa5);color:#fff}" +
    "#learn .lh b{font-size:21px;flex:1}#learn .lh small{display:block;font-weight:normal;font-size:14.5px;opacity:.92}" +
    "#learn .lb{display:flex;flex:1;min-height:0}#learn .ls{flex:0 0 230px;padding:10px;background:rgba(255,255,255,.05);overflow:auto;scrollbar-width:none}#learn .ls::-webkit-scrollbar{display:none}#learn .lm{scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.3) transparent}" +
    "#learn .li{display:flex;gap:8px;align-items:center;padding:9px 10px;margin:4px 0;border-radius:12px;font-size:16px;cursor:pointer;line-height:1.25}" +
    "#learn .li:hover{background:rgba(255,255,255,.09)}#learn .li.on{background:var(--lc,#2f8fa5);color:#fff}#learn .li i{font-style:normal;flex:0 0 22px;height:22px;border-radius:50%;border:2px solid rgba(255,255,255,.5);display:flex;align-items:center;justify-content:center;font-size:13px}#learn .li.ok i{background:#43a047;border-color:#43a047;color:#fff}" +
    "#learn .lm{flex:1;padding:16px 20px;overflow:auto;touch-action:pan-y;user-select:text}" +
    "#learn .lm h3{margin:0 0 10px;font-size:23px;color:#ffd48a}#learn .lm p{margin:8px 0;font-size:19px;line-height:1.45}" +
    "#learn .lm .q{font-size:20px;margin:14px 0 6px;font-weight:bold}#learn .lm .op{display:block;width:100%;text-align:left;margin:6px 0;padding:10px 14px;border-radius:12px;border:2px solid rgba(255,255,255,.22);background:rgba(255,255,255,.06);color:#eef5f8;font:inherit;font-size:18px;cursor:pointer}" +
    "#learn .lm .op.good{border-color:#43a047;background:rgba(67,160,71,.25)}#learn .lm .op.bad{border-color:#ef5350;background:rgba(239,83,80,.22)}" +
    "#learn .lf2{display:flex;align-items:center;gap:10px;padding:10px 16px;border-top:1px solid rgba(255,255,255,.12);flex-wrap:wrap}" +
    "#learn .bar{flex:1;min-width:120px;height:10px;border-radius:6px;background:rgba(255,255,255,.15);overflow:hidden}#learn .bar i{display:block;height:100%;background:#43a047}" +
    "#learn .lbtn{min-height:42px;padding:0 16px;border-radius:21px;border:0;font:inherit;font-size:17px;font-weight:bold;cursor:pointer;background:rgba(255,255,255,.14);color:#fff}#learn .lbtn.go{background:#4fd8cc;color:#052a2e}" +
    "#learnBtn{position:fixed;z-index:12;left:50%;bottom:calc(190px + var(--sa,0px));transform:translateX(-50%);display:none}" +
    "@media(max-width:640px){#learn .lb{flex-direction:column}#learn .ls{flex:0 0 auto;max-height:30vh;display:flex;gap:6px;overflow-x:auto;padding:6px}#learn .li{flex:0 0 auto;margin:0;white-space:nowrap}#learn .lm p{font-size:17.5px}}";
  document.head.appendChild(css);
  const root = document.createElement("div"); root.id = "learn"; document.body.appendChild(root);
  let st = { n: 0, step: 0, ans: [], done: false };
  // giọng đọc bài học: file thu sẵn giong/learn-<tầng>-<bài>.mp3 (TaoGiong.bat tạo); bật/tắt nhớ trong trình duyệt
  let audio = null, voiceOn = true; try { voiceOn = localStorage.getItem("kdtLearnVoice") !== "0"; } catch (e) {}
  function stopVoice() { if (audio) { try { audio.pause(); } catch (e) {} audio = null; } }
  function playVoice() {
    stopVoice(); const L = LEARN[st.n - 1]; if (!voiceOn || !L || st.step >= L.m.length) return;
    const f = KDT.AMWAY_AUDIO && KDT.AMWAY_AUDIO["learn-" + st.n + "-" + st.step]; if (!f) return;
    try { audio = new Audio("giong/" + f); const p = audio.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { audio = null; }
  }

  function render() {
    const L = LEARN[st.n - 1], fd = KDT.AMWAY_FLOORS[st.n - 1], r = rec(st.n), M = L.m.length, quizAt = M;
    let side = "";
    L.m.forEach((m, i) => { side += '<div class="li' + (st.step === i ? " on" : "") + (r.v[i] ? " ok" : "") + '" data-s="' + i + '"><i>' + (r.v[i] ? "✓" : i + 1) + "</i>" + m.t + "</div>"; });
    side += '<div class="li' + (st.step === quizAt ? " on" : "") + (r.s >= 2 ? " ok" : "") + '" data-s="' + quizAt + '"><i>' + (r.s >= 2 ? "✓" : "?") + "</i>Kiểm tra (" + L.q.length + " câu)</div>";
    let body = "";
    if (st.step < M) { body = "<h3>" + L.m[st.step].t + "</h3>" + L.m[st.step].p.map((x) => "<p>" + x + "</p>").join(""); }
    else if (!st.done) {
      body = "<h3>Kiểm tra cuối tầng</h3>"; L.q.forEach((q, qi) => {
        body += '<div class="q">' + (qi + 1) + ". " + q.q + "</div>";
        q.o.forEach((o, oi) => { const picked = st.ans[qi] !== undefined, cls = picked ? (oi === q.a ? " good" : st.ans[qi] === oi ? " bad" : "") : ""; body += '<button class="op' + cls + '" data-q="' + qi + '" data-o="' + oi + '"' + (picked ? " disabled" : "") + ">" + o + "</button>"; });
      });
      if (st.ans.filter((x) => x !== undefined).length === L.q.length) { const sc = st.ans.filter((x, i) => x === L.q[i].a).length; body += '<p style="margin-top:14px"><b style="color:' + (sc >= 2 ? "#8be28f" : "#ffb4a2") + '">Kết quả: ' + sc + "/" + L.q.length + (sc >= 2 ? " — Đạt! Bạn đã hoàn thành tầng " + st.n + "." : " — Chưa đạt, hãy xem lại các bài rồi làm lại.") + "</b></p>"; }
    }
    const all = floorsDone(), pct = Math.round(all / LEARN.length * 100);
    const fin = st.step >= M && st.ans.filter((x) => x !== undefined).length === L.q.length;
    let nextBtn = "";
    if (st.step < M) nextBtn = '<button class="lbtn go" id="lnNext">' + (st.step === M - 1 ? "Làm bài kiểm tra ›" : "Bài tiếp ›") + "</button>";
    else if (fin) nextBtn = '<button class="lbtn" id="lnAgain">Làm lại</button>' + (st.n < LEARN.length ? '<button class="lbtn go" id="lnFloor">Sang tầng ' + (st.n + 1) + " ›</button>" : "");
    root.innerHTML = '<div class="lbox" style="--lc:' + fd.mau + '"><div class="lh"><b>Tầng ' + st.n + " · " + fd.ten + "<small>" + L.goal + '</small></b><button class="lbtn" id="lnClose">✕ Đóng</button></div>' +
      '<div class="lb"><div class="ls">' + side + '</div><div class="lm">' + body + "</div></div>" +
      '<div class="lf2"><button class="lbtn" id="lnVoice">' + (voiceOn ? "🔊 Đọc bài: bật" : "🔈 Đọc bài: tắt") + '</button><span>Lộ trình: ' + all + "/" + LEARN.length + ' tầng</span><div class="bar"><i style="width:' + pct + '%"></i></div>' + (all === LEARN.length ? "<b style='color:#ffd48a'>★ Hoàn thành toàn bộ lộ trình!</b>" : "") + nextBtn + "</div></div>";
    root.querySelector("#lnClose").onclick = close;
    root.querySelector("#lnVoice").onclick = () => { voiceOn = !voiceOn; try { localStorage.setItem("kdtLearnVoice", voiceOn ? "1" : "0"); } catch (e) {} if (voiceOn) playVoice(); else stopVoice(); render(); };
    root.querySelectorAll(".li").forEach((e) => (e.onclick = () => go(+e.dataset.s)));
    root.querySelectorAll(".op").forEach((e) => (e.onclick = () => answer(+e.dataset.q, +e.dataset.o)));
    const nx = root.querySelector("#lnNext"); if (nx) nx.onclick = () => go(st.step + 1);
    const ag = root.querySelector("#lnAgain"); if (ag) ag.onclick = () => { st.ans = []; st.done = false; render(); };
    const nf = root.querySelector("#lnFloor"); if (nf) nf.onclick = () => { const n = st.n + 1; if (KDT.amwayLearnGoFloor) KDT.amwayLearnGoFloor(n); open(n); };
    const lm = root.querySelector(".lm"); if (lm) lm.scrollTop = 0;
  }
  function go(s) {
    const L = LEARN[st.n - 1]; if (st.step < L.m.length) { rec(st.n).v[st.step] = true; save(); }     // đã xem bài hiện tại
    st.step = s; if (s === L.m.length && st.ans.length === L.q.length) { /* giữ kết quả */ } render(); refresh(); playVoice();
  }
  function answer(qi, oi) {
    st.ans[qi] = oi; const L = LEARN[st.n - 1];
    if (st.ans.filter((x) => x !== undefined).length === L.q.length) { const sc = st.ans.filter((x, i) => x === L.q[i].a).length; const r = rec(st.n); if (sc > r.s) { r.s = sc; save(); } refresh(); }
    render();
  }
  function open(n) { n = n || 1; if (!LEARN[n - 1]) return; const r = rec(n); st = { n: n, step: 0, ans: [], done: false }; root.style.display = "flex"; render(); playVoice(); }
  function close() { stopVoice(); root.style.display = "none"; st.n = 0; refresh(); }
  function refresh() { if (KDT.amwayRefreshScreens) KDT.amwayRefreshScreens(); if (KDT.amwayLearnChanged) KDT.amwayLearnChanged(); }
  KDT.amwayLearn = { open: open, close: close, isOpen: () => root.style.display === "flex", playing: () => !!(audio && !audio.paused), info: info, done: floorsDone, reset: () => { mem = {}; save(); refresh(); } };
})();
