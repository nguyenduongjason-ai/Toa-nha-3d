# Kế hoạch: phần tiếng Anh học theo kiểu Duolingo

- Ngày lập: 2026-12-10 (Asia/Saigon)
- Trạng thái: BẢN NHÁP. Chủ dự án đã chốt 2026-12-10: làm trang người lớn trước; KHÔNG thưởng xu khi học tiếng Anh; CÓ bảng xếp hạng tuần, hiện tên; bộ câu hỏi do AI soát chéo trước; nâng vốn từ từ 241 lên khoảng 2.000 (mức B1) theo 3 bước ở mục 3.
- Phạm vi: trang Tiếng Anh người lớn (`tieng-anh-nguoi-lon.html`) là chính; lớp cho bé (`tieng-anh.html`) chỉ nhận những phần hợp với trẻ.

## 1. Hiện trạng (đọc từ mã và hang-muc ngày 2026-12-10)

| Trang | Đang có | Còn thiếu so với Duolingo |
|---|---|---|
| Tiếng Anh người lớn | 24 bài (A1 lên B1), mỗi bài: 4 đoạn cô giảng, 12 từ vựng, nghe Anna (VOA, 12 bài), bài tập viết tự do. Tiến độ chỉ lưu trong máy. | Người học chủ yếu ĐỌC, chưa phải trả lời câu hỏi. Không có chấm đúng sai, không có chuỗi ngày, không có ôn tập, không lưu theo tài khoản. |
| Lớp cho bé | 16 bài sách Global Success lớp 1 + 12 chủ đề, nghe, chạm, nói theo, sao, hình dán, hộp quà, Góc TV, Góc truyện, giới hạn phút, tài khoản gia đình. | Đã khá giống Duolingo. Thiếu: con đường bài học nhìn thấy được, chuỗi ngày, ôn lại từ yếu theo lịch. |

Kết luận: việc lớn nằm ở trang người lớn. Lớp cho bé chỉ cần thêm vài thứ nhỏ.

## 2. Ý tưởng Duolingo: lấy gì, bỏ gì

| Ý tưởng Duolingo | Quyết định | Lý do |
|---|---|---|
| Bài ngắn 3 đến 5 phút, 10 đến 15 câu hỏi | LẤY | Đây là lõi. Một bài hiện tại (4 đoạn) tách thành 3 đến 4 "bài nhỏ". |
| Nhiều kiểu câu hỏi: chọn nghĩa, ghép cặp, xếp chữ thành câu, nghe rồi chọn, nghe rồi gõ, nói theo, điền chỗ trống | LẤY | Nội dung sẵn có đủ để tự sinh câu hỏi (mục 4). |
| Báo đúng sai ngay, hiện câu đúng, câu sai được hỏi lại cuối bài | LẤY | Người học biết mình sai ở đâu. |
| Con đường bài học, mở khóa lần lượt, bài "kiểm tra nhảy cóc" | LẤY | Người đã biết thì không phải học lại từ đầu. |
| Chuỗi ngày học liên tiếp + mục tiêu điểm mỗi ngày | LẤY | Giữ người học quay lại mỗi ngày. |
| Ôn tập thông minh (từ sắp quên được hỏi lại) | LẤY | Học được lâu. Dùng cách đơn giản: đúng thì giãn lịch, sai thì hỏi lại sớm. |
| Bảng xếp hạng tuần | LẤY, hiện tên gọi | Chủ dự án chốt 2026-12-10. Không làm cho trẻ em. |
| Truyện ngắn có nhân vật (Duolingo Stories) | LẤY, dùng thứ đã có | Nghe Anna (VOA) và Góc truyện thêm câu hỏi hiểu bài. |
| Huy hiệu, hình dán | LẤY | Chỉ để khích lệ, không quy ra tiền. |
| Thưởng xu | BỎ | Chủ dự án chốt 2026-12-10: học tiếng Anh không được thưởng xu. |
| "Tim" (sai 5 lần thì phải chờ) | BỎ | Gây ức chế, Duolingo dùng để bán gói trả phí. Thay bằng "câu sai hỏi lại cuối bài". |
| Thông báo nhắc học mỗi ngày | ĐỂ SAU | Cần quyền thông báo trên điện thoại, làm khi có người học thật. |
| Gọi video nói chuyện với nhân vật AI | ĐỂ SAU | Cần khóa AI (cố vấn AI hiện chưa có khóa). |

## 3. Các giai đoạn

Mỗi giai đoạn xong là dùng được ngay, không phải chờ giai đoạn sau.

