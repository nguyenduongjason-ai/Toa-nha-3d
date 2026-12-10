# 06. Đăng nhập, lưu điểm, báo cáo và chặn người

**Trạng thái (2026-12-10):** TÀI KHOẢN TÒA NHÀ **ĐÃ chạy trên web từ lần deploy 2026-12-08** (bản ba08c44c; `/api/tk/toi` trả 200 trên bản thật, tài liệu cũ ghi "chưa deploy" là sai). Soát bảo mật 2026-12-10 (Claude rồi Codex soát lại bản sửa) đã sửa và ĐÃ lên web 2026-12-10 (Version ce21f31a):
- Đổi mật khẩu / đăng xuất mọi máy / xóa tài khoản trước đây KHÔNG đẩy máy khác ra ở sổ ghi, Phòng kết nối, sổ người mời: nay mọi nơi hỏi lại phiên-bản qua op `kiem` (gọn, không trả bản lưu). Phiên mật khẩu tạm (`can_doi`) bị chặn ở máy chủ, kể cả ở các sổ khác.
- Xóa tài khoản: kiểm mật khẩu → dọn sổ ghi, danh bạ, tin + lời quan tâm ở Phòng kết nối, sổ người mời, bảng xếp hạng (mỗi sổ đặt dấu chặn lượt ghi đến muộn) → chỉ khi dọn xong hết mới xóa tài khoản, sổ nào lỗi thì trả 503 để bấm lại. Tên đăng nhập đã xóa không cấp lại (dấu `da_xoa`, và nút `xoa` trong sổ người mời cho tài khoản xóa trước bản này).
- Khóa chống dò: theo cặp (tài khoản, IP băm) 10 lần sai/10 phút, theo tài khoản 100 lần sai (mọi IP); người lạ không còn khóa được chủ thật. Băm giả khi tên chưa có; đếm lượt tạo tài khoản theo IP trước khi tra người mời; xuất CSV quản trị chặn chèn công thức.
- Còn lại (Thấp, chưa sửa): khi một tài khoản bị dò quá 100 lần, tên có thật trả 429 còn tên chưa có trả 401.
Báo cáo/chặn trong phòng: chưa làm.

## Tài khoản tòa nhà (xong 2026-11-20)
- Ai cũng TỰ tạo tài khoản: tên đăng nhập (không dấu, 3–20 ký tự, tự bỏ dấu "Dương" → "duong") + tên hiển thị + mật khẩu ≥ 8 ký tự. Không email, không số điện thoại.
- Khách vẫn vào được như cũ. Đăng nhập thì nhân vật, tên, tuổi, điểm kinh nghiệm, tầng đã đến, bài đã học theo người sang mọi máy. Lúc tạo tài khoản, tiến độ đang có (khi còn là khách) được mang theo.
- Quên mật khẩu: **mã khôi phục** 12 ký tự hiện MỘT lần lúc tạo (dùng xong cấp mã mới), hoặc chủ hệ thống đặt lại: `POST /api/quan-tri/tai-khoan {op:"dat_lai", ten_dn}` với tiêu đề `X-Quan-Tri: <QUAN_TRI_KEY>` → trả mật khẩu tạm, người dùng bị buộc đổi khi vào.
- Cài đặt tài khoản: đổi mật khẩu (máy khác bị đẩy ra), tạo mã khôi phục mới, đăng xuất máy này / mọi máy, xóa hẳn tài khoản. Chủ động đăng xuất thì xóa dữ liệu tòa nhà trên máy đó (máy dùng chung trong nhà).
- Chống dò: mỗi tài khoản 10 lần sai/10 phút → khóa 15 phút; mỗi IP 30 lần sai → khóa đăng nhập (không khóa vào phòng); mỗi IP tạo tối đa 5 tài khoản/giờ.
- Danh tính dùng chung: sổ ghi học tập (`/api/su-kien`) và Phòng kết nối (`/api/bang-tin`) nhận tài khoản tòa nhà (mã `TK-XXXXXXXXXX`), vẫn nhận cả đăng nhập hệ điểm cũ. **Xu/chợ KHÔNG đổi**: vẫn đăng nhập riêng ở "ô xu" (hệ điểm).

**Tệp:** `may-chu/src/tai-khoan.js` (máy chủ + Durable Object `TaiKhoan`, mỗi tài khoản một đối tượng tên `tk:<tên đăng nhập>`), `may-chu/public/tai-khoan.js` (hộp thoại dùng chung, gắn bằng `<script src="tai-khoan.js">`, API `TK.tai/mo/khiDoi/henLuu/hop`), chỗ nối trong `index.html` (tìm "tài khoản tòa nhà") và `bang-tin.html` (nút góc trên). Giới hạn IP thêm vào `gioi-han.js` (op `dk`, `dn_khoa`, `dn_sai`).
**Cấu hình:** binding `TAI_KHOAN` + migration `v8` trong `wrangler.jsonc`. Cookie ký bằng `TK_KEY`, chưa đặt thì dùng `PHIEN_KEY` (bản web đã có). Chạy trên máy cần `PHIEN_KEY` (`npx wrangler dev --local --var PHIEN_KEY:<≥24 ký tự>`).
**Kiểm thử:** `npm test` (11 bài trong `test/tai-khoan.test.js`), `node test/tai-khoan-e2e.mjs [thư-mục-ảnh]` (Chrome thật, 2 máy). Máy chủ thử phải trả `/api/ma` = 200, nếu không index.html bật `prompt` hỏi mã mời và treo Chrome không cửa sổ.

## Việc kế tiếp
1. Cho agent `bao-mat-toa-nha` rà trước khi deploy (chạm tới đăng nhập), rồi `/toa-nha-dua-len-web`.
2. Gắn `tai-khoan.js` vào các trang học riêng (hoc.html, tieng-anh-nguoi-lon.html, ngoai-ngu.html...) để có nút đăng nhập ngay tại trang.
3. Báo cáo/chặn trong phòng (giờ đã có danh tính để chặn theo tài khoản thay vì theo máy).
4. Điểm kinh nghiệm hiện do trình duyệt tự khai: muốn chống gian lận thì tính điểm trên máy chủ từ sổ ghi học tập.
5. (Tùy user) liên kết tài khoản tòa nhà với mã thành viên hệ điểm để khỏi đăng nhập hai lần.

**Ràng buộc:** dữ liệu cá nhân (nhất là sức khỏe, tài chính) cần luật sư; chỉ giữ mức tối thiểu như trên. Luật VN liên quan: Luật Bảo vệ dữ liệu cá nhân 2025 (hiệu lực 01/01/2026, theo hiểu biết chung, chưa kiểm văn bản gốc) và Nghị định 13/2023/NĐ-CP (thông báo + sự đồng ý của chủ thể dữ liệu; trẻ em cần đồng ý của cha mẹ/người giám hộ). CHƯA kiểm với luật sư, CHƯA có trang "chính sách dữ liệu" và ô đồng ý lúc tạo tài khoản.
**Cấm:** không làm thưởng theo tuyển người.
