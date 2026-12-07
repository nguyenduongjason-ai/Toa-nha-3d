# 12. Lớp tiếng Anh cho bé

**Là gì:** phòng học 3D riêng (cô giáo áo dài "cô Hoa" + bảng xanh) để hai con của user học tiếng Anh: bé 6 tuổi (lớp 1) và bé 3 tuổi. Vào từ nút "🧒 Lớp tiếng Anh cho bé" trong tòa nhà, hoặc mở thẳng `/tieng-anh.html`. Làm ngày 2026-11-08.

**File:**
- `may-chu/public/tieng-anh.html` (giao diện), `tieng-anh.js` (luồng học, tài khoản, Hỏi cô), `tieng-anh-3d.js` (phòng học 3D, dùng avatar.js mẫu số 7).
- `may-chu/public/tieng-anh/bai.json`: TOÀN BỘ nội dung (138 từ có hình, 12 bài, 50 mẫu câu, 26 chữ cái, lời cô giáo). Sửa chữ ở đây.
- `may-chu/public/tieng-anh/am/` + `am.json`: 401 file giọng đọc (tiếng Anh giọng Jenny, tiếng Việt HoaiMy, edge-tts). Sửa bai.json xong chạy `TaoGiongTiengAnh.bat`.
- `may-chu/src/lop-tieng-anh.js`: máy chủ, Durable Object `LopTiengAnh` (binding BE, migration v3), đường `/api/be`.

**Tài khoản:** bố mẹ tạo "tài khoản gia đình" (tên đăng nhập + mật khẩu, băm PBKDF2), trong đó mỗi bé một hồ sơ (tên gọi ở nhà, tuổi, hình con vật, phút học tối đa mỗi ngày). Máy đã đăng nhập thì bé chỉ cần chạm vào hình của mình. Sai mật khẩu 8 lần khóa 15 phút. Tiến độ gộp kiểu "lấy số lớn hơn" nên học trên 2 máy không mất. Có chế độ "Học thử" chỉ lưu trong máy.

**Theo tuổi:** bé ≤4 tuổi: 8 bài, mỗi lượt 6 từ, chọn 3 hình, chỉ nghe/chạm/nói (nói gì cũng được khen), giọng hướng dẫn tiếng Việt. Bé ≥5 tuổi: 12 bài (thêm đồ dùng học tập, trời và cây, hành động, bảng chữ cái), mỗi lượt 8 từ còn yếu, 4 hình, thêm "Đọc và chọn" và "Mẫu câu".

**Mỗi bài:** Học từ (thẻ to, cô đọc 2 lần + nghĩa) → Nghe và chạm → (Đọc và chọn) → Nói theo (micro, Chrome nhận giọng en-US) → (Mẫu câu: nghe chọn hình + nói theo). Xong bài: 1-3 sao + 1 hình dán (30 hình). "Hỏi cô giáo": nói/gõ tiếng Việt → cô nói từ tiếng Anh (tra trong 138 từ, không phải AI). Hết số phút trong ngày → màn "nghỉ mắt"; bố mẹ mở thêm 10 phút qua cổng phép nhân. Góc bố mẹ: sao, từ đã gặp/đã thuộc, bài xong, phút hôm nay / 7 ngày, sửa thông tin bé.

**Cô chào riêng từng bé (thêm 2026-11-08 theo yêu cầu user):** trong hồ sơ bé có mục "Thông tin để cô chào bé" (không bắt buộc): tên cô gọi bằng tiếng Anh (nút "🔊 Nghe cô gọi"), sinh nhật ngày/tháng (không lưu năm), con vật / màu / món bé thích. Khi bé vào lớp: "Hello, [tên]!" + chào theo buổi; đúng ngày sinh nhật thì bánh kem + pháo hoa + chúc mừng; còn ≤7 ngày thì "sắp sinh nhật"; buổi đầu tiên / lâu không gặp (≥3 ngày) / học liền ≥2 ngày đều có câu riêng; mỗi ngày nhắc một thứ bé thích. Mã: `chaoBe()` trong tieng-anh.js. Tên bé: nếu có trong `public/tieng-anh/ten-be.txt` (rồi chạy TaoGiongTiengAnh.bat) thì cô đọc bằng đúng giọng Jenny; không thì dùng giọng tiếng Anh sẵn có của máy (khác giọng cô, có máy không có).