### Giai đoạn 1: Sinh câu hỏi từ nội dung sẵn có
- Mở rộng `may-chu/tools/xay-tieng-anh-nguoi-lon.py` để từ mỗi bài tạo thêm danh sách câu hỏi trong `public/tieng-anh-nguoi-lon/bai.json`.
- Nguồn câu hỏi: 288 mục từ vựng (241 từ khác nhau; từ, nghĩa, câu ví dụ) và các câu mẫu dạng `"câu tiếng Anh" (nghĩa tiếng Việt)` trong 4 đoạn.
- **Nâng từ, bước 1:** gom các từ xuất hiện trong câu mẫu (khoảng 570 dạng từ, còn khoảng 400 đến 450 từ gốc sau khi bỏ dạng chia và tên riêng) thành danh sách "từ trong bài" và đưa vào luyện tập. Nghĩa tiếng Việt lấy từ câu dịch sẵn trong ngoặc khi có; từ nào chưa có nghĩa thì đánh dấu để bước soát chéo bổ sung.
- Mỗi bài khoảng 40 đến 60 câu hỏi, chia thành 3 đến 4 bài nhỏ.
- Tiêu chí đạt: 24 bài đều có câu hỏi; phép thử kiểm mỗi câu hỏi có đáp án đúng nằm trong các lựa chọn; xuất một tệp xem trước.
- Soát chéo bằng AI: một model khác hãng (agy hoặc Codex, không phải bên đã viết công cụ) đọc tệp xem trước và đánh dấu câu sai ngữ pháp, sai nghĩa, có nhiều đáp án đúng. Claude sửa theo danh sách đó, rồi ghi kết quả soát vào `plans/reports/`.
- Giao: Codex (công cụ Python, phạm vi rõ), agy soát chéo. Claude kiểm kết quả.

**Tiến độ 2026-12-10: XONG phần dữ liệu (chưa commit).** 1.430 câu hỏi, 96 bài nhỏ, 218 từ trong bài đều có nghĩa (`noi-dung-nhap/tieng-anh-nguoi-lon/tu-trong-bai.tsv`, gồm cả số đếm và 51 từ ngoài NGSL như invoice, passport). Codex soát chéo lần 1 (agy hết lượt) báo 259 lỗi trên 252 câu (`plans/reports/261210-0700-soat-cheo-cau-hoi-tieng-anh.md`); đã sửa trong công cụ: điền chỗ trống có gợi ý nghĩa (`goi_y`), bỏ phương án nhiễu trùng chữ nghĩa, lọc mạo từ a/an, bỏ ví dụ câu sai ("không nói ..."), bỏ mẫu cấu trúc có "/" hoặc "...", bỏ ghi chú kiểu "(trang trọng)", giới hạn độ dài câu nghe/nói/xếp chữ; sửa 7 chỗ sai nghĩa/ngữ pháp trong bài gốc (06, 07, 08, 09, 13, 23, 24). Còn lại: điền chỗ trống đôi khi có phương án khác từ loại (đã giảm nhờ gợi ý nghĩa); soát chéo lần 2 làm gộp sau khi xong giao diện giai đoạn 2 (chủ dự án chốt 2026-12-10), soát cả câu hỏi lẫn cách trang chấm đáp án. `npm test` 117/118 (co-van-ai lỗi sẵn do thiếu gói @anthropic-ai/sdk trong bản làm việc này).

### Song song: Nâng từ, bước 2: từ cốt lõi mỗi bài từ 12 lên 25
- Thêm 13 từ mỗi bài vào mục `## Từ vựng cốt lõi` của 24 tệp .md trong `noi-dung-nhap/tieng-anh-nguoi-lon/`, đúng chủ đề bài, ưu tiên từ có trong NGSL (dùng `tools/them-tu-vung-ngsl.py` để tra thứ hạng). Cả khóa khoảng 600 từ cốt lõi.
- AI soạn nghĩa và câu ví dụ; một AI khác hãng soát chéo; chạy lại `xay-tieng-anh-nguoi-lon.py`.
- Tiêu chí đạt: mỗi bài đủ 25 từ, không trùng từ giữa các bài trừ khi cố ý ôn; bước Từ vựng trên trang vẫn chạy; phép thử nguồn mở đạt.
- Giao: agy soạn (việc dài, nhiều tệp), Codex soát chéo, Claude kiểm và chạy lại công cụ.
- Tiến độ 2026-12-10: XONG. Codex thêm 13 từ mỗi bài thẳng vào 24 tệp .md (không qua `tools/them-tu-vung-ngsl.py`, công cụ đó chỉ có bài 1-12 và sẽ ghi đè về 12 từ nếu chạy lại). 600 dòng, 553 từ khác nhau (42 từ lặp có sẵn từ trước, phần lớn ở bài 24 ôn tập), 37 từ mới ngoài NGSL. Claude (khác hãng) soát chéo 312 dòng mới: 3 lỗi, đã sửa (`plans/reports/261210-1145-soat-cheo-25-tu-moi-bai.md`).

