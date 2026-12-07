# -*- coding: utf-8 -*-
"""Dựng public/hoc-ai/lop.json: lớp "AI cho người đi làm và chủ doanh nghiệp" (8 bài).
Nguồn: wiki/analyses/Giáo án đào tạo AI doanh nghiệp - 8 bài từ kênh Dũng Lại Lập Trình.md (và các trang nó dẫn tới).
Chạy: python tools/xay-hoc-ai.py   (từ thư mục may-chu). Sửa nội dung ở file này rồi chạy lại.
Khuôn dữ liệu giống hoc-suc-khoe/tong-hop.json để hoc-ai.html dùng chung cách vẽ.
"""
import json, os, sys

def ul(*xs): return "<ul>" + "".join("<li>%s</li>" % x for x in xs) + "</ul>"
def ol(*xs): return "<ol>" + "".join("<li>%s</li>" % x for x in xs) + "</ol>"
def p(x): return "<p>%s</p>" % x
def q(x): return "<blockquote>%s</blockquote>" % x
def bang(dau, *dong):
    return ('<div class="bang"><table><tr>' + "".join("<th>%s</th>" % c for c in dau) + "</tr>" +
            "".join("<tr>" + "".join("<td>%s</td>" % c for c in r) + "</tr>" for r in dong) + "</table></div>")

BAI = []

# ---------------------------------------------------------------- A. NỀN TẢNG
BAI.append(dict(
    so=1, phan="A · Nền tảng", ten="Tư duy làm việc với AI: như một nhân viên mới",
    phu="Bỏ ý nghĩ \"một câu lệnh hoàn hảo\"; dùng quy trình bốn bước.",
    muc_tieu="Sau bài này bạn (1) giao việc cho AI như giao cho một nhân viên mới; (2) dùng bốn bước: giao việc rõ, để AI hỏi lại, chỉnh nhiều lượt, bắt AI tự kiểm; (3) tìm ra được chi tiết AI tự thêm vào mà văn bản gốc không có.",
    y=[
        dict(t="AI giống một nhân viên mới", h=ul(
            "Nhân viên mới <b>biết rất nhiều kiến thức chung</b> nhưng <b>chưa biết</b> quy trình, khách hàng, giọng văn và thói quen của công ty bạn. AI cũng vậy.",
            "Nếu bạn chỉ nói \"viết báo cáo\", người mới sẽ nộp một bản chung chung. AI cũng nộp bản chung chung.",
            "Người dạy trong nguồn ước chừng: lần đầu AI đúng được khoảng <b>70%</b>; đi từ 70 lên 90% là phần <b>chỉnh sửa của bạn</b>. Đây là cảm nhận của người dạy, không phải thống kê.")),
        dict(t="Trả lời chung chung là vấn đề ngữ cảnh", h=ul(
            "Khi kết quả nhạt, đừng vội kết luận \"AI dở\". Thường là AI <b>chưa có ngữ cảnh</b>: không biết bạn viết cho ai, để làm gì, theo mẫu nào.",
            "Cách sửa rẻ nhất là <b>đưa thêm ngữ cảnh</b> (văn bản thật, mẫu cũ, người đọc), không phải đổi sang công cụ khác.")),
        dict(t="Quy trình bốn bước", h=ol(
            "<b>Giao việc rõ:</b> nói mục đích và người sẽ đọc kết quả.",
            "<b>Để AI hỏi lại:</b> thêm câu \"điểm nào chưa rõ thì hỏi tôi trước, đừng tự đoán\".",
            "<b>Chỉnh nhiều lượt:</b> nhận xét kết quả như bạn nhận xét nhân viên (\"ngắn hơn\", \"bỏ đoạn này\", \"giọng lịch sự hơn\").",
            "<b>Bắt tự kiểm:</b> \"Kiểm tra lại: có tên, ngày, con số nào không có trong văn bản gốc không?\"")),
        dict(t="Người chịu trách nhiệm cuối vẫn là bạn", h=p(
            "Nhân viên mới làm sai thì người quản lý vẫn là người ký. Với AI cũng thế: <b>bạn đọc, bạn sửa, bạn gửi</b>. Càng việc quan trọng (báo giá, hợp đồng, thông báo cho khách) càng phải đọc kỹ từng con số.")),
    ],
    doi_chieu=dict(t="AI hay tự thêm chi tiết", h=ul(
        "AI có thể <b>thêm tên người, ngày tháng, con số</b> không có trong văn bản bạn đưa, nghe rất tự nhiên.",
        "Con số \"70%\" chỉ là ước chừng của người dạy. Đừng dùng nó để hứa với ai về mức tiết kiệm thời gian.")),
    hoat_dong=dict(t="Ba lượt trên một văn bản thật (30–40 phút)", h=ol(
        "Chọn một biên bản hoặc văn bản thật của bạn (<b>che tên người, số điện thoại, số tài khoản</b> trước khi đưa cho AI).",
        "<b>Lượt 1:</b> \"Tóm tắt biên bản này cho tôi.\" Lưu kết quả.",
        "<b>Lượt 2:</b> \"Tóm tắt biên bản này. Nếu có điểm nào chưa rõ về mục đích hay người đọc, hãy hỏi tôi trước, đừng tự đoán.\" Trả lời các câu AI hỏi.",
        "<b>Lượt 3:</b> \"Kiểm tra lại: có tên, ngày hay con số nào không có trong biên bản gốc không?\"",
        "Ghi lại: AI đã tự thêm chi tiết nào? <b>Đạt</b> khi bạn chỉ ra được ít nhất một chi tiết như vậy.")),
    cau_hoi=[
        "Vì sao nói AI giống \"nhân viên mới\"? Nó thiếu điều gì mà người làm lâu năm có?",
        "Kể đủ bốn bước làm việc với AI và lấy một ví dụ cho bước \"bắt tự kiểm\".",
        "Kết quả AI trả về quá chung chung. Bạn nên làm gì trước khi đổi sang công cụ khác?",
    ],
    thong_diep="Coi AI là nhân viên mới: giao việc rõ, cho nó hỏi lại, chỉnh vài lượt, bắt nó tự kiểm. Bạn vẫn là người ký.",
))

