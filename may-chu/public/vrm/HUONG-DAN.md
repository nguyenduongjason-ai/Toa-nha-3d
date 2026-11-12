# Cố vấn bằng mô hình VRM

1. Mở VRoid Studio (miễn phí), tạo nhân vật (tóc đen, nét Á, trang phục tùy ý). Chỉ dùng mô hình bạn tự làm hoặc có giấy phép cho phép dùng trong game.
2. Menu **Xuất → Xuất VRM**. Nên giảm nặng: giảm số đa giác, đổi kích thước ảnh (texture) về 1024, gộp vật liệu nếu có tùy chọn. Mục tiêu dưới 10 MB mỗi file (Cloudflare không nhận file trên 25 MB).
3. Bỏ file .vrm vào thư mục này (`public/vrm/`).
4. Mở `manifest.js`, bỏ dấu `//` ở dòng `mac_dinh` (một nhân vật cho mọi tầng) hoặc ở từng loại tầng, sửa tên file cho đúng.
5. Thử trên máy: chạy `ChayThu.bat`, mở địa chỉ nó in ra. Thử nhanh một file mà không sửa manifest: thêm `?vrm=vrm/ten-file.vrm` vào địa chỉ.
6. Đưa lên web: chạy `DuaLenWeb.bat`.

Cố vấn tự đứng, quay mặt về phía người chơi, vẫy tay khi nói, đổi nét mặt khi nghe, nghĩ, nói. Mô hình không có xương tay hoặc chân đủ thì phần đó đứng yên.
Nếu file bị lỗi, trang chỉ ghi cảnh báo trong bảng điều khiển trình duyệt và cố vấn vẫn là nhân vật khối.