### Giai đoạn 2: Màn làm bài kiểu Duolingo
- Thêm một tệp dùng chung `public/luyen-tap.js` (máy chơi câu hỏi), để sau này lớp bé và các lớp khác dùng lại.
- 6 kiểu câu hỏi: chọn nghĩa, ghép 5 cặp từ, xếp chữ thành câu, nghe rồi chọn, nghe rồi gõ, nói theo (micro, như lớp bé). Nghe dùng giọng có sẵn của máy như hiện nay.
- Thanh tiến độ trên đầu, nút "Kiểm tra", báo đúng (xanh) hoặc sai (đỏ, hiện câu đúng), câu sai hỏi lại cuối bài, màn kết thúc có điểm và số câu đúng.
- Trong trang bài học: giữ phần "4 đoạn cô giảng" làm phần "Học", thêm nút "Luyện tập" sau mỗi đoạn.
- Tiêu chí đạt: làm hết một bài nhỏ trên máy tính và khổ điện thoại; phép thử tự động làm đúng và sai từng kiểu câu hỏi.
- Giao: agy (giao diện). Claude soát mã và chạy thử.

**Tiến độ 2026-12-10: XONG.** `public/luyen-tap.js` (dùng chung, 8 kiểu câu, làm lại câu sai một lần, báo câu hỏi sai lưu localStorage `tanl_bao_loi`), nút "✍ Luyện tập phần i" ở mỗi đoạn, trang chính hiện "x/4 phần", mở thẳng `?bai=3&luyen=2`. Chấm: bỏ qua hoa thường/dấu câu/viết tắt, số chữ = chữ số ("twenty-five thousand" = "25,000"), giờ/a.m., số thứ tự; gõ nhầm nhẹ chỉ tha khi số giống hệt; nói theo mất "not" hoặc sai số thì không đạt. Soát chéo lần 2 (Codex, `plans/reports/261210-0800-soat-cheo-lan-2.md`): nội dung 75 lỗi (lần 1: 259) và 9 lỗi mã; đã sửa cả 9 lỗi mã, các câu nghe/nói chỉ dùng câu hoàn chỉnh, lọc từ gần nghĩa, sửa nghĩa từ. Còn lại: khoảng 28 câu điền chỗ trống có phương án khác từ loại (cần dữ liệu từ loại, chưa có). Kiểm: `npm test` 130/131 (co-van-ai lỗi sẵn), `test/luyen-tap-e2e.mjs` đạt máy tính + DT=1, `test/nguon-mo-e2e.mjs` 22/22. Chưa thử micro thật, chưa thử điện thoại thật.

### Giai đoạn 3: Con đường bài học
- Màn đầu của trang người lớn đổi thành con đường các vòng tròn: 6 phần, mỗi phần 4 bài, mỗi bài 3 đến 4 vòng (bài nhỏ). Vòng xong đổi màu, vòng kế mở khóa.
- Cuối mỗi phần có "Kiểm tra cuối phần". Người đã biết có thể làm "Kiểm tra nhảy cóc" để mở cả phần.
- Tiêu chí đạt: vào trang thấy ngay "Học tiếp", mở khóa đúng thứ tự, nhảy cóc đạt 80% thì mở phần.
- Giao: agy.
- Tiến độ 2026-12-10: XONG. Luật mở khóa ở `may-chu/public/duong-hoc.js` (Claude viết, 7 phép thử trong `test/duong-hoc.test.js`); giao diện do Codex làm thay agy (agy hết lượt). Vòng xong khi làm xong một lần, bất kể điểm; kiểm tra cuối phần 15 câu, nhảy cóc 20 câu, đều cần 80%, không có câu nói theo. Bài giảng vẫn đọc tự do. Phép thử trình duyệt đạt ở khổ máy tính và 390 px.