BAI.append(dict(
    so=2, phan="A · Nền tảng", ten="Viết câu lệnh (prompt) bằng sáu bước",
    phu="Từ \"AI trả bài\" thành \"AI làm báo cáo\".",
    muc_tieu="Sau bài này bạn viết được một câu lệnh có đủ ít nhất 3 trong 6 bước, và AI ghi \"chưa xác định\" thay vì bịa khi thiếu thông tin.",
    y=[
        dict(t="Sáu bước (theo hướng dẫn của Anthropic)", h=bang(
            ["Bước", "Làm gì", "Ví dụ ngắn"],
            ["1. Mục đích", "Nói việc này để làm gì", "\"Tôi cần bản tóm tắt để trình sếp trong 2 phút.\""],
            ["2. Lý do", "Nói vì sao, để AI cân nhắc đúng", "\"Sếp chỉ đọc phần việc cần quyết định.\""],
            ["3. Vai trò", "Cho AI đóng một vai", "\"Bạn là trợ lý điều hành.\""],
            ["4. Ví dụ định dạng", "Cho xem hình dáng kết quả mong muốn", "Dán một bản tóm tắt mẫu bạn đã duyệt."],
            ["5. Tiêu chí tích cực", "Nói <b>điều muốn thấy</b>, đừng chỉ liệt kê điều cấm", "\"Mỗi ý một dòng, có tên người phụ trách.\""],
            ["6. Quy tắc \"chưa xác định\"", "Thiếu thông tin thì ghi rõ, không đoán", "\"Nếu không có ngày, ghi: chưa xác định.\""])),
        dict(t="Đối chiếu với khung của Google (TCREI)", h=p(
            "Google có khung <b>TCREI</b> (nhiệm vụ, ngữ cảnh, tham chiếu, đánh giá, lặp lại). Hai khung nói gần cùng một ý: <b>nói rõ việc, đưa ngữ cảnh, đưa mẫu, kiểm lại, chỉnh tiếp</b>. Đừng học thuộc khung nào; hiểu ý rồi dùng theo việc của bạn.")),
        dict(t="Ví dụ: tóm tắt thư của khách hỏi báo giá", h=ul(
            "<b>Bản trơn:</b> \"Tóm tắt thư này.\" Kết quả: vài câu chung chung.",
            "<b>Bản sáu bước:</b> \"Bạn là trợ lý kinh doanh. Tóm tắt thư khách hỏi báo giá dưới đây để nhân viên bán hàng xử lý ngay. Chia ba nhóm: (1) yêu cầu kỹ thuật, (2) thông tin còn thiếu, (3) việc cần làm. Mỗi ý một dòng. Điều gì thư không nói rõ (ví dụ kích thước) thì ghi <i>chưa xác định</i>, đừng tự đoán.\"",
            "Cùng một lá thư, bản thứ hai cho ra thứ nhân viên dùng được ngay.")),
        dict(t="Mẹo nhỏ", h=ul(
            "Nói <b>điều muốn thấy</b> hiệu quả hơn nói \"đừng làm A, đừng làm B\".",
            "Một mẫu tốt đáng giá hơn cả đoạn mô tả dài. Đã có báo cáo tốt, hãy dán làm mẫu.",
            "Không cần đủ cả sáu bước cho việc nhỏ. Việc càng quan trọng, càng nên đủ.")),
    ],
    doi_chieu=dict(t="Câu lệnh dài chưa chắc tốt", h=ul(
        "Sáu bước là <b>danh sách để tự kiểm</b>, không phải thủ tục bắt buộc. Câu lệnh dài mà mâu thuẫn nhau còn tệ hơn câu ngắn rõ ràng.",
        "Quy tắc \"chưa xác định\" giảm chuyện bịa nhưng <b>không xóa hẳn</b>. Vẫn phải đọc lại.")),
    hoat_dong=dict(t="Sửa một câu lệnh tệ của chính bạn (40–50 phút)", h=ol(
        "Lấy một câu lệnh bạn từng dùng mà kết quả nhạt.",
        "Viết lại theo sáu bước (đủ càng nhiều càng tốt).",
        "Chạy cả hai bản, <b>đặt kết quả cạnh nhau</b>. Bản nào giống \"AI trả bài\", bản nào giống \"AI làm báo cáo\"?",
        "Cố tình thiếu một thông tin (ví dụ bỏ kích thước) và xem AI có ghi \"chưa xác định\" không. <b>Đạt</b> khi bản mới có ít nhất 3 bước và AI không bịa.")),
    cau_hoi=[
        "Kể ra ít nhất bốn trong sáu bước viết câu lệnh.",
        "Vì sao nên nói \"điều muốn thấy\" thay vì chỉ liệt kê điều cấm?",
        "Quy tắc \"chưa xác định\" giúp tránh lỗi gì? Nó có đảm bảo tuyệt đối không?",
    ],
    thong_diep="Mục đích, lý do, vai trò, mẫu, tiêu chí tốt, và quy tắc \"thiếu thì ghi chưa xác định\". Đủ mấy bước cũng hơn một câu cộc lốc.",
))

