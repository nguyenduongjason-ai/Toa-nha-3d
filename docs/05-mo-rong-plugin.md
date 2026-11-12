# 05. Mở rộng và plugin

Trạng thái: **[MỤC TIÊU]**. Hiện thêm tính năng là sửa thẳng `worker.js` và `index.html`; chưa có hệ plugin. Tài liệu này là hợp đồng thiết kế để làm đúng.

## 1. Ý tưởng: "điểm gắn" thay vì sửa lõi
Lõi chỉ làm 4 việc: nhận kết nối, xác thực, định tuyến, phát sự kiện. Mọi tính năng còn lại là **module** tự đăng ký vào các điểm gắn.

| Điểm gắn | Ví dụ | Mô tả |
|---|---|---|
| `tuyen` (route) | `/v1/cho`, `/v1/lop-tieng-anh` | Module khai báo đường dẫn, phương thức, quyền, kiểu dữ liệu |
| `tin-ws` | `t:"emote"` | Module khai báo loại tin WebSocket, bộ làm sạch, bộ xử lý |
| `su-kien` | `bai_hoc.hoan_thanh`, `don.da_giao` | Module phát hoặc nghe sự kiện (bus) |
| `tang` | Tầng 11 "Thư viện" | Khai báo tầng: tên, bản đồ, nội dung, quyền vào |
| `vat-pham` | Áo, thú cưng | Dữ liệu thuần JSON + tài nguyên R2; không cần mã |
| `tro-choi` | Mini-game trong phòng | Chạy trong phòng riêng với giao thức riêng |
| `giao-dien` | Bảng, nút, cửa sổ | Khách đăng ký thành phần vào khung giao diện |

## 2. Mẫu mô tả một module (manifest)
```json
{
  "id": "lop-tieng-anh",
  "phien_ban": "1.4.0",
  "yeu_cau_loi": ">=2.0 <3.0",
  "quyen": ["doc_ho_so", "ghi_tien_do"],
  "tuyen": [{ "duong": "/v1/be", "quyen": "phu_huynh" }],
  "su_kien_phat": ["be.hoan_thanh_bai"],
  "su_kien_nghe": [],
  "du_lieu": { "kho": "do", "migration": "migrations/0003.sql" }
}
```
Quy tắc: module **không import module khác**; muốn nói chuyện thì qua sự kiện hoặc hợp đồng đã công bố. Lõi từ chối nạp module khai báo quyền nó không được cấp.

## 3. Quy trình thêm một tầng mới (khi đã có hệ này)
1. Tạo `noi-dung/tang-11/` (bản đồ, bài học, vật phẩm là JSON).
2. Thêm manifest module nếu cần logic riêng.
3. Chạy `npm run kiem-tra-hop-dong` (xác thực schema).
4. Bật cờ tính năng cho 1% người dùng → 100%.

## 4. Cờ tính năng và thử nghiệm
Mọi tính năng mới đi sau một cờ (theo người dùng/nhóm/phần trăm). Tắt cờ phải đưa hệ thống về hành vi cũ mà không cần triển khai lại.

## 5. Lộ trình chuyển từ hiện trạng
Không viết lại tất cả. Thứ tự an toàn:
1. Tách `worker.js` thành bảng tuyến khai báo (`tuyen.js`) + middleware dùng chung (mã mời, Origin). Hành vi giữ nguyên, kiểm thử hiện có phải vẫn qua.
2. Đưa nội dung bài học/kịch bản ra `noi-dung/*.json`.
3. Thêm bus sự kiện ở phía máy chủ, cho `diem` phát `bai_hoc.hoan_thanh`.
4. Chuyển từng module hiện có (lớp tiếng Anh, cố vấn) sang manifest.
