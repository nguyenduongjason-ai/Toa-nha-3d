# 05. Nội dung bài học

**Là gì:** các bài học xem được ở tầng chủ đề (bấm "Đọc bài học" khi lại gần cố vấn), hoàn thành được +30 điểm.

**File:** `may-chu/public/bai-hoc.js`, biến `BAI_HOC` khóa theo SỐ TẦNG. Mỗi bài: `tieu_de`, `nguon`, `doan[]` (đoạn văn), `bai_tap`.
Hiện có 3 bài mẫu, soạn lại từ wiki, ghi rõ "bản nháp chờ giảng viên duyệt":
- Tầng 3 Sức khỏe: Bảy nguyên tắc ăn uống lành mạnh (wiki: `F:\TRITHUC_DUONG\wiki\concepts\Bảy nguyên tắc ăn uống lành mạnh.md`).
- Tầng 6 Tài chính: Ba mức dùng tiền.
- Tầng 7 Nội tâm: Làm chủ nội tâm.
Chưa có bài cho tầng 4 (Sắc đẹp), 5 (Quan hệ), và các tầng còn lại.

**Cách thêm bài (rẻ nhất):** tra đúng trang khái niệm trong `F:\TRITHUC_DUONG\wiki\concepts\` (đọc trang đó, không đọc `raw/`), viết 4 đoạn ngắn + 1 bài tập nhỏ, thêm khóa tầng mới vào `BAI_HOC`. Có thể giao cho Qwen cục bộ viết nháp rồi tôi chỉ rà.

**Quy ước:**
- Sức khỏe: luôn ghi nguồn và "thông tin giáo dục, không thay thế bác sĩ". Tóm tắt từ kênh bác sĩ Trần Văn Phúc là tóm tắt máy chưa kiểm chứng: chưa dùng làm bài chính thức.
- Mọi bài là NHÁP cho tới khi giảng viên thật duyệt. Cần thỏa thuận quyền sử dụng bài giảng và bản ghi cũ của các thầy cô.

**Việc kế tiếp:** user cung cấp danh sách buổi giảng/bài của các thầy cô để soạn bài cho các tầng còn thiếu; chuyển sang một file dữ liệu mỗi tầng khi có nhiều bài; thêm bài kiểm tra và chứng nhận (hạng mục 06/07).

## Phòng sức khỏe tương tác (2026-11-11, CHƯA deploy)
Trang riêng `may-chu/public/suc-khoe.html` + `suc-khoe.js` (nút "🌿 Phòng sức khỏe" trong cityNav của index.html). 10 hoạt động dựng từ wiki Mentor DD K03: tự chấm ba mặt (radar), uống nước đúng cách (4 mốc vàng + đếm ml), tập thở (vòng dẫn nhịp + 5 dấu hiệu), đĩa ăn năm màu + âm dương, tháp dinh dưỡng, ngũ hành ngũ tạng, ba hàng rào miễn dịch, vượt ngưỡng vs quá sức + lịch 21 ngày, học nhanh, 24 câu đố (rút 10). Tiến độ lưu localStorage (`suckhoe_v1`), không gửi máy chủ. KHÔNG dùng phần tóm tắt máy của kênh bác sĩ Phúc (chưa kiểm chứng), trừ nhịp thở 4-7-8 ghi rõ "tham khảo". Nhãn nháp + cảnh báo không thay bác sĩ + khung "khi nào cần đi khám ngay".
Kiểm: `python -m http.server 8911` trong public/ rồi `node test/suc-khoe-e2e.mjs [thư mục ảnh]` (DT=1 khổ điện thoại): 39 phép thử đạt cả hai khổ.
Còn: giảng viên duyệt nội dung; chưa nghe/xem trên điện thoại thật; chưa nối tiến độ với điểm/xu; có thể cho cố vấn tầng 3 mở trang này.

**2026-11-14 (nhúng lớp học vào tòa nhà, `public/lop-nhung.js`):** user chọn nhúng 3 phần. Khung phủ cả màn hình mở trang học (iframe, `?nhung=1`), người học vẫn đứng trong cảnh 3D, bấm "✕ Đóng, về tòa nhà" là về đúng chỗ; link "← Tòa nhà" của trang con tự ẩn.
- Tầng 7 Tòa nhà tri thức: nút "🕯 Bắt đầu học · Nội tâm" mở `noi-tam.html` (phòng tĩnh tâm tương tác). Nút video cũ của hoc-video.js ẩn ở tầng nào có trong `LopNhung.TANG` (video vẫn còn, bỏ tầng 7 khỏi TANG là hiện lại).
- Tiếng Anh người lớn: trang mới `tieng-anh-nguoi-lon.html` + `tieng-anh-nguoi-lon/bai.json` (dựng từ noi-dung-nhap/tieng-anh-nguoi-lon/*.md bằng `python tools/xay-tieng-anh-nguoi-lon.py`; sửa .md rồi chạy lại). Câu "…" tiếng Anh thành nút bấm nghe (giọng có sẵn của máy, Chậm/Thường), 4 đoạn → bài tập viết (lưu trên máy) → Xong bài; tiến độ localStorage `tanl_tien_do`. Nút "🗣 Tiếng Anh người lớn" ở cột nút bên trái tòa nhà. Vẫn ghi BẢN NHÁP.
- Tòa Amway tầng 3 (khu đô thị): nút "🎓 Vào lớp học" → bảng chọn: Khóa tầng 3 (học tại màn hình), Tiếng Anh người lớn, Nội tâm, Phòng sức khỏe.
- Kiểm tra: `node test/lop-nhung-e2e.mjs [cổng]` 20/20 đạt. `khu-do-thi-e2e` có 1 lỗi "bấm mặt đất thì đặt điểm đến" ĐÃ CÓ TỪ TRƯỚC (bỏ phần mới ra vẫn lỗi). CHƯA deploy, chưa thử điện thoại thật, chưa nghe giọng đọc bằng tai.

**2026-11-15 (tài liệu mở cho Tiếng Anh người lớn, CHƯA deploy):** mỗi bài thêm 2 bước giữa "4 đoạn" và "Bài tập": **Từ vựng** (12 từ/bài, nghĩa + câu ví dụ do cô soạn, mục `## Từ vựng cốt lõi` trong .md; thứ hạng tra NGSL 1.2, CC BY-SA) và **Nghe Anna** (mp3 + lời thoại VOA Let's Learn English cấp 1, phạm vi công cộng, `public/tieng-anh-nguoi-lon/voa/`, 16 MB). Tải lại VOA: `python -I tools/tai-voa.py`; sửa từ: sửa .md (hoặc `tools/them-tu-vung-ngsl.py`) rồi `python -I tools/xay-tieng-anh-nguoi-lon.py`. Nguồn/giấy phép: `tu-lieu/nguon-mo/NGUON-MO.md`. Kiểm: `python -m http.server 8911` trong public/ rồi `node test/nguon-mo-e2e.mjs` (22/22 đạt, cả DT=1). Chưa nghe bằng tai, chưa thử điện thoại thật; 4 từ ngoài NGSL (meeting, hungry, delicious, refund) hiện "từ thêm".

