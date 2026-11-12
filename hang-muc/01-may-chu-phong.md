# 01. Máy chủ phòng và chat

**Là gì:** máy chủ thời gian thực để nhiều người thấy nhau và chat. Mỗi (tầng, phòng) là một Durable Object tên `t{tầng}-p{phòng}`, tối đa 50 người, đầy thì máy khách tự thử phòng kế (đến 500 phòng mỗi tầng).

**File:** `may-chu/src/worker.js` (đường /ws, /api/ma, tệp tĩnh), `src/phong.js` (class Phong, dùng WebSocket hibernation, gửi vị trí gom mỗi 200 ms bằng alarm), `src/giao-thuc.js` (hằng số và hàm làm sạch: MAX_NGUOI, NUA_CANH=12, SO_MAU=5, SO_NHANVAT=8, SO_TANG=10), `wrangler.jsonc`.

**Giao thức (JSON):**
- Khách gửi: `hello {name,color,av}`, `m {x,z,r}` (khoảng 8 lần/giây), `chat {text}`.
- Máy chủ gửi: `welcome {id,max,players}`, `join`, `leave`, `prof`, `s {p:[[id,x,z,r]...]}`, `chat {id,name,text}`, `full`.
- Mọi dữ liệu từ khách đều bị làm sạch ở `giao-thuc.js` (tên 24 ký tự, chat 160, 1 tin/giây, vị trí kẹp trong phòng, bỏ `<>`).

**Giữ đồng bộ với giao diện:** `NUA_CANH` = `ROOM` trong canh.js (12). `SO_MAU` = số phần tử `MAU_AO` trong avatar.js (5). `SO_NHANVAT` = số phần tử `NHAN_VAT` (8).

**Kiểm tra:** `npm test` và `node test/smoke.mjs` (xem 00-DOC-TRUOC.md). Phép thử dùng "đợi đến khi điều kiện đúng" vì mạng thật chậm.

**Đã xong:** phòng, chat, mã mời (tắt), giới hạn 50 người, chặn Origin lạ, 16 phép thử đạt trên bản deploy.

**Việc kế tiếp:**
- Nút/tin báo cáo và chặn người (xem hạng mục 06).
- Thử tải thật (mới thử 50 người một phòng).
- Có thể đếm người từng phòng để chia phòng thông minh (hiện chỉ thử lần lượt).

**Cấm:** đừng tăng MAX_NGUOI vượt 50 mà chưa đo (tải gửi vị trí tăng theo bình phương số người).

**Báo Lark (2026-11-06):** `src/lark.js` (baoLark, Custom Bot, có ký nếu có LARK_WEBHOOK_SECRET). Báo khi có người vào phòng đang trống (tối đa 1 tin/10 phút/phòng) và 1 lần/ngày khi cố vấn AI hết hạn mức. Chưa đặt LARK_WEBHOOK_URL thì im lặng. User chạy `may-chu\DatLark.bat` (dán webhook) rồi `DuaLenWeb.bat`. `npm test` 37 đạt; chưa thử với Lark thật.
