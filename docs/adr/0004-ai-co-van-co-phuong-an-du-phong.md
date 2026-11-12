# ADR 0004: Cố vấn AI luôn có phương án dự phòng miễn phí

- Trạng thái: Chấp nhận (2026-11-06)
- Bối cảnh: AI tốn tiền theo lượt, có thể hết hạn mức hoặc lỗi; trang mở cho người có link.
- Quyết định: Cố vấn có hai chế độ: kịch bản miễn phí (`public/co-van.js`) và AI (`src/co-van-ai.js`). Hạn mức ngày toàn hệ + giờ/IP do `HanMuc` đếm; không đếm được thì **không gọi AI**; hết hạn mức thì tự quay về kịch bản; báo Lark một lần/ngày.
- Hệ quả tốt: chi phí có trần, trải nghiệm không gãy.
- Hệ quả xấu: `HanMuc` là một DO toàn cục (nút thắt); đếm theo IP không công bằng với người chung NAT.
- Việc tiếp theo: shard hạn mức; hạn mức theo người dùng; cổng AI hỗ trợ nhiều mô hình/nhà cung cấp (mục tiêu).
