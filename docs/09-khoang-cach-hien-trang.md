# 09. Khoảng cách hiện trạng và việc phải làm

So sánh mã thật (2026-11-10) với chuẩn của tài liệu 00–08. Mức: **B** = bắt buộc trước khi mở rộng ngoài nhóm thử, **Q** = quan trọng, **D** = dài hạn.

| # | Việc | Mức | Công | Tài liệu |
|---|---|---|---|---|
| 1 | Sao lưu dữ liệu Durable Object ra R2 | B | nhỏ | 08 |
| 2 | Giới hạn số lần thử mã mời + giới hạn kết nối WS theo IP | B | nhỏ | 07 |
| 3 | Máy chủ từ chối khởi động khi thiếu cấu hình bắt buộc (`MA_MOI`, khóa) | B | nhỏ | 07 |
| 4 | Gom kiểm tra mã mời/Origin ở `worker.js` thành middleware + bảng tuyến khai báo | B | nhỏ | 01, 05 |
| 5 | `npm test` một lệnh chạy hết kiểm thử đơn vị; CI | B | nhỏ | 08 |
| 6 | Thử tải bậc A (100 người ảo) và ghi kết quả | B | vừa | 06 |
| 7 | Chia shard `HanMuc` (không còn một DO toàn cục) | Q | vừa | 02, 06 |
| 8 | Mã mời theo người/nhóm hoặc thay bằng danh tính; thu hồi được phiên | Q | vừa | 07 |
| 9 | Tách nội dung (bài học, kịch bản, vật phẩm) ra JSON thuần | Q | vừa | 01, 05 |
| 10 | Phiên bản hóa API/WS (`/v1`, trường `v`) + OpenAPI | Q | vừa | 03 |
| 11 | Chia phía khách thành module (đồ họa / tương tác / nội dung); dùng bundler; bỏ biến toàn cục | Q | **lớn** | 01 |
| 12 | Bus sự kiện phía máy chủ (Queues) + nhật ký sự kiện | Q | vừa | 00, 02 |
| 13 | Môi trường staging + triển khai dần + quay lui | Q | vừa | 08 |
| 14 | Giám sát + cảnh báo (kết nối, lỗi, độ trễ, chi phí) | Q | vừa | 08 |
| 15 | Hệ plugin/manifest + cờ tính năng | D | lớn | 05 |
| 16 | Lọc theo vùng quan tâm; phòng theo lưới không gian | D | lớn | 06 |
| 17 | Sổ cái shard + chuyển khoản liên shard hai pha | D | lớn | 02 |
| 18 | SFU cho giọng nói/video | D | lớn | 06 |
| 19 | Kiểm toán bảo mật độc lập; thử xâm nhập | D | vừa | 07 |
| 20 | Đội/quy trình tiếp quản (không phụ thuộc một người) | D | — | 08 |

## Tiến độ đợt 1 (cập nhật 2026-11-10)
Đã làm trong mã, **chưa triển khai lên web**; `npm test` 66/66 đạt, kiểm thử khói 8799 đạt, chặn dò mã thử với Durable Object thật cục bộ.

| # | Việc | Trạng thái |
|---|---|---|
| 1 | Sao lưu dữ liệu DO | **Mã xong** (`LopTiengAnh.alarm` ghi `be/<gia-đình>/<ngày>.json` vào R2, gom 10 phút). **Chưa bật**: cần tạo kho R2 `toa-nha-sao-luu` và thêm binding `SAO_LUU` (có thể có phí, chờ user đồng ý). `HanMuc` không cần sao lưu (chỉ là bộ đếm) |
| 2 | Chặn dò mã mời + giới hạn mở kết nối | **Xong** (`gioi-han.js`, `cong.js`). Còn thiếu: giới hạn số kết nối đang mở cùng lúc và `/api/be tao` |
| 3 | Từ chối khi thiếu cấu hình | **Xong** (`CHO_MO="1"` trong `wrangler.jsonc` là lựa chọn mở có chủ đích) |
| 4 | Gom kiểm tra thành middleware + bảng tuyến | **Xong** (`worker.js` còn ~90 dòng, chỉ định tuyến) |
| 5 | `npm test` một lệnh + CI | `npm test` **đã có từ trước** và `DuaLenWeb.bat` đã chạy nó trước khi deploy; đã thêm 13 bài mới. **CI tự động chưa có** (không có kho git/GitHub để gắn) |

## Đề xuất đợt 1 (an toàn, không đụng bản đang chạy)
Làm 1 → 5 trước. Chúng nhỏ, độc lập, và đều có thể kiểm thử bằng bộ test hiện có. Sau đó mới tính đợt 2 (6–10) và việc lớn số 11 (tách phía khách), vốn cần thiết kế kỹ vì mọi trang 3D đều phụ thuộc vào nó.

## Điều cần quyết định (chưa thể tự chọn)
- Mã mời dùng chung có còn giữ cho giai đoạn thử không, hay làm danh tính theo người ngay?
- Mức chi cho hạ tầng (R2, Queues, SFU) và ngưỡng ngân sách mỗi tháng.
- Việc #11 (tách phía khách) làm trước hay sau khi nội dung 10 tầng ổn định? Tôi nghiêng về làm sau nội dung ổn định nhưng trước khi vượt 500 người.
