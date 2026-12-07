# Dùng AI làm việc nhóm (Teamwork với AI)

> Sáu buổi cho người đi làm, không cần biết lập trình. Mục tiêu: tổ chức một đội AI nhỏ làm việc thật, đạt cấp 3 trong thang 5 cấp.
> Nguồn: các video của Hưng Kescy (khóa KesFlow "Teamwork với AI"), wiki của bạn, đề cương `de-cuong-teamwork-voi-ai-06.md`. Buổi 4 và 5 là phần người soạn đề xuất, video chưa nói tới; đối chiếu tài liệu gốc trước khi dạy.

## Bài 1. Từ hỏi AI đến làm cùng AI
**Phần:** Buổi 1 · Nền tảng
**Mục tiêu:** có một trợ lý AI hiểu bạn; biết mình đang ở cấp nào, giao việc đủ năm yếu tố, và đặt thông tin đúng chỗ.

### Năm cấp độ dùng AI
| Cấp | Bạn là | AI là |
|---|---|---|
| 1 | Người hỏi | Công cụ hỏi đáp, thay Google; xong chat nào quên chat đó |
| 2 | Đồng nghiệp | Trợ lý cá nhân, biết bạn là ai nhờ project, instruction, memory |
| 3 | Trưởng phòng | Nhiều nhân sự chuyên việc làm ngay trên máy bạn; mọi việc qua tay bạn |
| 4 | CEO, công ty một người | Đội AI tự phối hợp theo quy định giữa chúng |
| 5 | Chủ tịch | Hệ thống người + AI dùng chung kho tri thức, có phân quyền |

**Cấp 3 là đủ.** Giống biết lái xe không cần biết chế tạo xe. Không ai lên cấp chỉ bằng xem video: phải làm.

### Vì sao AI lúc hay lúc dở
AI giống một thực tập sinh tài năng nhưng chưa biết gì về công ty bạn. Thiếu mô tả công việc và onboarding thì nó đoán, mà đoán thì theo xác suất. Hỏi "một con vịt xòe..." thì ai cũng ra "hai cái cánh"; hỏi "lúc rảnh tôi thường..." thì mỗi người một khác, AI không biết gì về bạn nên đoán. **Càng nhiều bối cảnh, vùng đoán càng hẹp.**

### Năm yếu tố giao việc
1. **Vai trò (who, whom):** bạn là ai, làm cho ai. "Chuyên gia marketing" chưa đủ, phải thêm "cho công ty nào, khách là ai".
2. **Mục đích (why):** cùng một bài đăng, tăng tương tác khác tăng chuyển đổi.
3. **Nhiệm vụ (what):** việc chính xác và phạm vi.
4. **Cách làm (how):** quy trình, ràng buộc. Bỏ thì AI chọn cách phổ thông nhất, nên "có mùi AI".
5. **Yêu cầu đầu ra:** độ dài, định dạng, giọng văn, thế nào là xong.

Yếu tố 4 và 5 tạo khác biệt giữa người dùng AI giỏi và thường. Đây là kỹ năng quản lý, không phải kỹ năng IT.

### Ba thói quen
- **Phản hồi nói rõ sửa gì.** "Xấu quá làm lại đi" là phản hồi tệ; chỉ ra chỗ nào, sửa thế nào, hoặc đưa một mẫu mình ưng.
- **Chia nhỏ việc.** Mỗi bước AI đều đoán, sai số cộng dồn.
- **Làm nhiều lần rồi kiểm tra chéo.** AI không giới hạn số lần làm lại; kiểm bằng cuộc chat khác.

### Instruction hai tầng: đặt thông tin vào đâu
- **Tầng chung** (Settings): vài dòng tư duy áp dụng mọi việc. Ví dụ: không bao giờ bịa; gặp vấn đề không tự quyết được thì dừng, so ưu nhược rồi đề xuất; giải thích kỹ thuật bằng ví dụ đời sống.
- **Tầng project:** vai, công ty, khách hàng, việc được và không được làm, cách xưng hô. Mỗi project là một nhân sự riêng.
- **Câu lệnh:** việc của lần này.
- **Skill:** quy trình của từng việc cụ thể (học ở Buổi 2).

