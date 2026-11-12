"use strict";
// ===== Nội dung "Hành trình Amway" trong sảnh Tòa nhà Amway (tầng 1) =====
// Chỉ chứa DỮ LIỆU (chữ). Nạp trước kdt-amway-trong.js (dựng trạm trưng bày) và khu-do-thi.js (thuyết minh).
//
// NGUỒN (xem ../../tu-lieu/amway-nguon-cong-khai.md, có link và mức tin cậy từng ý):
//   - Trang chính thức đã đọc: amwayglobal.com/our-story (+ /founders), amway.com.vn (our-story, about-amway, ourFounders, amway-global, nhà máy Bình Dương).
//   - Trang amway.com (Nutrilite, Artistry, lịch sử) bị chặn khi tải tự động: chỉ có đoạn trích tìm kiếm; các ý đó ghi "theo Amway".
// ĐÃ BỎ vì lệch nhau hoặc chưa xác minh: doanh số 1980, xếp hạng "số 1 thế giới", số nhà phân phối/doanh thu hiện tại, thuyền buồm, thời chiến của Rehnborg.
// Trước khi dùng chính thức (đào tạo, tuyển dụng) PHẢI đối chiếu với tài liệu chính thức của Amway và được người phụ trách hệ thống duyệt.
// Sửa/bổ sung trạm: thêm phần tử vào mảng (tối đa 7 trạm vừa sảnh; thêm nữa thì phải mở rộng cách xếp trạm trong kdt-amway-trong.js).
// Số năm viết bằng chữ số; khi đọc thành tiếng khu-do-thi.js tự đổi sang chữ (hàm docSo).
// Trường: id, ten (tên trạm), nam (chữ lớn trên bảng), tom (các ý ngắn trên bảng), noi (các đoạn thuyết minh, mỗi đoạn được đọc rồi hiện phụ đề), icon (hình đặt trên bục).
KDT.AMWAY_STORY = [
  {
    id: "chao", ten: "Chào mừng đến Tòa nhà Amway", nam: "7Well", icon: "globe",
    tom: ["Hệ thống 7Well", "Hành trình 7 trạm, mỗi trạm khoảng một phút", "Từ hai người bạn đến hôm nay"],
    noi: [
      "Chào mừng bạn đến Tòa nhà Amway của hệ thống 7Well.",
      "Trước khi lên các tầng, mời bạn đi một vòng ngắn qua những câu chuyện đã hình thành nên Amway: hai người bạn sáng lập, nhà Nutrilite, ngày Amway ra đời, hành trình ra thế giới, và Amway tại Việt Nam.",
      "Mỗi trạm chỉ khoảng một phút. Bạn có thể dừng, nghe lại, hoặc tự đi tiếp bất cứ lúc nào."
    ]
  },
  {
    id: "hai-nguoi-ban", ten: "Hai người bạn thuở học trò", nam: "Hai người bạn", icon: "chairs",
    tom: ["Rich DeVos (1926–2018) và Jay Van Andel (1924–2004)", "Bạn từ thời trung học ở Grand Rapids, Michigan", "Bốn nguyên tắc: Tự do · Gia đình · Hy vọng · Tưởng thưởng"],
    noi: [
      "Rich DeVos và Jay Van Andel là bạn từ thời trung học ở thành phố Grand Rapids, bang Michigan, nước Mỹ. Ông Jay sinh năm 1924, ông Rich sinh năm 1926.",
      "Theo trang chính thức của Amway, hai người từng giao ước sẽ cùng nhau làm doanh nhân. Trước khi có Amway, họ mở một trường dạy bay và một nhà hàng phục vụ ngay trên xe, kiểu drive-in.",
      "Ông Rich từng nói: “Chúng tôi chỉ là hai chàng trai ở Ada, Michigan, muốn có một doanh nghiệp của riêng mình.”",
      "Bốn nguyên tắc nền tảng mà hai nhà đồng sáng lập để lại là: Tự do, Gia đình, Hy vọng và Tưởng thưởng."
    ]
  },
  {
    id: "nutrilite", ten: "Nutrilite và Carl Rehnborg", nam: "1934", icon: "plant",
    tom: ["Carl Rehnborg lập Nutrilite năm 1934", "Trang trại đầu tiên khoảng 3,6 mẫu Anh ở California (theo Amway)", "1949: Jay và Rich bắt đầu làm nhà phân phối Nutrilite"],
    noi: [
      "Câu chuyện Nutrilite bắt đầu từ ông Carl Rehnborg, một người Mỹ rất quan tâm đến dinh dưỡng. Ông lập công ty Nutrilite năm 1934.",
      "Theo Amway, trang trại đầu tiên của ông chỉ khoảng ba phẩy sáu mẫu Anh, ở thung lũng San Fernando, bang California. Ông muốn tự tay trông nom cây từ hạt giống đến lúc thu hoạch, và không dùng thuốc diệt cỏ hay thuốc trừ sâu hóa học.",
      "Năm 1949, Jay và Rich bắt đầu làm nhà phân phối Nutrilite. Đó là lần đầu hai người làm quen với mô hình bán hàng trực tiếp.",
      "Ngày nay Amway cho biết họ sở hữu và vận hành gần 6.000 mẫu Anh đất hữu cơ có chứng nhận ở Mexico, Brazil và bang Washington của Mỹ.",
      "Xin lưu ý: Nutrilite là thực phẩm bảo vệ sức khỏe, không phải thuốc và không có tác dụng thay thế thuốc chữa bệnh."
    ]
  },
  {
    id: "amway-ra-doi", ten: "1959: Amway ra đời", nam: "1959", icon: "house",
    tom: ["Hai người lập Amway tại Ada, Michigan", "Bắt đầu trong tầng hầm nhà riêng", "Sản phẩm đầu tiên: nước tẩy rửa hữu cơ dạng lỏng, sau gọi là L.O.C."],
    noi: [
      "Năm 1959, hai người bạn lập ra Amway tại thị trấn Ada, bang Michigan. Những ngày đầu, công ty hoạt động ngay trong tầng hầm nhà riêng của mỗi người.",
      "Sản phẩm đầu tiên là một chất tẩy rửa hữu cơ dạng lỏng, sau này gọi là L.O.C. Amway mô tả đây là một trong những chất tẩy rửa đa dụng phân hủy sinh học sớm nhất thế giới.",
      "Đến nay trụ sở của Amway vẫn nằm ở Ada, trên chính khu đất nơi công ty được lập, và vẫn là doanh nghiệp thuộc sở hữu gia đình."
    ]
  },
  {
    id: "ra-the-gioi", ten: "Từ Ada ra thế giới · Artistry", nam: "1962 · 1968 · 1972", icon: "world",
    tom: ["1962: văn phòng quốc tế đầu tiên, Ontario, Canada", "1968: ra mắt Artistry, 11 sản phẩm, 37 sắc màu", "1972: Amway mua Nutrilite · 2015: thêm XS"],
    noi: [
      "Năm 1962, Amway mở văn phòng quốc tế đầu tiên ở London, bang Ontario, Canada. Đó là bước đầu tiên ra khỏi nước Mỹ.",
      "Năm 1968, Amway ra mắt Artistry, thương hiệu chăm sóc da và trang điểm, với mười một sản phẩm và ba mươi bảy sắc màu.",
      "Năm 1972, Amway mua thương hiệu Nutrilite, nhờ vậy dinh dưỡng, làm đẹp và đồ dùng gia đình cùng nằm dưới một mái nhà. Trong thập niên 1990, Amway mở rộng thêm ba mươi ba thị trường, và năm 2015 mua thêm thương hiệu XS.",
      "Hiện nay Amway cho biết họ có mặt tại hơn 100 quốc gia và vùng lãnh thổ, trên sáu châu lục."
    ]
  },
  {
    id: "viet-nam", ten: "Amway tại Việt Nam", nam: "2008", icon: "factory",
    tom: ["Trang chính thức ghi Amway Việt Nam thành lập năm 2008", "Nhà máy tại VSIP II-A, Bình Dương, hoạt động từ năm 2015", "Hoạt động theo giấy phép bán hàng đa cấp do cơ quan nhà nước cấp"],
    noi: [
      "Trang giới thiệu của Amway Việt Nam ghi công ty được thành lập năm 2008. Giấy chứng nhận đăng ký doanh nghiệp đầu tiên ở chân trang thì cấp từ năm 2006, hai mốc này chưa được giải thích rõ.",
      "Năm 2015, Amway đưa vào hoạt động nhà máy tại Khu công nghiệp Việt Nam – Singapore, VSIP II-A, tỉnh Bình Dương. Nhà máy rộng gần 55.000 mét vuông, vốn đầu tư 25 triệu đô la Mỹ, và đã nhận các chứng nhận quốc tế về quản lý chất lượng và an toàn thực phẩm.",
      "Amway cho biết hơn 70 phần trăm nước thải sản xuất được tái sử dụng để tưới cây và nuôi cá.",
      "Amway Việt Nam hoạt động theo giấy phép bán hàng đa cấp do cơ quan quản lý nhà nước cấp. Nhà phân phối nên luôn đọc kỹ quy định và chính sách chính thức của công ty."
    ]
  },
  {
    id: "den-7wat", ten: "Từ câu chuyện Amway đến 7Well", nam: "7Well", icon: "seven",
    tom: ["Tôn chỉ: doanh chủ xây dựng con người, con người xây dựng kinh doanh", "Sứ mệnh: trao đi giá trị làm chủ kinh doanh sức khỏe, sắc đẹp", "Mục tiêu 2026–2028: 10.000 · 500 · 20"],
    noi: [
      "Từ hai người bạn, từ một bàn tay làm việc trong tầng hầm, Amway đã đi rất xa. Hệ thống 7Well muốn tiếp nối tinh thần ấy bằng một tôn chỉ: doanh chủ xây dựng con người, con người xây dựng kinh doanh.",
      "Sứ mệnh của 7Well là trao đi giá trị làm chủ kinh doanh sức khỏe, sắc đẹp cho mọi người, để xây dựng sự nghiệp kinh doanh Amway trường tồn.",
      "Mục tiêu của hệ thống trong giai đoạn 2026–2028 là 10.000 nhà phân phối, 500 Founder Platinum và 20 Diamond. Đây là mục tiêu của hệ thống, không phải cam kết thu nhập cho bất kỳ ai.",
      "Mời bạn đi thang máy để thăm từng tầng."
    ]
  }
];
KDT.AMWAY_STORY_NOTE = "Tổng hợp từ trang chính thức của Amway (toàn cầu và Việt Nam) và nguồn công khai; cần đối chiếu tài liệu Amway và được người phụ trách hệ thống duyệt trước khi dùng chính thức.";

