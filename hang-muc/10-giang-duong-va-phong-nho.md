# 10. Giảng đường (1 người nói, 10 đến 500 người nghe) và phòng nhỏ (5 đến 10 người cùng nói)

**Trạng thái:** CHỈ MỚI CÓ KẾ HOẠCH (2026-11-06), chưa viết mã. User đã chọn: thầy cô giảng cho 10 đến 500 người xem; thảo luận nhóm 5 đến 10 người trong phòng nhỏ.
**Cập nhật 2026-11-06 (cuối):** user nói "trước mắt tôi sẽ đưa lên một cái kho dữ liệu để người dùng xem". Tôi hiểu là kho video/tài liệu bài giảng GHI SẴN để xem lại, thay vì giọng nói trực tiếp lúc này; phần LiveKit tạm hoãn (hướng dẫn cài vẫn nằm ở `may-giong-noi/`). CHƯA xác nhận lại với user: kho chứa gì, ai được xem, chứa ở đâu (Sebo hay R2), xem câu hỏi trong tin nhắn. Lưu ý: nếu Sebo vừa làm kho video vừa chạy LiveKit thì hai bên cùng cần cổng 80/443, phải gộp chung một Caddy (thêm tên miền phụ `kho.` vào cấu hình Caddy của LiveKit) hoặc để kho video ở máy khác.

**Hiện trạng:** chưa có đường âm thanh giữa người với người. Micro hiện chỉ để nói với cố vấn (hạng mục 09, chữ chứ không phải tiếng đi qua máy chủ). Phòng 3D chỉ có chat chữ và vị trí (`m`, `chat`, `hello` trong `src/phong.js`). Màn chiếu hội trường tầng 2 chỉ là hình chữ.

## Hai việc khác nhau, hai cách làm khác nhau
| | Giảng đường | Phòng nhỏ |
|---|---|---|
| Ai nói | 1 thầy/cô (người phát) | cả nhóm 5 đến 10 người, ai cũng nói được |
| Số người nghe | 10 đến 500 (sau này 10.000) | chính nhóm đó |
| Cách làm | Phát video/âm thanh qua dịch vụ phát trực tiếp (CDN). KHÔNG nối trực tiếp từng người xem với nhau | Mỗi người nối thẳng với từng người còn lại (WebRTC dạng lưới), chỉ âm thanh, báo hiệu qua WebSocket sẵn có của Durable Object |
| Chi phí | Có (nếu dùng Cloudflare Stream), 0 đồng nếu dùng YouTube giai đoạn đầu | Gần như 0 ở quy mô nhỏ |

Lý do tách: luồng phát cho 500 người xem độc lập với phòng 3D (mỗi phòng 3D chỉ tối đa 50 người, đầy thì sang phòng kế). Mọi người ở các phòng 3D khác nhau của tầng 2 vẫn xem cùng một luồng video.

## Kế hoạch theo giai đoạn (làm A trước, khuyên vậy)

### A. Giảng đường bằng link phát ngoài (chi phí 0 đồng, là phương án 1 của hạng mục 08)
- Thầy/cô phát bằng YouTube Live (chế độ không công khai, ai có link mới xem) hoặc dịch vụ tương tự, từ điện thoại hoặc phần mềm OBS.
- Người quản trị (có "mã giảng viên") dán link vào trang; máy chủ lưu link (đường `/api/live`). Người đứng ở hội trường tầng 2 thấy nút "Xem buổi giảng", mở khung video chồng lên cảnh 3D. Chat chữ để đặt câu hỏi.
- Hạn chế phải nói thẳng: độ trễ YouTube khoảng vài giây đến vài chục giây; "không công khai" nghĩa là ai có link cũng xem được, kể cả ngoài tòa nhà.
- Việc cần làm: đường `/api/live` (đọc công khai, ghi cần mã giảng viên), khung video trong `index.html`, tắt tiếng/đóng khi rời hội trường, test.

