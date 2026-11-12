# 03. Nhân vật

**Là gì:** 8 mẫu nhân vật hiện đại, chuyên nghiệp, tỉ lệ người thật, dựng bằng hình khối Three.js (không dùng mô hình ngoài).

**File:** `may-chu/public/avatar.js` (~13 KB), `public/nhan-vat.html` (trang trưng bày, địa chỉ `/nhan-vat`).
- `NHAN_VAT[]`: dữ liệu 8 mẫu (tên, vai, giới, da, tóc, áo, quần, giày, phụ kiện `pk`). Muốn thêm hay đổi mẫu thì sửa mảng này (và nhánh trang phục trong `makeAvatar` nếu là kiểu áo mới).
- `MAU_AO`: 5 bảng màu áo (số 0 = màu gốc). Áo blouse và sơ mi trắng không đổi màu.
- `makeAvatar(idx, colorIdx, scale)`: trả về Group có `userData {body,armL,armR,legL,legR,phase}` để `animatePerson` (canh.js) làm chân tay.
- `nhan-vat.html?foc=N&q=low` phóng cận nhân vật N để kiểm tra chi tiết.

**Dùng ở đâu:** người chơi và người khác (index.html, scale 1,3), cố vấn mỗi tầng (canh.js, `NPC_AV`), máy chủ lưu `av` 0 đến 7 (hạng mục 01).

**Quy ước:** mẫu nhân vật phải nằm trong 0 đến 7; nếu đổi số lượng phải đổi `SO_NHANVAT` ở `src/giao-thuc.js` và test.

**Đã xong:** 8 mẫu, 5 màu, đi bộ, trang trưng bày, chọn trong tòa nhà (nút ‹ ›), đồng bộ cho người khác. Đã sửa nhiễu mặt, viền áo răng cưa, tà áo dài.

**Việc kế tiếp:** user chưa xem, đợi góp ý (tóc, trang phục, tỉ lệ); chưa chụp cận cảnh lại sau chỉnh sửa; ý tưởng: tạo nhân vật tự do (chọn tóc/áo/giày riêng), cử chỉ (vẫy tay, ngồi), nhân vật thật cho từng thầy cô.

**Biểu cảm và mẫu Việt (2026-11-06):** `avatar.js` có 12 mẫu (8 công sở + 4 mẫu trẻ người Việt, số 8 đến 11), mặt có biểu cảm: `setBieuCam(g,"happy",3)` đổi nét mặt, `animFace(g)` chạy mỗi khung (đã nối vào `animatePerson`). Máy chủ: `SO_NHANVAT = 12`.

**Cố vấn bằng VRM (2026-11-07):** `public/vrm-co-van.js` + `vrm-bundle.js` (GLTFLoader + three-vrm, đóng gói bằng esbuild). Bỏ file .vrm vào `public/vrm/` và ghi tên vào `public/vrm/manifest.js` (xem `public/vrm/HUONG-DAN.md`). Chưa có file thì không thay đổi gì. Thử nhanh: `?vrm=vrm/ten.vrm`. Đã thử với một mô hình mẫu công khai trên máy, KHÔNG để lại trong thư mục. Chưa deploy mã này.

**Cấm:** không dùng ảnh/mô hình của người thật khi chưa có sự đồng ý của người đó.