// Lời của hướng dẫn viên: phần tử 0 là người đứng ở sân trước (floor 0), phần tử n là hướng dẫn viên tầng n. av = số nhân vật (avatar.js).
KDT.AMWAY_GUIDE_LINES = [
  { floor: 0, av: 8, ten: "Lễ tân Tòa nhà Amway", loi: "Chào mừng bạn đến Tòa nhà Amway của hệ thống 7Well. Bấm “Vào bên trong” để vào sảnh và đi thang máy lên từng tầng." },
  { floor: 1, av: 7, ten: "Lễ tân sảnh", loi: "Mời bạn vào sảnh. Tôi ở quầy tiếp đón, cần hỏi gì cứ nói. Muốn đi vòng Hành trình Amway thì bấm nút Hành trình, muốn lên tầng thì bấm Thang máy." },
  { floor: 2, av: 3, loi: "Tầng này dành cho người đang có vấn đề sức khỏe hoặc sắc đẹp. Mỗi người có một chương trình theo dõi riêng." },
  { floor: 3, av: 0, loi: "Đây là các lớp nhận thức: dinh dưỡng Nutrilite, thấu hiểu làn da, khoa học vận động, nhận thức về Khí và Nước." },
  { floor: 4, av: 9, loi: "Tầng làm chủ: sau khi xử lý xong vấn đề ban đầu, bạn duy trì lâu dài bằng các chương trình 60 ngày, 100 ngày." },
  { floor: 5, av: 6, loi: "Thấu hiểu nội tâm là nền của mọi sự giàu. Ngồi xuống một chiếc đệm, hít thở chậm rồi đọc bảng bên trái." },
  { floor: 6, av: 10, loi: "Làm giàu toàn diện là sức khỏe, nội tâm, mối quan hệ và tài chính. Cộng đồng ở đây gắn bó với nhau." },
  { floor: 7, av: 1, loi: "Ban Đào tạo lo lộ trình từ kiến thức sản phẩm đến kỹ năng bán hàng, phát triển đội nhóm và làm người." },
  { floor: 8, av: 11, loi: "Ban Vận hành giữ quy chế, quy trình và kế hoạch tài chính để cả hệ thống chạy đều." },
  { floor: 9, av: 7, loi: "Ban Văn hóa và Truyền thông xây môi trường thích ở gần, và đưa câu chuyện của hệ thống ra ngoài." },
  { floor: 10, av: 0, loi: "Chào mừng đến tầng Hội đồng Lãnh đạo. Mục tiêu 2026–2028: 10.000 nhà phân phối, 500 Founder Platinum, 20 Diamond. Đây là mục tiêu của hệ thống, không phải cam kết thu nhập." }
];
// Đổi số năm và vài từ sang chữ để giọng đọc tiếng Việt đọc đúng (dùng cả khi đọc trong trình duyệt lẫn khi tạo file âm thanh bằng tools/).
KDT.docSo = function (t) {
  const DIG = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];
  return String(t)
    .replace(/(\d{4})\s*[–-]\s*(\d{4})/g, "$1 đến $2")
    .replace(/10\.000/g, "mười nghìn").replace(/6\.000/g, "sáu nghìn").replace(/55\.000/g, "năm mươi lăm nghìn")
    .replace(/VSIP II-A/g, "vi sịp hai A")
    .replace(/(^|\D)500(?!\d)/g, "$1năm trăm")
    .replace(/(^|\D)20 Diamond/g, "$1hai mươi Diamond")
    .replace(/(^|\D)(\d{4})(?!\d)/g, (m, p, y) => p + y.split("").map((d) => DIG[+d]).join(" "))
    .replace(/L\.O\.C\./g, "L O C").replace(/7Well/g, "bảy oen").replace(/Nutrilite/g, "nu tri lai").replace(/\s*→\s*/g, ", rồi ").replace(/\s*·\s*/g, ", ");
};

// Bảng file âm thanh thu sẵn (giong/manifest.js, do tools/tao-giong.py tạo). Khóa: story-<id>-<số đoạn>, guide-<tầng>. Chưa có thì trang đọc bằng giọng của trình duyệt.
KDT.AMWAY_AUDIO = KDT.AMWAY_AUDIO || {};