BAI.append(dict(
    so=3, phan="A · Nền tảng", ten="Chọn công cụ và model đúng việc, tiết kiệm lượt dùng",
    phu="Không có AI tốt nhất, chỉ có AI hợp việc.",
    muc_tieu="Sau bài này bạn (1) chọn được nhóm công cụ phù hợp từng việc; (2) biết model mạnh dùng việc khó, model nhẹ dùng việc đơn giản; (3) hiểu vì sao hết hạn mức và cách tách cuộc trò chuyện.",
    y=[
        dict(t="Ba nhóm công cụ", h=bang(
            ["Nhóm", "Hợp với việc", "Ví dụ loại công cụ"],
            ["Suy luận tổng quát", "Viết, tóm tắt, phân tích, soạn thư, hỏi đáp", "Claude, ChatGPT, Gemini"],
            ["Nghiên cứu có trích nguồn", "Tìm tài liệu, đọc kỹ bộ tài liệu của bạn, cần biết nguồn ở đâu", "Perplexity, NotebookLM"],
            ["Chuyên biệt", "Ảnh, giọng nói, video, thiết kế", "Công cụ tạo ảnh, đọc giọng, dựng video"])
            + p("Nguyên tắc của người dạy: <b>\"không có AI nào tốt nhất, chỉ có AI hợp việc\"</b>. Tên công cụ đổi rất nhanh; hãy nhớ nhóm việc, đừng nhớ tên.")),
        dict(t="Chọn model theo độ khó", h=ul(
            "Mỗi hãng thường có nhiều bậc model: <b>mạnh nhất</b> (chậm, tốn lượt, hợp việc khó), <b>cân bằng</b> (dùng hằng ngày), <b>nhẹ</b> (nhanh, rẻ, hợp việc đơn giản). Với Claude là Opus, Sonnet, Haiku.",
            "Việc đơn giản (sửa lỗi chính tả, phân loại thư) mà dùng model mạnh nhất là <b>phí lượt dùng</b>.",
            "Việc khó (phân tích hợp đồng nhiều điều kiện, lập kế hoạch nhiều bước) mà dùng model nhẹ thì dễ sai và phải làm lại, cũng phí.")),
        dict(t="Vì sao hay hết hạn mức?", h=ul(
            "AI tính theo <b>token</b> (mảnh chữ). Mỗi lượt bạn gửi, AI đọc lại <b>toàn bộ cuộc trò chuyện</b> từ đầu. Cuộc trò chuyện càng dài, mỗi lượt càng tốn.",
            "Có giới hạn ngữ cảnh: quá dài thì AI bắt đầu quên hoặc lẫn đầu đuôi.",
            "<b>Mẹo:</b> mỗi việc một cuộc trò chuyện. Xong việc này, mở cuộc mới cho việc khác. AI đỡ rối, bạn đỡ tốn.")),
        dict(t="Chuyển \"bộ nhớ\" từ công cụ cũ", h=p(
            "Nếu bạn đã dùng một công cụ khác lâu năm, một số công cụ cho <b>nhập bộ nhớ</b> (những điều nó đã biết về bạn) sang công cụ mới trong phần cài đặt. Vị trí nút có thể đổi theo phiên bản; tìm trong Cài đặt (Settings) mục liên quan đến bộ nhớ hoặc nhập dữ liệu.")),
    ],
    doi_chieu=dict(t="Giá và tên gói đổi liên tục", h=ul(
        "Bài này <b>không nêu giá</b> vì giá, tên gói, tên model thay đổi nhanh. Nguồn chỉ nhắc một gói khoảng 20 USD/tháng; hãy xem lại trang chính thức trước khi mua.",
        "Trước khi đưa dữ liệu khách hàng vào một công cụ, đọc chính sách dữ liệu của nó (xem Bài 8).")),
    hoat_dong=dict(t="Lập bảng \"việc của tôi → công cụ → model\" (30–35 phút)", h=ol(
        "Liệt kê 6 việc bạn làm lặp lại trong tuần (ví dụ: trả lời khách, soạn báo giá, tóm tắt họp, tìm tài liệu, làm slide, dịch thư).",
        "Cạnh mỗi việc ghi: nhóm công cụ nào, dùng model nhẹ hay mạnh.",
        "Chọn một việc, chạy bằng model cân bằng rồi bằng model mạnh. Ghi thời gian và so chất lượng.",
        "<b>Đạt</b> khi bạn có bảng 6 dòng và biết việc nào không cần model mạnh nhất.")),
    cau_hoi=[
        "Kể ba nhóm công cụ AI và một việc hợp với mỗi nhóm.",
        "Vì sao cuộc trò chuyện càng dài càng nhanh hết hạn mức?",
        "Hôm nay bạn có việc nào đang dùng model quá mạnh so với độ khó? Nên đổi thế nào?",
    ],
    thong_diep="Việc nào công cụ nấy, việc dễ model nhẹ, việc khó model mạnh. Mỗi việc một cuộc trò chuyện.",
))

