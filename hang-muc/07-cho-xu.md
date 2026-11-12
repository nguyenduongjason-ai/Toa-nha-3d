# 07. Chợ, xu nội bộ, thanh toán

**Trạng thái:** CHƯA LÀM. Tầng 8 hiện chỉ là phòng có 6 gian hàng minh họa (không có đơn hàng, không có giá).

**Đã chốt:** giai đoạn đầu chỉ bán SẢN PHẨM THẬT, chưa có vật phẩm ảo. Xu = điểm đóng + đối trừ công nợ, nhà bán quyết toán điểm sang VND, người dùng/CTV không rút tiền tự do, không blockchain. Lõi sổ cái đã có ở `../token-noi-bo` (Python) và `../token-cloudflare` (JS thuần, Durable Object, ĐÃ DEPLOY tại he-diem-noi-bo.gieo-mam-xanh.workers.dev, quản trị chưa setup). Nên nối vào đó thay vì viết lại.

**Cần làm (đề xuất):**
1. Quyết định: người mua trả tiền cho ai (trực tiếp nhà bán hay qua user). Câu này còn mở từ dự án token-noi-bo.
2. Gian hàng thật: dữ liệu sản phẩm (tên, giá, ảnh, nhà bán), mở khung xem chi tiết khi bấm gian.
3. Đơn hàng và thanh toán qua cổng/chuyển khoản của nhà bán, không giữ tiền hộ.

**Pháp lý (hỏi luật sư trước khi mở bán):** đăng ký sàn thương mại điện tử, thuế, xu có bị coi là tiền ảo/tài sản số không. Xem `../token-noi-bo/CAU-HOI-LUAT-SU.md`.

**Cấm:** không hoa hồng nhiều tầng, không thưởng theo tuyển người (user là nhà phân phối Amway).

## Đã xong 2026-11-06: cầu nối bài học → xu (bước 1)
Hai nơi ở 2 tài khoản Cloudflare khác nhau nên tòa nhà GỌI QUA MẠNG hệ điểm bằng khóa dịch vụ (không nối trực tiếp).
- Hệ điểm (`../token-cloudflare`): thêm `/api/svc/login|me|complete` (chỉ nhận khi có bí mật `SERVICE_KEY` ≥ 24 ký tự; chưa đặt thì tắt). Phạm vi hẹp: đăng nhập, xem số dư, gửi hoàn thành bài. KHÔNG có chi tiêu/chuyển điểm qua cầu này. Test: `test/cau-noi.test.js`.
- Tòa nhà: `src/diem.js` + `/api/diem/*`. Không lưu mật khẩu/số dư; chỉ cookie `diem` ký HMAC (mã + hạn 7 ngày). Giao diện: ô "xu" trong bảng bên phải + nút đăng nhập; bấm "Hoàn thành" bài thì gửi yêu cầu, quản trị hệ điểm duyệt mới cộng xu. Test: `npm test` (diem.test.js) và `node test/diem-e2e.mjs 8300 8790` (20 phép thử đạt trên 2 máy chủ cục bộ).
- CHƯA deploy, CHƯA bấm thử giao diện trong trình duyệt.

### Để bật thật (user đồng ý rồi mới làm)
1. Tạo khóa: một chuỗi ngẫu nhiên dài (ví dụ 40 ký tự) làm `SERVICE_KEY`, và một chuỗi khác làm `PHIEN_KEY`.
2. Hệ điểm (tài khoản GMX): `cd ../token-cloudflare; npx wrangler secret put SERVICE_KEY; npx wrangler deploy`.
3. Tòa nhà (tài khoản euroviaalu): `cd may-chu; npx wrangler secret put DIEM_KEY` (cùng giá trị SERVICE_KEY), `npx wrangler secret put PHIEN_KEY`.
4. Trang quản trị hệ điểm → tab Học tập: tạo khóa "Tòa nhà" và 3 bài (tầng 3, 6, 7), ghi mã bài; điền `DIEM_BAI` trong wrangler.jsonc, ví dụ `"3:1,6:2,7:3"`; rồi `npx wrangler deploy`.
5. Tạo thành viên + cấp mật khẩu, người đó đổi mật khẩu ở cổng thành viên hệ điểm một lần trước.

### Việc kế tiếp
- Bước 2 chợ tầng 8: mua bằng xu qua escrow (mở rộng cầu nối có kiểm soát: cần chốt "người mua trả tiền cho ai" và hạn mức mỗi lần mua).
- Hiện XP vẫn lưu ở trình duyệt; xu mới là thứ nằm ở máy chủ.

