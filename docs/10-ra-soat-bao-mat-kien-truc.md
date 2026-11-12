# 10. Rà soát bảo mật hệ điểm và kiến trúc dài hạn (2026-11-10)

Mục tiêu người chủ dự án đặt ra: hệ điểm an toàn, kiến trúc phát triển được lâu dài, hướng tới hàng triệu người truy cập sau 5 năm.

## Phạm vi và cách làm

Đã đọc toàn bộ mã máy chủ của:

- Hệ điểm: `token-cloudflare/src/` (`ledger-core.js`, `app-core.js`, `core-do.js`, `worker.js`).
- Cầu nối tòa nhà: `toa-nha-3d/may-chu/src/` (`diem.js`, `cong.js`, `worker.js`, `phong.js`).
- Máy chủ game: `metaverse/dich-vu-chung/nakama/modules/` (`main.lua`, `bai_hoc.lua`), `metaverse/cau-noi-game/src/worker.js`, cấu hình Xeon.

Bảy phát hiện về hệ điểm đã được **chạy kiểm chứng** trên lõi thật trong bộ nhớ (không đụng dữ liệu thật); các mục đó ghi "đã kiểm chứng". Bản đang chạy trên web chỉ được hỏi bằng vài yêu cầu đọc công khai.

Chưa rà soát: mã 3D phía trình duyệt (`public/*.js`, mới chỉ tìm nhanh), `lop-tieng-anh.js`, `co-van-ai.js`, AI gateway, mã C++ của UE5, cài đặt tài khoản Cloudflare, cấu hình đang chạy trên Xeon. Chưa thử xâm nhập bản thật.

## Kết luận ngắn

1. **Lõi sổ cái viết đúng hướng**: bút toán kép, chỉ ghi thêm, số nguyên, mọi nghiệp vụ là một giao dịch nguyên khối, có đối soát. Đây là nền tốt để giữ lâu dài.
2. **Lớp bao quanh lõi chưa đủ an toàn để mở rộng người dùng**: có 6 điểm yếu mức Cao, phần lớn sửa được trong vài ngày.
3. **Kiến trúc hiện tại không lên được hàng triệu người**: cả "ngân hàng", tài khoản, phiên đăng nhập, chợ và nhịp xem video nằm trong một Durable Object duy nhất, và nhiều phép tính quét lại toàn bộ sổ. Phải tách dần theo giai đoạn (mục C), không cần làm ngay.
4. Điểm mạnh quan trọng nhất hiện nay: **điểm chỉ thành tiền thật khi chủ hệ thống tự tay chuyển khoản**. Kẻ gian chiếm được điểm vẫn chưa rút được tiền. Phải giữ nguyên tắc này cho tới khi các mục Cao được sửa.

## A. Mức Cao: nên sửa trước khi thêm người dùng