### B. Phòng nhỏ có giọng nói (5 đến 10 người)
- **Báo hiệu:** thêm loại tin `rtc` vào `phong.js` (chỉ chuyển cho người cùng phòng nhỏ, kích thước giới hạn, làm sạch ở `giao-thuc.js`, bị giới hạn tốc độ như chat). Không đổi `MAX_NGUOI`.
- **Phía trình duyệt:** file mới `public/giong.js`: xin micro (`getUserMedia`), mỗi người nối với những người còn lại, bảng điều khiển (danh sách người, nút tắt/bật tiếng, nút rời phòng, đèn báo ai đang nói). Nhóm tối đa 10, chỉ âm thanh. Có video thì mạng lưới này không chịu nổi, phải dùng máy trung chuyển (xem C).
- **Vượt tường lửa/mạng điện thoại:** cần máy chuyển tiếp TURN. Dùng Cloudflare Realtime TURN: máy chủ cấp khóa tạm thời (đường `/api/turn`, giữ khóa Cloudflare bằng secret, không đưa vào mã).
- **Riêng tư:** mặc định chỉ đi qua TURN (`iceTransportPolicy: "relay"`) để người trong phòng không thấy địa chỉ IP của nhau. Quy mô nhỏ vẫn nằm trong phần miễn phí.
- **Tạo phòng:** bản đầu do người quản trị/giảng viên tạo và đặt tên, mỗi phòng tối đa 10 (có thể nhỏ hơn); người dùng bấm vào phòng để vào, bấm rời để quay lại hội trường. Phòng nhỏ chỉ sống trong bộ nhớ của Durable Object (không lưu lâu dài). Bản sau có thể làm phòng nhỏ thành khu vực thật trong cảnh 3D (bước vào là nghe), nhưng chưa cần.
- **Xung đột cần thử:** cố vấn (hạng mục 09) cũng dùng micro. Khi đang trong phòng nhỏ thì cố vấn chỉ dùng chữ (tắt nghe), nếu không hai thứ giành micro. Phải thử trên Chrome và Edge thật; Safari/iPhone chưa rõ.
- **Cách kiểm tra:** test đơn vị cho tin báo hiệu (kích thước, chặn gửi sang phòng khác); e2e Chrome với micro giả (như `test/mic-e2e.mjs`) cho 2 đến 3 người nối với nhau. Cuối cùng phải thử với người thật trên 2 thiết bị khác mạng (tôi không thể tự làm bước này).

### C. Khi đông người hoặc cần video
- Giảng đường: chuyển sang Cloudflare Stream Live (phát từ trình duyệt bằng WebRTC hoặc OBS), có bản ghi tự động.
- Phòng nhỏ có video hoặc trên 10 người: máy trung chuyển (Cloudflare Realtime SFU / RealtimeKit hoặc LiveKit).
- Chỉ làm khi A và B đã có người dùng thật.

## Chi phí ƯỚC TÍNH (giá lấy từ kết quả tìm kiếm ngày 2026-11-06, CHƯA mở trang giá chính thức; kiểm tra lại trước khi trả tiền; 1 USD tính khoảng 25.000 đồng)
- **YouTube Live:** 0 đồng.
- **Cloudflare Stream Live:** 1 USD cho mỗi 1.000 phút xem, 5 USD cho mỗi 1.000 phút lưu bản ghi (trả trước). 500 người xem 90 phút = 45.000 phút = khoảng 45 USD (~1,1 triệu đồng) mỗi buổi. 10 người xem 90 phút = 900 phút = khoảng 0,9 USD (~22.000 đồng).
- **Phòng nhỏ qua TURN của Cloudflare:** STUN miễn phí; TURN tính 0,05 USD mỗi GB, miễn phí 1.000 GB mỗi tháng (dùng chung với SFU). Giả định mỗi luồng giọng ~32 kbps, phòng 10 người nói 1 giờ qua TURN hết khoảng 1,3 GB, nên 1.000 GB đủ cho khoảng 770 giờ-phòng mỗi tháng. Quy mô 10 đến 100 người đầu tiên ≈ 0 đồng. Con số 32 kbps là giả định chưa đo.
- **Cloudflare RealtimeKit (nếu cần máy trung chuyển, bản cho phòng có video/đông):** giọng 0,0005 USD/phút/người (phòng 10 người 1 giờ khoảng 0,3 USD ≈ 7.500 đồng); có nguồn nói đang bản thử miễn phí, chưa xác nhận.
- **LiveKit Cloud:** gói miễn phí khoảng 5.000 phút-người mỗi tháng (chừng 8 giờ-phòng 10 người), gói trả phí từ khoảng 50 USD/tháng; các nguồn chưa khớp nhau về hạn mức gói trả phí.