Bẫy: nhét cả công ty vào instruction làm loãng bối cảnh. Mẹo: nói hết ý lộn xộn rồi nhờ AI viết thành instruction; kiểm bằng cách hỏi một thứ ngoài vai, AI phải từ chối.

### Chọn AI cho từng loại việc
Không có AI tốt nhất, chỉ có AI hợp việc. Mỗi hệ có thế mạnh riêng; thử cùng một việc trên hai ba hệ rồi ghi lại hệ nào hợp việc nào.

### Thận trọng — nguồn và chỗ còn trống
Trang chương trình KesFlow ghi 4 thói quen giao tiếp, video chỉ nêu 3: thói quen thứ 4 giảng viên cần bổ sung (tìm trên web ngày 2026-11-20 không thấy trang KesFlow công khai nào nêu rõ; cần lấy từ tài liệu gốc của khóa). Tên model trong phụ đề bị chép sai; đối chiếu trang chính thức trước khi dạy.

### Làm thử — chấm cấp và viết lại một việc
1. Tự chấm: bạn đang ở cấp mấy? Vì sao?
2. Chọn một việc thật tuần này, viết lại theo năm yếu tố (nói hết ý lộn xộn rồi nhờ AI sắp xếp).
3. Tạo một project với instruction cho nhân sự AI đầu tiên của bạn.

### Câu hỏi ôn
1. Năm yếu tố giao việc là gì, yếu tố nào hay bị bỏ nhất?
2. Vì sao "xấu quá làm lại đi" là phản hồi tệ?
3. Thông tin nào nên nằm ở tầng chung, thông tin nào ở project?

### Thông điệp
AI không dở và không hay. Nó làm theo mức bạn giao việc. Tiên trách kỷ hậu trách nhân: AI làm sai thì xem mình giao đã đủ năm yếu tố chưa.

## Bài 2. Có cách làm riêng, dùng lại được
**Phần:** Buổi 2 · Skill
**Mục tiêu:** việc làm tốt một lần thì lần sau AI làm lại đúng theo cách đó; đóng gói một việc lặp thành skill gọi bằng một câu lệnh.

### Sáu thành phần của một nhân sự AI
| Thành phần | Trong gian bếp | Với AI |
|---|---|---|
| Instruction | Vệ sinh an toàn thực phẩm | Mô tả công việc, luôn được đọc |
| Memory | Biết bạn thích ăn cay | Thông tin cá nhân hóa, lôi ra khi liên quan |
| Knowledge base | Sách tra cứu | Tài liệu tham khảo |
| Skill | Công thức nấu ăn | Quy trình, chỉ mở khi việc khớp mô tả |
| Tool | Nồi niêu, dao thớt | Công cụ được phép dùng (connector, MCP) |
| Model | Tay nghề, trí óc | Bộ não |

Quan trọng nhất là **skill và tool**: công cụ giúp làm được, công thức cho biết làm gì trước, gì sau. Thiếu một thì thất bại, như bếp MasterChef có nồi mà không có công thức.

### Việc nào đáng đóng gói
"Việc gì cần nhắc đến lần thứ hai thì đóng gói thành quy trình." Ba câu tự hỏi: đã làm mấy lần rồi? Kể được từng bước không? Người khác sẽ sai ở bước nào?

### Thủ công trước, tự động sau
Quy trình đi từ kinh nghiệm: mục tiêu và bối cảnh → công việc → kinh nghiệm → quy trình → tự động hóa. Đừng nhảy thẳng đến tự động hóa; chạy tay vài lần để thấy lỗi trước.

### Ví dụ skill văn phòng
Hợp đồng, báo giá, biên bản nghiệm thu, đề nghị thanh toán, phiếu lương cá nhân, recap lưu Notion. Ví dụ quy trình sau buổi học: tìm bản ghi, đổi tên, viết recap từ transcript + slide, giảng viên duyệt, gửi email, nhắn nhóm.

### Skill tải trên mạng: dùng để học, đừng dùng nguyên
Phần lớn skill tải về xuất phát từ ngành kỹ thuật, không khớp công ty bạn. Giá trị nhất nằm ở hai mục: "thật tuyệt vời khi…" và "thật tệ khi…" (khi nào nên và không nên dùng).

