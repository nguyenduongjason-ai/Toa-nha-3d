# Cài máy Xeon: giọng nói một đối một (TURN) + kho video, từng bước

Viết cho bạn (người không lập trình), 2026-11-06. CHƯA ai thử các bước này trên máy thật. Bước nào báo lỗi: chép nguyên dòng chữ lỗi gửi cho Claude, đừng tự đoán. Mật khẩu và khóa bí mật chỉ gõ trong cửa sổ, KHÔNG dán vào cuộc trò chuyện.

**Làm xong bạn có:** (1) máy trung chuyển `turn.tenmien.com` để cuộc gọi giọng nói nối được cả khi mạng hai người khó nối; (2) kho video `video.tenmien.com` chỉ cho xem bằng link tạm thời do tòa nhà cấp (hết hạn sau 6 giờ), người ngoài biết đường dẫn cũng không tải được.
**Mất bao lâu:** 45 đến 90 phút.
**Không cần máy này để gọi thử:** hai người cùng mạng hoặc mạng dễ nối vẫn gọi được nhờ STUN miễn phí. Máy Xeon chỉ cứu các trường hợp khó (hai người đều sau mạng công ty, 4G nghiêm ngặt...).

## Chuẩn bị
- Máy Xeon 128GB đặt ở chỗ thuê, có IP công khai cố định, cài Ubuntu Server 22.04 hoặc 24.04. Nếu máy đang chạy Windows, hỏi Claude trước.
- Tên miền (dưới đây ghi `tenmien.com`, thay bằng tên thật ở mọi chỗ) và DNS đang ở Cloudflare.
- Tài khoản SSH có `sudo`. Từ máy Windows: `ssh ten@IP-CUA-XEON`.
- Máy chưa có trang web nào dùng cổng 80/443. Nếu có, báo Claude trước.
- Ổ đĩa đủ chỗ cho video (xem `df -h`); 100 giờ video 720p khoảng 100 đến 200 GB.

## Bước 1. Hai địa chỉ ở Cloudflare (DNS)
Cloudflare > tên miền > DNS > Add record:

| Loại | Tên | Nội dung | Đám mây |
|---|---|---|---|
| A | `turn` | IP-CUA-XEON | **XÁM (DNS only)** |
| A | `video` | IP-CUA-XEON | **XÁM (DNS only)** |

Đám mây phải **xám**. Cam là qua proxy: âm thanh không đi được, và Cloudflare không cho phát video dung lượng lớn qua proxy miễn phí. Kiểm tra: `nslookup turn.tenmien.com` ra đúng IP.

## Bước 2. Mở cổng (ở nhà cung cấp chỗ thuê VÀ trên máy)
Cho phép từ internet vào Xeon:

| Cổng | Loại | Dùng cho |
|---|---|---|
| 80 | TCP | xin chứng chỉ HTTPS |
| 443 | TCP | video |
| 3478 | UDP + TCP | TURN |
| 5349 | TCP | TURN qua TLS (qua được tường lửa công ty) |
| 49160 đến 49200 | UDP | luồng âm thanh trung chuyển |

Trên máy Xeon (nếu dùng ufw):
```
sudo ufw allow OpenSSH
sudo ufw allow 80,443/tcp
sudo ufw allow 3478/tcp
sudo ufw allow 3478/udp
sudo ufw allow 5349/tcp
sudo ufw allow 49160:49200/udp
sudo ufw enable
```
(Làm `allow OpenSSH` trước khi `enable`, kẻo tự khóa mình ngoài máy.)

## Bước 3. Cài phần mềm và xin chứng chỉ HTTPS
```
sudo apt update
sudo apt install -y coturn nginx certbot
sudo systemctl stop nginx
sudo certbot certonly --standalone -d turn.tenmien.com -d video.tenmien.com --agree-tos -m EMAIL-CUA-BAN
sudo systemctl start nginx
```
Thành công khi thấy "Successfully received certificate". Chứng chỉ nằm ở `/etc/letsencrypt/live/turn.tenmien.com/`.