## Cách làm MIỄN PHÍ (user hỏi 2026-11-06; thông tin từ tìm kiếm, chưa kiểm ở trang chính thức)
- **Giảng đường:** YouTube Live là cách miễn phí duy nhất tới 500 người xem. Lần đầu phải bật tính năng phát trực tiếp (xác minh số điện thoại, chờ khoảng 24 giờ). Chưa xác nhận được việc nhúng luồng vào khung trong trang: phải thử thật (kênh phải cho phép nhúng); nếu không nhúng được thì dùng nút mở link YouTube ở tab mới.
- **Phòng nhỏ, không viết mã:** thầy/cô tạo link Google Meet (miễn phí 100 người, nhóm từ 3 người bị cắt sau 60 phút, vào lại được) hoặc Zoom (miễn phí 100 người, cắt sau 40 phút); trong tòa nhà đặt "cánh cửa" mở link ở tab mới. Jitsi (meet.jit.si, không cần tài khoản) cũng là link miễn phí nhưng nhúng vào trang thì chưa có nguồn chắc, không nên dựa vào.
- **Phòng nhỏ, tự xây, 0 đồng:** chỉ dùng STUN miễn phí (stun.cloudflare.com), không TURN: một số người (mạng điện thoại, mạng công ty) sẽ không nối được, tỷ lệ chưa đo. Thêm TURN của Cloudflare trong phần miễn phí 1.000 GB/tháng thì nối được gần hết; chưa xác nhận tài khoản có bị đòi gắn thẻ hay không, phải xem trong bảng điều khiển Cloudflare.
- **Không miễn phí:** phát video cho 500 người bằng Cloudflare Stream; máy trung chuyển (SFU) cho phòng có video hoặc đông hơn 10 người.

## Máy chủ riêng của user "Sebo 6132, RAM 32GB" (user nói 2026-11-06; có thể là CPU Xeon Gold 6132, 14 nhân, chưa xác nhận)
- CPU/RAM thừa sức làm máy chuyển tiếp âm thanh. Điều quyết định là mạng: có địa chỉ IP công khai cố định không, băng thông ĐI RA (upload) bao nhiêu Mbps và có giới hạn lượng dùng mỗi tháng không, máy đặt ở đâu (nhà hay nhà cung cấp), hệ điều hành gì, có tên miền + HTTPS chưa. CHƯA biết các điều này, phải hỏi user trước khi làm.
- Âm thanh WebRTC chạy bằng UDP, KHÔNG đi qua Cloudflare Tunnel (theo hiểu biết, chưa thử); máy phải mở cổng ra internet thẳng (ví dụ 3478 và dải 49152-65535 UDP cho TURN).
- Hai cách dùng: (1) cài coturn làm TURN thay cho TURN Cloudflare (dễ nhất, trang web vẫn ở Cloudflare Workers); (2) cài LiveKit mã nguồn mở làm máy trung chuyển cho phòng nhỏ có video hoặc giảng đường (cần Linux, tên miền, HTTPS, Worker cấp khóa vào phòng).
- Băng thông ước tính (giả định ~32 kbps mỗi luồng giọng): phòng 10 người đi hết qua TURN khoảng 3 Mbps mỗi chiều; 100 Mbps đủ cho khoảng 30 phòng. Giảng đường chỉ âm thanh 500 người khoảng 16 đến 32 Mbps. Giảng đường có video 500 người ở 1,5 Mbps cần khoảng 750 Mbps, nên giữ YouTube Live.
- Nhược điểm: một máy là một điểm hỏng duy nhất (mất điện, mất mạng, tự bảo trì, bảo mật cổng mở). Ở quy mô hiện tại Cloudflare TURN miễn phí đã đủ; Sebo chỉ cần khi Cloudflare đòi thẻ, vượt 1.000 GB mỗi tháng, hoặc khi cần máy trung chuyển cho video.

