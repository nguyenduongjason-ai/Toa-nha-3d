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