# ---------------------------------------------------------------- B. DỰNG TRỢ LÝ
BAI.append(dict(
    so=4, phan="B · Dựng trợ lý riêng", ten="Project: một việc, một trợ lý",
    phu="Mở lên là dùng được ngay, không phải dặn lại.",
    muc_tieu="Sau bài này bạn tạo được ít nhất hai project: mỗi project có chỉ dẫn riêng, tài liệu mẫu và một quy tắc chống bịa.",
    y=[
        dict(t="Project là gì", h=ul(
            "Project là <b>một trợ lý chuyên một loại việc</b>, nhớ sẵn chỉ dẫn và tài liệu của việc đó.",
            "Mỗi lần mở project mới, bạn <b>không phải dặn lại từ đầu</b> như khi mở cuộc trò chuyện trống.",
            "Trong project còn có thể ghi nhớ những chỉ dẫn bạn đưa dần trong quá trình dùng.")),
        dict(t="Ví dụ project hay dùng", h=bang(
            ["Project", "Chỉ dẫn và tài liệu đi kèm"],
            ["Tạo hóa đơn", "Số tài khoản, mẫu hóa đơn, địa chỉ công ty"],
            ["Chấm bài (cho người làm đào tạo)", "Đề bài, bảng chấm điểm, cách viết nhận xét"],
            ["Viết kịch bản", "Cấu trúc kịch bản, văn phong"],
            ["Báo cáo họp gửi sếp", "Văn phong, ba nhóm thông tin, <b>không suy đoán hạn chót</b>, tự kiểm tra trước khi nộp"],
            ["Soạn thư nhắc công nợ (gợi ý cho doanh nghiệp)", "Mẫu thư lịch sự, bảng công nợ, quy tắc: không đe dọa, không tự gửi"])),
        dict(t="Một project tốt gồm ba phần", h=ol(
            "<b>Chỉ dẫn:</b> vai trò, văn phong, việc phải làm và việc không được làm.",
            "<b>Tài liệu mẫu:</b> hai ba bản mẫu bạn đã duyệt, để AI bắt chước đúng \"hình dáng\".",
            "<b>Quy tắc chống bịa:</b> \"Thông tin nào không có trong tài liệu thì ghi <i>chưa xác định</i>.\"")),
        dict(t="Khi nào nên tách project", h=p(
            "Nếu bạn thấy mình dặn đi dặn lại <b>cùng một đoạn</b> ở mỗi cuộc trò chuyện, đó là dấu hiệu nên lập project. Một project, một loại việc: đừng nhét năm việc khác nhau vào một chỗ, AI sẽ lẫn.")),
    ],
    doi_chieu=dict(t="Tài liệu đưa vào project là dữ liệu của bạn", h=ul(
        "Chỉ đưa vào những tài liệu bạn được phép đưa. <b>Che hoặc bỏ</b> số căn cước, số tài khoản thật, thông tin cá nhân không cần thiết.",
        "Chỉ dẫn cũ có thể lỗi thời (đổi giá, đổi mẫu). Cứ vài tháng xem lại project một lần.")),
    hoat_dong=dict(t="Dựng hai project (45–50 phút)", h=ol(
        "Chọn hai việc lặp lại của bạn, ví dụ \"báo cáo họp\" và \"trả lời khách\" (hoặc \"soạn thư nhắc công nợ\").",
        "Với mỗi project: viết chỉ dẫn (vai trò, giọng văn, việc làm / không làm), đính 2 tài liệu mẫu, thêm quy tắc chống bịa.",
        "Mở một cuộc trò chuyện mới trong project và giao một việc thật, <b>không dặn lại gì</b>.",
        "<b>Đạt</b> khi AI làm đúng ngay mà bạn không phải nhắc lại, và project có ít nhất một quy tắc \"không suy đoán\".")),
    cau_hoi=[
        "Project khác gì mở một cuộc trò chuyện trống?",
        "Nêu ba phần của một project tốt.",
        "Bạn đang dặn đi dặn lại điều gì mỗi lần dùng AI? Đó có phải ứng viên cho một project không?",
    ],
    thong_diep="Điều gì bạn phải dặn lần thứ ba thì nên cất vào project. Một việc, một trợ lý, có mẫu và có quy tắc chống bịa.",
))

