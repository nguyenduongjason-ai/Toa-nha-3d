# ADR 0001: Dùng Cloudflare (Workers + Durable Objects) làm nền

- Trạng thái: Chấp nhận (2026-11-06)
- Bối cảnh: Cần phòng thời gian thực, không phải quản trị máy chủ, chi phí gần 0 khi ít người, đã có tài khoản và đã dựng sổ điểm trên Durable Object.
- Lựa chọn đã cân nhắc: (a) Cloudflare; (b) máy chủ tự thuê + Node/Colyseus; (c) AWS/GCP.
- Quyết định: (a). Mỗi phòng là một Durable Object, tài nguyên tĩnh từ ASSETS/CDN.
- Hệ quả tốt: scale ngang tự nhiên theo số phòng; vận hành nhẹ; WebSocket hibernate tiết kiệm chi phí.
- Hệ quả xấu / rủi ro: khóa chặt vào nhà cung cấp; giới hạn của một DO (một luồng, băng thông); không có SFU sẵn cho video đông người; Worker không gọi Worker cùng tài khoản qua `workers.dev` (phải dùng Service Binding).
- Giảm rủi ro: mọi chỗ gọi nền tảng đi qua lớp bọc mỏng (`nen/`, **chưa làm**); logic nghiệp vụ không import `cloudflare:workers` trực tiếp khi có thể.
- Xem lại khi: một bậc quy mô không thử tải đạt, hoặc chi phí/người vượt ngân sách.
