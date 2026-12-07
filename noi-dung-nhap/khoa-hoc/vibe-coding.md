# Làm web và app bằng AI (vibe coding)

> Tám bài cho người chưa là lập trình viên nhưng muốn dựng web hoặc app thật bằng AI. Luận điểm xuyên suốt: bạn không cần tự gõ code, nhưng phải hiểu khái niệm, kiểm tra đầu ra và bảo vệ hệ thống.
> Nguồn: kênh Code Web Không Khó (108 Shorts) và kênh Dũng Lại Lập Trình, qua wiki của bạn. Một số video có tài trợ hoặc quảng bá khóa học; các con số "tiết kiệm bao nhiêu" là lời tác giả.

## Bài 1. Vibe coding là gì, bạn làm phần nào
**Phần:** 1 · Tư duy
**Mục tiêu:** hiểu phân việc giữa bạn và AI agent; biết ba mức làm (app nhỏ, dự án có người dùng, dự án lớn) và chọn mức bắt đầu.

### Định nghĩa
Vibe coding là làm phần mềm bằng cách **mô tả ý muốn** cho AI agent viết code. Bạn lo ý tưởng, kiểm tra và quyết định. Dũng Lại nói gọn: thay vì là lập trình viên, bây giờ bạn là người **curator** (người chọn lọc, duyệt).

### Vì sao vẫn phải hiểu khái niệm
Muốn ra lệnh đúng thì phải biết các khối: giao diện (frontend), phần chạy phía sau (backend), nơi lưu dữ liệu, nơi chạy ứng dụng, bảo mật. Kênh Code Web Không Khó giải thích từng khái niệm bằng ví dụ đời thường (quán cà phê, tiệm bánh, sân bay) trong 1–5 phút.

### Quy trình theo tác giả
1. Lập kế hoạch bằng văn bản trước (mục tiêu, tính năng), nghiên cứu, xuất README.
2. Làm **giao diện trước với dữ liệu giả**, chốt thao tác.
3. Rồi mới làm backend và nối dữ liệu thật.
4. Kiểm thử, bảo mật, review nhiều vòng trước khi lên mạng.

### Ba mức làm
- Mức 1: app nhỏ cho riêng bạn hoặc vài người (ví dụ app ghép xe đi chung, dựng trong một buổi).
- Mức 2–3: dự án lớn có người dùng thật, tiền, dữ liệu cá nhân. Ở mức này cần đủ năm bức tường (Bài 4) và bảo mật (Bài 8).

### Thận trọng
Chưa có số liệu độc lập về tỉ lệ dự án vibe coding lên được môi trường thật. Kiến thức chuyên ngành của bạn mới quyết định chất lượng: Dũng Lại biết app chỉ mình dùng thì bỏ đăng nhập, rubric lưu file text không cần cơ sở dữ liệu.

### Làm thử
Viết một đoạn: "Tôi muốn app/web làm việc gì, cho ai dùng, ai không được dùng". Đánh dấu nó thuộc mức 1 hay mức 2.

### Câu hỏi ôn
1. Phần nào bạn không thể giao cho AI?
2. Vì sao làm giao diện trước với dữ liệu giả?
3. App của bạn thuộc mức nào, vì sao?

### Thông điệp
Giao việc gõ code cho AI, giữ lại việc hiểu, duyệt và chịu trách nhiệm.

## Bài 2. Viết yêu cầu cho AI: kế hoạch trước, code sau
**Phần:** 1 · Tư duy
**Mục tiêu:** viết được một bản kế hoạch và một prompt đủ sáu bước để AI ít phải đoán.

### Chế độ Plan trước chế độ Code
Các công cụ như Trae SOLO, Qoder có chế độ **Plan**: bạn mô tả đầu vào, đầu ra, công nghệ; AI hỏi lại các điểm quan trọng (có cần đăng nhập không? dữ liệu lưu dạng nào? đầu ra cho người dùng là gì?), dựng cấu trúc thư mục và bản đặc tả. Bạn duyệt kế hoạch **rồi mới** cho code. Làm vậy đỡ tốn token và đỡ làm lại.