### Sebo: user đã trả lời (2026-11-06) và đề xuất đổi hướng cho giai đoạn B
- Biết: máy đặt ở chỗ thuê (colocation), Ubuntu, IP cố định, KHÔNG giới hạn lượng dùng mỗi tháng, đã có tên miền. Chưa biết: con số băng thông đi ra (user chỉ ghi "MBps", thiếu số; MB/s = 8 lần Mbps), tên miền cụ thể và DNS đặt ở đâu, thành phố đặt máy, cách vào máy (SSH/sudo), nhà cung cấp có tường lửa riêng chặn UDP không.
- **Đề xuất:** giai đoạn B dùng **LiveKit tự cài trên Sebo** thay cho "lưới WebRTC tự viết + TURN". Lý do: trình duyệt dùng bộ thư viện LiveKit có sẵn (phòng, tắt tiếng, người đang nói, nối lại) nên ít mã tôi phải viết và ít lỗi hơn; cùng một máy dùng được cho phòng nhỏ (có thể thêm video sau) và giảng đường chỉ âm thanh; không tốn phí theo phút. Giảng đường có video vẫn dùng YouTube Live (giai đoạn A). Trang web vẫn ở Cloudflare Workers; Worker cấp "vé vào phòng" (JWT) cho người dùng, khóa API LiveKit giữ bằng secret.
- **Tài liệu chính thức LiveKit (tìm ngày 2026-11-06):** cổng cần mở: 443 (HTTPS và TURN/TLS), 80 (xin chứng chỉ TLS), 7881/TCP, 3478/UDP, 50000-60000/UDP. Cần hai tên miền phụ (chính + TURN) cùng trỏ về IP của máy; Caddy tự lấy chứng chỉ. Đã thử trên Ubuntu. Nếu tên miền ở Cloudflare thì hai bản ghi PHẢI để "chỉ DNS" (đám mây xám), không qua proxy cam, vì UDP không đi qua proxy. Nhà cung cấp chỗ thuê có thể có tường lửa riêng cần mở cổng ở bảng quản lý của họ.
- **Sức chứa theo benchmark của LiveKit** (do hãng chạy, máy 16 nhân Google Cloud): phòng chỉ âm thanh 10 người nói + 3.000 người nghe dùng ~80% CPU. Phòng nhỏ 10 người nhẹ hơn nhiều. Sebo (14 nhân, 32 GB) dư sức; thứ có thể thành nút thắt là băng thông đi ra. Một báo cáo cộng đồng ghi 1.000 người nghe vào cùng lúc trên một máy có ~19% nối lỗi (chưa rõ nguyên nhân): giảng đường lớn phải thử tải thật trước.
- **Rủi ro:** một máy là một điểm hỏng duy nhất. Nếu Sebo hỏng chỉ mất giọng nói, tòa nhà (3D, chat, bài học) vẫn chạy; giữ sẵn "cánh cửa" mở link Meet làm phương án dự phòng. User tự đăng nhập SSH vào Sebo và dán lệnh tôi viết sẵn; KHÔNG gửi mật khẩu/khóa riêng vào cuộc trò chuyện.

