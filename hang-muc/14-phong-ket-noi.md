# 14. Phòng kết nối (bảng tin cần / có / tặng / đổi / tìm người)

Thiết kế + bản chạy được đầu tiên, làm 2026-11-15. **CHƯA deploy.** Đặt ở **tầng 1 (Sảnh đón tiếp)**: bấm nút "📌 Phòng kết nối" ở góc phải màn hình khi đứng ở tầng 1 (cùng cách các tầng 7–10 mở lớp học).

## Ý tưởng một câu
Một tấm bảng tin chung của tòa nhà: ai cần gì thì ghi lên, ai có thể giúp hoặc muốn tặng thì đáp lại. **Phòng chỉ kết nối**, không giữ tiền, không bảo lãnh, không thanh toán. (Mua bán có xu đã có chợ riêng; hai thứ không trộn vào nhau.)

## Năm loại tin
| Loại | Câu mở | Tự hết hạn |
|---|---|---|
| 🙏 Cần | "Tôi đang cần…" (việc, đồ, lời khuyên) | 30 ngày |
| 🤝 Có thể giúp | "Tôi có thể giúp / cung cấp…" | 30 ngày |
| 🎁 Tặng | "Tôi muốn tặng…" | 14 ngày |
| 🔄 Đổi | "Tôi muốn đổi A lấy B" | 21 ngày |
| 🧑‍🔧 Tìm người | "Tôi tìm người cùng làm…" (nhân sự, tình nguyện, cộng tác) | 30 ngày |

## Luồng dùng (người đăng và người đáp)
1. Người đăng viết tin: loại, tiêu đề, nội dung, khu vực, **cách liên hệ** (Zalo/số điện thoại).
2. Mọi người xem bảng, lọc theo loại, tìm theo từ khóa. **Không ai thấy cách liên hệ.**
3. Người quan tâm bấm "✋ Tôi quan tâm", viết vài chữ giới thiệu.
4. Người đăng thấy danh sách người quan tâm (chỉ tên + lời nhắn, **không thấy mã thành viên**), bấm "Chọn người này".
5. **Chỉ người được chọn** mới thấy cách liên hệ của người đăng. Hai bên tự liên lạc ngoài phòng.
6. Xong việc thì bấm "Đã xong, gỡ tin".

## Riêng tư và an toàn (đã làm thật, có test)
- Xem tin: ai có link cũng xem được. Đăng/đáp/báo cáo: phải đăng nhập thành viên (cùng cookie với ô xu).
- Cách liên hệ không bao giờ công khai; mã thành viên không bao giờ lộ cho ai (kể cả chủ tin).
- **Số điện thoại viết trong tiêu đề/nội dung bị từ chối** ("hãy ghi ở ô cách liên hệ") để người lạ không cào số hàng loạt. Số tiền lớn (1.000.000.000) không bị bắt nhầm.
- Quá 1 đường link, hoặc nội dung thuộc danh sách cấm (vay nóng, tín dụng đen, cờ bạc, cá độ, ma túy, hàng giả, "việc nhẹ lương cao"…) thì bị từ chối. Danh sách cấm ở đầu `src/bang-tin.js` (biến `CAM`), chủ hệ thống sửa được.
- Hạn mức: tối đa 3 tin đang mở, 5 tin/ngày, 20 lượt "quan tâm"/ngày, mỗi tin tối đa 30 người quan tâm.
- **Báo cáo:** 3 người KHÁC NHAU báo thì tin tự ẩn khỏi bảng (chủ tin vẫn thấy, kèm chữ "đang bị ẩn"). Chủ hệ thống xem/gỡ/khôi phục ở `/api/quan-tri/bang-tin` (tiêu đề `X-Quan-Tri` = khóa `QUAN_TRI_KEY`, đặt bằng `DatQuanTri.bat`; chưa đặt thì đóng).
- Tin cũ hơn 90 ngày bị xóa hẳn (dọn dần mỗi lần có người đăng).
- Mã thành viên gắn vào việc đăng luôn lấy từ cookie phiên, trình duyệt không giả được.

## Đã làm
- `src/bang-tin.js`: luật kiểm tin, lớp `BangTin` (một Durable Object chung "chung", vài chục tin/ngày nên không nghẽn), cửa `/api/bang-tin`, cửa quản trị. Đã nối trong `worker.js`, `wrangler.jsonc` (binding `BANG_TIN`, migration v7).
- `public/bang-tin.html`: trang một file, Times New Roman, sáng/tối, điện thoại trước, lọc/tìm/đăng/quan tâm/chọn/báo cáo/xong. Mở được riêng (`/bang-tin.html`) hoặc nhúng (`?nhung=1`).
- `public/lop-nhung.js`: thêm `LOP.bangTin` + nút ở tầng 1.
- Kiểm thử: `test/bang-tin.test.js` (15 test, có trong `npm test`: cả bộ 98 đạt) và `test/bang-tin-e2e.mjs` (Chrome thật, 2 người dùng 2 "máy", 24 phép thử đạt, ảnh ở `tu-lieu/chup/bang-tin/`). `wrangler deploy --dry-run` đạt.
- Bảng **bắt đầu RỖNG**, cố ý không bày tin mẫu (tin giả trông như thật là không trung thực). Trang rỗng có gợi ý cách viết.

## CHƯA làm / cần chủ dự án quyết
1. **Deploy** (`DuaLenWeb.bat`; có migration v7 mới). Chưa thử bằng đăng nhập thật trên web.
2. **Hỏi luật sư** (cộng vào danh sách ở KE-HOACH): loại "Có thể giúp / cung cấp" và "Đổi" có thể bị hiểu là rao bán. Hiện tại phòng không xử lý tiền và không ghi giá riêng, nhưng người dùng có thể tự ghi giá vào chữ. Có cần đăng ký sàn TMĐT không? Ngoài ra dữ liệu liên hệ là dữ liệu cá nhân (Nghị định 13): cần dòng đồng ý khi đăng, chưa có.
3. **Ai gỡ tin xấu?** Hiện chủ hệ thống phải tự vào `/api/quan-tri/bang-tin`. Chưa có màn quản trị trong giao diện, chưa có người kiểm duyệt phụ.
4. **Thông báo:** người đăng chỉ thấy người quan tâm khi mở trang (trang tự làm mới mỗi 60 giây). Chưa báo qua Lark/Zalo/Telegram. Có thể nối `lark.js` có sẵn.
5. **Vật thể 3D:** chưa có tấm bảng tin đặt trong sảnh (hiện là nút ở góc màn hình). Làm tiếp: một bảng gỗ ở tầng 1, đi tới bấm E để mở (giống quầy chợ tầng 8), có thể hiện số tin mới.
6. Ý tưởng chưa chốt: "điểm tử tế" (cộng điểm khi một tin tặng/giúp hoàn tất có xác nhận hai bên), gắn vào hệ xu. Cần thận trọng vì dễ bị gian lận qua lại; đề xuất làm sau khi có vài chục tin thật.
7. Chưa có chỉnh sửa tin (chỉ đăng lại), chưa gia hạn, chưa ảnh đính kèm (cố ý: ảnh kéo theo kiểm duyệt và dung lượng).