### Sáu bước viết prompt (theo hướng dẫn Anthropic, qua Dũng Lại)
| # | Bước | Ví dụ |
|---|---|---|
| 1 | Nói rõ mục đích và người đọc | "Tóm tắt biên bản này thành báo cáo ngắn gọn gửi cho sếp." |
| 2 | Giải thích lý do | "Người đọc chỉ có 2 phút để đọc và ra quyết định." |
| 3 | Gán vai trò | "Bạn là trợ lý điều hành có kinh nghiệm viết báo cáo súc tích." |
| 4 | Đưa ví dụ định dạng | "Ba nhóm: quyết định đã chốt; việc cần làm kèm người phụ trách; cần sếp hỗ trợ." |
| 5 | Nói "làm gì" thay vì "đừng làm gì" | "Chỉ giữ thông tin ảnh hưởng tiến độ" thay cho "đừng lạc đề" |
| 6 | Giảm bịa đặt | "Nếu thiếu thông tin, ghi *chưa xác định*, không tự suy đoán." |

### Thói quen hằng ngày
Thêm một dòng "chưa rõ thì hỏi lại tôi, đừng tự đoán". Lần đầu thường đúng khoảng 70%; chỉnh vài lượt lên khoảng 90%. Lỗi thì **dán nguyên thông báo lỗi** vào AI bảo sửa.

### Thận trọng
Sáu bước là bản tóm tắt qua lời tác giả, chưa đối chiếu với hướng dẫn chính thức của Anthropic; tên bước có thể không trùng bản gốc. Khung TCREI của Google (task, role, context, reference, evaluate, iterate) chồng khá nhiều với khung này.

### Làm thử
Viết bản kế hoạch một trang cho app của bạn: mục tiêu, 3 tính năng chính, ai dùng, dữ liệu cần lưu, và 3 câu hỏi bạn muốn AI hỏi lại.

### Câu hỏi ôn
1. Vì sao "đừng làm X" kém hơn "hãy làm Y"?
2. Một bản kế hoạch tốt có những mục nào?
3. Khi AI báo lỗi, bạn làm gì đầu tiên?

### Thông điệp
Càng mơ hồ thì AI càng đoán nhiều, càng dễ lệch. Kế hoạch rõ là khoản tiết kiệm lớn nhất.

## Bài 3. Dựng giao diện trước với dữ liệu giả
**Phần:** 2 · Dựng
**Mục tiêu:** có giao diện dùng thử được trước khi đụng đến backend; tránh giao diện "giống AI".

### Vì sao giao diện trước
Giao diện là chỗ bạn thấy và chỉnh nhanh nhất. Chốt màn hình và thao tác với **dữ liệu giả** trước; sai thì sửa rẻ. Khi đã ưng mới làm backend và nối dữ liệu thật.

### Đừng để giao diện "giống AI"
Dấu hiệu quen thuộc: nền tối, neon, gradient, viền bo tròn mọi thứ. Cách tránh: dùng công cụ thiết kế riêng cho giao diện, đi theo thứ tự plan, code, design; đưa vào bộ quy tắc của bạn các chuẩn: màu, phông, khoảng cách (xem Bài 5 của lớp Teamwork với AI).

### Frontend, backend, hạ tầng là gì
- **Frontend:** phần người dùng nhìn và bấm.
- **Backend:** phần chạy phía sau: kiểm tra, tính toán, nói chuyện với dữ liệu.
- **Hạ tầng:** máy chủ, mạng, nơi lưu.
Chia ba phần để nhiều agent làm song song, mỗi phần có luật riêng.

### Thận trọng
Một số video giới thiệu công cụ thiết kế có tài trợ; đánh giá công cụ có thể thiên lệch. Thử bản miễn phí trước khi trả tiền.

### Làm thử
Nhờ AI dựng 2–3 màn hình chính của app với dữ liệu giả. Xem trên điện thoại. Ghi 3 chỗ muốn sửa, nói rõ sửa gì, chạy 3 vòng.

### Câu hỏi ôn
1. Vì sao dữ liệu giả có lợi lúc đầu?
2. Frontend và backend khác nhau thế nào?
3. Ba dấu hiệu của giao diện "giống AI"?

### Thông điệp
Nhìn thấy sớm thì sửa rẻ. Chốt cái nhìn thấy trước, cái nhìn không thấy sau.

## Bài 4. Năm bức tường vô hình: dữ liệu, đăng nhập, email, tên miền, đưa lên mạng
**Phần:** 2 · Dựng
**Mục tiêu:** biết năm thứ app thật cần mà AI hay bỏ sót; hiểu cookie, session, JWT, phân quyền ở mức đủ để ra lệnh.