### Sửa skill chỉ cần bảo AI sửa
Mỗi lần AI làm sai không phải sự cố mà là cơ hội nâng cấp quy trình: bảo AI cập nhật skill, hiệu lực ngay, có thể chục lần một ngày. Với người, đổi quy trình mất vài tháng. Đừng mong skill hoàn hảo ngay lần đầu.

### Thận trọng — chỗ chưa có nguồn
"3 cấp độ skill" và "6 bước giải quyết vấn đề" là tên mục trong chương trình KesFlow nhưng video chưa nêu chi tiết; phần phân tích dữ liệu, dashboard cũng chưa có video nguồn. Đối chiếu tài liệu gốc trước khi dạy.

### Làm thử — skill đầu tiên
Chọn một việc lặp lại của bạn: kể từng bước, viết "định nghĩa hoàn thành" ở cuối, mô tả rõ khi nào dùng, chạy thử, rồi sửa.

### Câu hỏi ôn
1. Skill khác instruction ở chỗ nào?
2. Vì sao không nên nhảy thẳng đến tự động hóa?
3. Việc nào trong tuần của bạn đã nhắc đến lần thứ hai?

### Thông điệp
Quy trình tốt là tài sản. Làm tay cho chín, kể ra thành bước, rồi giao cho AI giữ.

## Bài 3. Một người, nhiều AI cùng làm
**Phần:** Buổi 3 · Đội AI
**Mục tiêu:** chia một việc lớn cho nhiều AI, có AI kiểm tra độc lập, bạn duyệt phần quan trọng.

### Cấp 3: AI làm ngay trên file của bạn
Không còn vòng tải lên, tải xuống. Bạn là trưởng phòng: nếu bạn không trả lời, đội đứng yên. Đổi lại, mọi việc đều qua tay bạn nên người chịu trách nhiệm cuối vẫn là bạn.

### Giao quyền tới đâu
Bốn mức quyền (đề xuất của người soạn): chỉ đọc; đề xuất rồi chờ; tự làm rồi báo; luôn hỏi lại. Việc không đảo ngược được (xóa, gửi, thanh toán) thì để người duyệt.

### Định nghĩa hoàn thành (definition of done)
Một checklist "thế nào là xong" đặt cuối skill: tiêu chí, số liệu, định dạng, bố cục, giọng văn. Ví dụ cho nội dung: xưng hô đúng chuẩn thương hiệu, đúng định dạng nền tảng, có lời kêu gọi đúng yêu cầu, đúng màu và brand guideline.

Định lượng được càng tốt: "số bình luận chưa trả lời bằng 0", "trả lời trong 10 chữ". Tránh "hay", "dở".

### AI tự chấm bài mình thì thiên kiến
Giống người đi thi tự chấm bài. Cho nên kiểm chéo bằng một cuộc chat khác, hoặc **sub agent**: nó chỉ nhận bối cảnh qua prompt nên là một góc nhìn mới, độc lập.

### Sub agent: dùng ở hai chỗ
- **Review kế hoạch** trước khi làm.
- **Kiểm tra kết quả** sau khi làm. Sửa xong thì gọi một sub agent mới kiểm lại (vòng review).

Đánh đổi: tốn token hơn, nhưng bạn bớt phải soát từng chỗ.

### Điều khiển máy, trình duyệt, hẹn giờ
AI có thể phân tích thư mục Downloads rồi đề xuất cách dọn; với ảnh và video nó chủ yếu đọc thông tin tệp. Hẹn giờ cho AI tự tổng hợp báo cáo mỗi sáng. Cấp quyền hẹp trước, mở rộng sau.

### Thận trọng — an toàn dữ liệu
Nguồn không nói rõ chỗ lưu và quyền truy cập khi AI xử lý CV, lương, hợp đồng. Xác định trước khi bắt chước bất kỳ ví dụ nào có dữ liệu cá nhân. Phần điều khiển trình duyệt và hẹn giờ cần giảng viên tự chuẩn bị demo.

