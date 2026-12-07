# Quản lý task bằng Forgejo (nhóm 3 người)

Địa chỉ: https://toanha3d.duckdns.org/

## Bước 1. Tạo tổ chức và kho (bạn, ~3 phút)
1. Đăng nhập bằng tài khoản quản trị.
2. Dấu **+** góc trên phải > **New Organization** > tên ví dụ `toanha` > Create.
3. Trong tổ chức: **New Repository** > tên `tasks` (hoặc dùng kho mã sẵn có của tòa nhà nếu muốn task nằm cạnh mã) > Create. Nên để **Private**.

## Bước 2. Mời 2 thành viên
1. Vào tổ chức > **Teams** > đội **Owners** hoặc tạo đội mới `lam-viec`.
2. Đội `lam-viec`: quyền **Write** cho kho `tasks`, không cho quyền Admin.
3. **Add Team Member** > nhập tên đăng nhập của 2 người.
   Chưa có tài khoản: quản trị vào **Site Administration > User Accounts > Create User Account** rồi gửi mật khẩu tạm; họ đổi lần đầu đăng nhập.

## Bước 3. Nhập 20 việc nợ (tùy chọn, tự chạy trên máy bạn)
Token không cần gửi cho ai.
1. Avatar > **Settings > Applications** > tạo token, quyền `write:issue` + `read:repository`.
2. PowerShell, trong thư mục này:
   ```
   $env:FORGEJO_TOKEN = "dán-token"
   python nhap_task.py --url https://toanha3d.duckdns.org --repo toanha/tasks --thu
   python nhap_task.py --url https://toanha3d.duckdns.org --repo toanha/tasks
   ```
   Lần đầu có `--thu` chỉ in ra, không tạo gì. Chạy lại không tạo trùng.
3. Xóa token sau khi xong.

## Bước 4. Tạo bảng kanban (làm tay; Forgejo chưa có API cho bảng)
1. Kho `tasks` > tab **Projects** > **New Project**.
2. Mẫu: **Basic Kanban**; đổi tên 3 cột mặc định thành: **Cần làm**, **Đang làm**, **Chờ duyệt**; thêm cột **Xong**.
3. Vào từng Issue > cột phải **Projects** > chọn bảng. (Hoặc trong bảng, nút **+** thêm Issue.)

## Cách làm việc hằng ngày
- Mỗi việc = 1 Issue, có **Assignee** (người nhận) và **Due date**.
- Làm xong: kéo sang **Chờ duyệt**. Chỉ chủ dự án kéo sang **Xong** và đóng.
- Commit ghi `xong #12` thì Issue tự đóng.
- Nhãn: mức (bắt buộc / quan trọng / dài hạn) + loại (3D, bảo mật, hạ tầng, kiểm thử, nội dung) + `gấp` khi cần.

## Báo Telegram khi có task mới (sau, qua n8n)
Kho > Settings > Webhooks > thêm webhook tới n8n, chọn sự kiện Issues. Cần địa chỉ n8n mà Forgejo gọi tới được (n8n đang chạy local nên phải có đường vào HTTPS).
