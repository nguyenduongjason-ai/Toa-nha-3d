---
name: toa-nha-hang-muc
description: Bắt đầu làm việc trên MỘT hạng mục của Tòa nhà tri thức 3D theo đúng quy trình của dự án - đọc đúng tệp, sửa nhỏ, kiểm thử, ghi lại. Dùng khi người dùng nói "làm hạng mục 5", "sửa tầng 4", "làm tiếp phần chợ", "/toa-nha-hang-muc 02". Tham số là số hạng mục (01-13) hoặc tên.
---

# Làm một hạng mục của Tòa nhà tri thức 3D

Tham số: số hoặc tên hạng mục. Thiếu thì hỏi chủ dự án muốn làm hạng mục nào (đưa danh sách ngắn từ bảng trong `00-DOC-TRUOC.md`).

## 1. Nạp bối cảnh (chỉ thứ cần)
- Đọc `F:\TRITHUC_DUONG\toa-nha-3d\00-DOC-TRUOC.md`.
- Đọc ĐÚNG MỘT tệp `hang-muc\<số>-*.md`. Tệp dài (10, 11, 12): Grep `^#|^\*\*` trước rồi đọc mục cần.
- Cần biết tệp nào ở đâu: `BAN-DO.md`. Cần chuẩn kiến trúc: đúng một tệp trong `docs\`.
- Không đọc cả mã. Grep rồi Read có offset/limit. Không đọc `node_modules/`, `public/three.min.js`, `package-lock.json`.

## 2. Nói lại việc sẽ làm
Hai ba câu bằng lời thường: sẽ đổi gì, người vào tòa nhà sẽ thấy khác gì. Nếu yêu cầu đụng tới một "quyết định đã chốt" hoặc mục "Cấm" trong tệp hạng mục thì dừng lại nói rõ trước khi làm.

## 3. Làm
- Sửa bằng Edit từng chỗ nhỏ; không viết lại cả tệp (`canh.js`, `index.html`).
- Tính năng mới còn dang dở hoặc chủ dự án chưa duyệt: để sau một tham số bật thử (như `?nv=1`, `?dep=0`), mặc định TẮT.
- Logic phía máy chủ mới: thêm test vào `may-chu/test/*.test.js` và vào lệnh `npm test` trong `package.json`.
- Điểm/xu: máy chủ quyết định, máy khách không tự báo số.
- Viết nội dung hàng loạt (bài học): giao agent `soan-bai-hoc-toa-nha`.
- Luôn giữ: font Times New Roman; cảnh báo "không thay thế bác sĩ" cho nội dung sức khỏe; không thưởng theo tuyển người; không tự bật nhân vật MakeHuman khi chưa được duyệt.

## 4. Kiểm
Gộp thay đổi rồi kiểm một lần:
- Giao agent `kiem-thu-toa-nha` (nói rõ hạng mục và tệp đã đổi). Nếu loại agent chưa nạp trong phiên này thì tự làm theo tệp `C:\Users\PC2\.claude\agents\kiem-thu-toa-nha.md`.
- Thay đổi về hình: giao agent `chup-xem-toa-nha` chụp 1-2 ảnh.
- Thay đổi chạm đăng nhập, xu, chợ, dữ liệu của bé: giao thêm agent `bao-mat-toa-nha`.
Có lỗi Chặn/Nặng thì sửa rồi kiểm lại phần đó.

## 5. Ghi lại (vài dòng, không viết nhật ký)
- Cập nhật "Đã xong / Việc kế tiếp" trong tệp hạng mục, ghi ngày và chữ **CHƯA deploy** nếu chưa lên web.
- Cập nhật dòng tương ứng trong bảng của `00-DOC-TRUOC.md` nếu trạng thái đổi.
- KHÔNG deploy trong skill này. Muốn đưa lên web: chủ dự án gọi `/toa-nha-dua-len-web`.

## 6. Báo chủ dự án
Đã đổi gì (lời thường) · kết quả kiểm · cái bạn cần tự bấm thử và cách mở (`ChayThu.bat` hoặc địa chỉ có tham số) · câu hỏi cần bạn quyết định, nếu có.
