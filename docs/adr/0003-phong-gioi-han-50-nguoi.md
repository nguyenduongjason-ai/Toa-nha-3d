# ADR 0003: Phòng giới hạn 50 người, gom vị trí 200 ms

- Trạng thái: Chấp nhận cho bậc A–B; sẽ bị thay thế ở bậc C (xem tài liệu 06)
- Bối cảnh: Phát vị trí cho mọi người trong phòng có chi phí tăng theo bình phương số người.
- Quyết định: Tối đa `MAX_NGUOI=50` mỗi phòng; phòng đầy thì khách chuyển bản sao kế (`shard+1`, tới 500). Máy chủ gom vị trí và phát mỗi 200 ms bằng `alarm()`, không chuyển tiếp từng gói.
- Hệ quả tốt: đơn giản, dễ đoán tải, kiểm thử được.
- Hệ quả xấu: người bạn muốn gặp có thể ở bản sao khác; không có sự kiện hàng trăm người trong cùng một cảnh; không phù hợp "hàng triệu người".
- Hướng thay thế (bậc C): phân mảnh theo lưới không gian + lọc vùng quan tâm; tách người tham gia và người xem.
