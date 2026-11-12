# 02. Cơ sở dữ liệu

## 1. [HIỆN CÓ] Dữ liệu đang lưu ở đâu
| Dữ liệu | Nơi lưu | Khóa | Ghi chú |
|---|---|---|---|
| Vị trí, tên, trang phục người trong phòng | **Bộ nhớ + thuộc tính WebSocket** của DO `Phong` | id 8 ký tự ngẫu nhiên | Tạm thời, mất khi rời phòng. Không lưu lịch sử chat |
| Mốc báo Lark `larkLast` | Storage của DO `Phong` | — | Chống báo trùng 10 phút |
| Hạn mức AI: đếm ngày, đếm giờ theo IP | Storage của DO `HanMuc` (một đối tượng tên `chung`) | "ngay", "gio" | **Nút thắt toàn cục** (xem mục 4) |
| Tiến độ học, phiên của bé | Storage của DO `LopTiengAnh` (theo mã gia đình) | "phien", tiến độ | Hợp nhất tiến độ bằng `gopTienDo` |
| Tài khoản, số dư, bút toán, đơn chợ | **Hệ ngoài `he-diem-noi-bo`** (tài khoản Cloudflare khác) | mã thành viên | Nguồn sự thật duy nhất về xu |
| Phiên đăng nhập | Cookie ký HMAC `diem=<mã>.<hạn>.<chữ ký>`, 7 ngày | — | Không lưu phía máy chủ; **chưa thu hồi được** từng phiên |
| Nội dung (bài học, kịch bản, vật phẩm) | Chuỗi trong file `public/*.js` | — | Chưa là dữ liệu tách riêng |
| Tài nguyên (mô hình, âm thanh) | `public/` (ASSETS) | đường dẫn | Chưa dùng R2 |

Không có D1, R2, KV, Queue. Không có sao lưu dữ liệu DO tự động (xem tài liệu 08).

## 2. Sổ cái điểm (tham chiếu, thuộc `token-noi-bo`)
`assets`, `accounts(kind: issuance|treasury|fees|wallet|escrow)`, `journal(idem_key UNIQUE)`, `entries` (chỉ ghi thêm, chặn UPDATE/DELETE), `escrows`, `settlements`, `policy` (luật có phiên bản). Bất biến: tổng mỗi bút toán = 0; ví thường không âm; sửa sai chỉ bằng bút toán đảo. Chi tiết: `F:\TRITHUC_DUONG\token-noi-bo\THIET-KE-NEN.md`.

## 3. [MỤC TIÊU] Mô hình dữ liệu cho 10 năm
Phân chia theo **bản chất dữ liệu**, mỗi loại một kho phù hợp:

| Loại | Đặc điểm | Kho mục tiêu | Chia shard theo |
|---|---|---|---|
| Trạng thái thế giới tạm | Ghi rất nhiều, sống ngắn | Bộ nhớ DO | tầng + vùng không gian |
| Hồ sơ người dùng | Đọc nhiều, ghi ít | D1 / DO theo người | băm `user_id` |
| Sổ cái xu | Tính đúng đắn tuyệt đối, ghi tuần tự | DO SQLite, một DO cho một nhóm ví; chuyển khoản giữa shard dùng escrow hai pha | băm `account_id` |
| Nội dung (bài học, vật phẩm) | Đọc rất nhiều, sửa hiếm, có phiên bản | D1 + CDN cache + R2 cho tệp | không cần |
| Sự kiện (log hành động) | Chỉ ghi thêm, khối lượng khổng lồ | Hàng đợi → kho cột (Parquet/R2) | ngày |
| Tệp lớn (mô hình 3D, video) | Bất biến | R2 + CDN | băm tên |

### Quy tắc bắt buộc cho mọi bảng/đối tượng mới
1. Có `id` ổn định (UUIDv7, không đoán được), `tao_luc`, `sua_luc`, `phien_ban_giao_thuc`.
2. **Không xóa cứng** dữ liệu có liên quan tiền/xu; dùng cờ + bút toán đảo.
3. Mỗi lần ghi có thể lặp lại an toàn (khóa idempotency).
4. Mọi thay đổi cấu trúc là một **migration có số thứ tự**, chạy tiến lên được và có kế hoạch lùi.

## 4. Nút thắt đã biết trong thiết kế hiện tại
- **`HanMuc` một đối tượng toàn cục.** Mọi câu hỏi AI của toàn hệ thống đi qua một DO (giới hạn thực tế khoảng vài trăm–1000 yêu cầu/giây) và mỗi giờ lưu một bảng IP không giới hạn kích thước. Mục tiêu: chia shard theo băm IP/người dùng, đếm tổng ngày bằng cộng dồn bất đồng bộ.
- **Phòng cố định 50 người.** Đúng cho giai đoạn 1; mục tiêu là phân mảnh theo vùng (xem tài liệu 06).
- **Không có lịch sử chat/sự kiện** nên không thể kiểm toán hay phân tích.
- **Phiên không thu hồi được**: lộ cookie thì chỉ còn cách hết hạn 7 ngày hoặc đổi `PHIEN_KEY` (đăng xuất toàn bộ).

## 5. Di trú dữ liệu
DO dùng `migrations` trong `wrangler.jsonc` (đã có v1–v3, tag theo thứ tự). Quy tắc: không đổi tên/xóa lớp DO đang có dữ liệu mà không có migration; mọi thay đổi định dạng lưu trữ phải đọc được định dạng cũ (đọc nhiều phiên bản, ghi phiên bản mới).
