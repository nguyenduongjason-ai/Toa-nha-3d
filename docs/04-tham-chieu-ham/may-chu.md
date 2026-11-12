# Tham chiếu hàm: máy chủ (src/)

> **Tệp này được tạo tự động** bởi `may-chu/tools/tao-tham-chieu.mjs`. Đừng sửa tay; sửa chú thích trong mã rồi chạy lại.
⬆ = được xuất (export).

## co-van-ai.js
Cố vấn AI: nhận câu hỏi (đã được bộ não kịch bản ở trình duyệt chuyển sang vì không có sẵn câu trả lời), hỏi Claude, trả về câu ngắn để đọc to. Khóa API chỉ nằm ở máy chủ (secret ANTHROPIC_API_KEY).

| Tên | Loại | Chữ ký | Dòng | Mô tả |
|---|---|---|---|---|
| `MO_HINH_MAC_DINH` ⬆ | hằng | `MO_HINH_MAC_DINH` | 6 | đổi bằng biến CLAUDE_MODEL trong wrangler.jsonc |
| `TANG` ⬆ | hằng | `TANG` | 9 | Tên và chủ đề 10 tầng. Tên phải khớp FLOORS trong public/index.html (có test kiểm tra). |
| `taoHeThong` ⬆ | hàm | `taoHeThong(tang)` | 22 | _chưa có_ |
| `docYeuCau` ⬆ | hàm | `docYeuCau(b)` | 45 | Kiểm tra dữ liệu từ trình duyệt (không tin được): trả null nếu sai. |
| `taoTinNhan` ⬆ | hàm | `taoTinNhan(ls, text)` | 62 | Lịch sử gần nhất + câu hiện tại. Phải bắt đầu bằng lượt của người dùng. |
| `lamSachTraLoi` ⬆ | hàm | `lamSachTraLoi(t)` | 70 | Câu trả lời sẽ được đọc to: bỏ ký hiệu markdown, gộp dòng, không quá dài. |
| `hoiAI` ⬆ | hàm | `async hoiAI({ env, tang, text, ls, client })` | 80 | client: chỉ truyền khi thử (giả lập); chạy thật thì tạo từ khóa API. |