**Nhân vật .glb Quaternius (2026-11-09, user chọn hướng A: toàn bộ dùng Quaternius CC0). XONG trên máy, CHƯA deploy, user chưa tự xem:**
- `public/nhan-vat-glb.js` (nạp sau avatar.js ở index, nhan-vat, khu-do-thi, tieng-anh) gói `makeAvatar`: vẫn trả nhân vật khối, tải `.glb` xong thì gắn vào và giấu khối. Động tác Idle/Walk/Run tự chọn theo tốc độ di chuyển thật HOẶC độ đung đưa chân khối (trang cũ bước tại chỗ). `NVGLB.dongTac(g,"Wave")`. Tắt: `?nv=0`. Lỗi thì giữ khối. Cố vấn có VRM thì VRM thắng.
- `public/nhan-vat/ds.js`: 12 mẫu -> 6 file (nam-vest, nam-thuong, nam-hoodie, nu-vest, nu-thuong, nu-vay, mỗi file ~0,9 MB), đổi màu da/tóc/áo/quần/giày theo NHAN_VAT bằng bảng `doi` ("Phần/Vật liệu" -> trường như "da","toc","ao"). Thử một file cho mọi mẫu: `?nvthu=<tên>`.
- Chuyển đổi: `blender/nhan_vat_glb.py blender/nhan_vat_cau_hinh.json` (bỏ súng/kiếm, giữ Idle/Walk/Run/Wave, xuất .glb + .glb.js). Blender 4.5 phải xuất NLA_TRACKS (ACTIONS ra 0 động tác).
- Nguồn: `tu-lieu/quaternius-goc/nam` (Ultimate Modular Men) và `nu` (Ultimate Modular Women), CC0, user tải zip từ Drive (gdown bị Google chặn). Universal Base Characters bản miễn phí chỉ có 2 người mặc đồ lót: KHÔNG dùng. Universal Animation Library (CC0) có thêm Sit/Talk, khung xương khác bộ Modular nên chưa ghép.
- Đã đổi mô tả vai trong NHAN_VAT cho khớp trang phục; mẫu 7 "Áo dài" thành "Váy đỏ" (không có áo dài trong bộ), hướng dẫn viên av 7 ở kdt-the-gioi.js đổi tên "Chị Hoa".
- Mất so với nhân vật khối: biểu cảm mặt (mô hình không có), kính/ba lô/ống nghe. Lớp tiếng Anh: cô giáo (mẫu 7) không còn đổi nét mặt khi nói.
- Kiểm tra: npm test 51 đạt, khu-do-thi-e2e và mic-e2e đạt; tieng-anh-e2e lỗi "màn đăng nhập" CÓ TỪ TRƯỚC (gỡ nhân vật mới vẫn lỗi y vậy). Chụp: `node test/chup-trang.mjs "q=low" a.png 15` (TRANG=index.html để đổi trang).
- Việc kế tiếp: user duyệt; áo dài thật (tự dựng trong Blender trên khung nữ); động tác ngồi/nói; nén động tác cho file nhỏ hơn; đo FPS điện thoại khi đông người.

**Người Việt bằng MakeHuman (2026-11-09, user chọn sau khi chê Quaternius "chưa mượt", muốn Việt Nam hơn + có em bé):**
- MPFB 2.0.18 đã cài vào Blender F:\Blender (bản tải từ extensions.blender.org, sha256 khớp, zip ở F:\Blender\mpfb). Script phải chạy KHÔNG có --factory-startup; import `bl_ext.user_default.mpfb...`.
- `blender/nguoi_viet.py <cau-hinh.json>`: tạo người (race asian=1, tuổi theo thang MakeHuman: 0.0375 ~ 3 tuổi, 0.094 ~ 6 tuổi, 0.5 = 25 tuổi), rig game_engine, chuyển 7 động tác UAL (Idle, Walk, Run, Talk, Sit, Wave=Interact, Dance) bằng cách xoay rig về tư thế nghỉ của UAL rồi chép xoay theo không gian thế giới. ĐÃ THỬ: người lớn đi bộ đúng, em bé đứng đúng (~10 giây/2 người, ~1,3 MB/người khi chưa có da).
- ĐANG CHỜ gói `makehuman_system_assets_cc0.zip` (267 MB, CC0: da asian young/middleage/old, tóc, vest nam/nữ, đồ thường, giày). files.makehumancommunity.org trả 403 với curl; files2 tải rất chậm (nền, F:\Blender\mpfb\goi\m2.zip); đã nhờ user tải bằng trình duyệt vào F:\Blender\mpfb\goi\. Có gói thì giải nén vào thư mục dữ liệu người dùng của MPFB (LocationService user data) rồi chạy lại.
- ds.js: `?nvthu=<file>&nvcao=<m>` để thử nhanh một file.
- (cập nhật 2026-11-09 tối) Gói system assets đã cài vào MPFB (thư mục dữ liệu người dùng ...\extensions\.user\user_default\mpfb\data) bằng AssetService.fix_and_extract_asset_pack_zip. Đã sửa: ảnh xuất WEBP (JPEG làm mất trong suốt → lông mày/mi đen), da/quần áo OPAQUE, tóc/lông mày/mi MASK; chỉ chỉnh tư thế nghỉ cho tay/chân/ngón (chỉnh cả đầu làm đầu cúi). ~1,8 MB/người. Mẫu thử ở public/nhan-vat/vn-*.glb (CHƯA nối vào ds.js). Trang công cụ `public/xem-nguoi.html?f=a,b&h=1.68,1.57&cam=mat|than&dt=Walk`.
- Đồ nữ trong gói hệ thống là áo croptop/quần short, không hợp. Đang chờ user tải 5 gói CC0: suits01 (vest nữ), dress01, shirts01, pants01, skirts01 (files.makehumancommunity.org trả 466/403 với curl). Gói CC-BY có qipao (gần áo dài) nhưng cần ghi công tác giả: chưa dùng.