## Bước 4. Tạo hai khóa bí mật
```
openssl rand -hex 24
openssl rand -hex 24
```
Hai dòng chữ khác nhau hiện ra. Ghi tạm vào sổ của bạn (không gửi cho ai):
- dòng 1 = **KHOA-TURN**
- dòng 2 = **KHOA-VIDEO**

## Bước 5. Cấu hình TURN (coturn)
```
sudo nano /etc/turnserver.conf
```
Xóa hết, dán nội dung dưới (thay `tenmien.com`, `KHOA-TURN`, `IP-CUA-XEON`):
```
listening-port=3478
tls-listening-port=5349
fingerprint
use-auth-secret
static-auth-secret=KHOA-TURN
realm=turn.tenmien.com
external-ip=IP-CUA-XEON
min-port=49160
max-port=49200
total-quota=100
no-cli
no-multicast-peers
denied-peer-ip=10.0.0.0-10.255.255.255
denied-peer-ip=172.16.0.0-172.31.255.255
denied-peer-ip=192.168.0.0-192.168.255.255
denied-peer-ip=127.0.0.0-127.255.255.255
cert=/etc/letsencrypt/live/turn.tenmien.com/fullchain.pem
pkey=/etc/letsencrypt/live/turn.tenmien.com/privkey.pem
```
Lưu: Ctrl+O, Enter, Ctrl+X. Bật chạy:
```
sudo sed -i 's/#TURNSERVER_ENABLED=1/TURNSERVER_ENABLED=1/' /etc/default/coturn
sudo chmod -R a+rX /etc/letsencrypt/live /etc/letsencrypt/archive
sudo systemctl enable --now coturn
sudo systemctl status coturn --no-pager
```
Phải thấy `active (running)`. (Các dòng `denied-peer-ip` chặn kẻ xấu dùng máy này để dò mạng nội bộ của chỗ thuê.)

## Bước 6. Cấu hình kho video (nginx)
```
sudo mkdir -p /srv/video
sudo nano /etc/nginx/sites-available/video
```
Dán (thay `tenmien.com`, `KHOA-VIDEO`, và địa chỉ trang tòa nhà nếu bạn có tên miền riêng):
```
server {
    listen 443 ssl http2;
    server_name video.tenmien.com;
    ssl_certificate     /etc/letsencrypt/live/turn.tenmien.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/turn.tenmien.com/privkey.pem;

    location /v/ {
        secure_link $arg_md5,$arg_expires;
        secure_link_md5 "$secure_link_expires$uri KHOA-VIDEO";
        if ($secure_link = "")  { return 403; }
        if ($secure_link = "0") { return 410; }
        alias /srv/video/;
        add_header Access-Control-Allow-Origin "https://toa-nha-tri-thuc.euroviaalu.workers.dev" always;
        add_header Cache-Control "private, max-age=3600";
        sendfile on; tcp_nopush on;
    }
    location / { return 404; }
}
server { listen 80; server_name video.tenmien.com; return 301 https://$host$request_uri; }
```
Bật:
```
sudo ln -s /etc/nginx/sites-available/video /etc/nginx/sites-enabled/video
sudo nginx -t
sudo systemctl reload nginx
```
`nginx -t` phải báo `syntax is ok`. nginx hỗ trợ tua video (Range) sẵn, người xem kéo thanh thời gian được.

## Bước 7. Nối với tòa nhà (Cloudflare)
Trên máy Windows, trong `F:\TRITHUC_DUONG\toa-nha-3d\may-chu`, chạy lần lượt (mỗi lệnh sẽ hỏi giá trị, dán vào, Enter):
```
npx wrangler secret put TURN_HOST       (gõ: turn.tenmien.com)
npx wrangler secret put TURN_SECRET     (dán KHOA-TURN)
npx wrangler secret put VIDEO_HOST      (gõ: video.tenmien.com)
npx wrangler secret put VIDEO_SECRET    (dán KHOA-VIDEO)
```
Rồi chạy `DuaLenWeb.bat` để đưa lên web.

