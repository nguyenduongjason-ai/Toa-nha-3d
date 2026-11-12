# 00. Tổng quan kiến trúc

## 1. Tầm nhìn
Một thế giới học tập 3D trên trình duyệt: tòa nhà 10 tầng, khu đô thị, lớp học, chợ, kinh tế điểm nội bộ, cố vấn AI. Phải sống được 10 năm trở lên, thêm tính năng mà không viết lại lõi, và lớn dần từ vài chục người đến hàng triệu.

## 2. Nguyên tắc thiết kế (bất biến)
1. **Tầng chỉ gọi xuống, không gọi lên.** Đồ họa không biết đến cơ sở dữ liệu; điểm không biết đến đồ họa.
2. **Mọi dữ liệu từ máy khách đều không đáng tin.** Làm sạch ở biên (hiện đã làm ở `giao-thuc.js`).
3. **Sổ điểm/xu là nguồn sự thật duy nhất**, chỉ ghi thêm (append-only), mọi thay đổi số dư có chứng từ. Tòa nhà không giữ số dư.
4. **Hợp đồng trước, mã sau.** Ranh giới giữa tầng là giao thức/API có phiên bản; đổi hợp đồng phải qua ADR.
5. **Thêm tính năng bằng cách đăng ký module**, không sửa tệp lõi (xem tài liệu 05).
6. **Mất một phần không làm sập tất cả.** Cố vấn AI hỏng thì cố vấn kịch bản miễn phí vẫn chạy (đã làm đúng nguyên tắc này).
7. **Đo trước khi tối ưu; công bố con số thật**, không hứa quy mô chưa thử.

## 3. Sơ đồ hệ thống

### [HIỆN CÓ]
```
Trình duyệt (Three.js, JS thuần)
   │ HTTPS                │ WebSocket
   ▼                      ▼
Cloudflare Worker "toa-nha-tri-thuc"  (src/worker.js: cổng vào duy nhất)
   ├─ /ws        → Durable Object Phong   (1 phòng = 1 tầng × 1 bản sao, tối đa 50 người)
   ├─ /api/hoi   → HanMuc (DO, đếm hạn mức) → Claude API
   ├─ /api/be    → LopTiengAnh (DO, tiến độ bé) + Azure Speech
   ├─ /api/diem/ → Service Binding HE_DIEM → Worker "he-diem-noi-bo" (sổ cái điểm/xu, tài khoản Cloudflare khác)
   ├─ /api/turn  → TURN/ICE (giọng nói P2P)
   ├─ /api/video → link ký số → máy Xeon (kho video)
   └─ còn lại    → ASSETS (public/: HTML, JS, mô hình, âm thanh)
```
Dữ liệu bền nằm trong **SQLite của Durable Object** (Phong, HanMuc, LopTiengAnh) và trong hệ điểm. Chưa có D1, R2, hàng đợi.

### [MỤC TIÊU] (10 năm)
```
                ┌──────────── CDN / Edge ────────────┐
Máy khách ──────►  Cổng API (xác thực, giới hạn, phiên bản)
                └─┬───────┬────────┬─────────┬───────┘
                  │       │        │         │
        Thời gian thực  Điểm/Xu   Nội dung   AI
        (shard theo     (sổ cái   (CMS, bài  (cổng AI,
        tầng+vùng+      shard,    học, vật   hạn mức,
        lưới không gian) append)  phẩm)      nhiều mô hình)
                  │       │        │         │
                  └───── Bus sự kiện (hàng đợi) ─────┘
                          │
                  Kho phân tích · Báo cáo · Kiểm toán
```
Lõi của bước nhảy: **sự kiện hóa** (mọi hành động quan trọng phát một sự kiện có phiên bản), để tầng mới (phân tích, huy hiệu, phần thưởng) chỉ việc đăng ký nghe mà không sửa tầng cũ.

## 4. Chọn nền tảng
Giữ Cloudflare (Workers + Durable Objects + D1 + R2 + Queues). Lý do và rủi ro: xem [adr/0001](adr/0001-cloudflare-lam-nen.md). Mọi chỗ gọi nền tảng phải đi qua lớp bọc mỏng để về sau thay được (xem tài liệu 01, tầng Hạ tầng).

## 5. Vòng đời 10 năm
| Giai đoạn | Mục tiêu | Điều kiện qua cửa |
|---|---|---|
| 0 (hiện tại) | 10 → 100 người thật | Hết nợ trong tài liệu 09 mức "bắt buộc" |
| 1 | 500 đồng thời | Thử tải 500 đạt, đã tách tầng mã |
| 2 | 10.000 đồng thời | Bus sự kiện, lọc theo vùng quan tâm, D1/R2 |
| 3 | 100.000+ | Chia shard sổ cái, SFU cho video/giọng nói, nhiều vùng |
| 4 | 1.000.000 | Chỉ chứng minh bằng thử tải thật; xem tài liệu 06 |

Nguyên tắc: **không nhảy giai đoạn**; mỗi giai đoạn có thử tải và bản kiểm toán trước khi qua giai đoạn sau.
