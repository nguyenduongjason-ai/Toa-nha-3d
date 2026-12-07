# 04. Giao diện, điều khiển, mạng phía trình duyệt

**Là gì:** trang chính của tòa nhà: bảng tên tầng, thanh chọn tầng, điểm kinh nghiệm, thang máy, chat, chọn nhân vật, bài học, điều khiển bàn phím và cần cảm ứng.

**File:** `may-chu/public/index.html` (~25 KB, CSS đầu file, script cuối file). Grep các mốc:
- `const FLOORS=[` dữ liệu 10 tầng (tên, mô tả, lời cố vấn, loại).
- `let save=` dữ liệu lưu trong trình duyệt (khóa `toanha_demo`): xp, visited, color, av, name, lessons.
- `function setFloor`, `goFloor` (mờ dần), thanh tầng `#tower`.
- `const net=` và `netConnect/netTick/ensureCode`: kết nối WebSocket, thử phòng kế khi đầy, tự nối lại sau 3 giây.
- `openLesson` (bài học), `openLift` (thang máy), `renderAv/setAv` (chọn nhân vật).
- `function frame(now)`: vòng lặp: di chuyển, va chạm, cố vấn, camera, tự giảm chất lượng.
- Tham số địa chỉ để thử: `?floor=N`, `?lift=1`, `?lesson=1`, `?q=low`.

**Bảng nói chuyện `#talk`** (cố vấn, micro, nút gợi ý, ô gõ) do `tuong-tac.js` điều khiển, xem hạng mục 09. Khung hình gọi `TT.gan(near)`; khi gần cố vấn camera dời lên (`camSh`) để bảng không che nhân vật. Thêm tham số thử: `?near=1` (đứng cạnh cố vấn), `?say=câu hỏi`.

**Quy ước:** font Times New Roman; nút vàng, bảng kính mờ; chỗ trong HTML không được dùng chữ người dùng làm `innerHTML` (chat dùng `textContent`).

**Đã xong:** toàn bộ giao diện trên, hoạt động cả khi mở bằng file (chế độ một người).

**Việc kế tiếp:** hộp nhập mã mời còn là `prompt()` mặc định (hiện cổng mã đang tắt); chưa thử cần cảm ứng trên điện thoại thật; chưa có bản đồ nhỏ/danh sách người trong phòng; chưa có nút báo cáo (hạng mục 06).

**Cấm:** không thêm thư viện ngoài mà chưa hỏi (hiện chỉ dùng `three.min.js` cục bộ).

**2026-11-08 (thử trên iPhone thật):** (1) Hai máy không thấy nhau: mọi người xuất hiện đúng một điểm (0, ROOM-5) nên chồng lên nhau, và vị trí chỉ gửi khi đã đi. Sửa: canh.js cho xuất hiện lệch ngẫu nhiên ±3 m quanh cửa thang (né vật cản), index.html gửi vị trí ngay khi nhận `welcome`. (2) Giao diện điện thoại rối: thêm khối `@media (max-width:640px)` (thanh trên một dòng, ẩn mô tả tầng, chat và bảng cố vấn né cột chọn tầng, rút chữ nút "Tòa Amway"/"Khu đô thị", "Cấp N · X điểm"). Đã thử 2 Chrome thật ở máy (thấy nhau đúng chỗ) và chụp cỡ iPhone. CHƯA deploy.

**2026-11-13 (máy yếu + vào cửa, CHƯA deploy, chưa thử máy thật):**
- `chat-luong.js` (MỚI, nạp trước canh.js): 3 mức hình Nhẹ/Vừa/Đẹp. Tự đoán theo máy (RAM, số nhân, tiết kiệm dữ liệu), máy giật thì `CL.ha()` tự hạ một bậc và nhớ ở `toanha_cl_auto`; người dùng chọn tay trong khung "Chất lượng hình" của hồ sơ (`toanha_cl`). `?q=low` ép Nhẹ. Mức Nhẹ vẽ 30 khung/giây.
- `index.html`: màn hình chờ `#boot` (hàm `B(%,chữ)`, ẩn ở khung hình thứ 3); tạm dừng vẽ cảnh khi mở bài học/thang máy/hộp chào; hộp "Hôm nay bạn muốn làm gì?" (`#muonDlg`) sau hộp chào; mũi tên chỉ đường `chiDuong()` (`save.cd`: 0 cố vấn, 1 thang máy, 2 xong); điện thoại gom 5 liên kết vào nút "Đi tới nơi khác".
- PWA: `manifest.webmanifest`, `sw.js` (chỉ đăng ký trên https; thư viện nặng lấy từ máy, trang và mã hỏi mạng trước; đổi `CACHE` khi thay three.min.js), `icon-192.png`, `icon-512.png`.
- CHƯA làm: chế độ 2D nhẹ; cho phóng to chữ (đang `touch-action:none` + `user-scalable=no`, cần làm nút cỡ chữ riêng).
- Nhân vật GLB (2 MB/thân) mặc định đang TẮT (`?nv=1`), nên không ảnh hưởng tải trang hiện tại. Hậu kỳ nặng đã tự tắt trên cảm ứng.
