# Kế hoạch: Tòa nhà học tập 3D 10 tầng (bản nháp 1, 2026-11-06)

Giả định (cần user xác nhận): đây là **tòa nhà ảo 3D chạy trên trình duyệt/điện thoại**, không phải công trình xây thật. "Sức đô" hiểu là sức chứa; "sơ đồ kiến trúc" hiểu là sơ đồ kiến trúc hệ thống phần mềm.

## 1. Mục tiêu và con số
| Mốc | Người online cùng lúc | Tổng thành viên ước tính* |
|---|---|---|
| Thí điểm (tháng 0-3) | 50-100 | 500-1.000 |
| Giai đoạn 1 (năm 1) | 500 | 5.000-15.000 |
| Giai đoạn 2 (năm 2) | 10.000 | 100.000-300.000 |

*Giả định tỉ lệ online cùng lúc 3-10% tổng thành viên. Cần đo thật khi chạy thử.
Chủ đề: Sức khỏe, Sắc đẹp, Mối quan hệ, Tài chính, Nội tâm.

## 2. Bố cục 10 tầng
| Tầng | Chức năng |
|---|---|
| 1 | Sảnh: tạo avatar, bài đánh giá đầu vào, nhận lộ trình, nhiệm vụ hằng ngày |
| 2 | Hội trường lớn (500 chỗ): buổi giảng trực tiếp, sự kiện toàn tòa |
| 3 | Sức khỏe |
| 4 | Sắc đẹp |
| 5 | Mối quan hệ |
| 6 | Tài chính |
| 7 | Nội tâm (thiền, nhật ký, chuyên gia) |
| 8 | Chợ: sàn thương mại điện tử, gian hàng nhà bán |
| 9 | Bảo tàng - bằng cấp - sàn trao đổi vật phẩm lưu niệm |
| 10 | Sân thượng: vườn thiền, quán cà phê, kết bạn |

Mỗi tầng chia thành nhiều **phòng/lớp (instance)** 50-100 người. 10.000 người không ở chung một phòng.

## 3. Sơ đồ kiến trúc hệ thống
```
 Người dùng (web/điện thoại)
   Three.js / Babylon.js (low-poly, tải nhanh trên máy yếu)
        |  WebSocket (vị trí, chat)        |  HLS/WebRTC (video)      | HTTPS (API)
        v                                  v                          v
 [Cloudflare edge]
   Phòng thời gian thực  -> Durable Object / mỗi phòng (50-100 người)
   Video buổi giảng      -> Stream/CDN (phát 1 -> nhiều, không P2P)
   API + đăng nhập       -> Workers
   Lõi sổ điểm/xu        -> Durable Object (tái dùng token-cloudflare)
   Dữ liệu               -> D1 (hồ sơ, khóa học, đơn) + R2 (video, mô hình 3D)
        |
        +--> Dịch vụ AI người cố vấn (Claude API): cá nhân hóa lộ trình
        +--> Thanh toán (cổng VN) -> chỉ qua nhà bán/chủ sàn, không nhận tiền hộ
        +--> Chứng chỉ có mã xác thực (trang kiểm tra công khai)
```
Lý do chọn Cloudflare: user đã có tài khoản và đã dựng sổ điểm Durable Object (he-diem-noi-bo). Không cần đổi nền tảng.

## 4. Cá nhân hóa kiểu game
- Hồ sơ + bài đánh giá đầu vào (5 mảng) -> lộ trình riêng cho từng người.
- Cố vấn AI trả lời theo hồ sơ và tiến độ; **không chẩn đoán/kê đơn** (mảng sức khỏe cần cảnh báo y khoa rõ ràng).
- Nhiệm vụ ngày, chuỗi ngày học (streak), điểm kinh nghiệm (XP), cấp bậc theo từng mảng.
- Phòng riêng của mỗi người để trưng bày huy hiệu, bằng, vật phẩm.
- Bằng cấp/chứng nhận: chỉ cấp khi qua bài kiểm tra hoặc buổi học thật, có mã xác thực. Ghi rõ là chứng nhận nội bộ, không phải văn bằng nhà nước.

## 5. Kinh tế token (tận dụng token-noi-bo)
Ba lớp tách riêng để giảm rủi ro:
1. **XP/cấp bậc**: không chuyển nhượng, không có giá trị tiền. Chỉ để xếp hạng.
2. **Xu nội bộ** (điểm đóng + đối trừ công nợ như đã chọn): kiếm khi hoàn thành bài học, tiêu trong chợ; nhà bán quyết toán xu sang VND, người dùng không rút tiền tự do.
3. **Vật phẩm lưu niệm**: ghi trong sổ cái nội bộ (không blockchain), có thể tặng/trao đổi bằng xu, không tính thành tiền ngoài hệ.

