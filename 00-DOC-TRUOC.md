# Tòa nhà tri thức 3D: ĐỌC FILE NÀY TRƯỚC (dự án của user, tiếng Việt)

Tòa nhà ảo 3D 10 tầng chạy trên trình duyệt: học (trực tiếp + tự học), sức khỏe / sắc đẹp / quan hệ / tài chính / nội tâm, có chợ bán sản phẩm thật. Mục tiêu 500 người cùng lúc, 2 năm sau 10.000. User cũng định xây tòa thật. User tự làm với AI, KHÔNG biết lập trình: giải thích đơn giản, đừng đổ thuật ngữ.

Muốn biết file nào nằm ở đâu: xem `BAN-DO.md` (bản đồ thư mục và mã nguồn, lập 2026-11-06).

## Đang chạy thật
- https://toa-nha-tri-thuc.euroviaalu.workers.dev (Cloudflare Workers + Durable Object, tài khoản RIÊNG nguyenduongjason, chưa có tên miền).
- Đang MỞ cho mọi người có link (user bỏ mã mời ngày 2026-11-06). Cổng mã vẫn còn trong code: bật lại bằng `npx wrangler secret put MA_MOI`.
- **2026-12-10: ĐÃ deploy toàn bộ `may-chu/` (Version ce21f31a-cd28-47f3-a5ef-1562e0db6ee4; bản trước ba08c44c-c488-41d9-92d0-61f3e35f2ce9 của 2026-12-08, quay lui bằng `npx wrangler rollback`): Tiếng Anh người lớn kiểu Duolingo (con đường, luyện tập, điểm, chuỗi ngày, ôn tập, Kho từ 1.468 từ, 25 từ mỗi bài), bảng xếp hạng tuần (Durable Object BangXepHang, migration v10), bản sửa bảo mật tài khoản, bỏ nút Sang tòa nhà Amway. Smoke thật đạt hết; npm test 177/177 (sau `npm ci`).**
- **2026-12-08: ĐÃ deploy (Version ba08c44c): khu đô thị ẩn tòa Amway; bản này cũng đưa tài khoản tòa nhà + sổ người mời (migration v8, v9) lên web.**
- **2026-11-22: ĐÃ deploy toàn bộ `may-chu/` (Version cc40eb3d-b4e8-4a34-8851-6ba20056e238; bản trước 2fc65970): sở thú thú thật GLB (có ghi công trong sổ tem), đồ quán cà phê Kenney, cây/thế giới khu đô thị. Smoke thật đạt hết; test 125/125.**
- **2026-11-20: ĐÃ deploy toàn bộ `may-chu/` (Version e8c69738-cf52-4bac-aab6-962621993f3e): quán cà phê + gọi nhóm theo bàn, sở thú làm đẹp, lớp sức khỏe, lớp AI, hoc-khoa.**
- **2026-11-13: ĐÃ deploy toàn bộ `may-chu/` (Version 438b8c19-5311-458d-993a-ca344acd2e29; bản trước 7121e8a7-d5fc-406e-8ff4-0a01968c3a16, quay lui bằng `npx wrangler rollback`).** Mọi chữ "CHƯA deploy" bên dưới/trong hang-muc/ ghi trước ngày này nghĩa là ĐÃ lên web 2026-11-13, trừ hệ điểm (`token-cloudflare`, worker riêng, chưa deploy bản mới) và cố vấn AI (chưa có khóa, vẫn dùng kịch bản). Smoke thật: đạt tới bước "nguồn lạ 403"; bước 50 kết nối cùng IP bị giới hạn 429 (giới hạn mới, bình thường). Chưa thử điện thoại thật.
- Mã nguồn: `may-chu/` (làm việc trong đây, `npm install` đã chạy).

## Lệnh hay dùng (trong may-chu/)
- `npm test` (6 test đơn vị, 1 giây).
- Chạy thử trên máy: `ChayThu.bat` hoặc `npx wrangler dev --local --port 8787`. Kiểm tra: `node test/smoke.mjs 8787`. Xong PHẢI tắt `workerd` (PowerShell: tìm tiến trình giữ cổng 8787).
- Kiểm tra bản đã deploy: `HOST=toa-nha-tri-thuc.euroviaalu.workers.dev node test/smoke.mjs` (16 phép thử qua mạng thật).
- Deploy: `npx wrangler deploy`. User đã đồng ý chung cho việc cập nhật app này; đổi tài khoản, tên miền, hay có phí thì hỏi lại.