**2026-12-10 (câu hỏi luyện tập kiểu Duolingo, giai đoạn 1, CHƯA có giao diện, CHƯA commit):** `xay-tieng-anh-nguoi-lon.py` sinh thêm `bai_nho` (4 bài nhỏ/bài, 10-15 câu hỏi, 8 kiểu) và `tu_trong_bai` vào bai.json; nghĩa từ trong bài ở `noi-dung-nhap/tieng-anh-nguoi-lon/tu-trong-bai.tsv` (công cụ chỉ đọc khi tệp đã có). Bản xem trước để soát: `plans/261210-0609-tieng-anh-kieu-duolingo/xem-truoc-cau-hoi.md`. Test: `test/tieng-anh-nguoi-lon-cau-hoi.test.js`. Kế hoạch đầy đủ: `plans/261210-0609-tieng-anh-kieu-duolingo/plan.md`.

**2026-12-10 (màn luyện tập kiểu Duolingo, giai đoạn 2, CHƯA deploy):** `public/luyen-tap.js` (dùng chung) + nút "✍ Luyện tập phần i" ở mỗi đoạn của tieng-anh-nguoi-lon.html; tiến độ `td.luyen["bài-phần"]` trong `tanl_tien_do`; mở thẳng `?bai=1&luyen=1`. Kiểm: `npm test` (test/luyen-tap.test.js), `python -m http.server 8911` trong public/ rồi `node test/luyen-tap-e2e.mjs [ảnh]` (thêm DT=1).