### Làm thử — giao một việc lớn cho nhiều AI
Chọn một việc lớn. Chia vai (người làm, người kiểm). Viết định nghĩa hoàn thành. Chạy. Duyệt. Tùy chọn: hẹn giờ.

### Câu hỏi ôn
1. Vì sao AI tự chấm bài mình không đáng tin?
2. Sub agent khác một cuộc chat mới ở điểm nào?
3. Việc nào của bạn không nên để AI tự làm mà không hỏi?

### Thông điệp
Giao nhiều việc cho AI được, giao luôn việc kiểm thì không. Người duyệt vẫn là bạn.

## Bài 4. Có kho kiến thức để tra cứu
**Phần:** Buổi 4 · Kho tri thức
**Mục tiêu:** tài liệu rải rác thành một kho AI tra cứu được, trả lời có nguồn; biến tài liệu dài thành sơ đồ, câu hỏi ôn tập, slide.

### Giữ bản gốc nguyên vẹn
Tách thư mục dữ liệu gốc và thư mục đã xử lý. Bản tóm tắt, mục lục nằm riêng và trỏ về nguồn. Như vậy khi tóm tắt sai, bạn còn bản gốc để đối chiếu.

### Ba luật cho AI khi tra cứu
- Chỉ trả lời từ tài liệu trong kho.
- Mỗi ý có nguồn kèm theo.
- Không có thì báo "chưa có", không bịa.

### Vì sao cần luật này
AI lấp chỗ trống bằng chi tiết nghe hợp lý (tên người, hạn chót, số liệu) vì được luyện để trả lời trôi chảy. Ba lớp phòng thủ: dặn trong prompt, bắt AI tự soát ("tên hay số liệu nào không có trong tài liệu gốc?"), rồi người hoặc hệ thống kiểm.

### Nghiên cứu nhiều nguồn, phân vai
Deep research: một "planner" chia mảng cho nhiều sub agent rồi tổng hợp. Phân vai: một AI tra cứu, một AI viết, một AI kiểm. Báo cáo có thể rất dài, luôn mở nguồn thật để kiểm.

### Sản phẩm từ kho
Từ một tài liệu dài, nhờ AI tạo: sơ đồ khái niệm, bộ câu hỏi ôn, tóm tắt một trang, slide. Gắn nguồn ở từng sản phẩm.

### Thận trọng — buổi này phần lớn là đề xuất
Video của Hưng Kescy gần như chưa nói tới buổi này; hầu hết nội dung là đề xuất của người soạn. Nên demo bằng một kho tài liệu thật của bạn, và đối chiếu chương trình KesFlow trước khi dạy.

### Làm thử — kho nhỏ
Gom 5–10 tài liệu của bạn. Hỏi 5 câu, trong đó 1 câu kho không có đáp án (AI phải nói "chưa có"). Tạo một sản phẩm từ kho.

### Câu hỏi ôn
1. Vì sao phải giữ bản gốc tách riêng?
2. Câu hỏi nào kiểm tra được AI có bịa không?
3. Bạn sẽ gom những tài liệu nào đầu tiên?

### Thông điệp
Một kho nhỏ có nguồn tốt hơn một kho lớn không ai kiểm.

## Bài 5. Một bộ chuẩn, nhiều sản phẩm
**Phần:** Buổi 5 · Thiết kế
**Mục tiêu:** có bộ quy tắc thiết kế riêng cho AI; landing page, slide, tài liệu, bảng tính cùng một phong cách; trang giới thiệu có link thật.

### Chốt bộ chuẩn một lần
Màu, phông chữ, khoảng cách, giọng văn, cách đặt nút. Viết thành một tệp quy tắc (brand guideline) để mọi lần nhờ AI đều dùng lại, thay vì mô tả lại từ đầu.

### Quy tắc giao diện cơ bản
Một ý chính mỗi màn hình; chữ đủ lớn để đọc trên điện thoại; tương phản đủ; nút bấm đủ to; nhất quán giữa các trang.

### Cùng tinh chỉnh, không phó mặc
Lần đầu AI làm ra bản trung bình. Phản hồi nói rõ sửa gì ("tiêu đề to hơn, nút xanh, bỏ ô thứ ba") và lặp ít nhất ba vòng. Đưa định nghĩa hoàn thành vào quy tắc: có kiểm tra màu, đúng brand guideline.

