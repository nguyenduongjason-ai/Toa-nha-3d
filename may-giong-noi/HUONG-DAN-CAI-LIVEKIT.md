# Cài máy chủ giọng nói (LiveKit) lên máy Sebo, từng bước

Viết cho bạn (người không lập trình), 2026-11-06. Dựa theo hướng dẫn chính thức: https://docs.livekit.io/transport/self-hosting/vm.md . CHƯA ai thử các bước này trên máy Sebo; nếu một bước báo lỗi, chép nguyên dòng chữ lỗi gửi cho Claude, đừng tự đoán.

**Làm xong việc này bạn có:** một máy chủ giọng nói riêng, địa chỉ kiểu `wss://giong.tenmien.com`. Trang tòa nhà (vẫn ở Cloudflare) sẽ nối vào đó khi cần phòng nói chuyện.
**Mất bao lâu:** khoảng 30 đến 60 phút, phần lớn là chờ DNS và tải phần mềm.
**Có thể gỡ:** ở cuối file có cách gỡ sạch.

## Trước khi bắt đầu, chuẩn bị
- Tên miền của bạn. Dưới đây tôi viết `tenmien.com`: bạn thay bằng tên miền thật ở mọi chỗ.
- Địa chỉ IP công khai của Sebo. Dưới đây viết `IP-CUA-SEBO`.
- Tên đăng nhập SSH của Sebo (có quyền `sudo`) và cách đăng nhập của bạn (mật khẩu hoặc khóa). Mật khẩu chỉ gõ trong cửa sổ đăng nhập, KHÔNG gửi vào cuộc trò chuyện với Claude.
- Máy Sebo không đang chạy trang web nào dùng cổng 80 và 443 (nếu có, báo Claude trước khi làm tiếp).

## Bước 1. Tạo 2 địa chỉ ở Cloudflare (DNS)
Vào Cloudflare > chọn tên miền > DNS > Records > Add record, tạo hai dòng:

| Loại | Tên | Nội dung | Đám mây |
|---|---|---|---|
| A | `giong` | IP-CUA-SEBO | **Xám (DNS only)** |
| A | `turn` | IP-CUA-SEBO | **Xám (DNS only)** |

**Rất quan trọng:** đám mây phải **xám**, không được cam. Cam là qua proxy của Cloudflare, âm thanh sẽ không đi được.
Chờ 1 đến 2 phút, kiểm tra từ máy Windows của bạn (PowerShell): `nslookup giong.tenmien.com` phải ra đúng IP-CUA-SEBO.

## Bước 2. Mở cổng ở nhà cung cấp chỗ thuê
Nhà cung cấp có thể có tường lửa riêng (trong trang quản lý của họ, hoặc nhờ họ mở). Cần cho phép TỪ internet VÀO máy Sebo các cổng:

| Cổng | Loại | Để làm gì |
|---|---|---|
| 80 | TCP | xin chứng chỉ bảo mật tự động |
| 443 | TCP và UDP | trang chính và đường vòng qua tường lửa |
| 7881 | TCP | âm thanh qua TCP |
| 3478 | UDP | máy chuyển tiếp TURN |
| 50000 đến 60000 | UDP | âm thanh chính |

Đừng mở thêm cổng nào khác (đặc biệt cổng 6379 của Redis).

## Bước 3. Đăng nhập vào máy
Mở PowerShell trên máy Windows, gõ (thay tên và IP):
```
ssh TEN-DANG-NHAP@IP-CUA-SEBO
```
Đăng nhập xong, các lệnh dưới đây gõ trong cửa sổ đó (máy Ubuntu).

## Bước 4. Kiểm tra cổng 80 và 443 còn trống
```
sudo ss -ltnp | grep -E ':(80|443) '
```
Không hiện dòng nào là tốt. Có dòng hiện ra nghĩa là đang có phần mềm khác dùng cổng đó: dừng lại, gửi kết quả cho Claude.

Kiểm tra tường lửa của chính máy Ubuntu:
```
sudo ufw status
```
- Nếu ghi `inactive`: không làm gì.
- Nếu ghi `active`: chạy các lệnh sau (mở đúng các cổng ở Bước 2):
```
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 443/udp
sudo ufw allow 7881/tcp
sudo ufw allow 3478/udp
sudo ufw allow 50000:60000/udp
sudo ufw reload
```
(Cổng 22 là để bạn không bị khóa ngoài khi đăng nhập SSH.)