### Năm bức tường (theo Dũng Lại Lập Trình)
1. **Cơ sở dữ liệu.** Không có thì tải lại trang là mất dữ liệu và không quản lý được người dùng.
2. **Đăng nhập** (Google, mạng xã hội hoặc tài khoản riêng), để phân quyền ai xem được gì.
3. **Email** gửi cho khách khi mua hoặc quên mật khẩu.
4. **Tên miền và chứng chỉ HTTPS.**
5. **Triển khai** lên máy chủ thật.

Người chỉ nhờ AI thường bỏ sót; người có nền IT thì biết. Hỏi AI thẳng: "app này cần những gì để chạy thật?"

### Người dùng là ai: cookie, session, JWT
- **Cookie:** thẻ nhỏ trình duyệt lưu.
- **Session:** máy chủ nhớ bạn đã đăng nhập, gửi mã qua cookie.
- **JWT:** "vé điện tử" có chữ ký; **access token** ngắn hạn, **refresh token** để cấp vé mới.
- **OAuth:** ủy quyền, ví dụ "Đăng nhập bằng Google".
Cookie nên bật HttpOnly (chống XSS), Secure (chỉ HTTPS), SameSite (chống CSRF).

### Phân quyền: RBAC
Người → vai trò → quyền. Ví dụ vai "kế toán" chỉ thấy học phí, gói, báo cáo; vai "học viên" chỉ thấy bài của mình. Nguyên tắc: quyền tối thiểu đủ làm việc.

### Dữ liệu và tốc độ
Redis là bộ nhớ đệm (cache) giúp đọc nhanh; hàng đợi tin nhắn xử lý dần các việc nặng; ORM giúp thao tác dữ liệu không cần viết SQL tay; webhook để bên thứ ba báo ngược khi xong (thanh toán). Không cần học hết ngay; biết tên để hỏi AI đúng.

### Thận trọng
Logic quan trọng (tiền, quyền) nên nằm trong code và dữ liệu, không nằm trong lời dặn (prompt). Lời dặn có thể bị vượt; code kiểm tra thì không. Phụ đề của kênh hay chép sai thuật ngữ (JWT thành "Chi Beauty", session thành "section"); đối chiếu bảng thuật ngữ.

### Làm thử
Lập bảng cho app của bạn: có cần cơ sở dữ liệu không, đăng nhập không, email không, tên miền không, nơi chạy là đâu. Ghi "không cần" cũng là câu trả lời.

### Câu hỏi ôn
1. Năm bức tường là gì?
2. Session và JWT khác nhau ở điểm nào?
3. Vì sao quyền không nên chỉ dặn bằng lời trong prompt?

### Thông điệp
App chạy được trên máy bạn mới là một phần năm. Bốn phần còn lại là những thứ vô hình.

## Bài 5. Tổ chức dự án để AI làm việc đúng
**Phần:** 3 · Quy trình
**Mục tiêu:** có cấu trúc thư mục, luật và quy trình để agent làm đúng việc mà không đốt token; biết dùng Git để hoàn tác.

### Cấu trúc mẫu
- **Agents:** frontend, backend, quản lý dự án, thiết kế hệ thống; chia việc rồi gắn lại.
- **Lệnh và workflow:** triển khai, cập nhật, build, đánh phiên bản để quay lại khi có sự cố.
- **Luật (rules):** code sạch, đặt tên, xử lý lỗi, kiểm thử.
- **Vận hành:** bảo mật, giám sát.
- **File kỷ luật token:** agent không có file này dễ đốt hạn mức rất nhanh.

Dặn của tác giả: **chọn lọc**, lấy từng workflow thật cần, đừng chép hết.

### Git: cứu sinh khi agent làm hỏng
- Mỗi tính năng một nhánh; nhánh chính (main) được bảo vệ, chỉ gộp qua pull request.
- Commit theo chuẩn `type(scope): mô tả` để về sau tra cứu được.
- `git stash`: cất việc dở khi có việc gấp.
- Có GitHub hoặc GitHub Desktop để giữ phiên bản chạy tốt.

### Chia việc cho nhiều agent
Mỗi agent có vai và luật riêng, chạy song song được. Bạn là người duyệt kế hoạch và kết quả.

### Thận trọng
Tác giả không công khai tên repo mẫu trong phụ đề; xem phần bình luận video. Gói trả phí vẫn dễ hết hạn mức nếu không có kỷ luật token.

### Làm thử
Tạo thư mục dự án có: một file mô tả dự án cho AI, một file luật (3–5 dòng), một nhánh Git riêng cho tính năng đầu tiên. Nhờ AI commit theo chuẩn.