**Cô gọi tên bé trong mọi câu (thêm 2026-11-08):** `bai.json` mục `coTen` có 28 mẫu câu chứa `{ten}` (lời dặn mỗi phần, khen đúng, "Good try", "Your turn", sai thì động viên, khen cuối bài theo số sao `xong-1/2/3`, nghỉ mắt, tạm biệt, sinh nhật...). Câu tiếng Anh dùng "tên cô gọi", câu tiếng Việt dùng tên gọi ở nhà (bỏ chữ "Bé"). Mỗi tên ghi trong `public/tieng-anh/ten-be.txt` được thu 29 đoạn giọng (`coten:<khóa>:<tên>`), cả câu một hơi nên nghe tự nhiên. Tên CHƯA thu: cô nói câu thường, câu tiếng Anh được gọi tên ngay sau bằng giọng sẵn có của máy; câu tiếng Việt không có tên (máy user không có giọng Việt). Mã: hàm `coTen()` trong tieng-anh.js. ten-be.txt hiện CHƯA có tên thật (chờ user cho tên hai bé).

**Tên lấy thẳng từ hồ sơ bé (user yêu cầu 2026-11-08, không phải ghi tay):** khi bé được chọn, trang xin máy chủ 29 câu có tên (`/api/be` việc `giong`, khóa = mẫu trong `coTen` hoặc `ten`). Worker tự gắn mẫu câu từ bai.json của chính nó (không tin trình duyệt), Durable Object lấy tên trong hồ sơ bé, gọi **Azure AI Speech** (`src/giong-azure.js`, cùng giọng Jenny/HoaiMy), lưu bản thu theo nội dung câu (đổi tên thì tự thu lại), tối đa 150 câu mới/ngày/gia đình, 400 câu lưu. Nút "🔊 Nghe cô gọi" trong form bố mẹ dùng việc `giong-thu`. CHƯA có khóa: máy chủ trả 501, trang dùng dự phòng (câu thường + gọi tên bằng giọng máy). User cần tạo Azure Speech gói Free F0 (Southeast Asia) rồi chạy `DatKhoaGiong.bat` + `DuaLenWeb.bat`. KHÔNG đưa edge-tts lên máy chủ: nó lách mã chống truy cập (Sec-MS-GEC) của Microsoft; edge-tts chỉ dùng trên máy để thu sẵn mp3. Kiểm: `npm test` (51), e2e thường + `GIA_AZURE=1` (giả lập Azure). Chưa gọi Azure thật lần nào.

**Giọng của máy (user chọn 2026-11-08: KHÔNG dùng Azure):** câu có tên bé do máy của bé tự đọc trọn câu bằng giọng có sẵn (`giongMay()` trong tieng-anh.js): ưu tiên Jenny/HoaiMy (Edge trên Windows có bản "Natural" = đúng giọng cô), rồi giọng tự nhiên khác (Google, Siri, Linh...), rồi giọng bất kỳ. Câu tiếng Việt: có giọng Việt nào thì đọc; câu tiếng Anh: chỉ khi giọng tự nhiên, không thì mp3 của cô + gọi tên sau. Thứ tự ưu tiên trong `coTen()`: mp3 thu sẵn (ten-be.txt) → máy chủ (Azure, đang tắt vì không có khóa, trả 501) → giọng máy → dự phòng. Đo thật trên máy user: Chrome có "Google US English" nhưng KHÔNG có giọng tiếng Việt (nên câu tiếng Việt chưa có tên khi dùng Chrome); Edge mới có HoaiMy. Khuyên bé dùng Edge trên máy tính; điện thoại Android/iPhone thường có giọng Việt. Phần Azure để nguyên trong mã, không bật thì không chạy. Phép thử: `MAY=1` giả lập Edge.

