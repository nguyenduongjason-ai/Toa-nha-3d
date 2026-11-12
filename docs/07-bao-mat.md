# 07. Bảo mật

Lập từ việc đọc `worker.js`, `phong.js`, `giao-thuc.js`, `diem.js`, `han-muc.js`. **Chưa phải kiểm toán độc lập**; chưa có thử xâm nhập.

## 1. Tài sản cần bảo vệ (xếp theo mức nghiêm trọng)
1. Sổ xu và tài khoản thành viên (liên quan tiền thật, quyết toán nhà bán).
2. Khóa dịch vụ: `DIEM_KEY`, `PHIEN_KEY`, `ANTHROPIC_API_KEY`, `VIDEO_SECRET`, khóa Azure, TURN.
3. Dữ liệu cá nhân thành viên và **trẻ em** (lớp tiếng Anh cho bé): mức nhạy cảm cao nhất về pháp lý.
4. Tính sẵn sàng (không bị làm sập) và chi phí (không bị đốt tiền AI/băng thông).

## 2. Kiểm soát đang có [HIỆN CÓ]
| Mối đe dọa | Kiểm soát | Vị trí |
|---|---|---|
| Dữ liệu độc từ khách | Làm sạch mọi trường, kẹp số, giới hạn độ dài tin | `giao-thuc.js`, `phong.js` |
| Trang lạ gọi API/WebSocket | Kiểm tra `Origin` cùng host | `worker.js`, `diem.js` |
| Dò mã mời bằng thời gian | So sánh cố định độ dài, XOR | `maDung` |
| Giả cookie đăng nhập | HMAC-SHA256, so sánh hằng thời gian, cookie HttpOnly + SameSite=Strict + Secure | `diem.js` |
| Đốt tiền AI | Hạn mức ngày toàn hệ và giờ/IP; không đếm được thì không gọi AI | `han-muc.js`, `xuLyHoi` |
| Spam chat/tín hiệu | 1 tin chat/giây; 400 tin riêng/10 giây | `phong.js` |
| Lộ lỗi cấu hình | Lỗi khóa hệ điểm được che khỏi người dùng | `goiHeDiem` |
| Tòa nhà giữ mật khẩu/số dư | Không: chỉ cookie ký; mật khẩu nằm ở hệ điểm | `diem.js` |

## 3. Lỗ hổng và rủi ro đã biết [cần xử lý]
| Mức | Vấn đề | Hậu quả | Hướng sửa |
|---|---|---|---|
| ~~Cao~~ **Đã sửa trong mã (2026-11-10, chưa deploy)** | `/api/ma` và `/ws` không giới hạn số lần thử mã mời | Dò mã bằng vét cạn | `src/cong.js` + `src/gioi-han.js`: 10 lần sai/10 phút → khóa 15 phút theo IP (khóa cả khi gõ đúng); mở kết nối phòng tối đa 60/phút/IP. Đã thử với Durable Object thật chạy cục bộ |
| Thông tin | **Bản trên web hiện KHÔNG có mã mời** (`MA_MOI` chưa đặt; user bỏ từ 2026-11-06). Mã mời chỉ là cổng khi bật | Ai có link đều vào | Bật bằng `npx wrangler secret put MA_MOI`; hiện mở là có chủ đích (`CHO_MO="1"`) |
| Cao | **Một mã mời dùng chung** cho mọi người | Lộ một lần là lộ tất cả; không thu hồi từng người | Mã theo người/nhóm, có hạn; hoặc bỏ mã, dùng danh tính |
| Trung bình | Header `Origin` vắng thì **được qua** (client không phải trình duyệt) | Công cụ ngoài vẫn gọi được; Origin chỉ chặn trình duyệt | Không coi là xác thực; thêm giới hạn tốc độ + xác thực thật |
| Trung bình (giảm một phần) | Giới hạn mới chỉ là **tốc độ mở** kết nối (60/phút/IP), chưa giới hạn **số kết nối đang mở** cùng lúc | Một IP vẫn giữ được nhiều kết nối mở lâu | Đếm kết nối đang mở (cần theo dõi đóng kết nối) hoặc giới hạn theo người dùng |
| Trung bình | `/api/be` `tao` không giới hạn theo IP: ai cũng tạo được vô số gia đình (mỗi gia đình một Durable Object) | Làm đầy dữ liệu/tốn chi phí | Dùng `GioiHan` cho `tao` |
| Trung bình | Cookie phiên **không thu hồi được** (7 ngày) | Lộ cookie là dùng được tới hết hạn | Danh sách phiên bị thu hồi / phiên có định danh trong kho |
| Trung bình | `HanMuc` đếm theo IP: người sau NAT dùng chung hạn mức, kẻ có nhiều IP vượt qua | Từ chối nhầm hoặc vượt hạn mức | Hạn mức theo người dùng đã xác thực |
| Thấp | Mã mời cắt ở 64 ký tự | Mã dài hơn 64 bị coi như nhau | Quy định mã ≤ 64 hoặc bỏ cắt |
| ~~Thấp~~ **Đã sửa trong mã** | `MA_MOI` rỗng → cho vào tự do | Quên đặt mã là mở toang | Nay thiếu cả `MA_MOI` lẫn `CHO_MO="1"` thì trả 503 `chua_cau_hinh` (fail-closed) |
| Cao (pháp lý) | Dữ liệu trẻ em, kinh tế điểm có quy đổi tiền | Rủi ro pháp lý | Luật sư (đã có `token-noi-bo/CAU-HOI-LUAT-SU.md`) trước khi mở công khai |

## 4. Nguyên tắc cho mã mới
1. Mặc định **từ chối**; mở quyền một cách tường minh.
2. Mọi bí mật qua `wrangler secret`, không bao giờ vào mã, `wrangler.jsonc` hay nhật ký.
3. Kiểm tra quyền **ở máy chủ**; không dựa vào ẩn nút trên giao diện.
4. Dữ liệu trẻ em: thu thập tối thiểu, không có chat tự do giữa người lạ và trẻ.
5. Mỗi tính năng mới có mục "mối đe dọa" trong ADR/thiết kế.

## 5. [MỤC TIÊU] Chương trình bảo mật theo bậc
Bậc A: sửa các mục Cao ở trên. Bậc B: thử xâm nhập nội bộ, quét phụ thuộc tự động, nhật ký truy cập bất biến. Bậc C+: kiểm toán độc lập, chương trình báo lỗi, diễn tập sự cố, phân tách quyền admin hai người duyệt cho thao tác tiền.
