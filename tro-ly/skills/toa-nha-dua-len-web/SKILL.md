---
name: toa-nha-dua-len-web
description: Đưa bản mới của Tòa nhà tri thức 3D lên web một cách an toàn - liệt kê mọi thứ sẽ cùng lên, hỏi xác nhận, kiểm thử, deploy, kiểm lại bản thật, ghi lại. Chỉ chạy khi chủ dự án gọi rõ ràng "/toa-nha-dua-len-web" hoặc nói "đưa tòa nhà lên web".
disable-model-invocation: true
---

# Đưa Tòa nhà tri thức 3D lên web

Bản thật: https://toa-nha-tri-thuc.euroviaalu.workers.dev (Cloudflare, tài khoản nguyenduongjason). Một lần deploy đưa **toàn bộ** thư mục `may-chu` lên, kể cả những phần xong từ trước mà chủ dự án chưa xem. Vì vậy bước 1 và 2 là bắt buộc.

## 1. Liệt kê cái sẽ lên
- Grep `CHƯA deploy|chưa deploy|CHƯA DEPLOY` trong `F:\TRITHUC_DUONG\toa-nha-3d\00-DOC-TRUOC.md`, `hang-muc\*.md`, `docs\09-khoang-cach-hien-trang.md`.
- `git -C F:\TRITHUC_DUONG status --short -- toa-nha-3d/may-chu` và `diff --stat`.
- Đọc `may-chu\wrangler.jsonc`: có migration mới, binding mới (R2, Queues), biến mới không. Những thứ này có thể đổi dữ liệu thật hoặc phát sinh phí.

## 2. Hỏi chủ dự án (một lần, bằng AskUserQuestion)
Trình bày bảng: phần nào sẽ lên · người dùng sẽ thấy khác gì · bạn đã tự xem chưa · rủi ro. Nêu riêng:
- Tính năng nào mặc định TẮT (an toàn) và tính năng nào sẽ hiện ngay.
- Có migration/binding mới/chi phí mới không.
- Bản web đang mở không mã mời hay có mã mời, sau khi lên có đổi không.
Chỉ đi tiếp khi chủ dự án đồng ý với đúng danh sách này. Đổi tài khoản, tên miền, hay có phí: luôn hỏi riêng.

## 3. Kiểm trước khi lên
- Giao agent `kiem-thu-toa-nha` kiểm toàn bộ phần sẽ lên (hoặc tự làm theo tệp agent nếu chưa nạp).
- Nếu có thay đổi về đăng nhập, xu, chợ, dữ liệu của bé: giao agent `bao-mat-toa-nha`.
- Có lỗi Chặn, hoặc bảo mật mức Cao mới: DỪNG, báo chủ dự án, không deploy.
- Kiểm `npx wrangler whoami` đúng tài khoản nguyenduongjason.

## 4. Đưa lên
Trong `F:\TRITHUC_DUONG\toa-nha-3d\may-chu`: `npm test` rồi `npx wrangler deploy`. Lưu lại mã phiên bản (Version ID) mà wrangler in ra.

## 5. Kiểm bản thật
- `HOST=toa-nha-tri-thuc.euroviaalu.workers.dev node test/smoke.mjs` (PowerShell: `$env:HOST='...'; node test/smoke.mjs`).
- Mở thử 1-2 trang chính bằng chrome headless hoặc giao `chup-xem-toa-nha` chụp bản thật 1 ảnh.
- Hỏng nặng: `npx wrangler rollback` về phiên bản trước và báo ngay. Lưu ý rollback không hoàn tác migration dữ liệu.

## 6. Ghi lại
- Đổi các chữ "CHƯA deploy" của những phần vừa lên thành "đã lên web <ngày>" trong tệp hạng mục, `00-DOC-TRUOC.md`, `docs\09`.
- Commit vào git của vault nếu chủ dự án muốn (hỏi).
- Cập nhật bộ nhớ dự án (`toa-nha-3d-10-tang`).

## 7. Báo chủ dự án
Đã lên gì · kết quả kiểm bản thật · danh sách 3-5 bước bạn tự bấm thử trên máy tính và điện thoại · cách quay lui nếu thấy sai.
