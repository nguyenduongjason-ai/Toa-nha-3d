# 09. Nói chuyện với cố vấn bằng micro

**Là gì:** lại gần cố vấn (nhân vật có biển "Cố vấn", mỗi tầng một người), bấm nút micro hoặc phím **E**, nói một câu; cố vấn trả lời bằng chữ và bằng giọng đọc, rồi tự nghe tiếp. Cũng gõ chữ hoặc bấm nút gợi ý được (không cần micro). Ra lệnh bằng giọng được: "lên tầng 6", "lên sân thượng", "mở thang máy", "mở bài học", "đọc bài cho tôi nghe", "bài tập hôm nay", "dừng".

**File (trong `may-chu/public/`):**
- `co-van.js`: "bộ não" kịch bản, hàm thuần `CoVan.traLoi({tang,floors,baiHoc,ten,text,dangCho})` trả `{kieu,noi,goiY,hanhDong,moi}`. KHÔNG phải AI: hiểu bằng từ khóa + tra bài học của tầng (`BAI_HOC`, nên thêm bài ở hạng mục 05 là cố vấn tự biết nói về bài đó). Có sẵn: điều hướng, cảnh báo y tế/tài chính, an toàn khi nói về tự hại (chỉ hướng tới giúp đỡ, gọi 115), trả lời riêng cho các tầng chưa có bài. Câu trả lời của các tầng chưa có bài ở mảng `DAP`, gợi ý nút ở `GOI_Y`, chủ đề dẫn sang tầng khác ở `CHU_DE`.
- `tuong-tac.js`: nghe (`SpeechRecognition`, vi-VN), đọc (`speechSynthesis`, chọn giọng Việt theo giới tính nhân vật), bong bóng chữ trên đầu cố vấn, cử chỉ (quay mặt về người chơi, giơ tay khi nói, đèn báo xanh khi nghe). Móc vào trang qua `TT.npc` (canh.js gọi khi dựng tầng), `TT.gan(near)` và camera dời lên khi nói chuyện (index.html).
- Giao diện: bảng `#talk` trong `index.html`.

**Cố vấn AI (Claude), ĐÃ VIẾT, CHƯA BẬT ở bản web (2026-11-06):** user chọn Claude API và "đợi AI xong rồi đưa lên web một lần".
- Luồng: trình duyệt hỏi bộ não kịch bản trước. Lệnh (lên tầng, mở bài, thang máy), cảnh báo y tế/tài chính và an toàn tự hại LUÔN do kịch bản xử lý tại chỗ (nhanh, miễn phí, chắc chắn). Chỉ khi kịch bản trả `khong_hieu`, `tang`, `tra_bai`, `tom_tat` (mảng `LOAI_AI` trong `tuong-tac.js`) mới gọi `POST /api/hoi`. AI lỗi/hết lượt/chưa có khóa thì tự dùng kịch bản. Câu AI có nhãn "do trí tuệ nhân tạo soạn, có thể chưa chính xác".
- File máy chủ (`may-chu/src/`): `co-van-ai.js` (lời nhắc hệ thống + gọi Claude bằng SDK chính thức `@anthropic-ai/sdk`), `han-muc.js` (Durable Object `HanMuc` đếm hạn mức), `worker.js` (`xuLyHoi`: kiểm tra phương thức, mã mời, nguồn, đã có khóa chưa, kích thước, dữ liệu, hạn mức, rồi mới gọi). Tài liệu của tầng lấy từ chính `public/bai-hoc.js` (đã đổi thành `globalThis.BAI_HOC`), nên thêm bài là cố vấn AI tự biết. Bảng tên tầng `TANG` trong `co-van-ai.js` phải khớp `FLOORS` (có test).
- Cấu hình trong `wrangler.jsonc` (`vars`): `CLAUDE_MODEL` mặc định `claude-haiku-5-5` (rẻ, nhanh; Claude dặn mặc định nên là Opus 5.5 nhưng tôi chọn Haiku cho tiết kiệm, đổi một dòng là xong), `AI_MOI_NGAY` = 300 câu/ngày cho cả tòa nhà, `AI_MOI_GIO` = 20 câu/giờ/IP (giờ Việt Nam). Đặt 0 là tắt AI hẳn.
- Khóa API là secret trên Cloudflare, KHÔNG nằm trong mã: user chạy `DatKhoaAI.bat` (hoặc `npx wrangler secret put ANTHROPIC_API_KEY`), rồi `DuaLenWeb.bat` (chạy `npm test`, `wrangler deploy`, rồi kiểm tra bản web). Khóa lấy ở console.anthropic.com, cần nạp tiền trả trước; nên đặt thêm hạn mức chi tiêu trong Console làm lớp bảo vệ thứ hai. Đừng dán khóa vào cuộc trò chuyện.
- Chi phí ƯỚC TÍNH (chưa đo bằng khóa thật): mỗi câu AI Haiku 5.5 khoảng 10 đồng (lời nhắc ~2000 token vào, ~400 token ra); đủ 300 câu/ngày chỉ khoảng 3.000 đồng/ngày. Nếu đổi sang Opus 5.5 thì khoảng 400 đồng/câu (đắt hơn ~40 lần): 300 câu/ngày khoảng 120.000 đồng/ngày. Đo lại bằng `response.usage` sau vài ngày chạy thật.
- Lệnh `wrangler deploy` từng bị hệ thống chặn khi tôi tự chạy (Production Deploy); user tự chạy `DuaLenWeb.bat` hoặc cho phép riêng.