Ràng buộc đã thống nhất: không thưởng theo tuyển người, không hoa hồng nhiều tầng; hoa hồng nếu có chỉ dựa trên doanh số hàng thật.

## 6. Pháp lý cần luật sư xác nhận trước khi mở bán (hiểu biết chung, chưa tra lại văn bản)
- Sàn thương mại điện tử có thể phải thông báo/đăng ký với Bộ Công Thương.
- Token có thể trao đổi mua bán có nguy cơ bị coi là tiền ảo/tài sản số; giữ ở dạng điểm đóng, không niêm yết giá trị tiền.
- Bán chứng chỉ/bằng cấp: không gọi là bằng cấp nhà nước.
- Dữ liệu cá nhân (hồ sơ sức khỏe/tài chính) chịu quy định bảo vệ dữ liệu cá nhân.
- Nội dung sức khỏe, tài chính: cảnh báo không thay thế bác sĩ/chuyên gia tài chính.
Xem token-noi-bo\CAU-HOI-LUAT-SU.md để bổ sung.

## 7. Lộ trình
| Giai đoạn | Việc | Kết quả |
|---|---|---|
| 0 (2 tuần) | Chốt đối tượng, nội dung 1 mảng, mô hình tòa nhà mẫu | Bản demo 1 sảnh + 1 tầng |
| 1 (2-3 tháng) | Sảnh + Hội trường + 2 tầng học, XP, bằng đơn giản, 50-100 người thật | Đo giữ chân, phản hồi |
| 2 (4-6 tháng) | Đủ 10 tầng, chợ, xu, vật phẩm, cố vấn AI, 500 online | Chạy thử tải 500 |
| 3 (năm 2) | Chia phòng tự động, CDN video, tối ưu thiết bị yếu, mục tiêu 10.000 | Thử tải 10.000 trước khi mở |

## 8. Rủi ro chính
1. **Chi phí video** lớn nhất: 500 người xem 1,5 Mbps ≈ 750 Mbps; 10.000 người ≈ 15 Gbps. Tính trước hoặc dùng bản ghi sẵn, giảm số buổi trực tiếp.
2. Làm 10 tầng một lúc quá lớn: làm từng tầng, đo, rồi mở rộng.
3. 3D nặng với điện thoại cũ: dùng low-poly, có chế độ 2D nhẹ.
4. Nội dung chưa đủ cho 5 mảng: bắt đầu từ mảng đã có sẵn trong vault (sức khỏe, nội tâm).
5. Quản trị cộng đồng (spam, lừa đảo trong chợ): cần quy tắc, báo cáo, duyệt nhà bán.
6. Pháp lý như mục 6.

## 9. Câu hỏi chờ user
1. Tòa nhà ảo hay có kế hoạch xây thật nữa?
2. Đối tượng đầu tiên là ai (học viên các khóa hiện có, CTV)? 500 người đó có sẵn chưa?
3. Học theo buổi trực tiếp hay tự học theo bài? Ai là giảng viên?
4. Ngân sách và người làm (thuê hay tự làm với AI)?
5. Chợ bán gì ở giai đoạn đầu (sản phẩm hữu hình, khóa học, vật phẩm ảo)?

## 10. Trả lời của user (2026-11-06) và hệ quả
- **Tòa nhà ảo và có kế hoạch xây thật**: làm tòa ảo trước làm bản mẫu sống; sơ đồ 10 tầng ảo dùng làm đề bài cho kiến trúc sư (công năng từng tầng, lưu lượng người, nơi học trực tiếp). Tòa thật cần kiến trúc sư, giấy phép, kết cấu, PCCC: ngoài phạm vi AI, chỉ hỗ trợ lập đề bài và dự toán sơ bộ.
- **500 người đầu tiên: hiện có khoảng 10 người**. Mốc thí điểm thực tế: 10 -> 50 -> 100 người thật trước khi nghĩ tới 500.
- **Học trực tiếp + tự học theo bài**: hội trường (tầng 2) cho trực tiếp, các tầng chủ đề cho bài tự học (video + bài tập, tái dùng mô-đun Học tập của hệ điểm).
- **Giảng viên: các thầy cô đã từng dạy**: cần thỏa thuận quyền sử dụng bài giảng/bản ghi cũ.
- **Giai đoạn đầu bán sản phẩm thật, chưa có vật phẩm ảo**: bỏ lớp 3 (vật phẩm lưu niệm) khỏi bản đầu; chợ chỉ gồm sản phẩm thật.
- **Tự làm với AI**: giữ kỹ thuật đơn giản, một người bảo trì được.