## Bước 5. Cài Docker (phần mềm đóng gói sẵn)
```
sudo apt-get update
sudo apt-get install -y docker.io
sudo docker --version
```
Dòng cuối phải hiện số phiên bản Docker.

## Bước 6. Tạo cấu hình bằng công cụ của LiveKit
```
mkdir -p ~/livekit-cai && cd ~/livekit-cai
sudo docker pull livekit/generate
sudo docker run --rm -it -v $PWD:/output livekit/generate
```
Công cụ sẽ hỏi vài câu. Trả lời như sau (chữ hỏi có thể hơi khác, ý chính là):
- Tên miền chính: `giong.tenmien.com`
- Tên miền TURN: `turn.tenmien.com`
- Có cài Ingress / Egress (nhận luồng từ ngoài, ghi hình) không: **Không** (No).
- Cách cài: chọn **startup script** (tập lệnh `init_script.sh`), KHÔNG chọn cloud-init.
- Phiên bản: để mặc định (mới nhất).

Xong, nó tạo một thư mục tên `giong.tenmien.com`. Xem:
```
ls
```

## Bước 7. Cài thật
```
cd giong.tenmien.com
sudo chmod +x init_script.sh
sudo ./init_script.sh
```
Chờ chạy xong (vài phút). Nó sẽ cài vào `/opt/livekit` và tạo dịch vụ `livekit-docker`.

## Bước 8. Kiểm tra đã chạy chưa
1. Dịch vụ:
```
systemctl status livekit-docker
```
Phải thấy chữ `active`.
2. Chứng chỉ bảo mật đã lấy được chưa (đợi 1 đến 2 phút sau khi cài):
```
cd /opt/livekit
sudo docker-compose logs | grep -i "certificate obtained"
```
Phải thấy dòng `certificate obtained successfully` cho cả hai tên miền. Không thấy thì thường là DNS chưa đúng (Bước 1) hoặc cổng 80/443 chưa mở (Bước 2 và 4).
3. Từ máy Windows của bạn (không phải trên Ubuntu), PowerShell:
```
curl.exe -i https://giong.tenmien.com
```
Hiện trả lời (thường là `404` hoặc `OK`) là được. Treo im hoặc báo lỗi kết nối là cổng chưa mở.

## Bước 9. Lấy khóa và giao cho Claude một cách an toàn
Trên Ubuntu:
```
sudo cat /opt/livekit/livekit.yaml
```
Tìm đoạn `keys:`: có một tên khóa và một chuỗi bí mật dài. **ĐỪNG dán chuỗi bí mật vào cuộc trò chuyện.** Claude sẽ hướng dẫn bạn đặt hai thứ vào Cloudflare bằng lệnh `wrangler secret put` (tên khóa và chuỗi bí mật), để trang web cấp "vé vào phòng" cho từng người. Bạn chỉ cần báo Claude: đã cài xong, tên miền chính là gì, và kết quả Bước 8.

## Nếu lỗi
- `certificate obtained` không hiện: kiểm tra Bước 1 (đám mây xám, đúng IP) và cổng 80, 443.
- Dịch vụ không `active`: chạy `cd /opt/livekit && sudo docker-compose logs | tail -50` và gửi kết quả cho Claude.
- Công cụ ở Bước 6 hỏi câu lạ: chép nguyên câu hỏi gửi cho Claude.

## Cách gỡ sạch (nếu muốn bỏ)
```
sudo systemctl stop livekit-docker
sudo systemctl disable livekit-docker
sudo rm -rf /opt/livekit
```
Rồi xóa hai dòng DNS `giong` và `turn` ở Cloudflare và đóng các cổng đã mở.

## Sau khi cài xong, Claude sẽ làm tiếp (chưa làm)
1. Trong `may-chu/`: đường `/api/giong` cấp vé vào phòng (người nào, phòng nào, được nói hay chỉ nghe), giữ khóa bằng secret.
2. Trong `may-chu/public/`: file `giong.js` dùng thư viện khách của LiveKit, bảng phòng nhỏ (vào/ra, tắt tiếng, ai đang nói).
3. Thử với 2 thiết bị khác mạng (điện thoại 4G và máy tính), rồi mới đưa lên web.