### Câu hỏi ôn
1. Vì sao nhánh chính nên được bảo vệ?
2. File kỷ luật token để làm gì?
3. Khi agent làm hỏng, bạn quay lại bằng cách nào?

### Thông điệp
Agent giỏi đến mấy cũng cần luật và chỗ hoàn tác. Quy tắc nhỏ ở đầu cứu cả dự án về sau.

## Bài 6. Kiểm thử: làm sao biết code AI viết là tốt
**Phần:** 3 · Quy trình
**Mục tiêu:** có ba lớp kiểm tra cho code mình không đọc được; biết nhờ AI viết test và đọc kết quả.

### Ba lớp
1. **Unit test:** kiểm tra từng phần nhỏ nhất (hàm). Nhờ skill viết test rồi **chạy thật**; test rớt thì xét code sai hay test sai.
2. **Bảng điểm chất lượng** (SonarQube): điểm lỗi, bảo mật, độ rối, độ phủ test; có thể báo về Telegram hoặc Slack khi rớt.
3. **Log có mã vết** (trace ID): khi lỗi lặp lại, AI tìm nguyên nhân từ log.

### Định nghĩa đạt trước khi làm
Giống nguyên tắc ở lớp Teamwork với AI: viết trước thế nào là đạt (chạy được các tình huống chính, không lộ mật khẩu, có thông báo lỗi dễ hiểu), kiểm bằng cách độc lập với chính AI vừa viết.

### Review nhiều vòng
Nhờ một agent khác xem lại. Sửa xong gọi lại một agent mới. Bạn đọc phần phản biện.

### Thận trọng
Các tiêu đề kiểu "độ phủ test từ 53% lên 100%" là lời tiêu đề video, chưa kiểm chứng. Test viết bởi AI cũng có thể sai; chỉ là một lớp, không phải đảm bảo.

### Làm thử
Nhờ AI viết 5 test cho tính năng chính, chạy, đọc kết quả. Cố tình làm hỏng một chỗ để xem test có bắt được không.

### Câu hỏi ôn
1. Ba lớp kiểm tra là gì?
2. Test rớt thì có thể sai ở đâu?
3. Vì sao không để cùng AI vừa viết vừa chấm?

### Thông điệp
Đừng tin đầu ra khi chưa có tiêu chí đo từ bên ngoài.

## Bài 7. Đưa lên mạng: chọn nơi chạy, hai môi trường, tự động hóa
**Phần:** 4 · Vận hành
**Mục tiêu:** chọn đúng nơi chạy; hiểu luồng thử trước, thật sau; biết giám sát và sao lưu.

### Chọn nơi chạy
| Lựa chọn | Ghi chú |
|---|---|
| **VPS** | Một máy chủ ảo thuê; tự quản trị; tác giả nêu khoảng 200.000 đồng mỗi tháng cho cấu hình nhỏ |
| **Vercel/Netlify (miễn phí)** | Đưa lên nhanh; có giới hạn (thời gian chạy, băng thông), điều khoản có thể cấm dùng thương mại |
| **Serverless** | Chỉ viết code, nhà cung cấp chạy; tính phí theo lần chạy; ít quyền kiểm soát hạ tầng |
| **PaaS tự host (Dokploy)** | Nền tảng thay Vercel chạy trên VPS của mình |

Kết luận chung: thử nghiệm dùng dịch vụ miễn phí, bản thật dùng gói trả phí hoặc VPS riêng.

### Luồng hai môi trường
1. Code xong tính năng, đánh thẻ phiên bản thử (release candidate), đẩy lên GitHub.
2. Hệ thống tự đưa lên máy chủ **thử** (dev).
3. Người duyệt bấm ok, bản chính thức mới lên máy chủ **thật** (production).
4. Khách chỉ dùng bản thật; lỗi ở bản thử không ảnh hưởng khách.
Điểm đáng giữ: **có người bấm duyệt giữa thử và thật.** Để AI nói chuyện với máy chủ cần khóa SSH; cấp đúng quyền, tắt đăng nhập bằng mật khẩu.

### Tự động hóa và theo dõi
- **CI/CD** (GitHub Actions): đẩy code, tự build, tự đưa lên, báo về Telegram, Zalo.
- **Giám sát:** số liệu về dashboard (Prometheus, Grafana) và cảnh báo về điện thoại.
- **Sao lưu tự động:** hẹn giờ sao lưu cơ sở dữ liệu, ảnh, cấu hình lên Google Drive hoặc kho lưu trữ khác; xem lịch sử thành công/thất bại.

