# 01. Phân tầng

Tám tầng. Quy tắc phụ thuộc: chỉ gọi xuống (số nhỏ hơn không được import số lớn hơn trong cột "Phụ thuộc").

| # | Tầng | Trách nhiệm | Phụ thuộc | Mã hiện tại [HIỆN CÓ] | Cấu trúc mục tiêu |
|---|---|---|---|---|---|
| 1 | **Hạ tầng** | Chạy mã, lưu, mạng, bí mật, ghi nhật ký | không | `wrangler.jsonc`, `.bat` | `nen/` (lớp bọc KV/DO/D1/R2/Queue) |
| 2 | **Danh tính & Phiên** | Ai là ai, cookie ký, quyền | 1 | `src/diem.js` (kyPhien/docPhien), `maDung` trong `worker.js` | `danh-tinh/` |
| 3 | **Điểm & Kinh tế** | Số dư, xu, chợ, escrow | 1,2 | Hệ ngoài `he-diem-noi-bo` + cầu nối `src/diem.js` | giữ riêng, hợp đồng API |
| 4 | **Thời gian thực** | Phòng, vị trí, chat, tín hiệu giọng | 1,2 | `src/phong.js`, `src/giao-thuc.js` | `thoi-gian-thuc/` |
| 5 | **Nội dung** | Bài học, kịch bản cố vấn, vật phẩm, bản đồ tầng | 1 | `public/bai-hoc.js`, `kdt-amway-cau-chuyen.js`, `tools/van-ban.json` | `noi-dung/` dữ liệu thuần, không mã |
| 6 | **AI** | Cố vấn, giọng nói, hạn mức | 1,2,5 | `src/co-van-ai.js`, `han-muc.js`, `giong-azure.js` | `ai/` (cổng nhiều nhà cung cấp) |
| 7 | **Tương tác (khách)** | Điều khiển, giao diện, chat UI, tủ đồ, thang máy | 4,5,6 (qua API) | `public/index.html`, `tuong-tac.js`, `tu-do-ui.js`, `giong.js`, `co-van.js` | `khach/tuong-tac/` |
| 8 | **Đồ họa (khách)** | Cảnh, ánh sáng, nhân vật, hiệu ứng | 7 (nhận lệnh vẽ) | `public/canh.js`, `avatar.js`, `kdt-*.js`, `hau-ky.js`, `vrm-*.js` | `khach/do-hoa/` |

## Ranh giới phải giữ
- **Đồ họa ↔ Tương tác:** đồ họa chỉ nhận "trạng thái thế giới" (vị trí, trang phục) và vẽ. Không gọi `fetch` hay WebSocket từ file đồ họa.
- **Khách ↔ Máy chủ:** chỉ qua giao thức ở tài liệu 03.
- **Máy chủ ↔ Điểm:** chỉ qua `goiHeDiem`; tòa nhà **không** được đọc/ghi số dư trực tiếp.

## Hiện trạng so với ranh giới (trung thực)
- Phía máy chủ **tương đối sạch**: mỗi file `src/` có một việc rõ. Điểm yếu: `worker.js` lặp lại đoạn kiểm tra mã mời + Origin ở 4 route (nên gom thành một lớp middleware).
- Phía khách **chưa tách**: các file `public/*.js` lớn (`khu-do-thi.js` 88 KB, `kdt-so-thu.js` 65 KB, `tieng-anh.js` 63 KB, `kdt-the-gioi.js` 59 KB) trộn đồ họa, tương tác và nội dung; nội dung bài học nằm lẫn trong mã. Không có hệ module (không bundler, chia sẻ qua biến toàn cục). Đây là **nợ kỹ thuật lớn nhất**; kế hoạch ở tài liệu 09.
- Nội dung (bài học, kịch bản) là chuỗi trong file `.js`, chưa là dữ liệu tách riêng nên người không biết lập trình chưa sửa được.

## Giao diện giữa các tầng (hợp đồng tối thiểu)
Mỗi tầng công bố một **hợp đồng** (kiểu dữ liệu + lỗi) trong file riêng; tầng khác chỉ phụ thuộc hợp đồng, không phụ thuộc cách cài đặt. Ví dụ hợp đồng tầng Điểm đã có sẵn dạng `POST /api/svc/<hành động>` kèm khóa dịch vụ.
