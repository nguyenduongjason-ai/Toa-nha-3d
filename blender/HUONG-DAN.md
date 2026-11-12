# Mô hình Blender cho khu đô thị web

Blender 4.5.15 LTS bản giải nén ở `F:\Blender\blender-4.5.15-windows-x64` (không cài vào hệ thống).

## Tháp học tập (Tòa nhà tri thức)
- Script: `thap_hoc_tap.py`. Dựng tháp chi tiết theo đúng khung cũ (đế 30x6,5x24 m, thân 22x32x18 m, mái sảnh), nướng bóng che khuất (AO) bằng Cycles/OptiX vào ảnh 1024², xuất `.glb`.
- Chạy lại sau khi sửa (khoảng 25 giây):
  `F:\Blender\blender-4.5.15-windows-x64\blender.exe -b --factory-startup --python thap_hoc_tap.py -- --xem`
  (`--xem` chụp thêm `xem-thap.png` để xem nhanh)
- Kết quả: `..\may-chu\public\mo-hinh\thap-hoc-tap.glb` + `thap-hoc-tap.glb.js` (bản nhúng base64 để mở trang bằng file:// vẫn chạy) + `thap-hoc-tap-ao.png` (ảnh AO để xem, trang không dùng).
- Màu: sửa trong bảng `M = {...}` đầu script (kính `kinh`/`kinh_sang`, nhôm `nhom`, đá đế `da_op`). Ô kính có đèn ban đêm dùng vật liệu `kinh_sang` (~55% ô, ngẫu nhiên cố định).
- Toạ độ viết theo không gian cục bộ của nhóm tháp trong three.js (x ngang mặt tiền, y lên, z ra cửa); hàm `to_b` đổi sang Blender.

## Trong trang
- `public/kdt-glb.js` tải `gltf-loader.js` (GLTFLoader r160 đổi sang script thường) và mô hình SAU khi cảnh hiện, gắn vào nhóm tháp cũ, ẩn khối hộp cũ. Lỗi thì giữ khối hộp cũ. Tắt: `?glb=0`. Trạng thái: `KDT_GLBS`.
- Thêm công trình khác: viết script Blender tương tự, thêm một dòng vào `LIST` trong kdt-glb.js (tên + tâm nhóm cũ + tên vật liệu kính/đèn).
- Đồng bộ sang hệ điểm: `token-cloudflare\CapNhatKhuDoThi.bat` (đã chép mo-hinh\*.glb.js).
