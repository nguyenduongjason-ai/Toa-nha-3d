# 06. Đăng nhập, lưu điểm, báo cáo và chặn người

**Trạng thái:** CHƯA LÀM. Đây là việc nên làm trước khi mời người thật.

**Hiện tại:** không đăng nhập. Ai cũng tự đặt tên; điểm, bài học đã xong, nhân vật chỉ lưu trong trình duyệt (`localStorage` khóa `toanha_demo`), mất khi đổi máy hoặc xóa dữ liệu. Cổng mã mời đã tắt theo yêu cầu của user.

**Cần làm (đề xuất, từ rẻ đến đắt):**
1. Báo cáo/chặn trong phòng: nút trên tên người khác; máy chủ lưu danh sách chặn theo mã thiết bị; admin xem được. Làm trước.
2. Danh tính nhẹ: mỗi người một mã/tài khoản đơn giản (tên + mã 6 số hoặc email), lưu điểm và bài học xong trên máy chủ. Nên lưu trong Durable Object riêng, tái dùng cách của `../token-cloudflare` (đăng nhập PBKDF2, sổ điểm).
3. Điểm thật trên máy chủ: chuyển XP/bài học từ trình duyệt sang máy chủ để không gian lận.

**Ràng buộc:** dữ liệu cá nhân (nhất là sức khỏe, tài chính) cần luật sư; đừng thu thập hơn mức cần thiết. Xu/điểm theo hệ đóng đã chốt (xem 00-DOC-TRUOC.md).

**Cấm:** không làm thưởng theo tuyển người.