## Lớp phát âm (2026-11-15, CHƯA deploy)
Trang `public/phat-am.html` (nút "🔤 Lớp phát âm" ở cột trái tòa nhà + mục trong bảng chọn lớp tầng 3 Amway, qua `LopNhung.LOP.phatAm`). Hai lớp, giọng Anh–Mỹ: **Phát âm cơ bản** 12 bài (âm chữ cái, âm cuối, -s, -ed, cặp dễ lẫn, cụm phụ âm, trọng âm) và **IPA giọng Mỹ** 12 bài (46 âm: 12 nguyên âm đơn, 5 đôi, 5 có r, 24 phụ âm). Mỗi bài có bài nghe chọn đúng (8 câu), tiến độ localStorage `phatam_tien_do`.
Nội dung chữ: `noi-dung-nhap/phat-am/noi_dung.py` (NGHIA, AM, IPA_BAI, CO_BAN_BAI, IPA_SUA). Dựng: `python -I tools/xay-phat-am.py` → `public/phat-am/du-lieu.json` + 250 mp3 (4 MB). Giọng thật 216/217 từ (Wiktionary En-us 203, Lingua Libre 13; "watches" máy đọc), 34/46 âm có âm mẫu IPA (âm đôi/âm có r nghe qua từ). Ghi công từng tệp hiện cuối trang (bắt buộc vì CC BY-SA). Kiểm: `node test/phat-am-e2e.mjs` 15/15 (cả DT=1). Chưa nghe bằng tai; lời giảng là nháp; 13 từ Lingua Libre có thể không phải giọng Mỹ.

**2026-11-15 (Phòng họp nhúng vào tòa nhà, ĐÃ deploy, version c628b13c):** `LOP.phongHop` trong lop-nhung.js mở https://toanha3d.duckdns.org/hop/ trong khung (allow camera/mic/display-capture) + nút "📹 Phòng họp" ở #cityNav của index.html. Chưa thử bấm thật trong trình duyệt/điện thoại; trang họp vẫn cần mã vào phòng; chưa có ở khu-do-thi.html.

