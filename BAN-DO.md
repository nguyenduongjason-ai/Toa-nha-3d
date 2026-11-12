# Bản đồ dự án Tòa nhà tri thức 3D

Lập ngày 2026-11-06 từ danh sách file và phần đầu của các file chính. Chưa đọc hết nội dung từng file, chưa kiểm tra file nào chạy được. Trạng thái các hạng mục lấy từ chính các file mô tả nên có thể đã cũ so với mã thật.

Đọc `00-DOC-TRUOC.md` trước (trạng thái, lệnh hay dùng). File này chỉ để biết cái gì nằm ở đâu.

> **Mới (2026-11-10): bộ tài liệu kiến trúc ở `docs/`** (phân tầng, dữ liệu, API, quy mô, bảo mật, vận hành, ADR). Việc phải làm: `docs/09-khoang-cach-hien-trang.md`.

## Tổng quan
Tòa nhà ảo 3D 10 tầng chạy trên trình duyệt: học (trực tiếp và tự học), có chợ bán sản phẩm thật. Mục tiêu 500 người cùng lúc. Bản đang chạy: `toa-nha-tri-thuc.euroviaalu.workers.dev` (Cloudflare Workers).

## Cây thư mục
```
toa-nha-3d/
├─ 00-DOC-TRUOC.md     đọc đầu tiên: trạng thái, lệnh hay dùng, bảng hạng mục
├─ KE-HOACH.md         kế hoạch lớn: mục tiêu, 10 tầng, sơ đồ hệ thống
├─ BAN-DO.md           file này
├─ hang-muc/           11 file, mỗi file một mảng việc
├─ may-chu/            TOÀN BỘ MÃ NGUỒN (làm việc ở đây)
├─ may-giong-noi/      hướng dẫn cài LiveKit (giọng nói)
├─ may-xeon/           hướng dẫn cài máy Xeon (kho video, TURN)
└─ tu-lieu/            tư liệu nguồn công khai về Amway
```

## 11 hạng mục (hang-muc/)
| File | Nội dung | Trạng thái ghi trong file |
|---|---|---|
| 01-may-chu-phong | Máy chủ phòng, chat | đang chạy |
| 02-canh-noi-that | Cảnh 3D, nội thất 10 tầng | đang chạy |
| 03-nhan-vat | 8 nhân vật bằng hình khối | đang chạy |
| 04-giao-dien | Giao diện, điều khiển | đang chạy |
| 05-noi-dung-hoc | Bài học các tầng | bản nháp, cần giảng viên duyệt |
| 06-dang-nhap-bao-cao | Đăng nhập, báo cáo, chặn người | ghi "chưa làm" (nhưng src/diem.js đã có đăng nhập, số dư) |
| 07-cho-xu | Chợ, xu, thanh toán | mã xong, chưa deploy |
| 08-video-buoi-giang | Video buổi giảng | ghi "chưa làm" |
| 09-noi-chuyen-giong-noi | Nói chuyện với cố vấn bằng micro | xong bản kịch bản |
| 10-giang-duong-va-phong-nho | Giảng đường, phòng nhỏ | chỉ có kế hoạch |
| 11-khu-do-thi | Khu đô thị 3D từ ảnh phối cảnh | xong bản đầu |

## Mã nguồn (may-chu/)

### Phía trình duyệt (public/)
| Nhóm | File |
|---|---|
| Trang chính tòa nhà | index.html, canh.js (cảnh 3D, nội thất), avatar.js (8 nhân vật), nhan-vat.html (trưng bày), bai-hoc.js |
| Cố vấn và giọng nói | co-van.js (bộ não kịch bản), tuong-tac.js (nói bằng micro), giong.js (nói chuyện riêng trong phòng), giong/ (mp3 thuyết minh), man-chieu.js (màn chiếu hội trường) |
| Khu đô thị 3D | khu-do-thi.html, khu-do-thi.js, khu-do-thi-phoi-canh.jpg, kdt-the-gioi.js (đất, hồ, đường, nhà), kdt-nguoi.js (đám đông, xe) |
| Tòa nhà Amway trong khu đô thị | kdt-amway.js, kdt-amway-trong.js (nội thất 10 tầng), kdt-amway-cau-chuyen.js (nội dung chữ) |
| Thư viện | three.min.js (r160), post-bundle.js (hiệu ứng hình ảnh), vrm-bundle.js (nạp VRM) |
| Hình ảnh và VRM | hau-ky.js (ánh sáng toả, chỉnh màu, phản chiếu), vrm-co-van.js (cố vấn bằng mô hình VRM), vrm/ (manifest.js + HUONG-DAN.md; bỏ file .vrm vào đây) |

### Phía máy chủ (src/)
- worker.js: cửa vào chính.
- phong.js, giao-thuc.js: phòng thời gian thực (tối đa 50 người một phòng) và quy ước tin nhắn.
- co-van-ai.js: cố vấn AI dùng Claude (cần khóa ANTHROPIC_API_KEY; chưa có thì dùng bản kịch bản miễn phí).
- han-muc.js: giới hạn số câu AI mỗi ngày.
- diem.js: nối với hệ điểm nội bộ.
- lark.js: báo tin vào nhóm Lark.
- turn.js, video.js: giọng nói một đối một và link video có chữ ký (trỏ tới máy Xeon).

### Khác
- test/: 15 file kiểm thử (đơn vị và chạy thử đầu cuối).
- tools/: tạo giọng đọc (tao-giong.py), văn bản nguồn.
- File .bat bấm đúp: ChayThu, DuaLenWeb (deploy), DatKhoaAI, DatLark, TaoGiong, XemKhuDoThi, BatCauNoi_B2.
- wrangler.jsonc, package.json: cấu hình Cloudflare và thư viện.

## Lưu ý
- Khoảng 200 MB không phải mã của bạn: `may-chu/.wrangler/state/` (cơ sở dữ liệu giả lập khi chạy thử, có thể chứa tin chat thử) và `.wrangler/tmp/` (bản build tạm). Bỏ khi sao lưu hoặc gửi người khác.
- `may-chu/MA-MOI.txt` có thể là mã mời: không chia sẻ.
- Mảng khu đô thị (11) dùng chung avatar.js và three.min.js với tòa nhà: sửa avatar.js ảnh hưởng cả hai nơi.
- Triển khai cập nhật app này đã được đồng ý chung; đổi tài khoản, tên miền hoặc có phí thì hỏi lại.
- Game mô phỏng đời sống nằm riêng ở `F:\TRITHUC_DUONG\mo-phong-doi-song`, chưa nối với dự án này.