**Kiểm tra:**
- `npm test` (34 phép thử: bộ não kịch bản, lời nhắc/kiểm tra dữ liệu/lỗi của cố vấn AI bằng khách Claude GIẢ, bộ đếm hạn mức; dùng đúng dữ liệu 10 tầng và 3 bài học).
- `node test/mic-e2e.mjs [ảnh.png]`: mở Chrome thật không hiện cửa sổ với micro và loa GIẢ, 9 kịch bản (nghe, trả lời, tự nghe tiếp, lên tầng bằng giọng, im lặng hai lần, micro bị chặn, gõ chữ, rời đi, cố vấn AI). Mất khoảng 2 phút. Đặt `E2E_URL=http://127.0.0.1:8787/?floor=3&near=1&q=low` để thử với máy chủ thật đang chạy trên máy.
- `node test/ai-smoke.mjs 8787`: thử đường `/api/hoi` của máy chủ chạy với khóa GIẢ (`npx wrangler dev --local --port 8787 --var ANTHROPIC_API_KEY:sk-ant-khong-phai-khoa-that --var AI_MOI_GIO:2`): Anthropic từ chối 401 nên máy chủ trả `khoa`; lần 3 trả 429; dữ liệu sai bị chặn. KHÔNG gọi được Claude thật vì không có khóa: câu trả lời thật của Claude chưa từng được xem.
- Thử tay không cần micro: `?floor=3&near=1&say=ăn uống thế nào` (đứng sẵn cạnh cố vấn và tự hỏi một câu).

**Giới hạn đã biết (đọc kỹ):**
- Chưa thử với giọng người thật và giọng đọc thật: chỉ thử bằng micro giả. Chất lượng nhận dạng tiếng Việt do trình duyệt quyết định.
- Cần Chrome/Edge (Safari có thể được, Firefox không nghe được giọng nói) và địa chỉ https hoặc localhost. Máy phải có **giọng đọc tiếng Việt** (Windows: Cài đặt > Thời gian và ngôn ngữ > Giọng nói > thêm Tiếng Việt; Edge có sẵn giọng "HoaiMy/NamMinh"). Không có giọng thì cố vấn chỉ hiện chữ.
- Âm thanh do dịch vụ của trình duyệt (Google/Microsoft/Apple) chuyển thành chữ. Tòa nhà không ghi và không lưu âm thanh; đã ghi dòng thông báo này trong bảng. Cần luật sư xem lại khi có dữ liệu sức khỏe/tài chính.
- Khi chưa bật AI, cố vấn là chương trình trả lời theo kịch bản, tự nhận như vậy khi được hỏi "bạn là ai"; câu ngoài kịch bản nhận câu "chưa hiểu". Khi bật AI, cố vấn tự nhận là cố vấn ảo dùng trí tuệ nhân tạo và có thể sai.
- Lịch giảng ở tầng 2, chợ ở tầng 8, chứng nhận ở tầng 9 cố vấn nói thẳng là "đang xây dựng". Dòng chữ giữ chỗ cũ trong `FLOORS[...].npc` (ví dụ "19:30 tối nay") vẫn còn.
- Chưa thử trên điện thoại thật (bảng nói chuyện nâng lên trên cần cảm ứng, ẩn khung đổi nhân vật khi màn hình hẹp).