## cong.js
"Cổng": kiểm tra chung trước khi vào các đường /api/* và /ws (mã mời, nguồn gọi, giới hạn theo IP, cấu hình bắt buộc). Trước đây đoạn này lặp ở từng route trong worker.js; gom lại để sửa một nơi.  Quy tắc cấu hình (fail-closed): máy chủ chỉ cho vào KHÔNG cần mã khi có MA_MOI (thì kiểm mã) hoặc CHO_MO="1" (người vận hành chủ động mở, đặt trong wrangler.jsonc). Thiếu cả hai = lỗi cấu hình, từ chối thay vì mở toang. So sánh không lộ độ dài khớp.

| Tên | Loại | Chữ ký | Dòng | Mô tả |
|---|---|---|---|---|
| `soMa` ⬆ | hàm | `soMa(dung, ma)` | 8 | So sánh không lộ độ dài khớp. |
| `nguonHopLe` ⬆ | hàm | `nguonHopLe(request, url)` | 18 | Header Origin (nếu có) phải cùng host. Không có Origin (công cụ ngoài trình duyệt) thì KHÔNG coi là vi phạm: đây chỉ chặn trang web lạ, không phải xác thực (xem docs/07-bao-mat.md). |
| `hoiGioiHan` | hàm | `async hoiGioiHan(env, ip, op)` | 24 | _chưa có_ |
| `vaoCong` ⬆ | hàm | `async vaoCong(request, env, url, opts = {})` | 33 | Trả null nếu cho qua; ngược lại { status, loi } với loi là một trong:   "chua_cau_hinh" (503), "nguon" (403), "khoa" (429, dò mã quá nhiều), "ma" (401), "ws_nhieu" (429) opts.ws: đếm thêm một lần mở kết nối phòng cho IP này. |

## diem.js
Cầu nối tới hệ điểm nội bộ (he-diem-noi-bo, tài khoản Cloudflare khác nên gọi qua mạng bằng khóa dịch vụ). Tòa nhà KHÔNG lưu mật khẩu hay số dư: chỉ giữ một cookie ký (mã thành viên + hạn) sau khi hệ điểm xác nhận mật khẩu. Phạm vi hiện tại: đăng nhập, xem số dư, gửi hoàn thành bài học (admin duyệt ở hệ điểm mới được cộng xu).

| Tên | Loại | Chữ ký | Dòng | Mô tả |
|---|---|---|---|---|
| `hex` | hàm | `hex(b)` | 5 | _chưa có_ |
| `hmac` | hàm | `async hmac(env, s)` | 9 | _chưa có_ |
| `dungNhau` | hàm | `dungNhau(a, b)` | 14 | _chưa có_ |
| `batChua` ⬆ | hàm | `batChua(env)` | 21 | _chưa có_ |
| `kyPhien` ⬆ | hàm | `async kyPhien(env, code, now = Date.now()` | 25 | _chưa có_ |
| `docPhien` ⬆ | hàm | `async docPhien(env, cookieHeader, now = Date.now()` | 31 | _chưa có_ |
| `cookieDiem` ⬆ | hàm | `cookieDiem(gtri, tuoi, https)` | 44 | _chưa có_ |
| `PHIEN` ⬆ | hằng | `PHIEN` | 46 | _chưa có_ |
| `goiHeDiem` ⬆ | hàm | `async goiHeDiem(env, duong, body)` | 49 | Gọi hệ điểm. Lỗi nghiệp vụ (sai mật khẩu, đã gửi rồi...) trả lại nguyên văn tiếng Việt của hệ điểm. |
| `bangBai` ⬆ | hàm | `bangBai(env)` | 68 | DIEM_BAI = "3:1,6:2,7:3" (tầng:mã bài học bên hệ điểm). |
| `guiJson` | hàm | `guiJson(o, s = 200, extra = {})` | 77 | _chưa có_ |
| `xuLyDiem` ⬆ | hàm | `async xuLyDiem(request, env, url)` | 81 | _chưa có_ |

## giao-thuc.js
Quy ước tin nhắn giữa trình duyệt và phòng. Tất cả dữ liệu từ máy khách đều là không đáng tin: làm sạch ở đây.

| Tên | Loại | Chữ ký | Dòng | Mô tả |
|---|---|---|---|---|
| `MAX_NGUOI` ⬆ | hằng | `MAX_NGUOI` | 2 | Quy ước tin nhắn giữa trình duyệt và phòng. Tất cả dữ liệu từ máy khách đều là không đáng tin: làm sạch ở đây. |
| `MAX_PHONG` ⬆ | hằng | `MAX_PHONG` | 3 | số phòng tối đa cho mỗi tầng |
| `NUA_CANH` ⬆ | hằng | `NUA_CANH` | 4 | nửa cạnh phòng (khớp với giao diện) |
| `SO_MAU` ⬆ | hằng | `SO_MAU` | 5 | _chưa có_ |
| `SO_NHANVAT` ⬆ | hằng | `SO_NHANVAT` | 6 | _chưa có_ |
| `SO_TANG` ⬆ | hằng | `SO_TANG` | 7 | _chưa có_ |
| `lamSachTen` ⬆ | hàm | `lamSachTen(s)` | 9 | _chưa có_ |
| `lamSachMau` ⬆ | hàm | `lamSachMau(n)` | 13 | _chưa có_ |
| `lamSachNv` ⬆ | hàm | `lamSachNv(n)` | 17 | _chưa có_ |
| `lamSachBo` ⬆ | hàm | `lamSachBo(s)` | 23 | Bộ đồ tự chọn trong Tủ đồ: "dáng\|tóc\|bộ liền\|áo\|quần\|giày" (tên file món đồ). Máy chủ chỉ giữ ký tự an toàn; trình duyệt tự kiểm tra từng món với danh mục, món lạ thì bỏ qua. |
| `lamSachChat` ⬆ | hàm | `lamSachChat(s)` | 27 | _chưa có_ |
| `kep` ⬆ | hàm | `kep(v)` | 30 | _chưa có_ |
| `gocQuay` ⬆ | hàm | `gocQuay(v)` | 35 | _chưa có_ |
| `docPhong` ⬆ | hàm | `docPhong(url)` | 40 | Đọc tầng/phòng từ đường dẫn; trả null nếu không hợp lệ. |
| `MAX_SIG` ⬆ | hằng | `MAX_SIG` | 49 | ---- Nói chuyện riêng giữa hai người (tin riêng + giọng nói WebRTC). Máy chủ chỉ chuyển tin, không nghe, không lưu. ---- |
| `lamSachId` ⬆ | hàm | `lamSachId(s)` | 50 | _chưa có_ |
| `lamSachSig` ⬆ | hàm | `lamSachSig(m)` | 56 | Trả { to, d } hoặc null. d chỉ giữ các trường biết trước. |
| `lamSachDm` ⬆ | hàm | `lamSachDm(m)` | 74 | _chưa có_ |

## gioi-han.js
Giới hạn theo từng địa chỉ IP: chặn dò mã mời và chặn mở quá nhiều kết nối phòng. Mỗi IP là MỘT Durable Object riêng (tên "ip:<ip>") nên tự chia tải theo IP, không có điểm nghẽn toàn cục (khác HanMuc). Các hàm tính thuần túy (không đụng storage) để kiểm thử được; lớp GioiHan chỉ đọc/ghi.

| Tên | Loại | Chữ ký | Dòng | Mô tả |
|---|---|---|---|---|
| `SAI_TOI_DA` ⬆ | hằng | `SAI_TOI_DA` | 4 | Giới hạn theo từng địa chỉ IP: chặn dò mã mời và chặn mở quá nhiều kết nối phòng. Mỗi IP là MỘT Durable Object riêng (tên "ip:<ip>") nên tự chia tải theo IP, không có điểm nghẽn toàn cục (khác HanMuc). Các hàm tính thuần túy (không đụng storage) để kiểm thử được; lớp GioiHan chỉ đọc/ghi. |
| `CUA_SO_SAI_MS` ⬆ | hằng | `CUA_SO_SAI_MS` | 5 | cửa sổ đếm lần sai |
| `KHOA_MS` ⬆ | hằng | `KHOA_MS` | 6 | thời gian khóa |
| `WS_TOI_DA` ⬆ | hằng | `WS_TOI_DA` | 7 | số lần mở kết nối phòng tối đa mỗi cửa sổ |
| `CUA_SO_WS_MS` ⬆ | hằng | `CUA_SO_WS_MS` | 8 | _chưa có_ |
| `conKhoa` ⬆ | hàm | `conKhoa(s, now)` | 11 | Còn bị khóa bao nhiêu mili giây (0 = không khóa). |
| `ghiSai` ⬆ | hàm | `ghiSai(s, now)` | 16 | Ghi thêm một lần sai; trả trạng thái mới. Đủ SAI_TOI_DA lần trong cửa sổ thì khóa. |
| `ghiKetNoi` ⬆ | hàm | `ghiKetNoi(w, now)` | 26 | Đếm một lần mở kết nối; ok=false nếu vượt giới hạn trong cửa sổ. |
| `GioiHan` ⬆ | lớp | `class GioiHan` | 36 | Thao tác (POST JSON {op}): "khoa" xem đang khóa không; "sai" ghi một lần sai mã; "ws" đếm một kết nối phòng. Trả { ok, khoa } (khoa = mili giây còn bị khóa). Dữ liệu tự xóa sau khi hết hạn khóa/cửa sổ (alarm). Lớp thường (không extends DurableObject) như HanMuc, để kiểm thử bằng kho giả mà không cần cloudflare:workers. |
| `json` | hàm | `json(o)` | 65 | _chưa có_ |

## giong-azure.js
Đọc chữ thành giọng nói bằng Azure AI Speech (dịch vụ chính thức của Microsoft, có giấy phép dùng). Cùng giọng với file mp3 đã thu sẵn: en-US-JennyNeural (tiếng Anh), vi-VN-HoaiMyNeural (tiếng Việt). Cần bí mật AZURE_SPEECH_KEY (DatKhoaGiong.bat) và biến AZURE_SPEECH_REGION (wrangler.jsonc, mặc định southeastasia). Gói miễn phí F0: 0,5 triệu ký tự/tháng cho giọng thần kinh; mỗi bé cần khoảng 1.800 ký tự và chỉ thu một lần (có lưu lại).

| Tên | Loại | Chữ ký | Dòng | Mô tả |
|---|---|---|---|---|
| `GIONG` ⬆ | hằng | `GIONG` | 5 | Đọc chữ thành giọng nói bằng Azure AI Speech (dịch vụ chính thức của Microsoft, có giấy phép dùng). Cùng giọng với file mp3 đã thu sẵn: en-US-JennyNeural (tiếng Anh), vi-VN-HoaiMyNeural (tiếng Việt). Cần bí mật AZURE_SPEECH_KEY (DatKhoaGiong.bat) và biến AZURE_SPEECH_REGION (wrangler.jsonc, mặc định southeastasia). Gói miễn phí F0: 0,5 triệu ký tự/tháng cho giọng thần kinh; mỗi bé cần khoảng 1.800 ký tự và chỉ thu một lần (có lưu lại). |
| `xml` | hàm | `xml(s)` | 7 | _chưa có_ |
| `taoSsml` ⬆ | hàm | `taoSsml(text, voice, rate)` | 9 | _chưa có_ |
| `docAzure` ⬆ | hàm | `async docAzure(env, text, voice, rate, fetchFn = fetch)` | 14 | _chưa có_ |

## han-muc.js
Hạn mức dùng AI: tránh bị tốn tiền ngoài ý muốn vì trang đang mở cho ai có link. Một Durable Object duy nhất (tên "chung") đếm: tổng số câu AI trong ngày và số câu của từng địa chỉ IP trong giờ. Ngày/giờ tính theo giờ Việt Nam (UTC+7). Hết hạn mức thì cố vấn tự quay về bản kịch bản miễn phí.

| Tên | Loại | Chữ ký | Dòng | Mô tả |
|---|---|---|---|---|
| `HanMuc` ⬆ | lớp | `class HanMuc` | 5 | _chưa có_ |
| `json` | hàm | `json(o)` | 41 | _chưa có_ |

## lark.js
Báo tin vào nhóm Lark bằng Custom Bot (webhook). Chưa đặt LARK_WEBHOOK_URL thì không làm gì. Không bao giờ để lỗi Lark làm hỏng phòng hay cố vấn: mọi lỗi đều nuốt và trả false.

| Tên | Loại | Chữ ký | Dòng | Mô tả |
|---|---|---|---|---|
| `ky` | hàm | `async ky(secret, timestamp)` | 3 | Báo tin vào nhóm Lark bằng Custom Bot (webhook). Chưa đặt LARK_WEBHOOK_URL thì không làm gì. Không bao giờ để lỗi Lark làm hỏng phòng hay cố vấn: mọi lỗi đều nuốt và trả false. |
| `baoLark` ⬆ | hàm | `async baoLark(env, text, fetchFn = fetch)` | 9 | _chưa có_ |

## lop-tieng-anh.js
Lớp tiếng Anh cho bé: tài khoản GIA ĐÌNH (bố mẹ đặt tên đăng nhập + mật khẩu), trong đó mỗi bé một hồ sơ riêng. Mỗi gia đình là một Durable Object riêng (tên "gd:<tên đăng nhập>"), lưu:   - mật khẩu bố mẹ (băm PBKDF2, không lưu mật khẩu gốc)   - các phiên đăng nhập (chỉ lưu bản băm SHA-256 của mã phiên, hạn 180 ngày, tối đa 10 máy)   - danh sách bé: tên gọi, tuổi, hình đại diện, phút học tối đa mỗi ngày, tiến độ học Chỉ thu thập tối thiểu: tên gọi ở nhà + tuổi. Không có email, số điện thoại, ảnh.

| Tên | Loại | Chữ ký | Dòng | Mô tả |
|---|---|---|---|---|
| `hex` | hàm | `hex(b)` | 9 | _chưa có_ |
| `HINH` ⬆ | hằng | `HINH` | 13 | _chưa có_ |
| `tenNha` ⬆ | hàm | `tenNha(t)` | 17 | _chưa có_ |
| `lamSachTen` | hàm | `lamSachTen(t)` | 18 | _chưa có_ |
| `tenGdHopLe` ⬆ | hàm | `tenGdHopLe(s)` | 20 | _chưa có_ |
| `bam` | hàm | `async bam(mk, muoi)` | 22 | _chưa có_ |
| `sha` | hàm | `async sha(s)` | 26 | _chưa có_ |
| `ngauNhien` | hàm | `ngauNhien(n)` | 27 | _chưa có_ |
| `giongNhau` | hàm | `giongNhau(a, b)` | 28 | _chưa có_ |
| `lamSachBe` ⬆ | hàm | `lamSachBe(b, cu)` | 36 | ---- làm sạch dữ liệu từ trình duyệt ---- |
| `tienDoRong` ⬆ | hàm | `tienDoRong()` | 54 | _chưa có_ |
| `soNguyen` | hàm | `soNguyen(v, min, max)` | 57 | _chưa có_ |
| `bangSo` | hàm | `bangSo(o, max, gioiHanKhoa, mau)` | 58 | _chưa có_ |
| `gopTienDo` ⬆ | hàm | `gopTienDo(cu, moi)` | 71 | Gộp tiến độ: lấy số LỚN HƠN cho từng mục, để học trên 2 máy (điện thoại + máy tính) không mất phần nào. |
| `LopTiengAnh` ⬆ | lớp | `class LopTiengAnh` | 94 | _chưa có_ |
| `tl` | hàm | `tl(o, s = 200)` | 226 | _chưa có_ |
| `xuLyBe` ⬆ | hàm | `async xuLyBe(request, env, url)` | 231 | Gọi từ worker.js cho đường /api/be |
| `mauCau` | hàm | `async mauCau(env, url, khoa)` | 252 | _chưa có_ |

## phong.js
_(chưa có chú thích đầu tệp)_

| Tên | Loại | Chữ ký | Dòng | Mô tả |
|---|---|---|---|---|
| `Phong` ⬆ | lớp | `class Phong extends DurableObject` | 7 | Một phòng (một tầng, một bản sao) tối đa MAX_NGUOI người. Vị trí không chuyển tiếp từng gói: gom lại và gửi mỗi 200 ms để tải không tăng theo bình phương số người. |

## turn.js
Thông tin máy chủ trung chuyển (STUN/TURN) cho giọng nói một đối một. STUN công cộng miễn phí của Cloudflare luôn có. TURN riêng (coturn trên máy Xeon) chỉ thêm vào khi đã đặt TURN_HOST + TURN_SECRET. Tài khoản TURN là tạm thời (hết hạn sau 1 giờ) theo kiểu "use-auth-secret" của coturn: không lưu mật khẩu cố định ở trình duyệt.

| Tên | Loại | Chữ ký | Dòng | Mô tả |
|---|---|---|---|---|
| `taoIce` ⬆ | hàm | `async taoIce(env, now = Date.now()` | 4 | Thông tin máy chủ trung chuyển (STUN/TURN) cho giọng nói một đối một. STUN công cộng miễn phí của Cloudflare luôn có. TURN riêng (coturn trên máy Xeon) chỉ thêm vào khi đã đặt TURN_HOST + TURN_SECRET. Tài khoản TURN là tạm thời (hết hạn sau 1 giờ) theo kiểu "use-auth-secret" của coturn: không lưu mật khẩu cố định ở trình duyệt. |

## video.js
Link video có chữ ký, trỏ tới máy Xeon của user (nginx kiểm tra chữ ký bằng secure_link). Link sống 6 giờ. Chưa đặt VIDEO_HOST + VIDEO_SECRET thì /api/video báo "chua_bat".

| Tên | Loại | Chữ ký | Dòng | Mô tả |
|---|---|---|---|---|
| `HAN_LINK_GIAY` ⬆ | hằng | `HAN_LINK_GIAY` | 3 | Link video có chữ ký, trỏ tới máy Xeon của user (nginx kiểm tra chữ ký bằng secure_link). Link sống 6 giờ. Chưa đặt VIDEO_HOST + VIDEO_SECRET thì /api/video báo "chua_bat". |
| `duongDanHopLe` ⬆ | hàm | `duongDanHopLe(f)` | 4 | _chưa có_ |
| `md5b64url` ⬆ | hàm | `async md5b64url(text)` | 8 | _chưa có_ |
| `kyLink` ⬆ | hàm | `async kyLink(env, f, now = Date.now()` | 13 | nginx: secure_link_md5 "$secure_link_expires$uri SECRET";  $uri = "/v/" + f |

## worker.js
Cửa vào duy nhất của máy chủ: chỉ định tuyến. Kiểm tra mã mời/nguồn/giới hạn nằm ở cong.js.

| Tên | Loại | Chữ ký | Dòng | Mô tả |
|---|---|---|---|---|
| `j` | hàm | `j(o, s = 200)` | 15 | _chưa có_ |
| `loiCong` | hàm | `loiCong(c)` | 17 | Lỗi từ cổng → phản hồi JSON { ok:false, loi }. |
| `xuLyHoi` | hàm | `async xuLyHoi(request, env, url)` | 21 | Cố vấn AI. Thứ tự kiểm tra: phương thức, cổng (mã mời, nguồn, giới hạn), đã bật chưa, kích thước, dữ liệu, hạn mức, rồi mới gọi Claude. "Đã bật chưa" nằm TRƯỚC hạn mức để lúc chưa có khóa thì không đếm gì. |
| `xuLyTurn` | hàm | `async xuLyTurn(request, env, url)` | 44 | _chưa có_ |
| `xuLyVideo` | hàm | `async xuLyVideo(request, env, url)` | 50 | _chưa có_ |
| `xuLyMa` | hàm | `async xuLyMa(request, env, url)` | 59 | _chưa có_ |
| `xuLyWs` | hàm | `async xuLyWs(request, env, url)` | 65 | _chưa có_ |