BAI.append(dict(
    so=5, phan="B · Dựng trợ lý riêng", ten="Skill: đóng gói quy trình đã chín",
    phu="Làm tay vài lần cho chắc, rồi biến thành \"kỹ năng\" cho cả nhóm dùng.",
    muc_tieu="Sau bài này bạn biến một quy trình lặp lại thành skill có file mẫu và \"người kiểm tra\", và một đồng nghiệp chạy được skill đó.",
    y=[
        dict(t="Project, skill, connector, subagent khác nhau thế nào", h=bang(
            ["Khái niệm", "Là gì", "Hình dung"],
            ["Project", "Chỗ chứa chỉ dẫn + tài liệu cho một mảng việc", "Một tủ hồ sơ có người trợ lý"],
            ["Skill", "Một quy trình đóng gói, chỉ được nạp khi cần", "Một cuốn sổ tay thao tác"],
            ["Connector (MCP)", "Chuẩn nối AI với phần mềm khác (thư, lịch, ổ đĩa)", "Ổ cắm điện"],
            ["Subagent", "Trợ lý con chạy việc riêng (chỉ có trong Claude Code)", "Nhân viên được giao một mảng"])
            + p("Skill <b>chỉ nạp khi cần</b> nên không làm nặng cuộc trò chuyện, khác với nhồi mọi thứ vào chỉ dẫn.")),
        dict(t="Skill gồm những gì", h=ul(
            "<b>File chính:</b> mô tả quy trình từng bước.",
            "<b>Dữ liệu mẫu</b> và <b>mẫu báo cáo</b> (ví dụ một trang HTML kết quả).",
            "<b>Quy tắc định dạng</b> (đơn vị tiền, cách ghi ngày...).",
            "Có thể kèm một <b>đoạn mã nhỏ</b> tính theo công thức riêng của bạn (ví dụ tính thưởng).",
            "<b>File kiểm tra:</b> \"người kiểm tra\" soát lại kết quả trước khi nộp.")),
        dict(t="Tạo và dùng", h=ol(
            "<b>Làm một việc thật trước</b>, chỉnh tay đến khi ra kết quả ưng ý.",
            "Nói với AI: \"Biến quy trình này thành skill\" (công cụ có sẵn skill hỗ trợ tạo skill).",
            "Gọi lại bằng lệnh dạng <code>/tên-skill</code>.",
            "Chia sẻ cho cả nhóm để mọi người chạy ra cùng một kết quả.")),
        dict(t="Hai ví dụ từ nguồn", h=ul(
            "<b>Skill \"soát email trước khi gửi\":</b> tìm lỗi chính tả, giọng văn dễ gây hiểu lầm, thông tin nhạy cảm lỡ đưa vào.",
            "<b>Skill xử lý dữ liệu bán hàng:</b> đưa file CSV, ra mức tăng trưởng tháng và tiền thưởng theo công thức công ty.",
            "<b>Gợi ý cho doanh nghiệp</b> (suy luận, chưa có nguồn làm đúng vậy): skill \"kiểm báo giá\" đối chiếu quy cách, đơn giá, tổng tiền.")),
    ],
    doi_chieu=dict(t="Đừng đóng gói quy trình còn dở", h=ul(
        "Skill sinh ra để lặp lại một việc đã <b>chín</b>. Quy trình còn đổi từng tuần thì chưa nên đóng gói, vì bạn sẽ phải sửa liên tục.",
        "Skill từ nơi lạ có thể chứa chỉ dẫn xấu. <b>Chỉ dùng skill do chính bạn hoặc người tin cậy tạo</b>, và đọc qua trước khi chạy.")),
    hoat_dong=dict(t="Làm một skill thật (50–55 phút)", h=ol(
        "Chọn một việc bạn vừa làm xong và ưng kết quả (ví dụ soát một email, kiểm một báo giá mẫu).",
        "Nói: \"Biến quy trình vừa rồi thành skill. Thêm một bước kiểm tra riêng ở cuối.\"",
        "Mở cuộc trò chuyện mới, gọi skill bằng <code>/tên-skill</code> và đưa một dữ liệu khác.",
        "Nhờ một đồng nghiệp chạy thử. <b>Đạt</b> khi người khác chạy ra đúng định dạng và skill có bước kiểm tra riêng.")),
    cau_hoi=[
        "Skill khác project ở điểm nào?",
        "Vì sao nên làm tay một việc trước khi đóng gói thành skill?",
        "Kể một quy trình trong công việc của bạn đã đủ \"chín\" để thành skill.",
    ],
    thong_diep="Làm tay cho chín, rồi đóng gói thành skill kèm người kiểm tra. Skill tốt là skill đồng nghiệp chạy cũng ra đúng.",
))

