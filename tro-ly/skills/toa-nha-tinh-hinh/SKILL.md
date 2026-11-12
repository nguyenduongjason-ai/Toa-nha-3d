---
name: toa-nha-tinh-hinh
description: Bảng tình hình dự án Tòa nhà tri thức 3D - cái gì đang chạy thật, cái gì xong nhưng chưa đưa lên web, cái gì đang chờ chủ dự án quyết định, và 3 việc nên làm tiếp. Dùng khi người dùng hỏi "tòa nhà tới đâu rồi", "hôm nay làm gì", "còn việc gì", hoặc mở đầu một buổi làm việc về tòa nhà.
---

# Tình hình Tòa nhà tri thức 3D

Mục tiêu: trong một màn hình, chủ dự án (không biết lập trình) biết dự án đang ở đâu và hôm nay nên làm gì. Không sửa mã trong skill này.

## Thu thập (tiết kiệm, không đọc mã)
1. Đọc `F:\TRITHUC_DUONG\toa-nha-3d\00-DOC-TRUOC.md`.
2. Với mỗi tệp trong `F:\TRITHUC_DUONG\toa-nha-3d\hang-muc\`: Grep các dòng chứa `Đã xong`, `Việc kế tiếp`, `CHƯA deploy`, `chờ user`, `chưa` rồi chỉ đọc đoạn quanh đó. Không đọc cả tệp dài (10, 11, 12).
3. Đọc `docs\09-khoang-cach-hien-trang.md` (bảng 20 việc + tiến độ) và mục "Kết luận ngắn" + "D. Việc cần người chủ quyết định" của `docs\10-ra-soat-bao-mat-kien-truc.md`.
4. `git -C F:\TRITHUC_DUONG status --short -- toa-nha-3d` và `git -C F:\TRITHUC_DUONG log --oneline -8 -- toa-nha-3d`.
5. Báo cáo mới nhất trong `toa-nha-3d\kiem-thu\bao-cao\` nếu có.
Ghi chú trong tệp có thể cũ: điều gì quan trọng mà chưa chắc (ví dụ "đã deploy chưa") thì ghi "theo ghi chú ngày ...", đừng khẳng định.

## Trình bày
```
## Tòa nhà tri thức 3D — tình hình <ngày>
**Đang chạy thật:** <địa chỉ, mở hay cần mã mời>

### Xong trên máy, CHƯA đưa lên web
| Phần | Xong ngày | Bạn đã tự xem chưa | Rủi ro khi đưa lên |

### Đang chờ BẠN quyết định
1. <câu hỏi, viết sao cho trả lời được bằng một dòng> (thuộc hạng mục nào)

### Tiến độ 13 hạng mục
| # | Hạng mục | Trạng thái (Chạy thật / Xong chưa lên / Đang làm / Mới có kế hoạch) | Việc kế tiếp |

### Nợ kỹ thuật và bảo mật
<bao nhiêu việc mức B còn lại, bao nhiêu mục Cao chưa sửa, 1-2 dòng>

### Đề xuất 3 việc tiếp theo
1. <việc> — vì sao làm bây giờ — gọi bằng: /toa-nha-hang-muc <số>
```

Thứ tự ưu tiên khi đề xuất: (1) thứ đang chặn người thật dùng thử hoặc rủi ro mất dữ liệu/tiền; (2) đưa lên web những thứ đã xong và đã được chủ dự án xem; (3) nội dung bài học cho tầng còn trống; (4) làm đẹp; (5) việc dài hạn. Nhớ mốc của chủ dự án: thử 10 người, rồi 50, rồi 100 trước khi nghĩ tới 500.