## 11. Bản chạy thử (cập nhật 2026-11-06)
Thư mục `may-chu` (Cloudflare Workers + Durable Object, JS thuần, wrangler 4). **Đã deploy thử (2026-11-06)** tại https://toa-nha-tri-thuc.euroviaalu.workers.dev trên tài khoản Cloudflare riêng của user; vào phòng/chat cần mã mời (may-chuMA-MOI.txt).
- Chạy thử: bấm `may-chu\ChayThu.bat` (mở http://localhost:8787). Mở nhiều tab để thấy nhau.
- 10 tầng đi bộ được (W A S D hoặc cần cảm ứng), thang máy chọn tầng. Mỗi tầng có nhiều phòng, mỗi phòng tối đa 50 người; đầy thì tự sang phòng kế (tới 500 phòng mỗi tầng).
- Thấy người khác (tên + màu áo), chat trong phòng (1 tin/giây, làm sạch ký tự), vị trí gom gửi mỗi 200 ms.
- Bài học mẫu ở tầng 3 (Sức khỏe), 6 (Tài chính), 7 (Nội tâm) lấy từ wiki, ghi rõ là bản nháp chờ giảng viên duyệt; hoàn thành +30 điểm. Điểm lưu trong trình duyệt, CHƯA có đăng nhập.
- Kiểm tra: 5 test đơn vị (npm test) và 13 kiểm tra WebSocket thật (npm run smoke khi npm run dev đang chạy): nhiều người, chat, tách phòng, kẹp vị trí bậy, tin rác, tầng sai trả 400, nguồn lạ trả 403, phòng đầy ở người thứ 51. Giao diện chụp bằng Chrome ẩn danh, chưa thử trên điện thoại thật.
- Chưa làm: đăng nhập thật (hiện ai cũng tự đặt tên được), lưu điểm trên máy chủ, video buổi giảng, chợ có đơn hàng, thử tải hàng trăm người.

## 12. Đồ họa (cập nhật 2026-11-06, đã deploy)
Đồ họa 3D nằm ở `may-chu\public\canh.js`: ánh sáng và đổ bóng mềm, sàn gỗ/gạch/thảm/cỏ vẽ bằng canvas, tường có gờ chân và cửa sổ, cửa thang máy, nhân vật có tay chân cử động, cố vấn có dấu hiệu bay, bụi sáng, nội thất riêng từng tầng (hội trường 200 ghế, chợ có mái che sọc, bảo tàng tủ kính, vườn có ao sen). Giao diện: bảng kính mờ viền vàng, thanh chọn tầng nhanh bên trái, hiệu ứng mờ khi đổi tầng. Máy yếu tự tắt đổ bóng. Mới kiểm tra bằng ảnh chụp trình duyệt phần mềm, chưa đo FPS trên GPU/điện thoại thật.

## 13. Nhân vật (cập nhật 2026-11-06, đã deploy)
`may-chu\public\avatar.js`: 8 mẫu nhân vật tỉ lệ người thật, hiện đại, chuyên nghiệp (Giảng viên, Cố vấn, Doanh nhân trẻ, Chuyên gia sức khỏe, Nhà thiết kế, Học viên năng động, Mentor, Áo dài), mỗi mẫu có trang phục, kiểu tóc, giày và phụ kiện riêng, 5 bảng màu áo. Trang xem và chọn: `/nhan-vat` (xoay bằng chuột, bật đi bộ thử). Trong tòa nhà chọn bằng nút ‹ › ở góc phải dưới; máy chủ đồng bộ để người khác thấy đúng mẫu bạn chọn. Mỗi tầng có một cố vấn mang mẫu riêng. Chưa làm: tạo nhân vật tự do (chọn riêng tóc, áo, giày), cử chỉ (vẫy tay, ngồi), áo ghi tên đã có của mỗi thầy cô thật.

## 14. Truy cập (cập nhật 2026-11-06)
Theo yêu cầu của user ("giai đoạn này bỏ cái khó truy cập vào phòng"), đã bỏ mã mời: ai mở https://toa-nha-tri-thuc.euroviaalu.workers.dev cũng vào phòng và chat được, không phải nhập gì. Mã `MA-MOI.txt` cũ không còn hiệu lực; bật lại cổng mã khi cần bằng `npx wrangler secret put MA_MOI`. Vẫn còn: giới hạn 50 người mỗi phòng, 1 tin chat mỗi giây, lọc ký tự, chặn trang lạ mở kết nối. Chưa có: báo cáo/chặn người quấy rối, kiểm duyệt chat, đăng nhập thật.
