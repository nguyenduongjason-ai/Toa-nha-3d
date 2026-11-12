# Hướng dẫn cho thành viên nhóm

Kho mã chung của dự án Tòa nhà tri thức 3D. Đọc `00-DOC-TRUOC.md` và `BAN-DO.md` trước, sau đó đọc file hạng mục của bạn trong `hang-muc/`.

## Cài đặt lần đầu
1. Cài Git, Git LFS (`git lfs install`) và Node.js 20 trở lên.
2. Tải kho về (địa chỉ do quản trị gửi):
   ```
   git clone <địa chỉ kho> toa-nha-3d
   cd toa-nha-3d/may-chu
   npm install
   ```
3. Chạy thử trên máy: bấm đúp `ChayThu.bat` hoặc `npx wrangler dev`, rồi mở địa chỉ hiện ra.

## Quy tắc làm việc
- **Không đẩy thẳng lên nhánh `main`** (đã khóa). Mỗi việc một nhánh riêng: `hm05/bai-tang-3`, `hm11/sua-ho-nuoc`...
- Xong việc thì tạo **Yêu cầu gộp (Pull Request)** trên Forgejo. Người duyệt được gắn tự động theo file `.forgejo/CODEOWNERS`.
- Chạy `npm test` trong `may-chu/` trước khi gửi.
- Chỉ sửa phần của hạng mục mình. Nếu cần sửa file dùng chung (ví dụ `avatar.js` dùng cho cả tòa nhà lẫn khu đô thị), ghi rõ trong yêu cầu gộp.

## Không bao giờ được làm
- Đưa khóa, mật khẩu, mã mời vào kho (`.dev.vars`, `MA-MOI.txt` đã bị chặn sẵn). Nếu lỡ đưa lên, báo quản trị ngay để đổi khóa.
- Tự chạy `DuaLenWeb.bat` hoặc `wrangler deploy`. Chỉ quản trị được đưa lên bản thật.
- Sửa phần xu/điểm, đăng nhập (`src/diem.js`, `cong.js`, `gioi-han.js`, `han-muc.js`) khi chưa được giao. Phần này chỉ nhóm quản trị duyệt.

## File nặng
Mô hình `.glb`, `.fbx`, `.blend`, video và âm thanh được lưu bằng Git LFS (tự động theo `.gitattributes`). Bộ tư liệu gốc Quaternius (khoảng 900 MB) không nằm trong kho; cần thì xin quản trị.
