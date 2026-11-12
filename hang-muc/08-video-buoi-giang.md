# 08. Video buổi giảng trực tiếp

**Trạng thái:** CHƯA LÀM. Hội trường tầng 2 (200 ghế, sân khấu, màn chiếu) mới là cảnh tĩnh; màn chiếu chỉ là hình chữ "Buổi giảng trực tiếp".

**Nhu cầu:** 500 người xem cùng lúc (sau đó 10.000), học trực tiếp và xem lại bản ghi.

**Ước lượng chi phí (rõ ràng là phỏng chừng):** 500 người xem ở 1,5 Mbps cần khoảng 750 Mbps; 10.000 người khoảng 15 Gbps. Phát video là khoản tốn nhất, phải tính trước.

**Phương án để cân nhắc:**
1. Giai đoạn đầu (10 đến 100 người): phát bản ghi sẵn hoặc đặt link phát trực tiếp ngoài (YouTube/Zoom) hiển thị trên màn chiếu, chi phí gần như bằng 0. Rẻ nhất, nên làm trước.
2. Cloudflare Stream hoặc phát HLS qua CDN khi đông người (tính phí theo phút phát).
3. Không dùng kết nối trực tiếp giữa người xem (không chịu nổi 500 người).
Video buổi giảng cũ có sẵn ở `G:\` (video) và `F:\TRITHUC_DUONG\raw\`; cần thỏa thuận quyền sử dụng với các thầy cô trước khi phát công khai.

**Cập nhật 2026-11-06:** user chốt nhu cầu giảng cho 10 đến 500 người xem + phòng nhỏ 5 đến 10 người thảo luận. Kế hoạch chi tiết, chi phí ước tính và các giai đoạn A/B/C nằm ở `10-giang-duong-va-phong-nho.md` (làm hạng mục đó, không làm ở đây).

**Việc kế tiếp:** user chốt chọn phương án 1 hay 2; đặt khung video lên màn chiếu trong canh.js (hall) hoặc mở cửa sổ phát riêng trong index.html.

**Lưu ý kỹ thuật:** R2 của Cloudflare chưa được bật trên tài khoản (tốn tiền, user phải tự bật); xem `../token-cloudflare/TAI-VIDEO.md` để biết cách phát có Range, tiến độ xem chống tua.

**Cập nhật 2026-11-06 (tối): MÀN CHIẾU HỘI TRƯỜNG ĐÃ CHẠY.** `public/man-chieu.js` + `man-chieu.json` (danh sách video: `{"video":[{"ten":"Bài 1","f":"khoa1/bai1.mp4"},{"ten":"Trực tiếp","yt":"ID"}]}`). Ở tầng 2 hiện bảng "Màn chiếu": chọn video hoặc dán link. mp4/webm (kho Xeon qua /api/video, hoặc link trực tiếp) chiếu THẲNG lên màn 3D (VideoTexture, cần CORS: nginx đã có Access-Control-Allow-Origin); YouTube mở khung nổi. ⤢ phóng to có thanh tua. canh.js gán `window.manChieu` = mặt phẳng màn. Test: `node test/man-chieu-e2e.mjs 8787` (7 đạt, Chrome thật). CHƯA: đồng bộ cả phòng (mỗi người tự bấm; muốn "thầy bật cho mọi người" cần phân quyền người điều khiển, hạng mục 06), chưa thử với kho Xeon thật hay YouTube thật, mobile Safari chưa thử.

**Cập nhật 2026-11-11: HỌC BẰNG VIDEO Ở TẦNG 7 (CHƯA deploy).** 7 video "Thấu hiểu nội tâm" (kịch bản ở `F:\video-system\videos\noi-tam-chang-1..7`, nội dung ở `noi-dung-nhap/tang-7/lo-trinh-noi-tam-7-chang.md`, bản nháp chờ thầy Toàn duyệt) dựng bằng video-system, xuất 720p nhẹ (~6 MB mỗi video) vào `public/video/noi-tam/chang-N.mp4`. `public/hoc-video.js` + `hoc-video.json` (khóa = số tầng): ở tầng 7 hiện nút "▶ Bắt đầu học" → màn hình lớn phủ cả trang, phát video, chọn chặng bằng số 1–7, xem xong chặng này mới mở chặng kế (lưu trong localStorage; thêm `?mo=1` để mở hết khi thử). Test: `node test/hoc-video-e2e.mjs 8787` (9 đạt; xem xong là GIẢ LẬP sự kiện vì `wrangler dev` không trả Range nên không tua được). CHƯA: thu âm bài ngộ ra (chỉ người học nghe lại), 3 câu kiểm tra, cộng điểm, thử trên điện thoại thật, kiểm tra Range trên bản deploy thật, thầy Toàn duyệt. Chưa có thanh "đã xem" đồng bộ lên máy chủ (mỗi trình duyệt tự nhớ).
