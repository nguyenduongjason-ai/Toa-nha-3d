"use strict";
// Phòng sức khỏe (tầng 3): các hoạt động tương tác dựng từ bài giảng Mentor DD K03 (wiki/concepts).
// Chỉ dùng phần bài giảng của thầy; phần tóm tắt máy của kênh bác sĩ Trần Văn Phúc chưa kiểm chứng nên KHÔNG dùng ở đây.
// Tiến độ lưu trong máy (localStorage), không gửi lên máy chủ.
(function () {
  const $ = (s) => document.querySelector(s);
  const goc = $("#goc");
  const KEY = "suckhoe_v1";
  let S = {};
  try { S = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { S = {}; }
  const luu = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const homNay = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const ngay = () => { S.ngay = S.ngay || {}; const k = homNay(); if (!S.ngay[k]) S.ngay[k] = { nuoc: 0, moc: [0, 0, 0, 0], tho: 0, dia: [] }; return S.ngay[k]; };
  const dem = (a) => a.filter(Boolean).length;
  let hen = []; // bộ hẹn giờ của hoạt động đang mở
  const dungHen = () => { hen.forEach((t) => { clearTimeout(t); clearInterval(t); cancelAnimationFrame(t); }); hen = []; };

  // ================= NỘI DUNG =================
  const HOAT_DONG = [
    { id: "danhgia", bt: "🧭", ten: "Sức khỏe ba mặt", mo: "Tự chấm 9 điều, xem biểu đồ của bạn" },
    { id: "nuoc", bt: "💧", ten: "Uống nước đúng cách", mo: "4 thời điểm vàng + đếm nước hôm nay" },
    { id: "tho", bt: "🌬️", ten: "Tập thở", mo: "Vòng tròn dẫn nhịp, 5 dấu hiệu thở đúng" },
    { id: "dia", bt: "🥗", ten: "Đĩa ăn năm màu", mo: "Xếp bữa ăn, xem đủ màu và cân âm dương" },
    { id: "thap", bt: "🔺", ten: "Tháp dinh dưỡng", mo: "Mỗi nhóm ăn bao nhiêu mỗi ngày" },
    { id: "nguhanh", bt: "🫀", ten: "Ngũ hành và ngũ tạng", mo: "Chạm từng hành để xem tạng, khiếu, thể" },
    { id: "mien", bt: "🛡️", ten: "Ba hàng rào miễn dịch", mo: "Cơ thể tự bảo vệ như thế nào" },
    { id: "vuot", bt: "🏃", ten: "Vượt ngưỡng, không quá sức", mo: "Trò phân biệt + lịch tập 21 ngày" },
    { id: "hoc", bt: "📖", ten: "Học nhanh", mo: "Bảy thông, sáu quan niệm, bảy nguyên tắc ăn uống" },
    { id: "do", bt: "❓", ten: "Câu đố ôn tập", mo: "10 câu ngẫu nhiên rút từ 24 câu" }
  ];
  const NGUON = "Nguồn: Mentor DD K03 (bài giảng đã tóm tắt trong wiki).";

  const DANH_GIA = [
    { nhom: "Thể chất", ten: "Sức mạnh", goi: "Mang vác, leo cầu thang không hụt hơi?" },
    { nhom: "Thể chất", ten: "Sức bền", goi: "Đi bộ nhanh hoặc làm việc lâu mà không kiệt sức?" },
    { nhom: "Thể chất", ten: "Dẻo dai", goi: "Xoay cổ, vai, hông, cúi người có thoải mái không?" },
    { nhom: "Thể chất", ten: "Thăng bằng", goi: "Đứng một chân, xoay người, bước nhanh có vững không?" },
    { nhom: "Thể chất", ten: "Tốc độ", goi: "Phản xạ, bước chạy ngắn có nhanh nhẹn không?" },
    { nhom: "Tinh thần", ten: "An vui", goi: "Thường ngày bạn nhẹ nhõm, không dính mắt vào điều lo nghĩ?" },
    { nhom: "Tinh thần", ten: "Bao dung", goi: "Thấy lỗi của người khác mà không để nó nhập vào mình?" },
    { nhom: "Tinh thần", ten: "Biết ơn", goi: "Ghi nhận và cảm động trước việc nhỏ của người thân?" },
    { nhom: "Xã hội", ten: "Quan hệ", goi: "Có người thân thiết để chia sẻ, chất lượng hơn số lượng?" }
  ];
  const DG_GOI_Y = {
    "Sức mạnh": ["vuot", "Sức mạnh cần tập dần: xem trò Vượt ngưỡng và lập lịch 21 ngày."],
    "Sức bền": ["vuot", "Sức bền tăng bằng cách giữ nhịp ổn định rồi tăng dần quãng đường."],
    "Dẻo dai": ["vuot", "Dẻo dai: xoay các khớp nhẹ nhàng mỗi ngày (cổ, vai, hông), không gượng."],
    "Thăng bằng": ["nguhanh", "Thăng bằng cũng là nguyên tắc chung: âm dương, thu chi, việc nhà và việc ngoài."],
    "Tốc độ": ["vuot", "Tốc độ chỉ chỉnh sau cùng, khi đã có nền sức bền và sức mạnh."],
    "An vui": ["tho", "Thử tập thở đều 3 phút, rồi đọc bài Làm chủ nội tâm ở tầng 7."],
    "Bao dung": ["hoc", "Đọc phần Sáu quan niệm, rồi vào tầng 7 để tập làm chủ nội tâm."],
    "Biết ơn": ["hoc", "Mỗi tối ghi một điều bạn biết ơn hôm nay. Bắt đầu từ một việc rất nhỏ."],
    "Quan hệ": ["hoc", "Nghiên cứu Harvard theo dõi 75 năm: quan hệ tốt dự báo hạnh phúc và sức khỏe. Hôm nay nhắn hỏi thăm một người thân."]
  };

  const THUC = [
    ["Rau muống", "🥬", "xanh"], ["Cải xanh", "🥬", "xanh"], ["Bông cải xanh", "🥦", "xanh"], ["Dưa leo", "🥒", "xanh"], ["Đậu cô ve", "🫛", "xanh"],
    ["Cà chua", "🍅", "do"], ["Dưa hấu", "🍉", "do"], ["Ớt chuông đỏ", "🫑", "do"], ["Táo đỏ", "🍎", "do"], ["Củ dền", "🟥", "do"],
    ["Cà rốt", "🥕", "cam"], ["Bí đỏ", "🎃", "cam"], ["Xoài", "🥭", "cam"], ["Cam", "🍊", "cam"], ["Bắp ngô", "🌽", "cam"],
    ["Củ cải trắng", "⚪", "trang"], ["Tỏi", "🧄", "trang"], ["Hành tây", "🧅", "trang"], ["Nấm", "🍄", "trang"], ["Súp lơ trắng", "🥦", "trang"],
    ["Cà tím", "🍆", "tim"], ["Nho tím", "🍇", "tim"], ["Bắp cải tím", "🥬", "tim"], ["Khoai lang tím", "🍠", "tim"], ["Việt quất", "🫐", "tim"]
  ];
  const MAU = { xanh: ["Xanh", "âm"], do: ["Đỏ", "dương"], cam: ["Cam vàng", "dương"], trang: ["Trắng", "dương"], tim: ["Tím", "âm"] };

  const THAP = [
    ["Ngũ cốc", "14-17 đơn vị", "1 đơn vị = 20 g bột đường", 100, "#e8c26a", "ăn đủ"],
    ["Rau củ trái cây", "6-7 đơn vị", "1 đơn vị = 80 g", 80, "#6bbf6f", "ăn đủ"],
    ["Thịt, thủy sản", "5-6 đơn vị", "1 đơn vị = 7 g đạm", 65, "#e58e7a", "ăn đủ"],
    ["Sữa", "3-4 đơn vị", "1 đơn vị = khoảng 100 mg canxi", 50, "#cfe3f5", "ăn đủ"],
    ["Dầu mỡ", "5-6 đơn vị", "1 đơn vị = 5 g", 38, "#f2d16b", "hạn chế, kiểm soát"],
    ["Đường", "dưới 5 đơn vị", "1 đơn vị = 5 g", 26, "#f5b5c8", "hạn chế, kiểm soát"],
    ["Muối", "5 g mỗi ngày", "", 16, "#cfcfcf", "hạn chế, kiểm soát"]
  ];

  const NGU_HANH = [
    { hanh: "Mộc", tang: "Can (gan)", khieu: "mắt", the: "gân, móng", dich: "nước mắt", pham: "nhân", tinh: "Giận hại gan", mau: "#4aa35d", ang: -90 },
    { hanh: "Hỏa", tang: "Tâm (tim)", khieu: "lưỡi", the: "mạch", dich: "mồ hôi", pham: "lễ", tinh: "Vui quá hại tim", mau: "#e5604f", ang: -18 },
    { hanh: "Thổ", tang: "Tỳ (lá lách, tiêu hóa)", khieu: "môi miệng", the: "cơ nhục", dich: "nước bọt", pham: "tín", tinh: "Lo hại tỳ", mau: "#d9a441", ang: 54 },
    { hanh: "Kim", tang: "Phế (phổi)", khieu: "mũi", the: "da lông", dich: "nước mũi", pham: "nghĩa", tinh: "Buồn hại phổi", mau: "#9aa5ad", ang: 126 },
    { hanh: "Thủy", tang: "Thận", khieu: "tai", the: "cốt tủy, tóc, răng", dich: "nước tiểu", pham: "trí", tinh: "Sợ hại thận", mau: "#3b82c4", ang: 198 }
  ];

  const MIEN = [
    { ten: "Hàng rào 1: lý hóa sinh", mau: "#cfe9c8", noi: "Da, niêm mạc, biểu mô: lớp áo ngoài chặn mầm bệnh ngay từ cửa." },
    { ten: "Hàng rào 2: không đặc hiệu", mau: "#bfdcf5", noi: "Có từ lúc sinh ra. Gồm đại thực bào và bạch cầu NK, ra tay với mọi kẻ lạ, không cần học trước." },
    { ten: "Hàng rào 3: đặc hiệu", mau: "#f5d9a8", noi: "Hình thành khi tác nhân xâm nhập. Lympho B nhớ mầm bệnh suốt đời (cơ sở của vắc xin); lympho T và NK xử lý tế bào biến tính và tế bào nhiễm virus." }
  ];

  const VUOT = [
    ["Bạn đặt kế hoạch 21 ngày, tăng dần theo từng giai đoạn.", true, "Có kế hoạch rõ và tăng theo giai đoạn là vượt ngưỡng."],
    ["Thấy bạn chạy 10 km nên hôm nay bạn mới tập cũng chạy theo cho bằng.", false, "Tăng đột ngột, không lượng sức là quá sức."],
    ["Giữ nhịp ổn định 1 đến 2 tuần cho nhịp tim và nhịp thở thích nghi, rồi mới thêm 200-500 m.", true, "Đúng trình tự của thầy: nền ổn định trước, tăng quãng đường sau."],
    ["Chỉ có mong muốn \"tháng sau phải giảm 10 kg\", mệt đau vẫn cố thêm mỗi ngày.", false, "Chỉ có mong muốn, không có lộ trình, cố quá mức là quá sức."],
    ["Tập đến mức hơi nặng nhưng thở vẫn đều, đau thì giảm nhẹ hôm sau.", true, "Lắng nghe cơ thể, dò dẫm từng bước là vượt ngưỡng."],
    ["Tuần này tăng cùng lúc quãng đường, tốc độ và cường độ.", false, "Nên tăng quãng đường trước; tốc độ, biên độ, cường độ chỉnh sau."]
  ];
  const GIAI_DOAN = [["Ngày 1-7", "Tìm nhịp dễ, giữ đều"], ["Ngày 8-14", "Giữ ổn định cho thân thích nghi"], ["Ngày 15-21", "Tăng nhẹ từng chút, quãng đường trước tốc độ"]];

  const THONG = ["Thông quan niệm", "Thông tiêu hóa", "Thông máu", "Thông khí", "Thông huyệt vị và kinh lạc (gân cơ, bài tập)", "Thông thần kinh và thể dịch", "Thông tử cung (nữ) hoặc tiền liệt tuyến (nam, quan trọng sau 40-50 tuổi)"];
  const SAU_QN = [
    "Sức khỏe là ưu tiên số 1: đừng để đến lúc \"phải chi\".",
    "Dùng khái niệm nguồn và hệ quy chiếu chuẩn để định hướng; sức khỏe là hành trình liên tục, bác sĩ chỉ điều trị tại một thời điểm.",
    "Sức khỏe cần bảo dưỡng: không chờ người khác bảo dưỡng mình.",
    "Sức khỏe đến từ nhà bếp: \"khỏe từ miệng vào\" (ăn đồ tốt, nói lời tốt), bữa cơm gia đình.",
    "Bác sĩ tốt nhất là chính mình, nhưng vẫn tôn trọng bác sĩ và phối hợp khi cần.",
    "Sức khỏe là tổng hòa bốn \"chân bàn\": tinh thần lạc quan, ngủ nghỉ phù hợp, vận động hợp lý, dinh dưỡng cân bằng."
  ];
  const BAY_NGUYEN_TAC = ["Chọn thực phẩm chất lượng.", "Bảo quản và chế biến đúng cách.", "Ăn trước khi đói, dừng trước khi no.", "Ăn chậm, nhai kỹ.", "Ăn rau củ quả nhiều màu (năm màu).", "Uống nước đúng, đủ, đều.", "Vận động, giữ tâm thái trân trọng biết ơn khi ăn."];

  const CAU_DO = [
    ["Theo Tổ chức Y tế Thế giới, sức khỏe gồm những mặt nào?", "Thể chất, tinh thần và xã hội", ["Chỉ không có bệnh", "Chỉ cân nặng và chiều cao", "Chỉ tinh thần"], "Không chỉ là không có bệnh hay thương tật."],
    ["Điều nào KHÔNG thuộc năm tiêu chuẩn sức khỏe thể chất?", "Trí nhớ", ["Sức bền", "Dẻo dai", "Thăng bằng"], "Năm tiêu chuẩn: sức mạnh, sức bền, dẻo dai, thăng bằng, tốc độ."],
    ["Thời điểm nào KHÔNG nằm trong bốn thời điểm vàng uống nước?", "Ngay sau khi ăn no", ["Ngay sau khi thức dậy", "30 phút trước mỗi bữa ăn", "30 phút trước khi ngủ"], "Bốn thời điểm: thức dậy, 30 phút trước bữa ăn, ngay trước khi tắm, 30 phút trước khi ngủ."],
    ["Mỗi lần uống nước, tối đa khoảng bao nhiêu?", "500 ml, uống từng ngụm", ["2 lít một hơi", "100 ml", "1 lít"], "Ngồi uống từng ngụm, mỗi lần tối đa 500 ml."],
    ["Nước uống nên ở nhiệt độ nào?", "Nhiệt độ phòng 25-26 độ C", ["Thật lạnh", "Thật nóng", "Không quan trọng"], "Nước nhiệt độ phòng 25-26 độ C."],
    ["Hàng rào miễn dịch đầu tiên gồm gì?", "Da, niêm mạc, biểu mô", ["Lympho B", "Vắc xin", "Đại thực bào"], "Hàng rào lý hóa sinh là lớp ngoài cùng."],
    ["Tế bào nào \"nhớ\" mầm bệnh suốt đời, là cơ sở của vắc xin?", "Lympho B", ["Hồng cầu", "Tiểu cầu", "Tế bào da"], "Lympho B ở hàng rào đặc hiệu."],
    ["Năm màu rau củ quả trong bữa ăn là:", "Xanh, đỏ, cam vàng, trắng, tím", ["Đen, nâu, xám, hồng, bạc", "Chỉ xanh và đỏ", "Chỉ màu trắng"], "Dưỡng chất thực vật năm màu chống oxy hóa, chống viêm."],
    ["Theo âm dương thực phẩm, màu nào thiên về âm?", "Xanh và tím", ["Đỏ và cam", "Vàng và trắng", "Chỉ màu đỏ"], "Đen, xám, tím, xanh thiên về âm; đỏ, cam, vàng, trắng thiên về dương."],
    ["Ba chữ nên nhớ khi chọn bữa ăn?", "Đa dạng, cân đối, nhiều màu", ["Nhanh, rẻ, no", "Ít, nhạt, lạnh", "Cay, ngọt, mặn"], "Không cần tính từng món; nhớ ba chữ này."],
    ["Tạng nào ứng với hành Mộc, khiếu ở mắt?", "Can (gan)", ["Thận", "Phế", "Tâm"], "Mộc là Can, khiếu mắt, thể gân và móng."],
    ["Theo ngũ hành, \"giận\" hại tạng nào?", "Gan", ["Tim", "Phổi", "Thận"], "Giận hại gan, vui quá hại tim, lo hại tỳ, buồn hại phổi, sợ hại thận."],
    ["Tăng quãng đường gấp đôi chỉ sau ba ngày là:", "Quá sức", ["Vượt ngưỡng", "Khởi động", "Phục hồi"], "Vượt ngưỡng có kế hoạch, tăng dần theo giai đoạn."],
    ["Điều nào KHÔNG phải một \"chân bàn\" của sức khỏe?", "Uống thật nhiều thực phẩm bổ sung", ["Tinh thần lạc quan", "Ngủ nghỉ phù hợp", "Vận động hợp lý"], "Bốn chân bàn: tinh thần lạc quan, ngủ nghỉ, vận động, dinh dưỡng cân bằng."],
    ["Câu hỏi nên đặt thay cho \"uống gì để hết bệnh\" là:", "Làm gì để khỏe mạnh?", ["Bệnh này do ai?", "Thuốc nào đắt nhất?", "Khi nào mới phải khám?"], "Ăn uống là chuyện của mình, thuốc là chuyện của chuyên gia."],
    ["Nghiên cứu Harvard theo dõi 274 người đàn ông suốt 75 năm cho thấy điều gì?", "Quan hệ tốt dự báo hạnh phúc và sức khỏe", ["Giàu thì sống lâu", "Ăn ít thì sống lâu", "Chỉ di truyền quyết định"], "Chất lượng quan hệ hơn số lượng."],
    ["Thứ tự ưu tiên của tế bào là:", "Oxy, rồi nước, rồi dinh dưỡng", ["Dinh dưỡng, nước, oxy", "Nước, đường, muối", "Đường, béo, đạm"], "Vì thế hơi thở và nước đứng trước bữa ăn."],
    ["Muối trong tháp dinh dưỡng người trưởng thành là:", "Khoảng 5 g mỗi ngày", ["20 g mỗi ngày", "Không cần", "50 g mỗi ngày"], "Ba nhóm trên cùng (dầu mỡ, đường, muối) cần hạn chế."],
    ["\"Ăn trước khi đói, dừng trước khi no\" thuộc về:", "Bảy nguyên tắc ăn uống lành mạnh", ["Bảy thông", "Tứ trụ", "Ba hàng rào"], "Nguyên tắc thứ 3 trong bảy nguyên tắc."],
    ["Điều nào KHÔNG thuộc bảy thông của sức khỏe?", "Thông tiền bạc", ["Thông tiêu hóa", "Thông máu", "Thông khí"], "Bảy thông: quan niệm, tiêu hóa, máu, khí, huyệt vị kinh lạc, thần kinh thể dịch, tử cung hoặc tiền liệt tuyến."],
    ["Người 50 tuổi mới tập chạy nên làm gì trước?", "Giữ tốc độ ổn định 1-2 tuần cho thân thích nghi", ["Chạy hết sức ngày đầu", "Tăng tốc mỗi ngày", "Bỏ qua khởi động"], "Rồi tăng quãng đường 200-500 m, sau đó mới chỉnh tốc độ."],
    ["Thở đúng sau khi tập có dấu hiệu nào?", "Hơi thở thông nhuận, sắc diện hồng hào, tinh thần điềm tĩnh", ["Chóng mặt, tim đập mạnh", "Tức ngực", "Mệt lả"], "Tập phương pháp gì cũng được, miễn đạt các dấu hiệu này."],
    ["Nhu cầu nước khoảng bao nhiêu mỗi ngày (tùy hệ quy chiếu)?", "Khoảng 1,6-2,4 lít", ["Dưới 0,5 lít", "5 lít", "Chỉ khi khát"], "Nhu cầu mỗi người khác nhau; hỏi bác sĩ nếu có bệnh tim, thận."],
    ["Dinh dưỡng \"tầng 1\" trong năm tầng bậc là:", "Chọn nguồn thực phẩm chất lượng", ["Điều trị bệnh", "Dùng thật nhiều thuốc bổ", "Ăn thật nhiều"], "Năm tầng: chọn nguồn, bù thiếu hụt, hỗ trợ phục hồi, điều trị, định hướng theo mong muốn."]
  ];

  // ================= TIỆN ÍCH GIAO DIỆN =================
  const html = (s) => { goc.innerHTML = s; window.scrollTo(0, 0); };
  const khung = (tieu, ruot) => `<div class="quay"><button id="ve">← Về trang chính</button></div><h2>${tieu}</h2>${ruot}<p class="nho">${NGUON} Thông tin giáo dục, không thay thế bác sĩ.</p>`;
  const batVe = () => { const b = $("#ve"); if (b) b.onclick = () => { dungHen(); trangChinh(); }; };
  const batDau = (id) => { dungHen(); ({ danhgia, nuoc, tho, dia, thap, nguhanh, mien, vuot, hoc, do_: doCau }[id === "do" ? "do_" : id])(); batVe(); };

  // ================= TRANG CHÍNH =================
  function trangChinh() {
    dungHen();
    const n = ngay();
    const xong = { nuoc: n.nuoc > 0 || dem(n.moc) > 0, tho: n.tho > 0, dia: n.dia.length > 0, danhgia: !!S.dg, do: !!S.diemDo };
    let c = `<h2>Chào bạn, hôm nay ta chăm sóc sức khỏe nhé</h2><p class="nho">Chạm vào một hoạt động. Tiến độ lưu ngay trong máy bạn.</p>`;
    c += `<div class="hom-nay"><div><b>${n.nuoc} ml</b>nước hôm nay</div><div><b>${dem(n.moc)}/4</b>mốc nước vàng</div><div><b>${n.tho}</b>lần tập thở</div><div><b>${new Set(n.dia.map((i) => THUC[i][2])).size}/5</b>màu trong đĩa</div><div><b>${S.diemDo || 0}</b>điểm đố cao nhất</div></div>`;
    c += `<div class="luoi">` + HOAT_DONG.map((h) => `<button class="o${xong[h.id] ? " xong" : ""}" data-id="${h.id}"><span class="bt">${h.bt}</span><span><b>${h.ten}</b><small>${h.mo}</small></span></button>`).join("") + `</div>`;
    c += `<div class="khan"><b>Khi nào cần đi khám ngay, đừng chờ bài học:</b><p style="margin:6px 0">Đau tức ngực, khó thở, méo miệng hoặc yếu liệt một bên, nói khó, ngất, co giật, chảy máu không cầm, sốt cao kéo dài, hay ý nghĩ làm hại bản thân. Gọi <b>115</b> hoặc đến cơ sở y tế gần nhất.</p></div>`;
    c += `<p class="nho">Phòng này là bản nháp chờ giảng viên duyệt. Nguồn bài: Mentor DD K03 trong wiki.</p>`;
    html(c);
    document.querySelectorAll(".o").forEach((b) => (b.onclick = () => batDau(b.dataset.id)));
  }

  // ================= 1. ĐÁNH GIÁ BA MẶT =================
  function danhgia() {
    const dg = S.dg || {};
    let c = `<p>Tự chấm từ 1 (còn yếu) đến 5 (rất tốt). Đây là cảm nhận của bạn, không phải kết quả đo hay chẩn đoán.</p><div class="cs">`;
    let nh = "";
    DANH_GIA.forEach((d, i) => {
      if (d.nhom !== nh) { nh = d.nhom; c += `<div class="nhom">${nh}</div>`; }
      c += `<label>${d.ten}<input type="range" min="1" max="5" step="1" value="${dg[d.ten] || 3}" data-i="${i}"><b id="v${i}">${dg[d.ten] || 3}</b><small>${d.goi}</small></label>`;
    });
    c += `</div><svg class="radar" id="rd" viewBox="-130 -130 260 260"></svg><div id="gy" class="the"></div><div class="hang"><button class="nut" id="luuDg">Lưu kết quả</button></div>`;
    html(khung("Sức khỏe ba mặt: thể chất, tinh thần, xã hội", c));
    const vals = () => { const o = {}; DANH_GIA.forEach((d, i) => (o[d.ten] = +document.querySelector(`input[data-i="${i}"]`).value)); return o; };
    const ve = () => {
      const o = vals(), n = DANH_GIA.length, R = 100;
      const pt = (i, r) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; return [Math.cos(a) * r, Math.sin(a) * r]; };
      let s = "";
      for (let l = 1; l <= 5; l++) s += `<polygon points="${DANH_GIA.map((_, i) => pt(i, (R * l) / 5).join(",")).join(" ")}" fill="none" stroke="#cfe0c6"/>`;
      DANH_GIA.forEach((d, i) => { const [x, y] = pt(i, R + 14); s += `<line x1="0" y1="0" x2="${pt(i, R)[0]}" y2="${pt(i, R)[1]}" stroke="#cfe0c6"/><text x="${x}" y="${y}" font-size="9" text-anchor="middle" dominant-baseline="middle" fill="#1f2d1c">${d.ten}</text>`; });
      s += `<polygon points="${DANH_GIA.map((d, i) => pt(i, (R * o[d.ten]) / 5).join(",")).join(" ")}" fill="rgba(63,143,79,.35)" stroke="#2d6e3b" stroke-width="2"/>`;
      $("#rd").innerHTML = s;
      let thap = DANH_GIA[0].ten; DANH_GIA.forEach((d) => { if (o[d.ten] < o[thap]) thap = d.ten; });
      const g = DG_GOI_Y[thap];
      $("#gy").innerHTML = `<b>Chỗ bạn thấy yếu nhất: ${thap} (${o[thap]}/5).</b><p>${g[1]}</p><button class="nut xam" id="di">Mở hoạt động gợi ý</button>`;
      $("#di").onclick = () => batDau(g[0]);
    };
    document.querySelectorAll(".cs input").forEach((r) => (r.oninput = () => { $("#v" + r.dataset.i).textContent = r.value; ve(); }));
    $("#luuDg").onclick = () => { S.dg = vals(); luu(); $("#luuDg").textContent = "Đã lưu ✓"; };
    ve();
  }

  // ================= 2. NƯỚC =================
  function nuoc() {
    const n = ngay();
    const MUC = [1600, 2000, 2400];
    S.muc = S.muc || 2000;
    let c = `<div class="the"><h3>Bốn thời điểm vàng</h3><div class="moc">` + ["Ngay sau khi thức dậy", "30 phút trước mỗi bữa ăn", "Ngay trước khi tắm", "30 phút trước khi ngủ"].map((t, i) => `<label><input type="checkbox" data-m="${i}" ${n.moc[i] ? "checked" : ""}>${t}</label>`).join("") + `</div></div>`;
    c += `<div class="the"><h3>Nước hôm nay: <span id="ml"></span></h3><div class="bar"><i id="bn"></i></div>
      <div class="hang"><span>Mục tiêu:</span>` + MUC.map((m) => `<button class="nut xam" data-t="${m}">${m / 1000} lít</button>`).join("") + `</div>
      <p class="nho">Mỗi lần ngồi uống từng ngụm, tối đa 500 ml, nước nhiệt độ phòng 25-26 °C. Bấm ly để cộng 200 ml.</p>
      <div class="coc" id="coc"></div><div class="hang"><button class="nut xam" id="bot">Bớt 200 ml</button><button class="nut xam" id="xoa">Làm lại hôm nay</button></div></div>`;
    c += `<div class="the"><p><b>Khẩu quyết cài tâm thái:</b> "Nước đến đâu hanh thông đến đó, dinh dưỡng tới đâu tốt tới đó, thuốc tới đâu tác nhân gây hại tiêu trừ tới đó."</p><p class="nho">Ưu tiên của tế bào: oxy, rồi nước, rồi mới dinh dưỡng. Có bệnh tim, thận hoặc bác sĩ dặn hạn chế nước thì làm theo bác sĩ.</p></div>`;
    html(khung("Uống nước đúng cách", c));
    const cap = () => {
      $("#ml").textContent = n.nuoc + " / " + S.muc + " ml";
      $("#bn").style.width = Math.min(100, (n.nuoc / S.muc) * 100) + "%";
      const so = Math.ceil(S.muc / 200); let h = "";
      for (let i = 0; i < so; i++) h += `<button class="${n.nuoc >= (i + 1) * 200 ? "day" : ""}" data-c="${i}" aria-label="ly ${i + 1}">🥛</button>`;
      $("#coc").innerHTML = h;
      document.querySelectorAll("#coc button").forEach((b) => (b.onclick = () => { n.nuoc = Math.max(0, +b.dataset.c * 200 + (n.nuoc >= (+b.dataset.c + 1) * 200 ? 0 : 200)); n.nuoc = Math.min(n.nuoc, 6000); luu(); cap(); }));
      document.querySelectorAll("[data-t]").forEach((b) => (b.style.outline = +b.dataset.t === S.muc ? "3px solid #e8c26a" : ""));
    };
    document.querySelectorAll("[data-m]").forEach((k) => (k.onchange = () => { n.moc[+k.dataset.m] = k.checked ? 1 : 0; luu(); }));
    document.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { S.muc = +b.dataset.t; luu(); cap(); }));
    $("#bot").onclick = () => { n.nuoc = Math.max(0, n.nuoc - 200); luu(); cap(); };
    $("#xoa").onclick = () => { n.nuoc = 0; luu(); cap(); };
    cap();
  }

  // ================= 3. THỞ =================
  function tho() {
    const NHIP = { deu: ["Thở đều", [["Hít vào", 4], ["Thở ra", 4]], "Dễ nhất, ai cũng làm được."], cham: ["Thở chậm", [["Hít vào", 4], ["Thở ra", 6]], "Thở ra dài hơn hít vào, giúp thư giãn."], k478: ["4 - 7 - 8 (tham khảo)", [["Hít vào", 4], ["Nín nhẹ", 7], ["Thở ra", 8]], "Có nín hơi: người có bệnh tim phổi, huyết áp, mang thai nên hỏi bác sĩ trước. Chưa kiểm chứng từ bài giảng."] };
    let nhip = "deu";
    const DAU_HIEU = ["Hơi thở thông nhuận", "Sắc diện hồng hào", "Tiếng nói trầm ổn, có nội lực", "Thân nhiệt tự điều hòa", "Tinh thần điềm tĩnh, minh mẫn"];
    let c = `<div class="the"><div class="hang">` + Object.keys(NHIP).map((k) => `<button class="nut xam" data-n="${k}">${NHIP[k][0]}</button>`).join("") + `</div><p class="nho" id="mt"></p>
      <div class="tho-vung"><div id="vongTho">Sẵn sàng</div><div id="loiTho"></div><div class="nho" id="dem"></div></div>
      <div class="hang" style="justify-content:center"><button class="nut" id="bd">Bắt đầu 3 phút</button><button class="nut do" id="dg" style="display:none">Dừng</button></div>
      <p class="nho">Ngồi thẳng lưng thoải mái, thở bằng mũi, nhẹ nhàng, không gồng. Chóng mặt hay khó chịu thì dừng và thở bình thường.</p></div>`;
    c += `<div class="the"><h3>Năm dấu hiệu tập thở đúng</h3><p class="nho">Sau khi tập, tự đánh dấu cái nào bạn thấy:</p><div class="moc">` + DAU_HIEU.map((t, i) => `<label><input type="checkbox" data-d="${i}">${t}</label>`).join("") + `</div><p id="kq" class="nho"></p><p><b>Khẩu quyết:</b> tâm định thì khí thuận, khí thuận thì huyết thông, huyết thông thì trăm bệnh tiêu tán. Tập phương pháp gì cũng được, miễn đạt các dấu hiệu trên.</p></div>`;
    html(khung("Tập thở", c));
    const vong = $("#vongTho"), loi = $("#loiTho");
    const chonNhip = (k) => { nhip = k; $("#mt").textContent = NHIP[k][2] + " (" + NHIP[k][1].map((p) => p[0].toLowerCase() + " " + p[1] + " giây").join(", ") + ")"; document.querySelectorAll("[data-n]").forEach((b) => (b.style.outline = b.dataset.n === k ? "3px solid #e8c26a" : "")); };
    document.querySelectorAll("[data-n]").forEach((b) => (b.onclick = () => { dung(); chonNhip(b.dataset.n); }));
    let chay = false;
    function dung(xong) {
      dungHen(); chay = false; $("#bd").style.display = ""; $("#dg").style.display = "none";
      vong.style.transform = "scale(.6)"; vong.style.transition = "transform .4s"; vong.textContent = xong ? "Xong 🌿" : "Sẵn sàng"; loi.textContent = xong ? "Bạn đã hoàn thành. Cảm thấy thế nào?" : ""; $("#dem").textContent = "";
    }
    function bat() {
      if (chay) return; chay = true; const pha = NHIP[nhip][1], tong = 180000, t0 = Date.now();
      $("#bd").style.display = "none"; $("#dg").style.display = "";
      const lamPha = (i) => {
        if (!chay) return;
        if (Date.now() - t0 >= tong) { const n = ngay(); n.tho++; luu(); dung(true); return; }
        const [ten, gi] = pha[i % pha.length];
        loi.textContent = ten; vong.textContent = gi + " giây";
        vong.style.transition = "transform " + gi + "s ease-in-out";
        vong.style.transform = ten === "Hít vào" ? "scale(1)" : ten === "Thở ra" ? "scale(.6)" : vong.style.transform;
        $("#dem").textContent = "Còn " + Math.max(0, Math.ceil((tong - (Date.now() - t0)) / 1000)) + " giây";
        hen.push(setTimeout(() => lamPha(i + 1), gi * 1000));
      };
      lamPha(0);
    }
    $("#bd").onclick = bat; $("#dg").onclick = () => dung(false);
    document.querySelectorAll("[data-d]").forEach((k) => (k.onchange = () => { const so = document.querySelectorAll("[data-d]:checked").length; $("#kq").textContent = so >= 4 ? "Rất tốt: " + so + "/5 dấu hiệu." : so + "/5 dấu hiệu. Tập đều mỗi ngày, vài tuần sẽ rõ hơn."; }));
    chonNhip("deu");
  }

  // ================= 4. ĐĨA ĂN =================
  function dia() {
    const n = ngay();
    let c = `<p>Chạm vào món để cho vào đĩa hôm nay. Ba chữ nên nhớ: <b>đa dạng, cân đối, nhiều màu</b>.</p><div id="mau" class="the"></div>`;
    ["xanh", "do", "cam", "trang", "tim"].forEach((m) => {
      c += `<div class="nhom">${MAU[m][0]} (thiên về ${MAU[m][1]})</div><div class="thuc">` + THUC.map((t, i) => (t[2] === m ? `<button class="m-${m}" data-i="${i}">${t[1]} ${t[0]}</button>` : "")).join("") + `</div>`;
    });
    c += `<div class="hang"><button class="nut xam" id="xd">Làm lại đĩa hôm nay</button></div><p class="nho">Màu: đen, xám, tím, xanh thiên về âm; đỏ, cam, vàng, trắng thiên về dương. Ăn trái cây đúng mùa là thuận âm dương trời đất. Ăn chay hay mặn không quan trọng bằng đủ chất.</p>`;
    html(khung("Đĩa ăn năm màu", c));
    const cap = () => {
      const co = new Set(n.dia.map((i) => THUC[i][2]));
      const am = n.dia.filter((i) => MAU[THUC[i][2]][1] === "âm").length, duong = n.dia.length - am;
      let h = `<b>Màu đã có:</b> ` + Object.keys(MAU).map((m) => `<span class="chip${co.has(m) ? " co" : ""}">${MAU[m][0]}</span>`).join("") + `<p style="margin:6px 0">${co.size}/5 màu · ${n.dia.length} món · âm ${am} : dương ${duong}</p>`;
      h += co.size === 5 ? "🌈 Đủ năm màu, tuyệt vời!" : n.dia.length ? "Còn thiếu: " + Object.keys(MAU).filter((m) => !co.has(m)).map((m) => MAU[m][0]).join(", ") : "Chưa có món nào.";
      if (n.dia.length >= 4 && (am === 0 || duong === 0)) h += `<br>Đĩa đang lệch hẳn một phía âm dương, thử thêm vài món màu còn lại.`;
      $("#mau").innerHTML = h;
      document.querySelectorAll(".thuc button").forEach((b) => b.classList.toggle("chon", n.dia.indexOf(+b.dataset.i) >= 0));
    };
    document.querySelectorAll(".thuc button").forEach((b) => (b.onclick = () => { const i = +b.dataset.i, p = n.dia.indexOf(i); if (p >= 0) n.dia.splice(p, 1); else n.dia.push(i); luu(); cap(); }));
    $("#xd").onclick = () => { n.dia = []; luu(); cap(); };
    cap();
  }

  // ================= 5. THÁP =================
  function thap() {
    let c = `<p>Tháp dinh dưỡng người trưởng thành theo Viện Dinh dưỡng Việt Nam (bản cập nhật), trình bày ở Buổi 41. Ba nhóm trên cùng cần hạn chế, kiểm soát; bốn nhóm dưới ăn đủ.</p><div class="the">`;
    [...THAP].reverse().forEach((t) => {
      c += `<div style="margin:8px 0"><div style="width:${t[3]}%;min-width:150px;background:${t[4]};border-radius:10px;padding:6px 10px;margin:0 auto"><b>${t[0]}</b>: ${t[1]}</div><div class="nho" style="text-align:center">${t[2] ? t[2] + " · " : ""}${t[5]}</div></div>`;
    });
    c += `</div><div class="the"><h3>Phân biệt hai khái niệm</h3><p><b>Thực phẩm</b>: ngũ cốc, rau, thịt... <b>Chất dinh dưỡng</b>: bột đường, đạm, béo, vitamin... Dinh dưỡng nền tảng ai cũng cần, rồi cộng thêm theo nhu cầu riêng (đẹp da, tiêu hóa, tim mạch, xương khớp).</p><p class="nho">Con số trung bình cho người trưởng thành; cá nhân hóa theo cân nặng, tuổi, hoạt động và bệnh nền thì hỏi chuyên gia dinh dưỡng.</p></div>`;
    html(khung("Tháp dinh dưỡng", c));
  }

  // ================= 6. NGŨ HÀNH =================
  function nguhanh() {
    let c = `<p>Chạm vào một hành để xem đối ứng. Đây là cách quan niệm của Đông y trong bài giảng, dùng để quan sát lối sống, không dùng để tự chẩn đoán.</p><svg class="nguhanh" viewBox="-130 -130 260 260" id="nh"></svg><div id="ct" class="the"></div>
      <table><tr><th>Hành</th><th>Tạng</th><th>Khiếu</th><th>Thể</th><th>Dịch</th><th>Phẩm chất</th></tr>${NGU_HANH.map((h, i) => `<tr class="hh" data-i="${i}"><td>${h.hanh}</td><td>${h.tang}</td><td>${h.khieu}</td><td>${h.the}</td><td>${h.dich}</td><td>${h.pham}</td></tr>`).join("")}</table>
      <p class="nho">Khỏe mạnh cần kết hợp nội nhân (tạng phủ) và ngoại nhân (lối sống).</p>`;
    html(khung("Ngũ hành và ngũ tạng", c));
    const ve = (sel) => {
      let s = `<polygon points="${NGU_HANH.map((h) => { const a = (h.ang * Math.PI) / 180; return (Math.cos(a) * 85).toFixed(1) + "," + (Math.sin(a) * 85).toFixed(1); }).join(" ")}" fill="none" stroke="#cfe0c6" stroke-width="2"/>`;
      NGU_HANH.forEach((h, i) => { const a = (h.ang * Math.PI) / 180, x = Math.cos(a) * 85, y = Math.sin(a) * 85; s += `<g data-i="${i}"><circle cx="${x}" cy="${y}" r="${i === sel ? 30 : 26}" fill="${h.mau}" stroke="${i === sel ? "#1f2d1c" : "#fff"}" stroke-width="3"/><text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-size="16" font-weight="bold" fill="#fff">${h.hanh}</text></g>`; });
      $("#nh").innerHTML = s;
      document.querySelectorAll("#nh g").forEach((g) => (g.onclick = () => chon(+g.dataset.i)));
    };
    const chon = (i) => {
      const h = NGU_HANH[i]; ve(i);
      $("#ct").innerHTML = `<h3 style="margin-top:0">${h.hanh} · ${h.tang}</h3><p>Khiếu (cửa mở ra ngoài): <b>${h.khieu}</b>. Thể: <b>${h.the}</b>. Dịch: <b>${h.dich}</b>. Phẩm chất: <b>${h.pham}</b>.</p><p>Tình chí: <b>${h.tinh}</b>.</p>`;
      document.querySelectorAll(".hh").forEach((r) => r.classList.toggle("chon", +r.dataset.i === i));
    };
    document.querySelectorAll(".hh").forEach((r) => (r.onclick = () => chon(+r.dataset.i)));
    chon(0);
  }

  // ================= 7. MIỄN DỊCH =================
  function mien() {
    let c = `<p>Hệ miễn dịch như lực lượng quân đội và công an của cơ thể. Chạm từng vòng để xem.</p><svg class="radar" viewBox="-110 -110 220 220" id="mi"></svg><div id="mt2" class="the"></div>
      <div class="the"><p><b>Hình ảnh ở Buổi 39:</b> miễn dịch như con tàu: "cơn bão ngoài không nhấn chìm tàu nếu nước không tràn vào". Tiêu hóa như cái cây; lối sống dưỡng sinh như mật độ giao thông.</p><p class="nho">Mặt trái: bệnh tự miễn; khi chức năng kiểm soát suy giảm, tế bào biến tính có thể tăng. Đây là lời người giảng, cần bác sĩ đánh giá cụ thể.</p></div>`;
    html(khung("Ba hàng rào miễn dịch", c));
    const R = [100, 70, 40];
    const ve = (sel) => {
      let s = ""; MIEN.forEach((m, i) => { s += `<g data-i="${i}" style="cursor:pointer"><circle r="${R[i]}" fill="${m.mau}" stroke="${i === sel ? "#1f2d1c" : "#fff"}" stroke-width="${i === sel ? 3 : 2}"/></g>`; });
      s += `<text y="0" text-anchor="middle" dominant-baseline="middle" font-size="22">🧍</text>`;
      $("#mi").innerHTML = s; document.querySelectorAll("#mi g").forEach((g) => (g.onclick = () => chon(+g.dataset.i)));
    };
    const chon = (i) => { ve(i); $("#mt2").innerHTML = `<h3 style="margin-top:0">${MIEN[i].ten}</h3><p>${MIEN[i].noi}</p>`; };
    chon(0);
  }

  // ================= 8. VƯỢT NGƯỠNG =================
  function vuot() {
    let i = 0, diem = 0;
    S.vuot = S.vuot || { ngay: [] };
    let c = `<div class="the"><h3 style="margin-top:0">Trò phân biệt</h3><div id="tro"></div></div><div class="the"><h3 style="margin-top:0">Lịch 21 ngày của bạn</h3><p class="nho">Chọn một môn nhẹ (đi bộ, đạp xe, bơi...). Chạm vào ngày bạn đã tập.</p><div id="gd"></div><div class="ngay" id="ln"></div></div>
      <div class="the"><p><b>Vượt ngưỡng</b> là tiến bộ so với chính mình theo lộ trình. <b>Quá sức</b> là tăng đột ngột, không lượng sức. Dinh dưỡng quanh vận động: bù nước, điện giải; sau tập bổ sung đạm. Đau ngực, khó thở, chóng mặt: dừng và đi khám.</p></div>`;
    html(khung("Vượt ngưỡng, không quá sức", c));
    const hoi = () => {
      if (i >= VUOT.length) { $("#tro").innerHTML = `<p><b>Xong! ${diem}/${VUOT.length} câu đúng.</b></p><button class="nut" id="lai">Chơi lại</button>`; $("#lai").onclick = () => { i = 0; diem = 0; hoi(); }; return; }
      const q = VUOT[i];
      $("#tro").innerHTML = `<p>${i + 1}/${VUOT.length}. ${q[0]}</p><div class="hang"><button class="nut" data-a="1">Vượt ngưỡng</button><button class="nut do" data-a="0">Quá sức</button></div><p class="giai" id="gt"></p>`;
      document.querySelectorAll("#tro [data-a]").forEach((b) => (b.onclick = () => {
        const dung = (b.dataset.a === "1") === q[1]; if (dung) diem++;
        $("#gt").innerHTML = (dung ? "✅ Đúng. " : "❌ Chưa đúng. ") + q[2] + `<br><button class="nut xam" id="tiep" style="margin-top:8px">Câu tiếp</button>`;
        document.querySelectorAll("#tro [data-a]").forEach((x) => (x.disabled = true)); $("#tiep").onclick = () => { i++; hoi(); };
      }));
    };
    const lich = () => {
      const x = S.vuot.ngay, so = dem(x);
      const gd = so >= 15 ? 2 : so >= 8 ? 1 : 0;
      $("#gd").innerHTML = `<p><b>${so}/21 ngày.</b> Giai đoạn hiện tại: ${GIAI_DOAN[gd][0]}, ${GIAI_DOAN[gd][1]}.</p>`;
      let h = ""; for (let d = 0; d < 21; d++) h += `<button class="${x[d] ? "xong" : ""}" data-d="${d}">${d + 1}</button>`;
      $("#ln").innerHTML = h;
      document.querySelectorAll("#ln button").forEach((b) => (b.onclick = () => { x[+b.dataset.d] = x[+b.dataset.d] ? 0 : 1; luu(); lich(); }));
    };
    hoi(); lich();
  }

  // ================= 9. HỌC NHANH =================
  function hoc() {
    const ds = (a, so) => `<${so ? "ol" : "ul"}>${a.map((t) => `<li>${t}</li>`).join("")}</${so ? "ol" : "ul"}>`;
    html(khung("Học nhanh", `
      <details open><summary>Bảy thông của sức khỏe (Thất thông)</summary>${ds(THONG, true)}<p class="nho">Người phụ nữ như "bếp lửa", giữ sức khỏe ba thế hệ. Học một lần dùng cả đời: duy trì sự thông suốt từ gian bếp.</p></details>
      <details><summary>Sáu quan niệm chuẩn về sức khỏe</summary>${ds(SAU_QN, true)}<p class="nho">Câu hỏi đổi hướng: thay vì "uống gì để hết bệnh" hãy hỏi "làm gì để khỏe mạnh".</p></details>
      <details><summary>Bảy nguyên tắc ăn uống lành mạnh</summary>${ds(BAY_NGUYEN_TAC, true)}<p>Quanh bữa ăn: không nằm khi ăn; vận động nhẹ sau 1 đến 2 giờ; uống nước cách bữa 10 đến 15 phút; tắm sau bữa ít nhất 1 giờ.</p></details>
      <details><summary>Ba nhóm dưỡng chất</summary><ul><li>Đa lượng: bột đường, đạm, béo.</li><li>Vi lượng: vitamin, khoáng. Cần ít, nhưng khi biểu hiện ra ngoài thì đã thiếu nặng.</li><li>Dưỡng chất thực vật: năm màu, chống oxy hóa, chống viêm.</li></ul><p class="nho">Bốn vai trò của dưỡng chất: năng lượng, cấu trúc, xúc tác, tham gia.</p></details>
      <details><summary>Năm tầng bậc phát triển của dinh dưỡng</summary>${ds(["Chọn nguồn thực phẩm chất lượng.", "Bù đắp thiếu hụt.", "Hỗ trợ phục hồi sức khỏe.", "Điều trị.", "Định hướng sức khỏe theo mong muốn."], true)}</details>
      <details><summary>Năm tiêu chuẩn sức khỏe thể chất</summary><p>Sức mạnh, sức bền, dẻo dai, thăng bằng, tốc độ. "Cân trường nhất thốn, thọ diên thập niên": cột sống dài thêm một tấc thì thọ thêm mười năm (cách nói trong bài giảng).</p></details>
      <details><summary>Ba tâm thái của sức khỏe tinh thần</summary><p>An vui, bao dung, trân trọng biết ơn. Học sâu hơn ở tầng 7 (Nội tâm).</p></details>`));
  }

  // ================= 10. ĐỐ =================
  function doCau() {
    const mo = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
    const ds = mo(CAU_DO).slice(0, 10); let i = 0, diem = 0;
    html(khung("Câu đố ôn tập", `<div class="the" id="cau"></div>`)); batVe();
    const hien = () => {
      if (i >= ds.length) {
        if (diem > (S.diemDo || 0)) { S.diemDo = diem; luu(); }
        $("#cau").innerHTML = `<h3 style="margin-top:0">Bạn đúng ${diem}/${ds.length}</h3><p>${diem >= 8 ? "Rất tốt! Bạn nắm chắc bài." : diem >= 5 ? "Khá rồi, xem lại mục Học nhanh để chắc hơn." : "Chưa sao, đọc mục Học nhanh rồi thử lại."}</p><p class="nho">Điểm cao nhất của bạn: ${S.diemDo}/10.</p><button class="nut" id="lai">Chơi lại với câu khác</button>`;
        $("#lai").onclick = doCau; batVe(); return;
      }
      const q = ds[i], opts = mo([q[1]].concat(q[2]));
      $("#cau").innerHTML = `<div class="bar"><i style="width:${(i / ds.length) * 100}%;background:var(--la)"></i></div><p><b>${i + 1}/${ds.length}.</b> ${q[0]}</p><div class="dap">${opts.map((o) => `<button>${o}</button>`).join("")}</div><p class="giai" id="gt"></p>`;
      document.querySelectorAll(".dap button").forEach((b) => (b.onclick = () => {
        const dung = b.textContent === q[1]; if (dung) diem++;
        document.querySelectorAll(".dap button").forEach((x) => { x.disabled = true; if (x.textContent === q[1]) x.classList.add("dung"); });
        if (!dung) b.classList.add("sai");
        $("#gt").innerHTML = (dung ? "✅ " : "❌ ") + q[3] + `<br><button class="nut xam" id="tiep" style="margin-top:8px">${i + 1 >= ds.length ? "Xem kết quả" : "Câu tiếp"}</button>`;
        $("#tiep").onclick = () => { i++; hien(); };
      }));
    };
    hien();
  }

  window.SUC_KHOE = { so_cau: CAU_DO.length, thuc: THUC.length };   // để phép thử kiểm tra
  trangChinh();
})();