## Lớp sức khỏe (2026-11-20, CHƯA deploy): LỚP CHÍNH = thầy Vũ
User chốt: nội dung sức khỏe của thầy Vũ (Mentor dinh dưỡng K03) là chính. Trang `public/hoc-suc-khoe.html`, hai khóa chọn bằng `?khoa=`:
- **Mặc định = các buổi thầy Vũ** (`hoc-suc-khoe/vu.json`, 533 KB; **70 chương: Buổi 1–72 trừ 27 và 29**, hoàn tất 2026-11-20), dựng bằng `python -X utf8 -I tools/xay-hoc-suc-khoe-vu.py` từ `sach/mentor-dd-k03/Buoi-NN.md`; chia 8 phần (PHAN trong công cụ). Buổi 27, 29 không có video. Mỗi buổi: các ý chính → "Thận trọng" (Ghi chú nguồn) → gợi ý thực hành (có ô ghi chú) → tóm tắt một trang; 529 bước. **Chương 26–37 viết từ phần đầu + ~5 500–7 000 ký tự cuối bản chép lời (phần giữa chưa đọc), ghi rõ trong ô Nguồn.** Buổi 4, 5, 22 nguồn thiếu (đã ghi trong ô Nguồn).
- `?khoa=tong-hop` = lớp BỔ SUNG 12 bài đối chiếu nhiều nguồn (Phúc, Thắng, Đông y), `tong-hop.json`, dựng bằng `tools/xay-hoc-suc-khoe.py` từ giáo trình tích hợp.
Sửa chương/giáo trình (.md) rồi chạy lại công cụ; KHÔNG sửa .json bằng tay. Nút "🚑 Khi nào đi khám" (Phụ lục D) có ở cả hai. Tiến độ + ghi chú chỉ ở localStorage (`hsk_tien_do` Vũ, `hsk_tien_do_th` tổng hợp); ghi sổ chung lớp `suc-khoe`, bài `buoi-N` / `doichieu-N`.
Nối: tầng 3 nút "🥗 Học sức khỏe" → [Thầy Vũ 25 buổi, Phòng sức khỏe, Bổ sung 12 bài]; bảng lớp Tòa Amway tầng 3 có cả ba; "Học tiếp" của `suc-khoe` mở lớp thầy Vũ.
Kiểm: `python -m http.server 8911` trong public/ rồi `node test/hoc-suc-khoe-e2e.mjs [ảnh]` (86 phép thử Vũ, cả hai khổ; `KHOA=tong-hop` 28, thêm `DT=1` khổ điện thoại): đạt hết. `test/lop-nhung-e2e.mjs` đã sửa số lớp bảng Amway thành 9 nhưng CHƯA chạy được (wrangler dev "spawn UNKNOWN").
Còn: giảng viên duyệt; chương là lời học viên Trần Thị Hạnh nhắc lại, không phải lời thầy trực tiếp; nhiều tuyên bố y khoa chỉ là lời lớp (đã đóng khung "Thận trọng"); Buổi 26–72 viết từ phần đầu + 5,5–8,5k ký tự cuối bản chép lời (chỉ Buổi 47 gan đọc gần hết) nên mỏng hơn Buổi 1–25; Buổi 69 (mắt) gần như không có nội dung (phụ đề cụt), Buổi 70 dựng lại từ phần ôn Buổi 71. Sách tổng (SACH-day-du.md, doc-sach.html, mục lục) đã dựng lại tới Buổi 72 bằng `sach/mentor-dd-k03/dung-sach.py`; chưa thử điện thoại thật.

## Lớp "AI cho người đi làm và chủ doanh nghiệp" (2026-11-20, CHƯA deploy)
Trang `public/hoc-ai.html` (khuôn sao từ hoc-suc-khoe.html, màu xanh) + dữ liệu `public/hoc-ai/lop.json` (8 bài, 4 phần: Nền tảng, Dựng trợ lý riêng, Nối với công việc thật, An toàn và thí điểm). Nguồn: wiki `analyses/Giáo án đào tạo AI doanh nghiệp - 8 bài từ kênh Dũng Lại Lập Trình.md`. Sửa nội dung ở `tools/xay-hoc-ai.py` rồi `python -X utf8 -I tools/xay-hoc-ai.py` (KHÔNG sửa .json bằng tay).
Mỗi bài: mục tiêu → ý chính → Thận trọng → việc làm thử (có ô ghi chú) → câu hỏi ôn → thông điệp. Nút "🔒 Năm quy tắc dùng AI an toàn" thay cho nút đi khám. Ví dụ ghi "gợi ý cho doanh nghiệp" là suy luận, chưa có nguồn làm đúng vậy; con số tiết kiệm thời gian là lời tác giả, không dùng cam kết.
Nối: tầng 6 nút "🤖 Học AI cho công việc" (`LopNhung.LOP.hocAI` + `TANG[6]` trong lop-nhung.js) + mục "Công việc và AI" trong `public/lop.json` (trang hoc.html). Sổ ghi chung dùng lớp `khac` (chưa thêm mã `ai` vào src/su-kien.js nên "Học tiếp" chưa nhớ lớp này).
Kiểm: `python -m http.server 8913` trong public/ rồi `PORT=8913 node test/hoc-ai-e2e.mjs [ảnh]` → 24/24 đạt (duyệt 64 bước, ghi chú, tiến độ, nhúng). CHƯA chạy `lop-nhung-e2e` (wrangler dev lỗi), chưa thử điện thoại thật, chưa deploy.
Còn: giảng viên duyệt; thiếu pháp lý dữ liệu cá nhân VN và số liệu ROI thật (nguồn không có); tên công cụ/giá/menu đổi nhanh nên rà lại mỗi quý; chưa gắn tầng 6 ↔ tầng Tài chính nên tầng 6 giờ có cả bài tài chính nháp lẫn lớp AI.