# ---------------------------------------------------------------- C. NỐI VÀ TỰ ĐỘNG
BAI.append(dict(
    so=6, phan="C · Nối với công việc thật", ten="Connector và Cowork: cho AI chạm vào công việc thật, an toàn",
    phu="Cấp quyền hẹp: chỉ đọc, chỉ soạn nháp, người duyệt rồi mới gửi.",
    muc_tieu="Sau bài này bạn nối được thư, lịch, ổ đĩa ở chế độ an toàn và giao được một việc nhiều bước mà không có gì tự gửi đi.",
    y=[
        dict(t="Connector là gì", h=ul(
            "Connector (dựa trên chuẩn MCP) là cách để AI <b>đọc và làm việc với phần mềm của bạn</b>: thư (Gmail), lịch, ổ đĩa (Drive), trình duyệt Chrome.",
            "Mỗi loại có <b>phạm vi hẹp</b>: ví dụ thư thì chỉ <b>đọc và soạn nháp, không tự gửi</b>; Drive thì không sửa trực tiếp bảng tính.",
            "Chrome cho AI điền form, lấy dữ liệu web, thay một phần việc mở từng trang bằng tay.")),
        dict(t="Một ngày làm việc mẫu", h=p(
            "Tác giả trong nguồn dùng AI đối chiếu tin nhắn chuyển khoản với email, thêm người vào danh sách, gửi lịch và email xác nhận. Điểm đáng học: <b>AI làm phần lặp lại, người giữ phần quyết định</b>.")),
        dict(t="Câu chuyện cảnh báo", h=q(
            "Có trường hợp Claude điều khiển Chrome và <b>xóa nhầm một project trên Google Cloud</b>. Tác giả nhận xét việc này \"khá nguy hiểm\" nên dặn phải cẩn thận.") +
            ul("Càng nhiều quyền, càng nhiều thứ có thể sai ngoài ý muốn.",
               "Với việc <b>không hoàn tác được</b> (xóa, gửi, chuyển tiền) luôn để người bấm nút cuối.")),
        dict(t="Nguyên tắc cấp quyền", h=ol(
            "Bắt đầu bằng <b>chỉ đọc</b>.",
            "Cho phép <b>soạn nháp</b>, không cho tự gửi.",
            "Tách tài khoản thử nghiệm nếu có thể.",
            "Ghi lại: đã cấp quyền gì, cho việc gì, ai duyệt.")),
    ],
    doi_chieu=dict(t="Quyền rộng là rủi ro rộng", h=ul(
        "Đừng cấp quyền \"tất cả\" chỉ vì tiện. Hãy cấp <b>đúng đủ</b> cho việc đang làm.",
        "Phần bảo mật chi tiết khi dùng AI điều khiển trình duyệt <b>nguồn chưa đề cập đủ</b> ngoài lời cảnh báo trên; hãy hỏi người phụ trách IT trước khi dùng với tài khoản công ty.")),
    hoat_dong=dict(t="Danh sách thư quên trả lời, chỉ đọc + nháp (45–50 phút)", h=ol(
        "Kết nối thư ở chế độ <b>chỉ đọc</b> (và soạn nháp nếu công cụ cho).",
        "Giao việc: \"Lập danh sách các email trong tuần này tôi chưa trả lời, xếp theo mức khẩn. Với mỗi email, <b>soạn nháp</b> trả lời ngắn. Không gửi gì.\"",
        "Đọc từng nháp, sửa, tự bạn bấm gửi những cái đạt.",
        "Gợi ý cho doanh nghiệp: đọc sổ công nợ và <b>soạn nháp nhắc nợ</b>, người phụ trách duyệt rồi mới gửi (cùng hướng với dự án thí điểm \"nhắc công nợ và báo giá\").",
        "<b>Đạt</b> khi có bản nháp đúng, <b>không email nào tự gửi</b>, và bạn nói được đã cấp quyền gì, vì sao.")),
    cau_hoi=[
        "Vì sao nên bắt đầu bằng quyền chỉ đọc?",
        "Chuyện Chrome xóa nhầm project dạy bạn điều gì về việc cấp quyền?",
        "Trong công việc của bạn, việc nào luôn phải để người bấm nút cuối cùng?",
    ],
    thong_diep="Quyền hẹp, nháp trước, người duyệt sau. Việc không hoàn tác được thì người bấm nút.",
))