### Giai đoạn 4: Chuỗi ngày, điểm, ôn tập (lưu trong máy)
- Điểm (XP): mỗi câu đúng 1 điểm, xong bài nhỏ thêm 5. Mục tiêu ngày chọn 10, 20 hoặc 30 điểm.
- Chuỗi ngày: học đủ mục tiêu thì chuỗi tăng 1. Có "ngày nghỉ phép" (mỗi tuần 1 ngày) để không mất chuỗi.
- Ôn tập: mỗi từ có một "độ nhớ"; đúng thì lần ôn sau xa hơn (1, 3, 7, 14 ngày), sai thì ôn lại ngày mai. Nút "Ôn tập hôm nay" lấy các từ đến hạn và các câu từng sai.
- Tiêu chí đạt: phép thử đổi ngày giả để kiểm chuỗi tăng, chuỗi mất, ngày nghỉ phép, lịch ôn.
- Giao: Claude tự làm phần tính lịch ôn và chuỗi (logic dễ sai), agy làm phần hiển thị.
- Tiến độ 2026-12-10: XONG. Luật ở `may-chu/public/chuoi-ngay.js` (Claude viết, 8 phép thử trong `test/chuoi-ngay.test.js`); giao diện do Codex làm. Chuỗi ngày tính lại từ các ngày đạt mục tiêu (không lưu sẵn) nên gộp hai máy không lệch. Lịch ôn theo từng câu hỏi (mã câu), không theo từ.
- Bảng xếp hạng tuần làm sớm cùng giai đoạn này (chủ dự án yêu cầu 2026-12-10): `may-chu/src/xep-hang.js`, Durable Object `BangXepHang` (migration v10), 9 phép thử trong `test/xep-hang.test.js`, Codex soát độc lập, đã sửa 7/8 lỗi. Giới hạn đã biết: máy chủ không tự chấm đáp án (câu hỏi nằm ở trình duyệt), chỉ giới hạn bằng trần 25 điểm/lượt, 30 giây/lượt, 400 điểm/ngày. Trang người lớn đã gắn `tai-khoan.js`. Đã lên web 2026-12-10 (Version ce21f31a), cùng Kho từ và 25 từ mỗi bài.

### Giai đoạn 4b: Kho từ (nâng từ, bước 3)
- Lấy danh sách NGSL đã có ở `tu-lieu/nguon-mo/ngsl/` (giấy phép CC BY-SA, ghi công như hiện nay): đợt 1 là 1.000 từ thông dụng nhất (mức A2), đợt 2 lên 2.000 từ (mức B1). Bỏ những từ đã có trong khóa.
- Chia nhóm khoảng 20 từ theo chủ đề hoặc theo thứ hạng. Mỗi ngày học vài từ mới (người học chọn 5, 10 hoặc 15) và ôn từ cũ theo lịch ôn của giai đoạn 4.
- NGSL chỉ có tiếng Anh: AI dịch nghĩa tiếng Việt và viết câu ví dụ ngắn, AI khác hãng soát chéo theo từng đợt 200 từ, ghi kết quả vào `plans/reports/`.
- Trên trang: thêm mục "Kho từ" cạnh con đường bài học, hiện số từ đã thuộc trên 2.000.
- Tiêu chí đạt: đủ 1.000 từ đợt 1 có nghĩa và câu ví dụ đã soát; luyện tập Kho từ dùng chung `luyen-tap.js`; phép thử lịch ôn đạt.
- Giao: agy soạn nghĩa theo đợt, Codex soát chéo, Claude ghép vào và kiểm.
- Tiến độ 2026-12-10: XONG. Nguồn `noi-dung-nhap/tieng-anh-nguoi-lon/kho-tu-dot-1.tsv` (thứ hạng 1-1000) và `kho-tu-dot-2.tsv` (1001-2000), Codex điền nghĩa và câu ví dụ cho 1.726 từ; Claude soát chéo (đợt 1: 4 lỗi, đã sửa; đợt 2: 0 lỗi, Claude tự xem thêm 40 dòng ngẫu nhiên đều đúng; báo cáo `plans/reports/261210-1150-*` và `261210-1200-*`). Dựng bằng `tools/xay-kho-tu.py` (chạy SAU `xay-tieng-anh-nguoi-lon.py`) ra `public/tieng-anh-nguoi-lon/kho-tu.json`: 1.468 từ (bỏ 258 từ đã có trong khóa), 74 nhóm 20 từ. Luật ở `public/kho-tu.js` (Claude viết, 6 phép thử `test/kho-tu.test.js`): mỗi ngày 5/10/15 từ mới, từ mới 2 câu, từ ôn 1 câu, ôn tối đa 20 từ/lượt, lịch 1-3-7-14-30 ngày, "đã thuộc" khi mức nhớ ≥ 3, lịch ôn Kho từ tách khỏi lịch ôn câu bài học. Giao diện do Codex làm (khối "📚 Kho từ" trên con đường, màn "Từ mới hôm nay"). Tổng vốn từ của khóa: 553 từ cốt lõi + khoảng 200 từ trong bài + 1.468 từ Kho từ, khoảng 2.200 từ.