## Hạng mục (mỗi cuộc trò chuyện chỉ làm MỘT, đọc đúng file của nó)
| File | Hạng mục |
|---|---|
| hang-muc/01-may-chu-phong.md | Máy chủ phòng, chat, giao thức |
| hang-muc/02-canh-noi-that.md | Cảnh 3D, nội thất 10 tầng (canh.js) |
| hang-muc/03-nhan-vat.md | Nhân vật: 17 vai người Việt (MakeHuman, có em bé, thiếu niên, lớn tuổi) + TỦ ĐỒ tự chọn đồ (2026-11-09, CHƯA deploy); CHIBI trong tòa nhà + dấu hiệu thầy cô bằng mã MA_GV (2026-11-11, CHƯA deploy) |
| hang-muc/04-giao-dien.md | Giao diện, điều khiển, mạng phía trình duyệt (index.html) |
| hang-muc/05-noi-dung-hoc.md | Bài học các tầng (bai-hoc.js) |
| hang-muc/06-dang-nhap-bao-cao.md | Đăng nhập, lưu điểm, báo cáo/chặn người; TÀI KHOẢN TÒA NHÀ tự đăng ký (src/tai-khoan.js + public/tai-khoan.js) XONG 2026-11-20, ĐÃ lên web cùng bản 2026-12-08; bản sửa bảo mật lên web 2026-12-10 |
| hang-muc/07-cho-xu.md | Chợ, xu nội bộ, thanh toán; cầu nối bài học → xu + chợ 3D tầng 8; ĐÃ BẬT THẬT 2026-11-07, hệ điểm ở he-diem-noi-bo.euroviaalu.workers.dev (cùng tài khoản) |
| hang-muc/08-video-buoi-giang.md | Video buổi giảng trực tiếp |
| hang-muc/09-noi-chuyen-giong-noi.md | Nói chuyện với cố vấn bằng micro (co-van.js, tuong-tac.js); XONG bản kịch bản + cố vấn AI Claude (chưa có khóa) 2026-11-06, CHƯA deploy; user chạy DatKhoaAI.bat rồi DuaLenWeb.bat |
| hang-muc/10-giang-duong-va-phong-nho.md | Giảng đường 10 đến 500 người xem + phòng nhỏ 5 đến 10 người nói chuyện bằng giọng với nhau; MỚI CÓ KẾ HOẠCH (2026-11-06), chưa viết mã; chờ user chọn làm A (link phát ngoài) hay B (phòng nhỏ) trước |
| (10 cập nhật) | Gọi giọng 1-1 + nhắn riêng + link video ký sẵn (mã xong 2026-11-06); chuông/khung gọi to + bong bóng chạm mặt thì chào (2026-11-11, CHƯA deploy); cài Xeon theo may-xeon/HUONG-DAN-CAI-XEON.md |
| hang-muc/11-khu-do-thi.md | Khu đô thị 3D dựng từ ảnh phối cảnh (khu-do-thi.html, kdt-*.js): bay quanh, đi bộ, bơi, đám đông, đổi giờ; XONG bản đầu 2026-11-06, CHƯA deploy; `node test/khu-do-thi-e2e.mjs` |
| hang-muc/12-lop-tieng-anh-cho-be.md | Lớp tiếng Anh cho 2 con của user (6 tuổi lớp 1, 3 tuổi): tieng-anh.html, tài khoản gia đình /api/be, 380 giọng đọc; XONG + e2e đạt 2026-11-08, CHƯA deploy |
| hang-muc/14-phong-ket-noi.md | Phòng kết nối (tầng 1): bảng tin cần / có / tặng / đổi / tìm người, chỉ kết nối không giữ tiền, liên hệ chỉ lộ cho người được chọn; XONG bản đầu + test + Chrome 2026-11-15, CHƯA deploy, còn câu hỏi luật sư |
KE-HOACH.md dài và là lịch sử quyết định: KHÔNG đọc hết, chỉ `Grep "^## "` rồi đọc đúng mục.