BAI.append(dict(
    so=7, phan="C · Nối với công việc thật", ten="Từ thủ công đến tự động: lịch chạy, quy trình hay agent",
    phu="Chạy tay ba lần cho chắc rồi mới đặt lịch.",
    muc_tieu="Sau bài này bạn phân biệt việc nào dùng lịch, việc nào dùng công cụ nối quy trình, việc nào mới cần agent, và vẽ được sơ đồ quy trình có chỗ người duyệt.",
    y=[
        dict(t="Ba mức tự động hóa", h=bang(
            ["Mức", "Khi nào dùng", "Ví dụ"],
            ["Đặt lịch chạy", "Việc <b>giống nhau mỗi lần</b>, theo giờ", "5 giờ sáng tổng hợp thư mới gửi vào hộp thư của bạn"],
            ["Quy trình nối sẵn (Make, n8n...)", "Việc có <b>các bước biết trước</b>, có sự kiện kích hoạt", "Có form mới thì ghi vào bảng và báo tin nhắn"],
            ["Agent", "Việc cần <b>phán đoán</b>, mỗi lần mỗi khác", "Tìm hiểu một khách hàng mới rồi đề xuất cách tiếp cận"])),
        dict(t="Giới hạn cần biết", h=ul(
            "Cowork không tự biết khi có email hay tiền chuyển khoản mới. Muốn phản ứng theo sự kiện, dùng <b>lịch</b> hoặc <b>công cụ tự động hóa</b>.",
            "Quy trình cố định thì <b>ổn định, dễ đoán</b>. Agent tự quyết thì <b>linh hoạt nhưng khó đoán</b> hơn.")),
        dict(t="Bốn kiểu ghép bước hay dùng", h=ul(
            "<b>Chuỗi:</b> bước này xong rồi sang bước sau.",
            "<b>Định tuyến:</b> phân loại rồi giao cho nhánh phù hợp (thư hỏi giá, thư khiếu nại, thư khác).",
            "<b>Chạy song song:</b> làm nhiều phần cùng lúc rồi gộp.",
            "<b>Tự đánh giá:</b> một bước chấm lại kết quả bước trước.")),
        dict(t="Nguyên tắc: thủ công trước, tự động sau", h=ol(
            "Làm tay cho thật trôi.",
            "Chạy tay <b>ba lần</b> với dữ liệu thật để thấy chỗ vấp.",
            "Chỉ khi ổn mới đặt lịch hoặc nối tự động.",
            "Giữ <b>một điểm người duyệt</b> trước bước gây hậu quả.")),
    ],
    doi_chieu=dict(t="Tự động hóa khuếch đại cả lỗi", h=ul(
        "Một bước sai, chạy tự động cả trăm lần thì thành cả trăm lỗi. Vì vậy cần <b>điểm dừng</b> và <b>nhật ký</b> để xem lại.",
        "Đừng dùng agent cho việc mà quy trình cố định làm được: dễ đoán hơn và rẻ hơn.")),
    hoat_dong=dict(t="Vẽ quy trình của phòng ban (40–45 phút)", h=ol(
        "Lấy giấy, vẽ một quy trình thật của bạn, <b>tối đa 6 bước</b>.",
        "Tô một màu cho bước <b>biết trước</b> (có thể là quy trình cố định), một màu cho bước <b>cần phán đoán</b> (người hoặc agent).",
        "Đánh dấu chỗ <b>người duyệt</b> bắt buộc.",
        "Chọn một bước để chạy tay 3 lần. <b>Đạt</b> khi sơ đồ không quá 6 bước và có chỗ người duyệt.")),
    cau_hoi=[
        "Khi nào chọn lịch, khi nào chọn quy trình nối sẵn, khi nào mới cần agent?",
        "Vì sao nên chạy tay ba lần trước khi tự động?",
        "Kể một bước trong quy trình của bạn mà luôn cần người duyệt.",
    ],
    thong_diep="Thủ công trước, tự động sau, agent là lựa chọn cuối. Luôn để chỗ cho người duyệt.",
))

