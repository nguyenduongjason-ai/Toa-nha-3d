# ADR 0002: Hệ điểm/xu là dịch vụ riêng, tòa nhà không giữ số dư

- Trạng thái: Chấp nhận (2026-11-07)
- Bối cảnh: Xu có thể liên quan tiền thật và quyết toán nhà bán; cần tính đúng đắn tuyệt đối, kiểm toán, khả năng tái dùng cho các ứng dụng khác (khu đô thị, mô phỏng đời sống).
- Quyết định: Hệ điểm (`he-diem-noi-bo`, sổ cái hai bút toán, chỉ ghi thêm, `idem_key`) là nguồn sự thật. Tòa nhà chỉ giữ cookie ký, gọi qua `POST /api/svc/*` bằng khóa dịch vụ.
- Hệ quả tốt: rủi ro tiền gom về một nơi dễ kiểm toán; thay giao diện không đụng sổ.
- Hệ quả xấu: thêm một bước mạng; hai tài khoản Cloudflare nếu khác nhau (chi phí vận hành, phụ thuộc khóa dịch vụ).
- Ràng buộc: mọi quy tắc nghiệp vụ (hạn mức ngày, escrow) nằm ở hệ điểm; tòa nhà chỉ chuyển tiếp.
- Việc tiếp theo: kiểm thử tải riêng cho hệ điểm; kế hoạch shard sổ cái (tài liệu 02).