## Đã xong 2026-11-06: chợ tầng 8 mua bằng xu (bước 2)
User chốt: xu thanh toán toàn bộ (escrow có sẵn); người bán được trả VND qua quyết toán xu → VND. Lưu ý: như vậy tiền thật đi qua chủ hệ thống, KHÔNG phải người mua trả thẳng người bán; phải hỏi luật sư (trung gian thanh toán, sàn TMĐT) trước khi mở bán thật.
- Hệ điểm: cầu nối thêm `svc/khu|buy|orders|confirm`. Mua qua cầu nối có hạn mức ngày mỗi người (chính sách `svc_buy_cap_day`, mặc định 1.000.000 xu; chỉnh ở tab Chính sách). Đăng ký gian, thêm sản phẩm, hoàn xu vẫn chỉ ở cổng thành viên.
- Tòa nhà: nút "Chợ" trong ô xu (hiện khi đã đăng nhập): xem gian/sản phẩm, "Mua 1" (có hỏi xác nhận), "Đã nhận hàng" để nhả xu cho người bán.
- Test: hệ điểm 59 đạt; tòa nhà 46 đạt; `diem-e2e.mjs` 32/32 (gồm mua, giữ xu, xác nhận, người bán nhận). Cú pháp trang đã kiểm bằng `node --check`. CHƯA deploy, CHƯA bấm thử giao diện trên trình duyệt.
- Chưa có: mua nhiều cái một lúc (nút chỉ "Mua 1"), người bán thấy đơn trong tòa nhà (hiện xem ở cổng thành viên), hoàn xu từ tòa nhà, sản phẩm có ảnh.

## Đã xong 2026-11-06: chợ trong mô hình 3D tầng 8
Đi lại gần một trong 6 quầy ở tầng 8 thì hiện gợi ý "Gian k · tên gian: bấm E (hoặc bấm vào gợi ý)", mở bảng chợ chỉ của gian đó (có "Xem cả chợ"). Chưa đăng nhập xu thì gợi ý mời đăng nhập. Quầy thứ k ứng với gian đăng ký thứ k bên hệ điểm (xếp theo mã gian); quầy chưa có người bán hiện "chưa có người bán". Biển trên quầy vẫn ghi "Gian k" (chưa đổi thành tên gian thật).
- Thử trong Chrome thật: `node test/cho-3d-e2e.mjs [ảnh.png]` (cần hệ điểm cổng 8300 dữ liệu mới + tòa nhà cổng 8790, giống diem-e2e): đăng nhập bằng giao diện, đi tới quầy, bấm E, mua, xác nhận nhận hàng, người bán nhận xu, không lỗi JS. ĐẠT.
- Chưa làm: biển quầy hiện tên gian thật, hàng hóa 3D theo sản phẩm thật, thử trên điện thoại (chạm vào gợi ý), thử khi đông người.

## 2026-11-07: ĐÃ DEPLOY tòa nhà (bản 50831cb5)
Tòa nhà đã lên web với mã xu/chợ nhưng CHƯA có khóa, nên ô xu và chợ đang ẩn (/api/diem/me trả 501). Smoke trên web thật đạt. Còn: chạy BatCauNoi_B1.bat (tài khoản GMX) và BatCauNoi_B2.bat, điền DIEM_BAI.

## 2026-11-07: ĐÃ BẬT THẬT (user chọn để hệ điểm ở tài khoản nguyenduongjason, KHÔNG dùng GMX)
- Hệ điểm mới: https://he-diem-noi-bo.euroviaalu.workers.dev (/admin/ quản trị, / cổng thành viên). Mã khởi tạo + mật khẩu quản trị: dùng lại trong token-cloudflare/MA-KHOI-TAO.txt. Đã tạo khóa "Tòa nhà tri thức" với 3 bài (mã 1,2,3 = tầng 3,6,7; 30 xu mỗi bài). Bản GMX cũ (he-diem-noi-bo.gieo-mam-xanh) trống (0 thành viên), để nguyên, chưa xóa.
- Khóa: token-cloudflare/CAU-NOI-KHOA.txt (gitignore). Bí mật: hệ điểm SERVICE_KEY, ADMIN_TOKEN; tòa nhà DIEM_KEY, PHIEN_KEY. DIEM_BAI = "3:1,6:2,7:3".
- Tòa nhà nối hệ điểm bằng Service Binding HE_DIEM (Cloudflare không cho Worker gọi Worker cùng tài khoản qua workers.dev); không có binding thì gọi qua DIEM_URL (dùng khi chạy thử).
- Lưu ý wrangler: thư mục token-cloudflare từng nhớ tài khoản GMX (node_modules/.cache/wrangler) → đã đổi; nếu báo "Authentication error 10000" thì đặt CLOUDFLARE_ACCOUNT_ID=917cb13400bc7ac53407a2e7fa464940.
- Kiểm tra trên web thật (không tạo dữ liệu giả): đăng nhập sai mã → "Sai mã hoặc mật khẩu", gọi hệ điểm không khóa → bị chặn, smoke đạt. CHƯA thử mua/học bằng thành viên thật trên web.
- BatCauNoi_B1/B2.bat đã xóa (không cần nữa).