### Thận trọng
Giá và hạn mức là lúc quay video (tiêu đề nhắc năm 2026); kiểm tra lại trước khi quyết định. Phụ đề không chứa chi tiết lệnh cấu hình; tác giả gửi file riêng.

### Làm thử
Chọn nơi chạy cho app của bạn và viết 3 dòng lý do. Lập danh sách: ai bấm duyệt, ai nhận cảnh báo, sao lưu lúc mấy giờ.

### Câu hỏi ôn
1. Vì sao cần hai môi trường?
2. Bước nào trong luồng cần người, không cần máy?
3. Nếu máy chủ hỏng, bạn khôi phục từ đâu?

### Thông điệp
Đưa lên mạng là bắt đầu trách nhiệm, không phải kết thúc công việc.

## Bài 8. Bảo mật cho người vibe coding
**Phần:** 4 · Vận hành
**Mục tiêu:** biết bảy kiểu tấn công hay gặp và cách chặn chính; tránh sai lầm hay mắc nhất.

### Bảy kiểu tấn công
| Kiểu | Cơ chế | Cách chặn chính |
|---|---|---|
| **DoS/DDoS** | Hàng nghìn máy gửi yêu cầu ào ạt | Chống DDoS của nhà cung cấp, tường lửa, giới hạn số yêu cầu (rate limit), cache |
| **Cryptojacking qua cổng database** | Cổng database lộ ra, bị dò mật khẩu, bị cài phần mềm đào coin | Khóa cổng, tường lửa, SSH key, tắt mật khẩu |
| **XSS** | Chèn script chạy trên trình duyệt nạn nhân | Lọc dữ liệu vào, cookie HttpOnly, HTTPS |
| **CSRF** | Lợi dụng phiên đã đăng nhập để gửi yêu cầu giả | Token chống CSRF, cookie SameSite |
| **SQL injection** | Chèn câu lệnh vào ô nhập | Truy vấn tham số hóa |
| **Bot spam** | Robot tự gửi biểu mẫu | reCAPTCHA |
| **Tự làm lộ** | Thông báo lỗi chi tiết lộ hệ thống | Trả lỗi gọn, ghi chi tiết vào log riêng |

### Sai lầm hay mắc nhất của người vibe code
Để lộ cổng database và dùng mật khẩu root. Kết quả điển hình: CPU gần 100% vì máy bị cài đào coin. Nếu mất truy cập, đặt lại từ bảng điều khiển của nhà cung cấp.

### Pentest bằng AI
Nhờ skill đóng vai kẻ tấn công thử trước (hacker mũ trắng) để vá trước khi kẻ xấu tìm thấy.

### Thận trọng — nguồn
Cột "cách chặn" của bảng trên là kiến thức chung người soạn bổ sung cho đủ cặp; video chỉ nêu đầy đủ cho DDoS, cryptojacking, CORS và rate limit. **Đối chiếu danh sách OWASP trước khi áp dụng cho hệ thống thật.** Đây là kiến thức cơ bản, nhiều chỗ lược bớt.

### Đối chiếu OWASP Top 10:2025 (tra trên web 2026-11-20)
Bản OWASP Top 10 mới (đợt cập nhật đầu tiên từ 2021, bản cuối công bố 1/2026) vẫn xếp **kiểm soát truy cập hỏng (Broken Access Control)** đứng đầu, **cấu hình bảo mật sai** đứng thứ hai; **Injection** (gồm SQL injection) tụt xuống hạng 5. Có hai mục mới: **lỗi chuỗi cung ứng phần mềm** (thư viện, gói cài từ bên ngoài) và **lỗi ghi log và cảnh báo**, cùng một mục mới về xử lý tình huống ngoại lệ. Ý cho người vibe code: phân quyền (Bài 4) và cấu hình đúng quan trọng hơn mọi thứ khác, và đừng cài thư viện AI gợi ý mà không xem. Danh sách đầy đủ 10 mục: owasp.org/Top10/2025.

### Làm thử
Nhờ AI rà app của bạn theo bảng này: chỗ nào có ô nhập, chỗ nào có đăng nhập, cổng nào đang mở. Ghi 3 việc cần sửa trước khi mở cho người khác dùng.

### Câu hỏi ôn
1. Sai lầm nào hay làm mất máy chủ nhất?
2. SQL injection chặn bằng cách nào?
3. Bạn sẽ nhờ AI rà bảo mật vào lúc nào trong dự án?

### Thông điệp
Làm nhanh bằng AI không miễn trách nhiệm bảo vệ người dùng.
