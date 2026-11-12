# 03. API và giao thức

Trạng thái: **[HIỆN CÓ]** lập từ `src/worker.js`, `src/diem.js`, `src/phong.js`, `src/giao-thuc.js`. Chưa có phiên bản API (`/v1/`); xem mục 4.

## 1. HTTP
Mọi route `/api/*` chạy Worker trước, phần còn lại phục vụ tệp tĩnh. Kiểm tra chung ở route có ghi "Origin": nếu có header `Origin` thì `host` phải bằng host của yêu cầu (chặn trang lạ).

| Route | Phương thức | Bảo vệ | Việc | Lỗi chính |
|---|---|---|---|---|
| `/api/ma` | GET | `?code=` (mã mời) | Kiểm tra mã mời; trả `{ok, can}` | 401 |
| `/api/hoi` | POST | mã mời, Origin, hạn mức | Hỏi cố vấn AI; thân ≤ 4000 ký tự | 401 ma, 403 nguon, 501 chua_bat (chưa có khóa AI), 413 qua_dai, 400 du_lieu, 429 het_ngay/het_gio, 503 han, 502 lỗi AI |
| `/api/turn` | GET | mã mời, Origin | Trả cấu hình ICE/TURN cho giọng nói P2P | 401, 403 |
| `/api/video` | GET `?f=` | mã mời, Origin | Link video ký số (hạn 6 giờ) trỏ máy Xeon | 400 duong_dan, 501 chua_bat |
| `/api/be` | nhiều | theo `lop-tieng-anh.js` | Lớp tiếng Anh cho bé (phiên, tiến độ, giọng Azure) | — |
| `/api/diem/me` | GET | cookie `diem` | Thông tin + số dư; kèm bảng bài `bai` | 502, 403 (bị khóa → xóa cookie) |
| `/api/diem/login` | POST | Origin | Đăng nhập hệ điểm, đặt cookie 7 ngày | 403 must_change |
| `/api/diem/logout` | POST | Origin | Xóa cookie | — |
| `/api/diem/khu`, `/orders` | GET/POST | cookie | Chuyển tiếp danh mục chợ / đơn hàng | 401 |
| `/api/diem/buy`, `/confirm` | POST | cookie, Origin | Mua (escrow) / xác nhận nhận hàng | 401, lỗi hệ điểm |
| `/api/diem/complete` | POST | cookie | Gửi hoàn thành bài (`tang`); admin duyệt mới cộng xu | 404 chưa nối |
| `/ws` | WebSocket | mã mời, Origin, `floor`, `shard` | Vào phòng (xem mục 2) | 401, 403, 426, 400 |

**Cổng chung** (`src/cong.js`, áp cho `/api/ma`, `/api/hoi`, `/api/turn`, `/api/video`, `/ws`): thêm các mã `503 chua_cau_hinh` (thiếu cả `MA_MOI` và `CHO_MO`), `429 khoa` (sai mã mời 10 lần/10 phút → khóa 15 phút theo IP, khóa cả khi gõ đúng), `429 ws_nhieu` (hơn 60 lần mở `/ws`/phút/IP). Khi chạy thử không có `CF-Connecting-IP` thì bỏ qua giới hạn theo IP. `/api/diem/*` và `/api/be` chưa qua cổng này.

Mã lỗi nghiệp vụ trả dạng `{ ok:false, loi:"<mã>" }` (không dùng ngoại lệ). Mọi phản hồi động có `cache-control: no-store`.

## 2. WebSocket `/ws?floor=<1-10>&shard=<1-500>&code=<mã>`
Mỗi cặp (floor, shard) là một Durable Object tên `t<floor>-p<shard>`, tối đa `MAX_NGUOI = 50`. Phòng đầy: máy chủ gửi `{"t":"full"}` rồi đóng; **khách tự thử `shard+1`**.

Tin nhắn là JSON một dòng, ≤ 400 ký tự (riêng `sig` tới 6600). Nhóm theo hướng:

**Khách → Máy chủ**
| `t` | Trường | Hành vi |
|---|---|---|
| `hello` | name, color, av, bo | Vào phòng/đổi hồ sơ; trả `welcome` |
| `m` | x, z, r | Cập nhật vị trí (kẹp ±12, góc ±7); gom phát mỗi 200 ms |
| `chat` | text | ≤ 160 ký tự; tối đa 1 tin/giây |
| `sig` | to, d{k:offer/answer/ice/bye,…} | Tín hiệu bắt tay giọng nói WebRTC tới một người |
| `dm` | to, text | Tin riêng; `sig`+`dm` tối đa 400 tin/10 giây |

**Máy chủ → Khách:** `welcome{id,max,players[]}`, `join{…}`, `prof{…}`, `leave{id}`, `s{p:[[id,x,z,r],…]}` (ảnh chụp vị trí), `chat{id,name,text}`, `sig{from,name,d}`, `dm{from,name,text}`, `full`.

Làm sạch mọi trường ở `src/giao-thuc.js` (`lamSachTen`, `lamSachChat`, `kep`, `lamSachSig`…); **không tin giá trị từ khách**.

## 3. Hợp đồng với hệ điểm (nội bộ)
`POST <DIEM_URL>/api/svc/<hành_động>` với header `X-Service-Key`. Hành động đang dùng: `login`, `me`, `khu`, `orders`, `buy`, `confirm`, `complete`. Gọi qua Service Binding `HE_DIEM` khi cùng tài khoản; không có thì gọi qua mạng. Lỗi cấu hình khóa (`cau_hinh:true`) được che, người dùng chỉ thấy "Hệ điểm chưa sẵn sàng".

## 4. [MỤC TIÊU] Quy tắc phiên bản và tương thích
1. Mọi endpoint mới nằm dưới `/v1/…`; tên cũ giữ chạy ít nhất 12 tháng sau khi có bản thay thế.
2. Tin WebSocket có trường `v` (phiên bản giao thức); máy chủ chấp nhận ít nhất 2 phiên bản liền kề.
3. Thêm trường là tương thích; bỏ/đổi nghĩa trường là phiên bản mới (qua ADR).
4. Mỗi endpoint có đặc tả OpenAPI trong `docs/openapi/` (**chưa làm**) và kiểm thử hợp đồng chạy trong CI.
5. Lỗi dùng một bộ mã thống nhất `{ok, loi, chi_tiet?}`; thêm `ma_yeu_cau` để lần vết.