| # | Vấn đề | Hậu quả | Hướng sửa |
|---|---|---|---|
| A1 | **Bản đang chạy trên web chưa có 2 lớp, chuỗi băm, hạn mức ngày.** `/api/totp` và `/api/chain` trên bản thật trả 404; các phần này mới nằm trong mã trên máy. Quản trị chỉ có một mật khẩu; bộ đếm chống dò chỉ theo IP và nằm trong bộ nhớ (`app-core.js:112`), đổi IP là thử tiếp được. Hạn mức phát hành mặc định bằng 0, tức không giới hạn (đã kiểm chứng: phát 2 tỷ điểm liên tiếp không bị chặn). | Lộ hoặc dò ra mật khẩu quản trị là phát điểm, chuyển điểm giữa mọi ví tùy ý. | Triển khai phần đã viết; bật 2 lớp; đặt `max_issue_per_day`; lưu bộ đếm sai mật khẩu vào cơ sở dữ liệu và khóa lũy tiến. |
| A2 | **Khóa dịch vụ của tòa nhà có quyền tiêu thay mọi ví.** `/api/svc/buy` và `/api/svc/confirm` chỉ nhận mã thành viên, không cần bằng chứng người đó đã đăng nhập (`worker.js:185-187`). Đã kiểm chứng: ví nạn nhân 500.000 điểm chuyển hết sang gian hàng kẻ gian. Hạn mức mặc định 1.000.000 điểm/người/ngày, với 1 điểm = 1.000 đ là 1 tỷ đồng. | Lộ khóa, hoặc tòa nhà bị chiếm, kết hợp một gian hàng thông đồng là rút sạch ví thành viên. | Hệ điểm cấp "vé ủy quyền" có chữ ký, hạn ngắn khi thành viên đăng nhập; mọi lệnh tiêu phải kèm vé. Hạ `svc_buy_cap_day` xuống mức sát thực tế ngay bây giờ. |
| A3 | **Cổng thành viên không khóa theo mã.** Bộ đếm theo cặp IP + mã (`app-core.js:225`); đã kiểm chứng 500 lần thử từ 500 IP vào một mã, không lần nào bị chặn. Mã thành viên lại theo số thứ tự (CTV001, NB001), mật khẩu chỉ cần 8 ký tự. | Thử một mật khẩu phổ biến lên hàng loạt mã là trúng người đặt mật khẩu yếu. | Đếm theo mã, lưu bền, khóa lũy tiến; thêm Turnstile; kiểm tra mật khẩu phổ biến. |
| A4 | **Làm sập hệ điểm bằng mã dài.** Mã thành viên gửi lên không giới hạn độ dài và được giữ làm khóa trong bộ đếm (`worker.js:241`, `app-core.js:117`). Đã kiểm chứng: 2.000 yêu cầu sai giữ khoảng 100 MB, trong khi một Durable Object có khoảng 128 MB. | Người lạ không cần tài khoản làm cả hệ điểm khởi động lại liên tục; mỗi lần như vậy bộ đếm chống dò cũng về 0. | Chỉ nhận mã khớp `^[A-Z0-9_-]{1,32}$` ngay ở Worker; giới hạn kích thước bộ đếm. |
| A5 | **Chưa có sao lưu tự động ra ngoài cho sổ điểm**, và mã nguồn của bản đang chạy phần lớn chưa commit, kho git không có bản từ xa. Máy Xeon (nơi giữ bản sao lưu và khóa game) đang để mở mật khẩu SSH và Portainer theo lựa chọn trước đây. | Mất tài khoản Cloudflare hoặc xóa nhầm là mất sổ; Xeon bị chiếm thì bản sao lưu bị xóa và khóa game bị lộ cùng lúc. | Xuất sổ mã hóa hằng ngày ra ít nhất 2 nơi; diễn tập khôi phục; commit và đẩy lên kho riêng tư; cân nhắc lại việc không gia cố Xeon. |
| A6 | **Không có giới hạn tốc độ ở biên.** Mọi yêu cầu, kể cả chưa đăng nhập (`/api/khu/public`, `/api/m/status`), đều vào cùng một Durable Object. | Gửi dồn dập là sổ điểm chậm hoặc đứng cho tất cả mọi người. | Tên miền riêng để dùng tường lửa và giới hạn tốc độ của Cloudflare; đệm kết quả công khai; yêu cầu chưa đăng nhập không chạm sổ. |

**Cập nhật A1 (2026-11-10, sau rà soát):** phần 2 lớp, chuỗi băm, hạn mức ngày đã được triển khai lên bản thật (93 kiểm thử + kiểm thử HTTP cục bộ đạt; `/api/totp` và `/api/chain` trên web giờ trả 401 thay vì 404). Còn ba việc chỉ người chủ làm được: bật 2 lớp trong Cài đặt, đặt "Hạn mức phát hành 24 giờ" (đang là 0, tức chưa giới hạn), và cấp token Telegram để mã neo gửi ra ngoài. Phần bộ đếm chống dò mật khẩu của A1 chưa sửa.

**Cập nhật A2, A3, A4 (2026-11-10, đã sửa trong mã, CHƯA deploy):** vé ủy quyền cho lệnh mua/xác nhận/xem đơn, khóa theo mã dùng chung hai cổng và bộ đếm lưu bền, chặn mã thành viên dài (chi tiết và cách deploy ở `token-cloudflare/VE-UY-QUYEN.md`). Đã kiểm chứng lại bằng bài thử xuyên suốt hai dịch vụ chạy cục bộ: khóa dịch vụ một mình không mua được, vé giả và vé của mã khác bị từ chối, gửi mã 90.000 ký tự không làm hệ điểm sập. Còn lại ở mức Cao: A5 (sao lưu, kho git), A6 (giới hạn tốc độ ở biên, cần tên miền) và phần bộ đếm chống dò của quản trị chỉ theo IP.

## B. Mức Trung bình