**Kiểm tra:** `npm test` (50 đạt, có test/lop-tieng-anh.test.js). Đầu cuối: `npx wrangler dev --local --port 8799 --persist-to <thư mục riêng>` rồi `node test/tieng-anh-e2e.mjs [ảnh.png]` (thêm `DT=1` để thử khổ điện thoại). Đạt cả 2 khổ ngày 2026-11-08. Phần câu có tên chỉ được kiểm khi ten-be.txt có "Na" và "Bin" (đã thử đạt rồi gỡ ra); thiếu thì phép thử tự bỏ qua phần đó. Lưu ý: cổng 8787 có máy chủ thử cũ của phiên khác dùng chung `.wrangler/state` → phải dùng `--persist-to` riêng, không thì lỗi SQLITE_BUSY.

**Chưa kiểm / còn lại:**
- CHƯA deploy (user chạy `DuaLenWeb.bat`; bản trên máy còn nhiều thay đổi khác chưa đưa lên).
- Chưa nghe giọng bằng tai, chưa thử micro thật với giọng trẻ em (nhận giọng của Chrome với trẻ 3 tuổi thường kém, nên bé nhỏ luôn được khen).
- Nội dung là bản tự soạn theo chủ đề lớp 1, không theo sách giáo khoa cụ thể; nên đối chiếu với sách bé đang học ở trường (Global Success / i-Learn Smart Start...) và thêm bài theo đúng sách.
- Bản quyền giọng edge-tts: dùng công khai lâu dài nên chuyển Azure Speech hoặc thu giọng giáo viên thật.
- Dữ liệu trẻ em: chỉ lưu tên gọi + tuổi; hỏi luật sư nếu mở cho gia đình khác.
- Ý tưởng sau: cố vấn AI thật (cùng /api/hoi khi có khóa), bài hát, trò chơi kéo thả, xu thưởng cho bé.

## 2026-11-09: làm to giọng cô
- Vấn đề: giọng cô (mp3 edge-tts) nhỏ hơn hẳn câu có tên bé (trình duyệt tự đọc). Đo: lời nói chỉ khoảng -19..-21 dB, đỉnh -6 dB.
- Đã làm: `tools/lam-to-giong.py` nén nhẹ + kéo đỉnh lên -1 dB cho cả 401 mp3 -> lời nói khoảng -13,5 dB (to thêm 6-7 dB, không rè). Ghi file đã làm vào `public/tieng-anh/am/.da-lam-to` để không làm to 2 lần.
- `tao-giong-tieng-anh.py` tự gọi công cụ này ở cuối (TaoGiongTiengAnh.bat). Trang thêm `?to=2` vào đường dẫn mp3 để trình duyệt không dùng bản nhỏ cũ; test e2e đã sửa theo, ĐẠT.
- Chưa nghe bằng tai. Muốn to hơn nữa: tăng ratio trong NEN của lam-to-giong.py, làm lại từ bản gốc.

