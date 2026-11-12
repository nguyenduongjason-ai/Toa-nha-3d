# 06. Quy mô và tải

**Nguyên tắc: không có con số nào dưới đây là "đã đạt" trừ khi cột "Đã đo" ghi ngày và kết quả.** Hiện chưa có số đo nào.

## 1. Phép tính nhanh cho thiết kế phòng hiện tại [HIỆN CÓ]
- Một phòng 50 người, mỗi người gửi vị trí vài lần/giây; máy chủ gom và phát mỗi 200 ms → 5 lần/giây × 50 người nhận = 250 tin ra/giây/phòng. Chi phí tăng theo bình phương số người trong phòng (mỗi người nhận vị trí của mọi người).
- Nếu cho 10.000 người vào **một** phòng: 10.000 × 10.000 × 5 = 500 triệu tin/giây. **Không khả thi**. Vì vậy phòng bị chặn ở 50 và chia bản sao.
- 500 người đồng thời = 10 phòng đầy. Rất nhẹ với Durable Object.
- Hiện trạng: tối đa 500 phòng/tầng × 10 tầng × 50 = 250.000 chỗ **về lý thuyết cấu hình**, chưa thử, và vẫn bị nút thắt `HanMuc`, hệ điểm, cũng như băng thông video.

## 2. Lộ trình (mỗi bậc có điều kiện qua cửa)
| Bậc | Đồng thời | Thay đổi bắt buộc | Điều kiện qua cửa |
|---|---|---|---|
| A | 100 | Hết nợ "bắt buộc" ở tài liệu 09 | Thử tải 100 ảo đạt |
| B | 500 | Chia shard `HanMuc`; hệ điểm có kiểm thử tải | Thử tải 500: p95 độ trễ vị trí < 300 ms, 0 mất xu |
| C | 10.000 | Bus sự kiện (Queues); nội dung ra CDN/R2; lọc "vùng quan tâm" (chỉ nhận người trong bán kính) | Thử tải 10k; chi phí/người đã tính |
| D | 100.000 | Phòng theo lưới không gian có chuyển vùng; sổ cái shard; SFU cho giọng nói/video; nhiều vùng địa lý | Thử tải 100k; diễn tập mất một vùng |
| E | 1.000.000 | Phần lớn đã là "xem" không phải "tương tác": tách người **tham gia** (nhóm nhỏ, hai chiều) khỏi người **xem** (một chiều qua CDN) | Thử tải phân tán; chi phí duyệt trước |

## 3. Kỹ thuật cốt lõi cho bậc cao
1. **Lọc theo vùng quan tâm (interest management):** mỗi người chỉ nhận trạng thái của ~30–50 người gần nhất → giữ chi phí tuyến tính, không bình phương.
2. **Phân mảnh không gian:** thế giới chia ô lưới; mỗi ô một DO; người đi sang ô khác thì chuyển kết nối.
3. **Tách đọc/ghi:** nội dung tĩnh qua CDN (hiện đã phục vụ từ ASSETS, nên đã đúng hướng); không để mỗi người mở tải nội dung từ máy chủ trạng thái.
4. **Điểm/xu bất đồng bộ nhưng đúng:** sự kiện vào hàng đợi, xử lý idempotent (`idem_key` đã có ở sổ cái); số dư hiển thị chấp nhận trễ vài giây, số dư thật không bao giờ sai.
5. **Video/giọng nói:** WebRTC P2P (hiện tại) chỉ tốt cho vài người; từ vài chục người trở lên phải qua SFU. Video trực tiếp 10.000 người ≈ 15 Gbps (tính ở KE-HOACH.md).
6. **Giảm tải phía khách:** LOD, nạp tài nguyên theo tầng, nén mô hình (Draco/KTX2), lượng đối tượng/khung hình có ngân sách cố định cho điện thoại.
7. **Chống lạm dụng ở quy mô lớn:** giới hạn tốc độ theo người dùng ở biên; kiểm tra sớm trước khi vào Durable Object.

## 4. Kế hoạch thử tải [MỤC TIÊU]
- Công cụ: kịch bản WebSocket (k6 hoặc script Node) tạo N người ảo đi lại + chat; đo độ trễ p50/p95/p99, tỷ lệ mất kết nối, CPU/bộ nhớ DO, chi phí.
- Thử từng bậc: 100 → 500 → 2.000 → 10.000; mỗi bậc ghi kết quả vào `docs/06-quy-mo-va-tai/ket-qua/<ngày>.md`.
- Thử lỗi: ngắt hệ điểm giữa lúc mua; hết hạn mức AI; DO bị khởi động lại; kiểm tra sổ cái vẫn `reconcile()` sạch.

## 5. Bảng kết quả đã đo
| Ngày | Kịch bản | Kết quả |
|---|---|---|
| — | chưa có | — |

## 6. Cảnh báo trung thực
"Hàng triệu người cùng lúc" là đích dài hạn, không phải thuộc tính của mã hiện tại. Với một đội nhỏ, đường thực tế là: làm bậc A–B vững, đo, rồi mới mở rộng; và nhớ rằng nhu cầu thật hiện tại là khoảng 10–100 người.