| # | Vấn đề | Hướng sửa |
|---|---|---|
| B1 | **Đảo bút toán không phân loại** (`ledger-core.js:224`). Đã kiểm chứng: đảo bút toán quyết toán trả lại 100 điểm cho nhà bán dù đã chuyển VND, dòng quyết toán vẫn còn. Đảo bút toán giữ escrow làm đơn kẹt vĩnh viễn và đối soát báo lệch. | Chỉ cho đảo `mint` và `transfer`; quyết toán và escrow có quy trình hủy riêng. |
| B2 | **Mở escrow gọi lại cùng mã chống trùng sinh escrow "ma"** (`ledger-core.js:233`). Đã kiểm chứng: 2 dòng escrow, sổ chỉ giữ 1, đối soát báo lệch. Không mất điểm. | Kiểm tra mã chống trùng trước khi tạo dòng escrow. |
| B3 | Mua hàng không có mã chống trùng (`app-core.js:649`): mạng chập chờn, bấm lại là thành 2 đơn. | Trình duyệt sinh mã cho mỗi lần bấm mua, máy chủ từ chối mã lặp. |
| B4 | Khóa game xem được tên, vai trò, số dư của **bất kỳ** mã nào (`svcMe` chỉ cần mã). Khóa này nằm trên Xeon. | Dùng chung cơ chế vé ủy quyền ở A2. |
| B5 | Chuỗi băm chỉ phủ bút toán. Bảng nhật ký quản trị, chính sách, escrow, quyết toán, đơn hàng, thành viên vẫn sửa được. Mã neo chưa gửi ra ngoài (chưa có token Telegram) nên chưa chống được người trong cuộc. | Đưa nhật ký và thay đổi chính sách vào chuỗi; bật gửi mã neo. |
| B6 | Một tài khoản quản trị dùng chung: không biết ai làm gì, không có vai trò, không có hai người duyệt cho phát điểm lớn và quyết toán. | Tài khoản quản trị theo người, phân vai, hai người duyệt cho thao tác tiền. |
| B7 | Băm mật khẩu PBKDF2 100.000 vòng, thấp hơn khuyến nghị hiện hành vì giới hạn của Workers. | Khi tách dịch vụ danh tính (mục C) thì chuyển sang passkey hoặc OTP, hoặc băm mạnh hơn ở nơi khác. |
| B8 | Tòa nhà trên web không có header CSP (đã kiểm tra bản thật), trong khi phía trình duyệt có khoảng 60 chỗ dùng `innerHTML` (chưa soát từng chỗ). Cookie 7 ngày không thu hồi được. | Thêm CSP như hệ điểm; phiên có định danh để thu hồi. |
| B9 | Nakama: chưa chặn `UpdateAccount` (đổi tên hiển thị thành tên người khác); tính năng trò chuyện, nhóm mặc định còn mở; RPC hỏi NPC không giới hạn theo người. Địa chỉ gốc dựa vào dịch vụ miễn phí sslip.io; chứng chỉ hết hạn khoảng 2027-02-06 và chưa tự gia hạn. | Chặn các lệnh không dùng; giới hạn theo người; tên miền riêng; tự gia hạn chứng chỉ. |
| B10 | Tầng sổ cái không tự kiểm số dương ở `mint`, `burn`, `transfer`, `escrowOpen`; hiện dựa vào tầng gọi. | Kiểm tra ngay trong sổ cái để lớp ngoài có sót cũng không lọt. |

## C. Kiến trúc cho hàng triệu người

### Vì sao hình dạng hiện tại có trần

- **Một Durable Object giữ tất cả**: sổ điểm, thành viên, phiên đăng nhập, chợ, tiến độ xem video. Nó xử lý tuần tự từng yêu cầu, có giới hạn dung lượng, và nằm ở một vị trí địa lý. Riêng nhịp xem video (mỗi người vài chục giây gửi một lần) đã đủ làm nghẽn khi có vài chục nghìn người xem cùng lúc.
- **Nhiều phép tính quét lại toàn bộ sổ**: số dư là tổng mọi bút toán của tài khoản (`ledger-core.js:166`); hạn mức phát hành quét cả nhật ký, không có chỉ mục theo thời gian (`:197`); kiểm tra chuỗi băm nạp toàn bộ sổ vào bộ nhớ (`:108`); trang quản trị gọi đối soát toàn sổ mỗi lần mở (`app-core.js:517`); xuất dữ liệu trả mọi bảng trong một phản hồi (`:529`). Càng nhiều giao dịch càng chậm, cho tới lúc vượt giới hạn.
- **Duyệt tay từng bài học**: không thể duyệt tay khi có hàng trăm nghìn người học.
- **Thành viên do quản trị tạo tay**: chưa có đăng ký, xác minh, khôi phục tài khoản.
- **Hai hệ thời gian thực, hai kiểu phiên**: phòng trên Cloudflare cho web, Nakama cho UE5. Theo hiểu biết của tôi, Nakama bản mã nguồn mở chạy một máy; chạy cụm cần bản trả phí. Cần kiểm tra lại trước khi dựa vào nó cho quy mô lớn.