### Sebo: thông tin thêm và gói hướng dẫn cài (2026-11-06)
- User nói (gõ giọng nói, tôi hiểu): băng thông 1 Gigabit, DNS ở Cloudflare, máy ở TP.HCM. Chưa biết: tên miền cụ thể, 1 Gbps là riêng hay dùng chung và có phải đường quốc tế không, UDP có bị chặn ở nhà cung cấp không, cách SSH/sudo, cổng 80/443 có đang bị phần mềm khác dùng không.
- Đã viết `F:\TRITHUC_DUONG\toa-nha-3d\may-giong-noi\HUONG-DAN-CAI-LIVEKIT.md` (9 bước, theo tài liệu chính thức LiveKit: Docker + Caddy, công cụ `livekit/generate`, `init_script.sh`, dịch vụ `livekit-docker` ở `/opt/livekit`). CHƯA thử trên máy thật. Công cụ tạo cấu hình hỏi bằng câu chữ mà tôi chưa thấy, nên chỗ đó trong hướng dẫn là ước chừng.
- 1 Gbps: chỉ âm thanh cho 500 người nghe chỉ cần khoảng 16 đến 32 Mbps, rất thoải mái. Video 500 người ở 1,5 Mbps cần khoảng 750 Mbps, sát giới hạn 1 Gbps, nên vẫn dùng YouTube Live cho giảng đường có video.
- Việc kế tiếp sau khi user cài xong: `/api/giong` cấp vé (JWT) trong `may-chu/src/worker.js`, `public/giong.js` dùng `livekit-client`, bảng phòng nhỏ trong `index.html`, test, thử 2 thiết bị khác mạng. Khóa LiveKit đặt bằng `wrangler secret put`, không dán vào chat.

## Việc user phải quyết hoặc cung cấp
1. Chốt làm giai đoạn A trước (khuyên) hay làm B trước.
2. Ai được tạo phòng nhỏ: chỉ giảng viên/quản trị (khuyên), hay ai cũng tạo được.
3. Mã giảng viên: hiện chưa có đăng nhập (hạng mục 06), nên "giảng viên" tạm là người biết một mã bí mật. Thật sự cần đăng nhập trước khi mở rộng.
4. Bật giọng nói giữa người lạ cần: nút tắt tiếng, báo cáo/chặn người (chưa có, hạng mục 06), và quy định ghi âm. Thầy cô phải đồng ý trước khi phát hoặc ghi bài giảng của họ.
5. Với B giai đoạn đầu: cần tài khoản Cloudflare đã có sẵn (đang dùng) và một khóa TURN (user tự tạo trong Cloudflare, chạy lệnh đặt secret; đừng dán khóa vào cuộc trò chuyện).

## Đã xong / Việc kế tiếp
- Đã xong: kế hoạch này.
- Kế tiếp: user chọn A hoặc B ở mục 1; cuộc trò chuyện sau đọc `00-DOC-TRUOC.md` rồi file này (và `01-may-chu-phong.md`, `04-giao-dien.md` khi làm).

## Cập nhật 2026-11-06 (tối): gọi giọng MỘT ĐỐI MỘT + kho video trên Xeon — ĐÃ VIẾT MÃ
User chọn: video đặt trên máy Xeon 128GB của họ; làm giọng nói một đối một trước (phòng nhỏ 5-10 người LiveKit hoãn). AI cố vấn: để sau.
- Máy chủ: `src/giao-thuc.js` (lamSachSig/lamSachDm), `src/phong.js` (chuyển tin `sig` và `dm` giữa 2 người cùng phòng, giới hạn 60 tin/10 giây, sig dài tới 6000 ký tự), `src/turn.js` + `/api/turn` (STUN Cloudflare + TURN coturn tài khoản tạm 1 giờ nếu có TURN_HOST/TURN_SECRET), `src/video.js` + `/api/video?f=` (link nginx secure_link ký MD5, sống 6 giờ, cần VIDEO_HOST/VIDEO_SECRET).
- Trình duyệt: `public/giong.js` (khung "Người trong phòng": 💬 nhắn riêng, 📞 gọi; Nhận/Từ chối, tắt mic, cúp máy), móc vào index.html (3 chỗ nhỏ + thẻ script cuối).
- Kiểm tra: `npm test` 42 đạt; `node test/rieng-e2e.mjs 8787` (WebSocket, 8 đạt); `node test/giong-e2e.mjs 8787` (2 Chrome thật + micro giả, cuộc gọi nối được, 8 đạt). Chữ ký video khớp công thức nginx.
- Hướng dẫn cài Xeon: `../may-xeon/HUONG-DAN-CAI-XEON.md` (coturn + nginx video, 9 bước, CHƯA thử trên máy thật).
- CHƯA làm: khung phát video trong tòa nhà (màn chiếu hội trường vẫn là hình tĩnh, hạng mục 08); danh sách/kho video để chọn; gọi người khác phòng; cảnh báo bản quyền trong giao diện; chưa deploy; chưa thử TURN, chưa thử điện thoại thật, chưa thử echo (nên đeo tai nghe).