## 2026-11-10: theo sách lớp 1, nhớ bài, Góc TV, ĐÃ LÊN WEB
- **16 bài theo sách Tiếng Anh 1 Global Success** (NXB Giáo dục VN) trong `bai.json` (`"sach": "gs1"`, id `gs1-u1`..`gs1-u16`, `am` = chữ cái của bài, `hat` = chủ đề bài hát). Tên bài và từ vựng lấy từ VietJack + Mytour (trang phụ, không phải sách gốc); mẫu câu là bản tự soạn bằng đúng từ của bài, CHƯA đối chiếu từng trang sách. Thêm 29 từ, 32 mẫu câu, 4 lời cô (am-bai, hoc-tiep, xem-tv, het-sach); đủ 527 đoạn giọng.
- Bài sách có thêm bước **"Âm X"** đầu bài (chữ to + từ có chữ đó, tô đỏ chữ).
- **Nhớ bé đã học gì:** tiến độ thêm `gan` (bài -> giây lần học gần nhất), máy chủ gộp lấy số lớn hơn (`gopTienDo`). Màn chọn bài có nút to **"▶ Học tiếp: ..."** + "Lần trước con học: ..."; bài tiếp = bài đầu tiên chưa có sao trong lộ trình (bé ≥5 tuổi: 16 bài sách rồi 12 chủ đề; bé ≤4: 8 chủ đề); học hết thì "Ôn lại" bài ít sao nhất. Xong bài có nút "▶ Bài tiếp".
- **Góc TV:** `public/tieng-anh/bai-hat.json`, 33 bài hát YouTube (Super Simple Songs, Noodle & Pals, Alphablocks) chia 12 chủ đề trùng id bài học; kiểm tra cho nhúng bằng yt-dlp. Phát bằng khung youtube-nocookie nổi trên trang (không vẽ lên vật thể 3D). Thời gian xem TV tính vào phút học trong ngày. Xong bài có nút "📺 Hát bài về chủ đề này".
- Kiểm: `npm test` 53 đạt; e2e (máy tính + `DT=1`) đạt, có thêm phần Unit 1, Học tiếp Unit 2, Góc TV, máy chủ nhớ `gan`.
- **Đã deploy 2026-11-10** (`wrangler deploy`, bản f49cae0c), smoke trên web đạt. Chưa thử micro với giọng trẻ thật.

### Danh sách bài sách Global Success lớp 2-6 (để soạn tiếp khi bé lên lớp; nguồn VietJack, chưa đối chiếu sách gốc)
- **Lớp 2 (16):** At my birthday party; In the backyard; At the seaside; In the countryside; In the classroom; On the farm; In the kitchen; In the village; In the grocery store; At the zoo; In the playground; At the cafe; In the maths class; At home; In the clothes shop; At the campsite.
- **Lớp 3 (20):** Hello; Our names; Our friends; Our bodies; My hobbies; Our school; Classroom instructions; My school things; Colours; Break time activities; My family; Jobs; My house; My bedroom; At the dining table; My pets; Our toys; Playing and doing; Outdoor activities; At the zoo.
- **Lớp 4 (20):** My friends; Time and daily routines; My week; My birthday party; Things we can do; Our school facilities; Our timetable; My favourite subjects; Our sports day; Our summer holidays; My home; Jobs; Appearance; Daily activities; My family's weekends; Weather; In the city; At the shopping centre; The animal world; At summer camp.
- **Lớp 5 (20):** All about me; Our homes; My foreign friends; Our free-time activities; My future job; Our school rooms; Our favourite school activities; In our classroom; Our outdoor activities; Our school trip; Family time; Our Tet Holiday; Our special days; Staying healthy; Our health; Seasons and the weather; Stories for children; Means of transport; Places of interest; Our summer holiday.
- **Lớp 6 (12):** My new school; My house; My friends; My neighbourhood; Natural wonders of the world (có nơi ghi "of Viet Nam"); Our Tet holiday; Television; Sports and games; Cities of the world; Our houses in the future; Our greener world; Robots.