Chưa có số đo tải nào, nên các ngưỡng dưới đây là ước lượng để lập kế hoạch, không phải cam kết.

### Hình dạng nên hướng tới

Năm khối tách rời, nói chuyện qua giao diện ổn định, để thay ruột từng khối mà không dựng lại cả hệ thống:

1. **Danh tính**: đăng ký, đăng nhập, phiên, thu hồi, khôi phục. Cấp vé có chữ ký, hạn ngắn; các dịch vụ khác kiểm vé tại biên, không hỏi sổ điểm.
2. **Sổ điểm**: chỉ giữ tiền. Số dư lưu sẵn theo tài khoản, có chỉ mục; mọi lệnh có mã chống trùng. Về sau chia theo ví, chuyển giữa các mảnh theo hai pha.
3. **Luật thưởng**: tự động cộng điểm theo sự kiện đã được máy chủ kiểm chứng, trong ngân sách (mỗi người/ngày, mỗi bài, toàn hệ/ngày), kèm phát hiện gian lận. Duyệt tay chỉ còn cho trường hợp bất thường.
4. **Thế giới thời gian thực**: phòng nhỏ, lọc theo vùng quan tâm, tách người tham gia khỏi người xem (đã nêu ở tài liệu 06). Không bao giờ chạm trực tiếp vào tiền, chỉ phát sự kiện.
5. **Vận hành**: tên miền riêng, môi trường thử, kiểm thử tự động, giám sát và cảnh báo, sao lưu có diễn tập, xoay khóa, tài khoản Cloudflare thuộc tổ chức với hơn một người quản trị.

### Lộ trình theo ngưỡng

| Giai đoạn | Quy mô | Việc chính |
|---|---|---|
| 0. Vá | hiện tại (vài chục người) | Mục A và B1–B3. Vài ngày làm việc. |
| 1. Vững | tới khoảng 1.000 | Vé ủy quyền cho cầu nối; tên miền, giới hạn tốc độ, Turnstile; số dư lưu sẵn và chỉ mục; quản trị theo người; thử tải lần đầu. |
| 2. Tách | tới khoảng 50.000 | Tách danh tính, chợ, tiến độ học ra khỏi sổ điểm; luật thưởng tự động có ngân sách; môi trường thử, giám sát; quyết định một hay hai hệ thời gian thực. |
| 3. Chia | tới khoảng 500.000 | Chia sổ điểm theo ví; bản đọc riêng cho báo cáo; nhiều vùng; kiểm toán bảo mật độc lập và thử xâm nhập trước khi mở rộng công khai. |
| 4. Triệu | hơn 1 triệu | Phần lớn là xem một chiều qua CDN; đội vận hành trực; chương trình báo lỗi bảo mật. |

Mỗi giai đoạn chỉ bắt đầu khi giai đoạn trước đã đo được, đúng nguyên tắc ở tài liệu 06.

### Pháp lý tăng theo quy mô

Điểm quy đổi được VND cho nhà bán và escrow có thể bị xem là trung gian thanh toán; dữ liệu trẻ em và dữ liệu cá nhân thuộc phạm vi luật bảo vệ dữ liệu cá nhân. Ở quy mô lớn đây là rủi ro lớn hơn mọi lỗi kỹ thuật. Cần luật sư xác nhận trước giai đoạn 2 (đã có `token-noi-bo/CAU-HOI-LUAT-SU.md`).

## D. Việc cần người chủ quyết định

1. Có triển khai ngay phần 2 lớp, chuỗi băm, hạn mức ngày đã viết sẵn không (A1)?
2. Hạn mức mua qua tòa nhà mỗi người mỗi ngày nên là bao nhiêu điểm (A2)?
3. Có mua tên miền riêng không (mở khóa cho A6, B9, Turnstile, bảo vệ trang quản trị)?
4. Có gia cố máy Xeon không, hay chuyển khóa game và bản sao lưu đi nơi khác (A5)?
5. Mã nguồn đẩy lên kho riêng tư nào (A5)?