## Bước 8. Kiểm tra
1. **TURN:** vào https://webrtc.github.io/samples/src/content/peerconnection/trickle-ice/ , Remove hết, Add Server: `turn:turn.tenmien.com:3478`, tài khoản và mật khẩu lấy từ trang `https://toa-nha-tri-thuc.euroviaalu.workers.dev/api/turn` (trường `username`, `credential`; hết hạn sau 1 giờ). Bấm Gather candidates: có dòng loại **relay** là TURN chạy tốt.
2. **Gọi thật:** mở tòa nhà ở hai thiết bị khác mạng (một máy tính, một điện thoại dùng 4G). Vào cùng tầng, bấm 📞 ở danh sách "Người trong phòng".
3. **Video:** chép thử một tệp (Bước 9), rồi mở `https://toa-nha-tri-thuc.euroviaalu.workers.dev/api/video?f=thu/bai1.mp4` : ra một link; mở link trong trình duyệt phải phát được. Sửa một chữ trong link, hoặc chờ quá 6 giờ, phải bị từ chối.

## Bước 9. Đưa video lên máy Xeon
Tên tệp: chữ không dấu, số, gạch, ví dụ `khoa1/bai1.mp4`. Định dạng khuyên dùng: MP4 (H.264 + AAC), 720p, tích "Web optimized" trong HandBrake để phát ngay khi đang tải.

Cách dễ nhất cho người không lập trình: dùng **WinSCP** (miễn phí) đăng nhập SFTP vào Xeon, kéo thả thư mục vào `/srv/video/`. Hoặc từ PowerShell:
```
scp -r "G:\video-cua-toi\khoa1" ten@IP-CUA-XEON:/srv/video/
```
Quyền đọc cho nginx: `sudo chmod -R a+rX /srv/video`.

**Bản quyền:** chỉ đưa video của chính bạn hoặc của thầy cô đã đồng ý. Video của Bác sĩ Phúc, Dũng Lại, Hưng Kescy... trong ổ G: chỉ để bạn học riêng, đừng đưa vào đây.

## Sao lưu và bảo trì
- Chứng chỉ tự gia hạn (certbot). Sau mỗi lần gia hạn nên chạy `sudo systemctl restart coturn` (hoặc nhờ Claude đặt tự động).
- Video chỉ nằm trên MỘT máy: chép định kỳ sang Xeon 4112 hoặc ổ E:, ví dụ `rsync -a /srv/video/ ten@MAY-SAO-LUU:/srv/video-backup/`.
- Xem ai đang dùng TURN: `sudo journalctl -u coturn -n 50`.

## Gỡ sạch nếu muốn
```
sudo systemctl disable --now coturn
sudo apt remove -y coturn
sudo rm /etc/nginx/sites-enabled/video && sudo systemctl reload nginx
```
rồi xóa hai dòng DNS `turn` và `video`, và 4 secret ở Cloudflare (`npx wrangler secret delete TEN`).

## Giới hạn cần biết
- Khi dùng TURN, toàn bộ âm thanh của cuộc gọi đó đi qua đường 1 Gbps của Xeon. Giọng nói chỉ tốn vài chục kbps mỗi người, thoải mái cho vài trăm cuộc gọi.
- Khi nhiều người cùng xem video, băng thông ra của chỗ thuê là giới hạn. 500 người xem 720p cần khoảng 750 Mbps, gần hết 1 Gbps. Đến lúc đó nên chuyển video sang Cloudflare R2 hoặc CDN (xem `hang-muc/08`).
- Gọi một đối một chỉ trong cùng một phòng (tối đa 50 người). Người ở phòng khác hoặc tầng khác chưa gọi được.
