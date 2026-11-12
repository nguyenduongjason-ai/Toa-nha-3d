"use strict";
// Dữ liệu CHỢ ĐỒ CHƠI: 4 khu theo tuổi (3-4, 5-6, 7-8, 9-10), mỗi khu 3 gian, mỗi gian 4 món.
// Đây là danh mục GỢI Ý theo loại đồ chơi (chưa phải hàng của nhà bán cụ thể, chưa có giá).
// Khi có nhà bán thật: thêm trường gia (số VND) và ban (tên gian bên hệ điểm) vào từng món.
// P(biểu tượng, tên, tuổi nhỏ nhất, tuổi lớn nhất, [kỹ năng], vì sao hay, lưu ý an toàn)
(function () {
  const P = (e, ten, a, b, ky, vi, luuY) => ({ e, ten, tuoi: [a, b], ky, vi, luuY });
  const AT3 = "Dưới 3 tuổi hoặc bé hay ngậm đồ: tránh chi tiết nhỏ nuốt được.";
  window.CHO_DO_CHOI = {
    khu: [
      { id: "k34", ten: "Khu 3–4 tuổi", tuoi: [3, 4], mau: 0x8fd694, mauCss: "#8fd694", e: "🧸", loi: "Bé tập khám phá: chơi bằng tay, bắt chước, vận động.",
        gian: [
          { ten: "Xếp & lắp", e: "🧱", sp: [
            P("🧱", "Khối gỗ xếp hình cỡ lớn", 3, 5, ["tay khéo", "tư duy không gian"], "Xếp tháp, xếp nhà; không có luật nên bé tự sáng tạo.", "Chọn khối to hơn nắm tay bé, sơn gốc nước, cạnh bo tròn."),
            P("🌈", "Tháp vòng cầu vồng xếp chồng", 3, 4, ["màu sắc", "phối hợp tay mắt"], "Học lớn nhỏ, thứ tự và màu qua việc xếp vòng vào cột.", AT3),
            P("🧩", "Ghép hình gỗ 6–12 miếng có núm cầm", 3, 5, ["quan sát", "kiên nhẫn"], "Bắt đầu làm quen với ghép hình; có núm cầm dễ cho tay nhỏ.", "Miếng ghép đủ to, không bong lớp sơn."),
            P("🚂", "Tàu gỗ và đường ray lớn", 3, 6, ["tưởng tượng", "kể chuyện"], "Bé ráp đường ray, đẩy tàu, tự bịa câu chuyện.", "Nam châm nối toa phải gắn chắc, không bung ra được."),
          ] },
          { ten: "Giả vờ & vai diễn", e: "🍳", sp: [
            P("🍳", "Bộ bếp và nồi chảo đồ chơi", 3, 6, ["ngôn ngữ", "bắt chước"], "Bé 'nấu ăn', mời cả nhà; học nói và chia sẻ.", AT3),
            P("🩺", "Bộ bác sĩ nhỏ", 3, 6, ["đồng cảm", "bớt sợ đi khám"], "Giúp bé bớt sợ khi đi bệnh viện bằng cách khám cho gấu bông.", "Dụng cụ nhựa mềm, không đầu nhọn."),
            P("🧸", "Gấu bông và búp bê vải", 3, 8, ["tình cảm", "chăm sóc"], "Bé học chăm sóc, an ủi; bạn ngủ cùng cho yên tâm.", "Mắt, mũi nên thêu hoặc gắn chắc; giặt được là tốt."),
            P("🛒", "Siêu thị mini và xe đẩy", 3, 6, ["đếm", "giao tiếp"], "Chơi mua bán: làm quen đếm, tên các món ăn.", AT3),
          ] },
          { ten: "Vận động & âm nhạc", e: "🥁", sp: [
            P("⚽", "Bóng mềm nhiều màu", 3, 7, ["vận động thô", "phối hợp"], "Lăn, ném, bắt; tốt để bé xả năng lượng.", "Chơi chỗ thoáng, xa cầu thang và cửa kính."),
            P("🛴", "Xe chòi chân thăng bằng", 3, 5, ["thăng bằng", "tự tin"], "Học giữ thăng bằng trước khi tập xe đạp.", "Luôn đội mũ bảo hiểm và có người lớn trông."),
            P("🎶", "Đàn gõ xylophone và trống nhỏ", 3, 8, ["nhịp điệu", "thính giác"], "Bé gõ theo bài hát, cảm nhận cao thấp.", "Dùi gõ không tháo rời được."),
            P("🫧", "Súng thổi bong bóng xà phòng", 3, 8, ["hít thở", "vận động"], "Bé đuổi bắt bong bóng, vui và không tốn sức.", "Chơi ngoài trời; xà phòng không cho vào mắt, miệng."),
          ] },
        ] },
      { id: "k56", ten: "Khu 5–6 tuổi", tuoi: [5, 6], mau: 0xffe08a, mauCss: "#ffe08a", e: "🔤", loi: "Bé chuẩn bị vào lớp 1: làm quen chữ, số, vẽ, vận động.",
        gian: [
          { ten: "Chữ & số", e: "🔤", sp: [
            P("🔤", "Thẻ chữ cái – số có hình", 4, 7, ["chữ", "số", "ghi nhớ"], "Chơi trò đố nhau, học chữ cái nhẹ nhàng như trò chơi.", "Thẻ giấy dày, mép bo tròn."),
            P("🧮", "Bàn tính hạt và que đếm", 5, 8, ["đếm", "cộng trừ"], "Cầm nắm được hạt nên bé hiểu cộng trừ trước khi học thuộc.", AT3),
            P("✏️", "Bảng viết xóa được và bút", 4, 9, ["tập viết", "cầm bút"], "Tập viết chữ, nét không sợ sai vì xóa được.", "Chọn bút nước, bột phấn ít bụi."),
            P("🎲", "Domino hình và lô tô", 4, 7, ["nhận biết", "chờ lượt"], "Chơi nhóm, học chờ lượt và nhận biết hình.", "Quân cờ đủ lớn."),
          ] },
          { ten: "Sáng tạo", e: "🎨", sp: [
            P("🎨", "Bộ màu sáp và giấy vẽ lớn", 3, 8, ["sáng tạo", "tập cầm bút"], "Vẽ tự do giúp bé nói lên cảm xúc.", "Chọn loại ghi 'không độc' (non-toxic)."),
            P("🟠", "Đất nặn an toàn", 3, 8, ["sức tay", "tưởng tượng"], "Nặn tạo hình rất tốt cho các ngón tay trước khi tập viết.", "Chọn loại không độc; bé không ăn đất nặn."),
            P("📿", "Hạt cườm xâu dây (hạt lớn)", 4, 7, ["tay khéo", "kiên nhẫn"], "Xâu vòng tay cho mẹ; luyện tay và mắt.", "Hạt lớn; chơi có người lớn bên cạnh."),
            P("✂️", "Bộ thủ công giấy kéo đầu tù", 5, 9, ["cắt dán", "gấp giấy"], "Làm thiệp, gấp hình; kiên nhẫn và gọn gàng.", "Kéo đầu tròn, dùng khi có người lớn bên cạnh."),
          ] },
          { ten: "Vận động ngoài trời", e: "🪢", sp: [
            P("🪢", "Dây nhảy", 5, 10, ["thể lực", "nhịp"], "Môn đơn giản, rẻ, rất tốt cho tim phổi.", "Nhảy trên nền phẳng, không trơn."),
            P("🚲", "Xe đạp 2 bánh phụ", 4, 7, ["thăng bằng", "thể lực"], "Đạp xe là kỹ năng cả đời; có bánh phụ ban đầu.", "Mũ bảo hiểm đúng cỡ, không đạp ra đường lớn."),
            P("🏀", "Bóng rổ mini và rổ thấp", 5, 9, ["ném", "phối hợp"], "Chơi cùng bố mẹ, bạn bè; học luật đơn giản.", "Rổ có đế vững, không đổ."),
            P("🎯", "Ném vòng và phi tiêu mềm", 4, 8, ["ngắm", "tập trung"], "Trò chơi gia đình, ngắm và ném.", "Chỉ dùng phi tiêu đầu dán hoặc mút mềm."),
          ] },
        ] },
      { id: "k78", ten: "Khu 7–8 tuổi", tuoi: [7, 8], mau: 0x9cc9ff, mauCss: "#9cc9ff", e: "🔬", loi: "Bé thích hiểu vì sao: lắp ráp, thí nghiệm, trò chơi có luật.",
        gian: [
          { ten: "Lắp ráp & mô hình", e: "🏗️", sp: [
            P("🏗️", "Bộ khối lắp ráp 200–300 mảnh", 6, 12, ["tư duy không gian", "làm theo sơ đồ"], "Theo sơ đồ rồi sáng tạo mô hình của riêng mình.", "Mảnh nhỏ: tránh xa em nhỏ dưới 3 tuổi."),
            P("🪵", "Mô hình gỗ 3D lắp không cần keo", 7, 12, ["kiên nhẫn", "tay khéo"], "Lắp xong thành mô hình có thể trưng bày hoặc chuyển động.", "Cạnh gỗ đã mài; kiểm tra dằm."),
            P("🤖", "Robot lắp ráp chạy pin mặt trời", 7, 12, ["cơ khí", "năng lượng"], "Bé hiểu năng lượng sạch bằng việc tự tay lắp.", "Pin nhỏ phải cất xa em nhỏ."),
            P("🚆", "Bộ đường ray tàu hỏa nhiều đoạn", 6, 10, ["lập kế hoạch", "hình học"], "Thiết kế đường ray lớn, thử và sửa.", "Dây điện, pin: người lớn kiểm tra."),
          ] },
          { ten: "Khoa học vui", e: "🔬", sp: [
            P("🔬", "Kính hiển vi học sinh", 7, 12, ["quan sát", "tò mò"], "Soi lá, côn trùng, giọt nước: mở ra thế giới nhỏ.", "Dùng nguồn sáng LED, không soi trực tiếp mặt trời."),
            P("🌋", "Bộ thí nghiệm núi lửa, tinh thể", 7, 12, ["giả thuyết", "ghi chép"], "Thí nghiệm an toàn, bé ghi lại kết quả.", "Thực hiện dưới sự hướng dẫn của người lớn; đeo kính nếu hướng dẫn yêu cầu."),
            P("💡", "Bộ mạch điện đơn giản (pin, bóng đèn)", 7, 12, ["điện cơ bản", "tư duy"], "Bật sáng bóng đèn là khoảnh khắc 'à ra thế'.", "Chỉ dùng pin thấp áp, không cắm điện nhà."),
            P("🌱", "Bộ trồng cây từ hạt", 6, 12, ["chăm sóc", "kiên nhẫn"], "Ngày nào cũng quan sát, bé học trách nhiệm.", "Rửa tay sau khi chạm đất."),
          ] },
          { ten: "Trò chơi bàn", e: "🎲", sp: [
            P("🃏", "Bài UNO", 6, 12, ["số", "màu", "chờ lượt"], "Dễ học, cả nhà chơi được.", "Không có."),
            P("♟️", "Cờ vua nhập môn", 7, 12, ["lập kế hoạch", "bình tĩnh"], "Dạy bé suy nghĩ trước khi đi, chấp nhận thua.", "Quân cờ không phải là đồ ngậm."),
            P("🧩", "Ghép hình 100–200 miếng", 6, 10, ["quan sát", "kiên trì"], "Chơi cùng nhau, có thành tựu rõ rệt.", "Có hộp để mất miếng không bị thất lạc."),
            P("🐟", "Cờ cá ngựa, cờ nhà", 5, 10, ["đếm", "xã hội"], "Bé tập chơi theo luật và thua đẹp.", "Không có."),
          ] },
        ] },
      { id: "k910", ten: "Khu 9–10 tuổi", tuoi: [9, 10], mau: 0xd8b4ff, mauCss: "#d8b4ff", e: "🤖", loi: "Bé lớn: thử thách trí tuệ, lập trình, nghệ thuật và thể thao.",
        gian: [
          { ten: "Cờ & chiến thuật", e: "♟️", sp: [
            P("♟️", "Cờ vua tiêu chuẩn", 8, 14, ["chiến thuật", "bình tĩnh"], "Có thể thi đấu, có thầy dạy, tăng dần theo trình độ.", "Không có."),
            P("🐘", "Cờ tướng", 8, 14, ["tính toán", "kiên nhẫn"], "Trò chơi truyền thống, hợp để bố mẹ chơi cùng.", "Không có."),
            P("🧊", "Rubik 3×3", 8, 14, ["thuật toán", "kiên trì"], "Học theo từng bước, thử tốc độ.", "Không có."),
            P("🎴", "Bài và board game chiến thuật gia đình", 8, 14, ["đàm phán", "lập kế hoạch"], "Đủ sâu để người lớn chơi cùng.", "Xem độ tuổi ghi trên hộp."),
          ] },
          { ten: "Công nghệ & STEM", e: "🤖", sp: [
            P("🤖", "Robot lập trình bằng khối lệnh", 8, 14, ["lập trình", "logic"], "Kéo thả khối lệnh, thấy robot chạy ngay.", "Pin sạc: dùng đúng sạc đi kèm."),
            P("🔌", "Bộ điện tử cơ bản", 8, 14, ["điện tử", "đọc sơ đồ"], "Tự lắp radio, còi báo động.", "Người lớn kiểm tra khi hàn hoặc nối pin."),
            P("🔭", "Kính thiên văn nhập môn", 8, 14, ["thiên văn", "kiên nhẫn"], "Ngắm mặt trăng, sao Mộc; cả nhà cùng ngắm.", "Tuyệt đối không nhìn mặt trời qua kính."),
            P("☀️", "Bộ mô hình năng lượng mặt trời và gió", 8, 14, ["năng lượng", "thiết kế"], "Thí nghiệm kiểu kỹ sư.", "Pin nhỏ cất xa em nhỏ."),
          ] },
          { ten: "Thể thao & nghệ thuật", e: "🎸", sp: [
            P("🛹", "Ván trượt / giày patin kèm đồ bảo hộ", 8, 14, ["thăng bằng", "dũng cảm"], "Tập luyện cho tới khi tự tin.", "BẮT BUỘC mũ bảo hiểm, bảo vệ khuỷu tay, đầu gối và cổ tay."),
            P("🏸", "Bộ cầu lông gia đình", 6, 14, ["phản xạ", "vận động"], "Chơi cùng bố mẹ, rẻ và vui.", "Chơi chỗ thoáng."),
            P("🎸", "Đàn ukulele", 8, 14, ["âm nhạc", "kiên trì"], "Nhỏ gọn, dễ bắt đầu, hát được cùng cả nhà.", "Không có."),
            P("🖌️", "Bộ vẽ màu nước", 8, 14, ["quan sát", "thẩm mỹ"], "Có thể thi hoặc trang trí nhà.", "Chọn màu không độc."),
          ] },
        ] },
      { id: "k5", ten: "Khu Sách & Văn hóa", tuoi: [3, 10], mau: 0xffb8a8, mauCss: "#ffb8a8", e: "📚", loi: "Cho mọi lứa tuổi: sách hay, đồ chơi dân gian Việt Nam và đồ chơi Trung thu.",
        gian: [
          { ten: "Sách cho bé", e: "📚", sp: [
            P("📖", "Sách tranh bìa cứng, sách vải", 3, 5, ["ngôn ngữ", "yêu sách"], "Sách ít chữ, nhiều hình: bố mẹ đọc to mỗi tối, bé mê dần.", "Chọn sách bìa cứng bo góc; sách vải giặt được cho bé nhỏ."),
            P("🌙", "Truyện cổ tích Việt Nam có tranh", 4, 8, ["tưởng tượng", "đạo đức"], "Tấm Cám, Thạch Sanh... bé học điều hay lẽ phải qua chuyện.", "Chọn bản kể nhẹ nhàng, hợp lứa tuổi."),
            P("🔭", "Sách khoa học vui, bách khoa tranh", 6, 10, ["tò mò", "tự đọc"], "Giải đáp những câu 'vì sao' của bé.", "Xem độ tuổi ghi trên bìa."),
            P("🖍️", "Sách tô màu và hoạt động", 4, 9, ["tập trung", "sáng tạo"], "Tô màu, nối chấm, tìm điểm khác biệt: thư giãn và yên tĩnh.", "Chọn loại giấy dày, mực in không độc."),
          ] },
          { ten: "Đồ chơi dân gian", e: "🪁", sp: [
            P("🪁", "Diều giấy", 5, 12, ["vận động", "quan sát gió"], "Ra bãi thả diều cùng bố mẹ, rất vui.", "Thả ở nơi thoáng, xa đường dây điện và đường xe."),
            P("🥣", "Ô ăn quan", 6, 12, ["đếm", "chiến thuật"], "Trò chơi cổ của Việt Nam: tính toán và chờ lượt.", "Dùng sỏi, hạt đủ lớn; không ngậm vào miệng."),
            P("🪨", "Bộ chơi chuyền (que, hạt)", 6, 12, ["khéo tay", "phản xạ"], "Chơi chuyền rèn tay mắt; chơi được nhiều người.", "Hạt đủ lớn, không nhọn."),
            P("🐓", "Tò he bột nặn", 4, 10, ["sáng tạo", "văn hóa"], "Nặn con vật bằng bột nhiều màu như tò he xưa.", "Dùng bột không độc; không ăn bột nặn."),
          ] },
          { ten: "Đồ chơi Trung thu", e: "🏮", sp: [
            P("⭐", "Đèn ông sao", 3, 10, ["vui lễ hội", "thủ công"], "Cầm đèn rước trăng, có thể tự dán cùng bố mẹ.", "Dùng đèn LED, tuyệt đối không dùng nến thật."),
            P("🏮", "Đèn kéo quân", 5, 12, ["quan sát", "văn hóa"], "Hình bóng quay vòng tròn rất cuốn hút.", "Dùng đèn LED; người lớn lắp pin."),
            P("🦁", "Đầu lân mini và mặt nạ giấy bồi", 4, 10, ["vận động", "biểu diễn"], "Múa lân cả xóm vui nhộn.", "Mặt nạ phải có lỗ nhìn đủ rộng; chú ý khi bé chạy."),
            P("🥁", "Trống ếch và trống lắc", 3, 8, ["nhịp điệu", "vui lễ hội"], "Tiếng trống rộn ràng của Tết Trung thu.", "Cầm chắc, không gõ gần tai em nhỏ."),
          ] },
        ] },
    ],
  };
})();
