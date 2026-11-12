# 05. Nội dung bài học

**Là gì:** các bài học xem được ở tầng chủ đề (bấm "Đọc bài học" khi lại gần cố vấn), hoàn thành được +30 điểm.

**File:** `may-chu/public/bai-hoc.js`, biến `BAI_HOC` khóa theo SỐ TẦNG. Mỗi bài: `tieu_de`, `nguon`, `doan[]` (đoạn văn), `bai_tap`.
Hiện có 3 bài mẫu, soạn lại từ wiki, ghi rõ "bản nháp chờ giảng viên duyệt":
- Tầng 3 Sức khỏe: Bảy nguyên tắc ăn uống lành mạnh (wiki: `F:\TRITHUC_DUONG\wiki\concepts\Bảy nguyên tắc ăn uống lành mạnh.md`).
- Tầng 6 Tài chính: Ba mức dùng tiền.
- Tầng 7 Nội tâm: Làm chủ nội tâm.
Chưa có bài cho tầng 4 (Sắc đẹp), 5 (Quan hệ), và các tầng còn lại.

**Cách thêm bài (rẻ nhất):** tra đúng trang khái niệm trong `F:\TRITHUC_DUONG\wiki\concepts\` (đọc trang đó, không đọc `raw/`), viết 4 đoạn ngắn + 1 bài tập nhỏ, thêm khóa tầng mới vào `BAI_HOC`. Có thể giao cho Qwen cục bộ viết nháp rồi tôi chỉ rà.

**Quy ước:**
- Sức khỏe: luôn ghi nguồn và "thông tin giáo dục, không thay thế bác sĩ". Tóm tắt từ kênh bác sĩ Trần Văn Phúc là tóm tắt máy chưa kiểm chứng: chưa dùng làm bài chính thức.
- Mọi bài là NHÁP cho tới khi giảng viên thật duyệt. Cần thỏa thuận quyền sử dụng bài giảng và bản ghi cũ của các thầy cô.

**Việc kế tiếp:** user cung cấp danh sách buổi giảng/bài của các thầy cô để soạn bài cho các tầng còn thiếu; chuyển sang một file dữ liệu mỗi tầng khi có nhiều bài; thêm bài kiểm tra và chứng nhận (hạng mục 06/07).

## Phòng sức khỏe tương tác (2026-11-11, CHƯA deploy)
Trang riêng `may-chu/public/suc-khoe.html` + `suc-khoe.js` (nút "🌿 Phòng sức khỏe" trong cityNav của index.html). 10 hoạt động dựng từ wiki Mentor DD K03: tự chấm ba mặt (radar), uống nước đúng cách (4 mốc vàng + đếm ml), tập thở (vòng dẫn nhịp + 5 dấu hiệu), đĩa ăn năm màu + âm dương, tháp dinh dưỡng, ngũ hành ngũ tạng, ba hàng rào miễn dịch, vượt ngưỡng vs quá sức + lịch 21 ngày, học nhanh, 24 câu đố (rút 10). Tiến độ lưu localStorage (`suckhoe_v1`), không gửi máy chủ. KHÔNG dùng phần tóm tắt máy của kênh bác sĩ Phúc (chưa kiểm chứng), trừ nhịp thở 4-7-8 ghi rõ "tham khảo". Nhãn nháp + cảnh báo không thay bác sĩ + khung "khi nào cần đi khám ngay".
Kiểm: `python -m http.server 8911` trong public/ rồi `node test/suc-khoe-e2e.mjs [thư mục ảnh]` (DT=1 khổ điện thoại): 39 phép thử đạt cả hai khổ.
Còn: giảng viên duyệt nội dung; chưa nghe/xem trên điện thoại thật; chưa nối tiến độ với điểm/xu; có thể cho cố vấn tầng 3 mở trang này.