## TỦ ĐỒ + người Việt MakeHuman (2026-11-09, XONG trên máy, CHƯA deploy, user chưa tự xem)
- **Dựng:** `blender/tu_do.py blender/tu_do_cau_hinh.json [--chi nam,nu]` (~2 phút cho 8 dáng). Dùng lại hàm của `nguoi_viet.py`. Kết quả `public/tu-do/<dáng>/than.glb` (thân, tách vùng `vung_*`, có 7 động tác) + `<món>.glb` (món đồ ướm sẵn cho dáng, không động tác) + `public/tu-do/tu-do.js` (danh mục TU_DO, TẠO TỰ ĐỘNG; `an` = vùng da giấu dưới món đồ, tính từ nhóm Delete.* của MPFB). Tên tiếng Việt của món đồ: `ten_mon` trong file cấu hình.
- **8 dáng:** nam, nu, nam-lon-tuoi, nu-lon-tuoi (tóc muối tiêu), thieu-nien-nam, thieu-nien-nu (15 tuổi), be-trai (6), be-gai (3). 169 món (tóc, bộ liền, áo, quần/váy, giày). ~53 MB .glb + 70 MB .glb.js (bản nhúng chỉ để test file://, đã loại khỏi deploy bằng `public/.assetsignore`).
- **Trang web:** `nhan-vat-glb.js` viết lại: `makeAvatar(idx, mau, scale, bo)`; `bo` = "dáng|tóc|bộ liền|áo|quần|giày", sai/thiếu thì dùng bộ của vai `NV_BO[idx]` (`public/nhan-vat/ds.js`). Luôn mặc đủ (bộ liền HOẶC áo+quần). Món đồ gắn vào khung xương của thân bằng tên xương. Màu áo (5 ô) nhuộm món bộ liền/áo. Nhân vật KHÔNG nhận bóng (bị lốm đốm shadow acne).
- **17 vai** (SO_NHANVAT=17): 0-11 như cũ (đổi trang phục), 12 Bé gái, 13 Bé trai, 14 Thiếu niên nam, 15 Thiếu niên nữ, 16 Cô giáo lớn tuổi. NHAN_VAT[].be thu nhỏ nhân vật khối dự phòng cho trẻ.
- **Tủ đồ:** `public/tu-do-ui.js`, nút "Tủ đồ: tự chọn đồ mặc" ở bảng Nhân vật (index.html). Chọn dáng/tóc/bộ liền/áo/quần-váy/giày, xem ngay trên nhân vật; "Tủ của tôi" 3 ô lưu trong trình duyệt (localStorage `toanha_tudo`); bộ đang mặc ở `save.bo` (`toanha_demo`). Đổi vai bằng ‹ › thì về bộ của vai. Khu đô thị mặc luôn bộ tự chọn.
- **Mạng:** hello/join/prof có trường `bo`, máy chủ làm sạch bằng `lamSachBo` (giao-thuc.js, có test). Đã thử 2 kết nối thật: B thấy bộ của A, chuỗi bẩn bị xóa.
- **Trang công cụ:** `xem-nguoi.html?vai=0,1,2` hoặc `?bo=bộ1;bộ2&cam=mat|than&dt=Walk`.
- **Kiểm tra:** npm test 52 đạt; khu-do-thi-e2e, mic-e2e (đã sửa test: chỉ đếm fetch tới /api/hoi, vì ảnh mô hình cũng nạp qua fetch), smoke 8787 đạt.
- **Còn lại / ý tưởng:** tủ đồ lưu theo tài khoản (hiện theo máy); áo dài tự dựng; tóc Nam lớn tuổi (short02) còn hơi nâu; mặt còn nghiêm (chưa có biểu cảm); đo FPS điện thoại khi đông người (mỗi người ~1,5-3 MB tải lần đầu, có cache).

## Khuôn mặt đẹp hơn + biểu cảm (2026-11-09, user chê "mặt xấu")
- Lỗi cũ: mắt low-poly mờ đỏ, mắt híp, mày chau, khóe miệng trễ, đầu cúi ~14° trong mọi động tác, tóc bob che mắt.
- Sửa trong `blender/tu_do_cau_hinh.json` (mỗi dáng, mục `nguoi`): `mat_3d: high-poly`, `a_dong: 0.9` (90% nét Á Đông),
  `mat` = các target nét mặt (mắt mở/to hơn, mày nâng, khóe miệng lên, mặt trái xoan, mũi thon), `bieu_cam_nen: {cuoi: 0.25}`,
  `mau_da: [1, 0.9, 0.8]` (da ngả ấm). Thêm răng `teeth_base` + lưỡi `tongue01`.
- Mắt high-poly cần vật liệu cắt alpha (giác mạc trong): `sua_vat_lieu` có nhánh `MAT_3D`. Ép đặc -> mắt đen.
- Đầu cúi: `NGUA_DAU = 12` trong nguoi_viet.py, bù trên xương `head` ở mọi khung động tác (đo bằng script so trục xương).
- Biểu cảm = morph trong than.glb: `nham, cuoi, noi, buon, gian` (expression units MakeHuman, bảng `BIEU_CAM`).
  `ghi_bieu_cam(b)` đặt từng biểu cảm, ướm lại lông mày/lông mi/răng/lưỡi, lưu độ lệch vào thuộc tính điểm `bc_*`
  (sống qua bước áp xương + tách vùng), `morph_tu_thuoc_tinh` đổi thành shape key lúc xuất. Thân nặng thêm ~130 KB.
- Web: `nhan-vat-glb.js` hàm `matBieuCam` đọc `u.emo.cur` + `blinkUntil` của avatar.js -> mọi chỗ gọi `setBieuCam(g, "laugh")` đều chạy.
  Thử: `xem-nguoi.html?bo=...&cam=mat&bc=laugh|sad|angry|speaking`. Chụp thử mặt nhanh trong Blender: `blender/mat_thu.py`.

## 2026-11-09 (cuối ngày): user CHƯA duyệt nhân vật mới -> quay về nhân vật khối cũ
- User: "giữ lại nhân vật cũ, nhân vật mới tôi chưa có áp dụng". `nhan-vat-glb.js` nay MẶC ĐỊNH TẮT (dùng makeAvatar khối của avatar.js); bật thử bằng `?nv=1` hoặc `window.NV_GLB_BAT = true`. Toàn bộ mô hình/tủ đồ vẫn giữ trên đĩa, không xóa.
- Nút "Tủ đồ" trong index.html tự ẩn khi nhân vật mới tắt.
- `avatar.js`: tên + mô tả 12 mẫu (0-11) trả lại như bản 2026-11-06 (lấy từ G:\Backup\F), ví dụ mẫu 7 lại là "Áo dài". Giữ 5 mẫu khối thêm (12-16: bé gái, bé trai, 2 thiếu niên, cô giáo lớn tuổi) vì máy chủ SO_NHANVAT=17; bỏ được nếu user muốn. Bản avatar.js trước khi khôi phục chỉ lưu tạm ở scratchpad phiên.
- Kiểm tra: npm test 52 đạt, khu-do-thi-e2e và so-thu-e2e đạt; ảnh chụp tòa nhà + khu đô thị thấy nhân vật khối.

## Chibi trong tòa nhà + dấu hiệu thầy cô (2026-11-11, XONG trên máy, CHƯA deploy, user chưa xem trên điện thoại)
- Lý do: user chốt người dùng chính dùng điện thoại, ~30 người một lúc -> chibi (nhẹ) làm nhân vật chung; MakeHuman nặng nên vẫn tắt.
- `public/chibi-nv.js` (nạp sau nhan-vat-glb.js, chỉ ở index.html): gói `makeAvatar(idx, mau, scale, bo, vai)`, vẫn tạo nhân vật khối rồi GIẤU nó (để animatePerson/animFace chạy như cũ) và gắn 1 người chibi (1 lần vẽ/người, mã hình học + shader lấy nguyên từ `thu-nhan-vat-chibi/index.html`). Dáng lấy từ NHAN_VAT (da, tóc, màu áo/quần, kính, kiểu tóc) và theo `MAU_AO`; bé (be<0,8) thấp hơn. Đi bộ theo độ đung đưa chân khối; biểu cảm theo `setBieuCam` (speaking/laugh/...).
- Tắt: `?chibi=0` hoặc `window.CHIBI_TAT=true`; tự tắt khi bật `?nv=1`. Cố vấn NPC (canh.js) cũng thành chibi. Trang khác (khu đô thị, lớp tiếng Anh, nhan-vat.html) KHÔNG đổi.
- **Dấu hiệu thầy cô** (vòng vàng dưới chân + huy hiệu sao vàng trên ngực + khung tên viền vàng có sao, dòng "Giáo viên"): máy chủ chỉ cấp khi mã khớp bí mật `MA_GV`. Trình duyệt gửi `maGv` trong `hello`; máy chủ trả `gv` trong welcome/join/prof (`laMaGiaoVien` ở giao-thuc.js, so khớp không dừng sớm, có test). Thầy cô mở link `/?gv=MÃ` một lần, mã được nhớ trong `save.maGv` rồi xóa khỏi thanh địa chỉ.
- **Việc user phải làm trước khi thầy cô thấy dấu hiệu:** chạy `may-chu\DatMaGiaoVien.bat` (đặt MA_GV, nên 12 ký tự trở lên) rồi `DuaLenWeb.bat`. Chưa đặt MA_GV thì không ai là thầy cô (an toàn).
- Kiểm tra: npm test 69 đạt; smoke 8794 đạt; thử WebSocket: đúng mã -> gv=true, sai mã/tự xưng `gv:true` -> false, bỏ mã -> mất dấu. Ảnh chụp trong tòa nhà đạt (học viên, bé, thầy, cô, chị Hoa). Chưa đo FPS điện thoại khi 30 người; chưa thử đổi vai bằng nút ‹ ›.
- Còn lại: dấu hiệu thầy cô trên khu đô thị/lớp tiếng Anh; một mã chung cho mọi thầy cô (muốn mỗi thầy một mã thì phải làm bảng mã); giải phóng bộ nhớ khi người rời (hiện chỉ thôi theo dõi).

## Chibi ở mọi trang (2026-11-11, user: "giống nhân vật người chơi"; XONG trên máy, CHƯA deploy)
- `chibi-nv.js?v=20261111` nạp thêm ở khu-do-thi.html, tieng-anh.html, noi-tam.html, nhan-vat.html (sau nhan-vat-glb.js / avatar.js).
- Đám đông khu đô thị: `CHIBI.damDong(n)` (1 InstancedMesh, 1 lần vẽ, shader tự đung đưa chân tay); `kdt-nguoi.js` dùng khi có CHIBI, không thì về người 7 khối như cũ. `?chibi=0` tắt hết.
- Lớp tiếng Anh: camera tự lùi khi khung hẹp (`tieng-anh-3d.js` resize) vì chibi đầu to bị cắt.
- Kiểm tra: npm test 69, khu-do-thi-e2e, tieng-anh-e2e, mic-e2e đạt; ảnh chụp chợ, hồ bơi, nhan-vat, noi-tam, tiếng Anh (máy tính + điện thoại) ổn. Chưa đo FPS điện thoại ở khu đô thị.

## Chibi dáng người lớn, lịch sự (2026-11-12, user: "trẻ con quá, làm trưởng thành, lịch sự"; XONG trên máy, CHƯA deploy)
- `chibi-nv.js`: đầu thu về bán kính 0,12 tại y=1,0 (HY/HR/HK; đầu+tóc+mũ dựng ở toạ độ cũ rồi thu), có cổ + bàn tay (part 6 = màu da), thân/chân/tay dài; tổng cao vẫn ~1,12 đơn vị nên cỡ, camera, bảng tên không đổi.
- Mặt người lớn: mắt nhỏ dẹt, lông mày, má hồng 0,12; bé (kid) đầu phóng 1,55 lần, mắt to, má hồng như cũ. Biểu cảm mặc định: mỉm cười nhẹ / bình thường (bỏ cười toe).
- Lịch sự: cổ áo sơ mi trắng chữ V (vẽ bằng shader), nam cà vạt đỏ đô, nữ cúc vàng; nữ váy dài tới gối. Huy hiệu thầy cô dời lên ngực mới, thu 0,6.
- Bản trước khi đổi: scratchpad phiên 2026-11-12 (chibi-nv.truoc.js) — tạm thời. `xem-nguoi.html` giờ nạp chibi; `test/chup-trang.mjs` nhận `URL=http://127.0.0.1:8787/` để chụp qua máy chủ.
- Kiểm tra: npm test 69, khu-do-thi-e2e, tieng-anh-e2e, smoke đạt; chụp tòa nhà (máy tính + điện thoại), khu đô thị, lớp tiếng Anh, trang chọn nhân vật.
