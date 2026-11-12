# 08. Vận hành

## 1. [HIỆN CÓ]
- **Chạy thử:** `ChayThu.bat` (wrangler dev, cổng 8787). **Triển khai:** `DuaLenWeb.bat` (wrangler deploy lên `toa-nha-tri-thuc.euroviaalu.workers.dev`). Đặt khóa: `DatKhoaAI.bat`, `DatLark.bat`, `DatKhoaGiong.bat`.
- **Báo tin:** Lark webhook khi có người vào phòng trống (tối đa 1/10 phút/phòng) và khi hết hạn mức AI (1 lần/ngày).
- **Kiểm thử:** `test/` có kiểm thử đơn vị (`*.test.js`) và đầu cuối (`*-e2e.mjs`). Đã có báo cáo kiểm thử metaverse trong `metaverse/kiem-thu/`.
- **Sao lưu mã:** F: → G: hằng ngày, và restic mã hóa lên máy Xeon (xem ghi chú dự án). Mã nằm trong thư mục được sao lưu.

## 2. Khoảng trống vận hành (trung thực)
| Việc | Trạng thái |
|---|---|
| Sao lưu **dữ liệu** Durable Object (tiến độ bé, hạn mức) | **Chưa có.** Sao lưu hiện chỉ bảo vệ mã, không bảo vệ dữ liệu sống trên Cloudflare |
| Sao lưu sổ xu | Thuộc hệ điểm; chưa kiểm chứng ở đây |
| Giám sát (tỷ lệ lỗi, độ trễ, số người đang online) | **Chưa có** bảng số liệu; chỉ có Lark cho 2 sự kiện |
| Nhật ký tập trung, tìm theo `ma_yeu_cau` | Chưa có |
| CI tự chạy kiểm thử trước khi triển khai | Chưa có; triển khai bằng tay |
| Môi trường dàn dựng (staging) tách khỏi thật | Chưa có; chỉ có chạy thử trên máy |
| Triển khai dần / quay lui nhanh | Chưa có quy trình (Cloudflare hỗ trợ versions/gradual deployments) |
| Quy trình sự cố, người trực | Chưa có |
| Quản lý đồng thời một người vận hành (rủi ro "một người") | Chưa có người dự phòng |

## 3. [MỤC TIÊU] Chuẩn vận hành
1. **Môi trường:** `dev` (máy) → `staging` (Worker riêng, dữ liệu giả) → `prod`. Chỉ `prod` có dữ liệu thật.
2. **CI/CD:** mỗi lần đẩy mã → chạy `npm test` + kiểm thử đầu cuối + kiểm tra hợp đồng → triển khai staging → duyệt → prod dần (1% → 100%) → quay lui bằng một lệnh.
3. **SLO ban đầu (đề xuất, chưa cam kết):** khả dụng 99,5%/tháng; độ trễ vị trí p95 < 300 ms; sổ xu `reconcile()` luôn sạch.
4. **Giám sát:** số kết nối, số phòng, tỷ lệ lỗi theo route, độ trễ, hạn mức AI còn lại, chi phí/ngày; cảnh báo qua Lark/Telegram.
5. **Sao lưu dữ liệu:** xuất DO định kỳ ra R2 (mã hóa) + bản thứ hai ngoài Cloudflare; **thử khôi phục** mỗi quý (sao lưu chưa thử khôi phục coi như chưa có).
6. **Runbook:** mỗi sự cố thường gặp (AI hết hạn mức, DO đầy, hệ điểm không phản hồi, lộ khóa) có một trang xử lý từng bước.
7. **Xoay khóa:** quy trình đổi `PHIEN_KEY`, `DIEM_KEY`, … không gây mất dữ liệu; lịch xoay hằng năm.
8. **Tài liệu bàn giao:** để người khác tiếp quản được trong 1 tuần (đó là phép thử cho bộ tài liệu này).

## 4. Việc nên làm sớm nhất
1. Sao lưu dữ liệu DO (chi phí thấp, rủi ro mất dữ liệu cao nhất).
2. Một lệnh `npm test` chạy được toàn bộ kiểm thử đơn vị.
3. Bảng số liệu tối thiểu (kết nối, lỗi).