# ---------------------------------------------------------------- D. AN TOÀN VÀ THÍ ĐIỂM
BAI.append(dict(
    so=8, phan="D · An toàn và thí điểm", ten="Kiểm chứng, bảo mật và dự án thí điểm",
    phu="Có quy tắc dùng AI an toàn và một phiếu thí điểm đo được.",
    muc_tieu="Sau bài này bạn (1) biết ba lớp phòng thủ chống \"ảo giác\"; (2) biết dữ liệu nào không được đưa ra ngoài; (3) điền được phiếu thí điểm đủ 6 mục để trưởng phòng ký.",
    y=[
        dict(t="Ảo giác và ba lớp phòng thủ", h=ul(
            "\"Ảo giác\" là khi AI <b>nói rất tự tin điều không có thật</b> (con số, tên, trích dẫn).",
            "<b>Lớp 1 – Ngay trong câu lệnh:</b> quy tắc \"chưa xác định\" và yêu cầu trích nguồn từ tài liệu bạn đưa.",
            "<b>Lớp 2 – AI tự kiểm:</b> \"có gì không có trong văn bản gốc?\" (Bài 1).",
            "<b>Lớp 3 – Người đối chiếu:</b> với số liệu, tên, ngày: tự đối chiếu với nguồn. Không bỏ lớp này.")),
        dict(t="Dữ liệu nhạy cảm", h=ul(
            "Nhiều ngành (luật, tài chính, y tế) <b>cấm đưa dữ liệu khách ra ngoài</b>. Doanh nghiệp bạn cũng nên có quy tắc: cái gì được đưa, cái gì không.",
            "Một hướng là <b>chạy mô hình mã nguồn mở ngay trên máy hoặc máy chủ của mình</b>: ví dụ Whisper để chuyển giọng nói thành chữ, mô hình nhỏ để tóm tắt. Dữ liệu không rời khỏi máy.",
            "Mô hình chạy tại chỗ thường <b>kém hơn</b> các mô hình lớn trên mạng; chọn theo mức nhạy cảm của việc.")),
        dict(t="Hệ thống nhờ API thì đổi model là đổi hành vi", h=p(
            "Nếu phần mềm của bạn gọi AI qua API, khi nhà cung cấp đổi hoặc cập nhật model, <b>kết quả có thể đổi theo</b>. Cần có bộ câu hỏi thử cố định để kiểm lại sau mỗi lần đổi.")),
        dict(t="Chọn việc thí điểm", h=ul(
            "Chọn việc <b>lặp lại, có dữ liệu sẵn, sai không gây hậu quả nặng</b>, và đo được.",
            "Các dự án AI doanh nghiệp hay được đặt hàng: trả lời khách, tóm tắt họp, soạn báo giá, nhắc công nợ, tìm trong kho tài liệu.",
            "Việc nên chạy trước: <b>nhắc công nợ</b> và <b>kiểm báo giá</b> (gợi ý cho doanh nghiệp), vì rõ đầu vào, rõ kết quả, có người duyệt.")),
    ],
    doi_chieu=dict(t="Đừng hứa con số tiết kiệm", h=ul(
        "Các con số \"tiết kiệm bao nhiêu giờ\" trong video là <b>lời tác giả</b>. Đừng dùng làm cam kết với nhân viên hay ban giám đốc. <b>Hãy đo ngay ở công ty bạn</b>: thời gian trước và sau, số lỗi.",
        "Bài này chưa bao gồm: <b>luật bảo vệ dữ liệu cá nhân ở Việt Nam</b>, hợp đồng với nhà cung cấp AI, và số liệu hiệu quả đầu tư thật. Cần hỏi luật sư hoặc người phụ trách pháp lý trước khi đưa dữ liệu khách vào.")),
    hoat_dong=dict(t="Điền phiếu thí điểm (50 phút)", h=ol(
        "<b>Việc:</b> chọn đúng một việc.",
        "<b>Dữ liệu dùng:</b> gồm những gì, đã che gì.",
        "<b>Quyền cấp:</b> chỉ đọc hay soạn nháp, cho công cụ nào.",
        "<b>Người duyệt:</b> ai đọc và bấm nút cuối.",
        "<b>Đo gì:</b> thời gian trước/sau, số lỗi, mức hài lòng của người dùng.",
        "<b>Điều kiện dừng:</b> khi nào ngừng thí điểm (ví dụ ra quá nhiều sai sót).",
        "Đưa trưởng phòng xem. <b>Đạt</b> khi phiếu đủ 6 mục và được ký.")),
    cau_hoi=[
        "Kể ba lớp phòng thủ chống ảo giác. Lớp nào không được bỏ?",
        "Vì sao một số doanh nghiệp chọn chạy mô hình tại chỗ? Cái giá phải trả là gì?",
        "Đọc lại phiếu thí điểm của bạn: nếu thí điểm thất bại, bạn dừng ở điều kiện nào?",
    ],
    thong_diep="Kiểm ba lớp, giữ dữ liệu nhạy cảm trong tầm tay, thí điểm nhỏ có người duyệt và điều kiện dừng.",
))

DI_KHAM = (
    "<p><b>Năm quy tắc dùng AI an toàn trong công việc:</b></p>"
    + ol(
        "<b>Che dữ liệu nhạy cảm</b> (căn cước, số tài khoản, thông tin cá nhân khách) trước khi đưa vào AI.",
        "<b>AI soạn nháp, người gửi.</b> Không để AI tự gửi thư, tự chuyển tiền, tự xóa.",
        "<b>Đối chiếu con số, tên, ngày</b> với nguồn gốc trước khi dùng.",
        "<b>Cấp quyền hẹp</b>, bắt đầu bằng chỉ đọc.",
        "Việc <b>không hoàn tác được</b> luôn do người bấm nút cuối.")
    + "<p class=nho>Chưa bao gồm quy định pháp lý về dữ liệu cá nhân; hỏi người phụ trách pháp lý trước khi triển khai cho khách hàng.</p>")

OUT = dict(khoa=dict(tieu_de="AI cho người đi làm và chủ doanh nghiệp", so_bai=len(BAI)), bai=BAI, di_kham=DI_KHAM)

if __name__ == "__main__":
    goc = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "hoc-ai")
    os.makedirs(goc, exist_ok=True)
    f = os.path.join(goc, "lop.json")
    with open(f, "w", encoding="utf-8") as o:
        json.dump(OUT, o, ensure_ascii=False, separators=(",", ":"))
    print("đã ghi", os.path.normpath(f), len(BAI), "bài,", os.path.getsize(f), "byte")