**Cập nhật 2026-11-06 (tối, 2): "NÓI VỚI NGƯỜI ĐÃ CHỌN".** giong.js viết lại nhiều kết nối: tích chọn 1 đến 10 người trong "Người trong phòng" rồi bấm 🔊, chỉ những người đó nghe (họ bấm Nhận, nghe một chiều, không có mic). 📞 vẫn là gọi hai chiều. Mỗi người một đường WebRTC từ người nói (mesh) nên giới hạn 10 người; đông hơn cần SFU (LiveKit trên Xeon hoặc Cloudflare Realtime) hay YouTube Live cho giảng đường. Server: cờ `m:"bc"` trong offer, giới hạn 400 tin riêng/10 giây. `node test/giong-e2e.mjs 8787` (3 Chrome thật, 17 phép thử đạt, chạy 3 lần ổn định).

**Cập nhật 2026-11-11: BÁO CUỘC GỌI + CHẠM MẶT THÌ CHÀO (user duyệt bước 1 và 2) — CHƯA deploy.** Chỉ sửa `public/giong.js` (máy chủ không đổi).
- Cuộc gọi đến: khung to giữa màn hình (`#cuocgoi`, z-index 70, trên mọi hộp thoại) có Nhận/Từ chối; chuông "reng reng" tự tạo bằng Web Audio (không cần file; trình duyệt chỉ cho kêu sau khi người dùng đã chạm màn hình một lần); rung trên Android (iPhone không cho web rung); tiêu đề tab nhấp nháy "📞 X gọi bạn"; nhân vật quay mặt về phía người kia (khi gọi, khi chuông reo, khi nối xong, khi nhận lời chào). Dòng Nhận/Từ chối cũ trong "Người trong phòng" vẫn còn.
- Chạm mặt: một người ĐI LẠI GẦN (từ xa hơn 2,5 m vào trong 2,5 m) thì hiện bong bóng `#gannhau` "Bạn đang gặp X · 👋 Chào · 📞 Gọi · 💬 Nhắn · ✕". Không hiện lúc mới vào tầng đứng sát nhau, khi đang gọi, khi mở bài học/thang máy/hộp chào mừng. Đi xa quá 4 m thì ẩn (15 giây sau mới hiện lại với người đó); ✕ ẩn 2 phút; bấm nút thì ẩn 1 phút. "Chào" gửi tin riêng "👋 Xin chào!". Tin riêng nhận được hiện thông báo nổi 5 giây (`#gtoast`). Tắt cả tính năng bằng `?gan=0`.
- Kiểm: `node test/giong-e2e.mjs <cổng>` 27 phép thử đạt (thêm 9: khung gọi, tiêu đề, Nhận tắt khung, không bong bóng lúc vào tầng / khi xa, hiện khi đi lại gần, Chào đến nơi). `npm test` 69 đạt. Đã chụp khổ điện thoại 412x860: không đè cần điều khiển. Chưa thử trên điện thoại thật, chưa nghe tiếng chuông bằng tai.
- Việc kế tiếp (bước 3, chưa làm): thông báo khi đã tắt app (Web Push + cài như app; iPhone phải "Thêm vào Màn hình chính").