### Giai đoạn 5: Lưu theo tài khoản, bảng xếp hạng
- Gắn `tai-khoan.js` vào trang người lớn (việc đã ghi trong hang-muc/06). Tiến độ, chuỗi, lịch ôn lưu lên máy chủ, gộp kiểu "lấy số lớn hơn" như lớp bé để học trên 2 máy không mất.
- Không nối với hệ xu. Huy hiệu khi đạt mốc (chuỗi 7, 30, 100 ngày; xong mỗi phần).
- Bảng xếp hạng tuần: top điểm trong tuần của tòa nhà, hiện tên gọi trong tòa nhà (không hiện tên đăng nhập).
- Tiêu chí đạt: `npm test` đạt; thử đăng nhập 2 máy giả lập; máy chủ kiểm điểm hợp lý (không cho điểm tuần vô lý lên bảng xếp hạng).
- Giao: Claude giữ phần máy chủ (nhạy cảm); Codex rà soát độc lập diff.

### Giai đoạn 6: Đưa sang lớp cho bé
- Dùng lại `luyen-tap.js` với kiểu câu hỏi bằng hình (bé chưa đọc nhiều chữ).
- Thêm con đường bài học bằng hình con vật, chuỗi ngày hiện ở Góc bố mẹ, ôn lại từ yếu theo lịch (thay cho "8 từ còn yếu" hiện tại).
- KHÔNG làm bảng xếp hạng, KHÔNG thưởng xu. Giữ nguyên giới hạn phút học.
- Giao: agy, Claude soát.

### Để sau
- Nhắc học qua thông báo điện thoại.
- Nói chuyện với cô giáo AI (khi có khóa AI).
- Nhiệm vụ cùng bạn trong tòa nhà (hai người cùng đạt mục tiêu tuần).

## 4. Ví dụ câu hỏi sinh từ Bài 1

- Chọn nghĩa: "company" nghĩa là gì? (công ty / gia đình / bạn / công việc)
- Xếp chữ thành câu: "Rất vui được gặp bạn." → [to] [Nice] [you] [meet]
- Nghe rồi chọn: máy đọc "Where are you from?", chọn câu đúng trong 3 câu.
- Điền chỗ trống: "I am ___ engineer." (a / an)
- Nói theo: "Hello, I'm Minh. I'm from Vietnam."

## 5. Kiểm tra chung

- `npm test` trong `may-chu/` đạt sau mỗi giai đoạn.
- Phép thử đầu cuối cho trang người lớn (mở rộng `test/nguon-mo-e2e.mjs`), cả khổ máy tính và `DT=1`.
- AI khác hãng soát chéo bộ câu hỏi trước khi mở cho mọi người; có nút "Báo câu hỏi sai" để người học báo lỗi còn sót.
- Đưa lên web chỉ khi chủ dự án đồng ý (`DuaLenWeb.bat`).

## 6. Rủi ro

- Câu hỏi tự sinh có thể sai hoặc ngớ ngẩn: AI soát chéo bắt được phần lớn nhưng không hết, nên cần nút "Báo câu hỏi sai" trong màn làm bài.
- Nhận giọng nói chỉ tốt trên Chrome và Edge; trên máy khác thì cho bỏ qua câu nói.
- Điểm giả trên bảng xếp hạng: máy chủ kiểm và chặn số điểm vô lý.
- Nội dung 24 bài vẫn là BẢN NHÁP chưa được duyệt; nên duyệt nội dung song song với giai đoạn 1.
- Dịch nghĩa 2.000 từ bằng AI dễ sai ở từ nhiều nghĩa: chọn một nghĩa chính hợp với câu ví dụ, soát chéo theo đợt.
- Số từ cho mỗi mức (A1 khoảng 500, A2 khoảng 1.000, B1 khoảng 2.000) là ước lượng thường dùng, không phải chuẩn chính thức.

## 7. Câu hỏi chờ chủ dự án

Đã trả lời hết (2026-12-10).
