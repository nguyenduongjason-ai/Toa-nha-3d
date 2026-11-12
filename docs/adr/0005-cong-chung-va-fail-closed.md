# ADR 0005: Cổng chung, giới hạn theo IP bằng Durable Object, từ chối khi thiếu cấu hình

- Trạng thái: Chấp nhận (2026-11-10); chưa triển khai
- Bối cảnh: Kiểm tra mã mời và Origin lặp ở 4 route; không giới hạn số lần thử mã; thiếu `MA_MOI` thì máy chủ tự mở. Bản web đang mở có chủ đích (user bỏ mã mời 2026-11-06).
- Lựa chọn: (a) Cloudflare Rate Limiting binding; (b) Durable Object riêng cho mỗi IP; (c) dùng lại `HanMuc`.
- Quyết định: (b) `GioiHan`, tên `ip:<ip>`. Lý do: kiểm soát được logic (khóa cả khi gõ đúng), kiểm thử cục bộ được, tự chia tải theo IP (không là điểm nghẽn như `HanMuc` toàn cục), tự dọn dữ liệu bằng alarm. (c) bị loại vì sẽ làm nút thắt toàn cục nặng thêm.
- Fail-closed: thiếu cả `MA_MOI` lẫn `CHO_MO="1"` → 503. Có `MA_MOI` mà không hỏi được bộ đếm → 503. Riêng giới hạn mở kết nối phòng thì fail-open (bộ đếm hỏng vẫn cho vào) vì ưu tiên phòng còn dùng được.
- Hệ quả tốt: một nơi sửa chính sách cổng; thêm route mới chỉ cần gọi `vaoCong`.
- Hệ quả xấu: thêm một lần gọi DO cho mỗi lần mở `/ws` (và mỗi yêu cầu cần mã khi đã bật mã); người dùng chung IP (NAT trường học) dùng chung hạn mức.
- Xem lại khi: có đăng nhập theo người dùng (chuyển hạn mức sang theo người dùng).