## Bộ trợ lý (lập 2026-11-11; bản chạy ở `C:\Users\PC2\.claude\agents` và `\skills`, bản lưu ở `tro-ly/`)
- Lệnh: `/toa-nha-tinh-hinh` (đang ở đâu, làm gì tiếp), `/toa-nha-hang-muc <số>` (làm một hạng mục đúng quy trình), `/toa-nha-dua-len-web` (deploy an toàn, chỉ khi user gọi).
- Agent: `kiem-thu-toa-nha` (test, không sửa mã), `chup-xem-toa-nha` (chụp và nhận xét hình), `soan-bai-hoc-toa-nha` (nháp bài học từ wiki vào `noi-dung-nhap/`), `bao-mat-toa-nha` (rà bảo mật chỉ đọc).
- Công cụ KHÔNG tốn token (user bấm đúp trong `may-chu/`, mã ở `may-chu/tools/`): `KiemThu.bat` (kết quả ngắn ở `kiem-thu/KET-QUA.md`; cổng trống ngẫu nhiên + dữ liệu tạm), `ChupTang.bat` (ảnh ở `tu-lieu/chup/<ngày>/`), `SoanBaiNhap.bat` (Ollama gemma3:12b soạn nháp từ wiki vào `noi-dung-nhap/tang-N/`). Ưu tiên dùng các công cụ này trước khi gọi agent; khi user đưa `KET-QUA.md` thì đọc file đó, đừng chạy lại cả bộ.
- Sửa trợ lý: sửa bản ở `C:\Users\PC2\.claude\...` rồi chép lại vào `tro-ly/`.

## Quy tắc làm việc (tiết kiệm token)
1. Đọc file hạng mục trước, đừng đọc cả mã. Dùng Grep rồi Read có offset/limit; `canh.js` ~32 KB, `index.html` ~25 KB.
2. Không đọc `node_modules/`, `public/three.min.js` (670 KB), `package-lock.json`.
3. Sửa bằng Edit từng chỗ nhỏ, không viết lại cả file. Nếu file vừa bị công cụ khác sửa thì Read lại một đoạn trước khi Edit.
4. Gộp thay đổi rồi mới kiểm tra một lần. Ảnh chụp màn hình: tối đa 1 đến 2 ảnh mỗi đợt (xem mục "Chụp thử" ở hạng mục 02).
5. Cuối mỗi đợt: cập nhật mục "Đã xong / Việc kế tiếp" trong file hạng mục (vài dòng), không viết nhật ký dài.
6. Việc viết nội dung hàng loạt (bài học) nên giao cho Qwen cục bộ hoặc để user soạn.

## Quyết định đã chốt của user (đừng hỏi lại)
- Font giao diện: Times New Roman.
- Học trực tiếp + tự học theo bài; giảng viên là các thầy cô đã từng dạy.
- Giai đoạn đầu chỉ bán sản phẩm thật, CHƯA có vật phẩm ảo.
- Xu/điểm là "điểm đóng + đối trừ công nợ", không blockchain (xem ../token-noi-bo). Không thưởng/hoa hồng theo tuyển người (user là nhà phân phối Amway).
- Nội dung sức khỏe luôn kèm cảnh báo "không thay thế bác sĩ". Bằng cấp ghi rõ là chứng nhận nội bộ, không phải văn bằng nhà nước.
- Hiện có ~10 người đầu tiên: thử 10, rồi 50, rồi 100 người thật trước khi nghĩ tới 500.

## Chưa tra, cần luật sư
Đăng ký sàn thương mại điện tử, xu/vật phẩm có bị coi là tài sản số không, dữ liệu cá nhân (sức khỏe/tài chính). Mới trả lời theo hiểu biết chung.

## Bẫy đã gặp (Windows, Git Bash)
- Node `fetch` không gửi được header Upgrade: dùng `http.request` cho phép thử WebSocket.
- Đường dẫn Git Bash bị đổi khi in ra (`/` thành `C:/Program Files/Git/`): chỉ là hiển thị.
- `wrangler dev` cũ còn chạy giữ cổng 8787 sẽ làm phép thử chạy nhầm bản cũ: luôn kiểm tra cổng trống trước.
