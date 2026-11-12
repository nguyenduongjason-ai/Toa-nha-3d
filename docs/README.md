# Tài liệu kiến trúc: Tòa nhà tri thức 3D

Bộ tài liệu này là "bản thiết kế sống" của dự án, viết để một đội kỹ sư mới tiếp quản được sau 10 năm. Lập 2026-11-10, dựa trên mã thật trong `may-chu/`.

**Quy ước trung thực:** mỗi tài liệu tách rõ **[HIỆN CÓ]** (đã có trong mã, đã kiểm chứng) và **[MỤC TIÊU]** (thiết kế cho tương lai, chưa làm). Không được trộn hai thứ này.

## Mục lục
| # | Tài liệu | Nội dung |
|---|---|---|
| 00 | [Tổng quan kiến trúc](00-tong-quan-kien-truc.md) | Tầm nhìn, nguyên tắc, sơ đồ hệ thống, vòng đời 10 năm |
| 01 | [Phân tầng](01-phan-tang.md) | 8 tầng (đồ họa, tương tác, thời gian thực, điểm, nội dung, danh tính, AI, hạ tầng); ai được gọi ai |
| 02 | [Cơ sở dữ liệu](02-co-so-du-lieu.md) | Dữ liệu đang lưu ở đâu, mô hình mục tiêu, chia shard, di trú |
| 03 | [API và giao thức](03-api-va-giao-thuc.md) | Mọi endpoint HTTP và tin nhắn WebSocket đang có; quy tắc đặt phiên bản |
| 04 | [Tham chiếu hàm](04-tham-chieu-ham/) | Danh mục hàm/lớp, **tạo tự động từ mã** bằng `tools/tao-tham-chieu.mjs` |
| 05 | [Mở rộng và plugin](05-mo-rong-plugin.md) | Cách thêm tầng, vật phẩm, trò chơi mà không sửa lõi |
| 06 | [Quy mô và tải](06-quy-mo-va-tai.md) | Lộ trình 500 → 10 nghìn → 1 triệu, nút thắt, kế hoạch thử tải |
| 07 | [Bảo mật](07-bao-mat.md) | Mô hình đe dọa, kiểm soát đang có, lỗ hổng đã biết |
| 08 | [Vận hành](08-van-hanh.md) | Triển khai, sao lưu, giám sát, xử lý sự cố |
| 09 | [Khoảng cách hiện trạng](09-khoang-cach-hien-trang.md) | **Đọc file này để biết việc phải làm**: hiện tại còn thiếu gì so với chuẩn |
| adr/ | [Quyết định kiến trúc](adr/) | Mỗi quyết định lớn: bối cảnh, lựa chọn, lý do, hệ quả |

## Cách giữ tài liệu không bị cũ
1. Chạy `node tools/tao-tham-chieu.mjs` (trong `may-chu/`) mỗi khi đổi mã; nó viết lại mục 04.
2. Mỗi quyết định lớn mới = một file ADR mới (không sửa ADR cũ, chỉ đánh dấu "bị thay thế").
3. Đổi API/giao thức → cập nhật mục 03 **trong cùng một lần sửa**.