**QUYẾT ĐỊNH ĐANG CHỜ USER (2026-11-06, user nói "sẽ quay lại sau"):** dùng AI nào cho cố vấn?
- **A. Claude API (khuyên dùng, đã viết xong)**: cần khóa API riêng ở console.anthropic.com + nạp tiền trả trước. Gói Claude Pro/Max hằng tháng của user KHÔNG dùng được (không kèm khóa API, và không phù hợp điều khoản khi phục vụ người khác; theo hiểu biết, chưa tra lại điều khoản mới). Chi phí ước ~10 đồng/câu với Haiku.
- **B. Mô hình trong máy user qua Cloudflare Tunnel (chưa viết)**: máy có Ollama (gemma3:12b, qwen2.5:14b, qwen3:8b, qwen2.5:7b), RTX 3060 Ti 8 GB, RAM 64 GB, CHƯA cài cloudflared. Phải mở đường từ internet vào máy cá nhân (cần user đồng ý), máy bật 24/7, tiếng Việt kém Claude, dễ bịa ở tầng sức khỏe/nội tâm, chậm khi nhiều người (chưa đo). Cách làm: thêm nhà cung cấp "ollama" song song trong `co-van-ai.js` (biến `AI_NHA_CUNG`, `OLLAMA_URL`, mã bí mật gửi kèm), Ollama lỗi thì tự lùi về kịch bản như hiện nay.
- **C. Workers AI của Cloudflare (chưa viết)**: không cần khóa, không cần máy bật, có phần miễn phí mỗi ngày; tiếng Việt kém Claude; vượt mức miễn phí vẫn tính tiền nếu tài khoản có gói trả phí.
- Dù chọn gì: lệnh, cảnh báo y tế/tài chính, an toàn tự hại vẫn do kịch bản xử lý tại chỗ.
- **Khi quay lại:** nếu chọn A thì user chỉ cần chạy `DatKhoaAI.bat` rồi `DuaLenWeb.bat` (xem trên). Nếu chọn B hoặc C thì nói "làm phương án B/C" để tôi viết thêm (đọc file này và `src/co-van-ai.js` là đủ). Bản đang chạy trên web hiện CHƯA có tính năng nói chuyện bằng micro; mọi thứ mới chỉ nằm trong thư mục `may-chu`, thử bằng `ChayThu.bat` (micro chạy được trên localhost).

**Việc kế tiếp (cần user quyết):**
1. User đặt khóa API (`DatKhoaAI.bat`) và đưa lên web (`DuaLenWeb.bat`). Sau đó xem vài câu trả lời AI thật ở từng tầng (đặc biệt Sức khỏe và Nội tâm) xem có đúng giọng, đúng luật, có bịa không; chỉnh `taoHeThong` trong `co-van-ai.js` nếu cần. Đo chi phí thật.
2. Cho mỗi cố vấn tên, giọng và tính cách riêng; nhân vật thật cho từng thầy cô (cần sự đồng ý của người đó).
3. Soạn thêm bài học cho các tầng thiếu (hạng mục 05) để cố vấn trả lời được nhiều hơn.