## 2026-11-10 (chiều): cô vỗ tay, cân bằng âm lượng, bố cục điện thoại của tòa nhà
- **Cô vỗ tay thay vì nhún nhảy** mỗi lần `Lop3D.vui()` (trả lời đúng, chào, xong bài): hai tay đưa lên ngang ngực, chụm 4 lần, mỗi lần một tiếng "bốp" tạo bằng Web Audio (không cần file, âm lượng 0.32, thấp hơn giọng cô). Mã: `tayVoTay()` trong tieng-anh-3d.js. iPhone chỉ phát tiếng sau lần chạm đầu tiên (luật của Safari).
- **Cân bằng độ to:** đo thật thấy 527 mp3 chênh nhau tới 8.7 dB (từ đơn nhỏ, câu tiếng Việt to). `tools/can-bang-giong.py` bỏ khoảng lặng khi đo rồi đưa phần lời về -15 dB: còn chênh 0.8 dB. Tự chạy sau `lam-to-giong.py` trong TaoGiongTiengAnh.bat; ghi file đã làm ở `am/.da-can-bang`. Trang dùng `?to=3`. Bản trước khi cân bằng: chỉ còn trong thư mục tạm của phiên 2026-11-10 (không giữ lâu).
- **Trang tòa nhà (index.html) trên điện thoại (≤640px):** 3 nút Amway / Đô thị / Tiếng Anh thành một hàng ngang dưới tên tầng; khung chat thu thành nút 💬 (chấm đỏ đếm tin mới); bảng hồ sơ (tên, nhân vật, màu, xu) thu thành nút "👤 tên"; "🛗 Thang máy" nút nhỏ; ô chữ 16px (iPhone không tự phóng to). Máy tính giữ nguyên.
- Kiểm: npm test 53 đạt, e2e lớp tiếng Anh đạt, chụp khổ iPhone 390x844 và máy tính. **CHƯA deploy** các thay đổi này (lệnh deploy cần user đồng ý / chạy DuaLenWeb.bat).

## 2026-11-10 (tối): hộp quà hình dán, nối tên bé liền mạch
- **Phần thưởng xong bài:** hộp quà 🎁 rung rinh ("Con có một món quà! Chạm vào hộp quà để mở nhé.") -> bé chạm -> hình dán bật ra + pháo hoa, hiện tên tiếng Anh + nghĩa, cô nói "Your new sticker is... giraffe, giraffe" rồi câu khen có tên (`co:xong-bai`). 30 hình dán có tên trong `bai.json` mục `dan` (thứ tự trùng mảng DAN trong tieng-anh.js) và thêm 28 từ mới vào `tu` (unicorn, whale... có giọng, Hỏi cô tra được). Sổ hình dán ghi tên, chạm để nghe; tiêu đề bé hiện "📒 số hình dán". Hình dán vẫn được lưu ngay khi xong bài dù bé chưa mở quà.
- **Nối câu cô + tên bé:** đo thấy mỗi mp3 edge-tts có ~0.27 s lặng đầu và ~0.97 s lặng cuối -> chờ hơn 1 giây trước khi máy đọc tên. `tools/cat-lang-giong.py` cắt còn 0.04 s / 0.08 s (tự chạy trong TaoGiongTiengAnh.bat, ghi `am/.da-cat-lang`). Dấu nghỉ "-" trong trang tăng 350 -> 550 ms (giờ là nhịp nghỉ thật duy nhất). Giọng máy (speechSynthesis) được "mở khóa" ở lần chạm đầu (iPhone), tốc độ 0.95.
- Các công cụ âm thanh chạy theo thứ tự: lam-to-giong -> can-bang-giong -> cat-lang-giong (cả 583 file đã qua đủ 3 bước). Khi chạy tay ngoài .bat cần `PYTHONUTF8=1` (không thì lỗi in chữ Việt).
- Kiểm: npm test 53, e2e máy tính + điện thoại ĐẠT (có phần mở quà). CHƯA deploy.

## Góc truyện (2026-11-15, CHƯA deploy)
Nút "📚 Góc truyện" cạnh Góc TV: 36 truyện tranh song ngữ Anh–Việt cấp 1–2 từ Global Digital Library (chỉ truyện CC BY / CC BY-SA ở cả hai bản). Đọc từng trang: hình to, chữ Anh + chữ Việt (nút Ẩn/Hiện tiếng Việt), "🔊 Cô đọc" dùng giọng có sẵn của máy (khóa `txen:`/`txvi:` trong chuCuaKhoa), trang bìa + trang cuối ghi tác giả/giấy phép, "Đọc xong" lưu localStorage `truyen_da_doc`. Dữ liệu `public/tieng-anh/truyen/` (truyen.json + 15 MB webp), tải lại bằng `python -I tools/tai-truyen-gdl.py [số]`. Kiểm bằng `test/nguon-mo-e2e.mjs`. Chưa thử với bé, chưa nghe giọng; máy không có giọng Việt thì chỉ đọc phần tiếng Anh.