### Đưa thành link thật
Trang chỉ đẹp trong máy bạn thì chưa phải sản phẩm. Xuất bản thành đường dẫn, nhờ một người thử, thu dữ liệu thật (người xem, người bấm).

### Thận trọng — toàn bộ buổi là đề xuất
Video chưa có nội dung thiết kế; buổi này nối các ý đã có (định nghĩa hoàn thành, brand guideline, phản hồi cụ thể). Giảng viên nên thử trước toàn bộ quy trình xuất bản và chọn công cụ phù hợp lớp.

### Làm thử — bộ chuẩn và trang đầu tiên
Viết bộ chuẩn thiết kế một trang. Làm landing page hoặc trang giới thiệu bản thân, sửa ít nhất 3 vòng. Dùng lại bộ chuẩn cho một slide. Xuất bản thành link và nhờ một người thử.

### Câu hỏi ôn
1. Bộ chuẩn thiết kế gồm những gì?
2. Một phản hồi tốt cho AI khác phản hồi tệ ở chỗ nào?
3. Ai là người đầu tiên bạn sẽ gửi link?

### Thông điệp
Chuẩn viết một lần, dùng nhiều sản phẩm. Sản phẩm thật là sản phẩm có người dùng thử.

## Bài 6. Hiểu bản thân, chọn việc đáng làm
**Phần:** Buổi 6 · Tư duy và triển khai
**Mục tiêu:** biết mình muốn đội AI giúp điều gì; chọn 1–2 việc đáng làm tới cùng; có hồ sơ về mình để các trợ lý hiểu bạn hơn.

### Nhìn cả đội AI như một hệ thống
Tự chấm: bạn có instruction, project, skill, kho tri thức, người kiểm chưa? Cái nào thiếu là chỗ nghẽn.

### Mặt trái: nợ nhận thức
Nghiên cứu mà giảng viên dẫn (MIT Media Lab, "cognitive debt"). Bốn nấc trôi tuột: lười nghĩ phương án; tin mà không kiểm; giao luôn việc kiểm cho AI; không đọc bản kiểm. **Giao việc nhớ thì ổn, giao việc nghĩ thì nguy hiểm.**

### Ba luật giữ tư duy
1. Nghĩ trước rồi mới hỏi.
2. Đổi vị thế hỏi ("review độc lập và phản biện") và đọc phần phản biện.
3. Mỗi tuần tự làm lại một việc đã giao cho AI.

### Dùng AI để hiểu mình
Làm hồ sơ cá nhân: giá trị, thế mạnh, việc làm hao năng lượng, giờ làm việc tốt nhất. Đưa vào project để các trợ lý hiểu bạn hơn.

### Chọn việc nên làm, việc nên bỏ
Không phải việc nào cũng đáng giao cho AI. Chọn 1–2 việc lặp lại, dữ liệu sẵn có, rủi ro thấp, kết quả đo được.

### Năm bước đưa AI vào doanh nghiệp
Gỡ nỗi sợ → bức tranh chung → phân vai → hoàn thành hơn hoàn hảo → lan tỏa và tối ưu. Bắt đầu ở "điểm 3" cũng được, có điểm 3 mới nâng lên 5.

### Thận trọng — số liệu
Số liệu nghiên cứu MIT và các con số chi phí là lời giảng viên trình bày lại; đọc nghiên cứu gốc trước khi nêu số cụ thể. Phần hồ sơ cá nhân và chọn việc là đề xuất của người soạn.

### Làm thử — chọn việc của bạn
Viết hồ sơ một trang về bạn. Liệt kê 5 việc muốn giao cho AI, chọn 1–2, ghi tiêu chí đạt cho từng việc.

### Câu hỏi ôn
1. Việc nào bạn sẽ không bao giờ giao cho AI nghĩ thay?
2. Hôm nay bạn sẽ tự làm lại việc nào?
3. Việc đầu tiên bạn chọn có đo được không?

### Thông điệp
Đội AI mạnh khi người dùng vẫn giữ quyền nghĩ và quyền duyệt.
