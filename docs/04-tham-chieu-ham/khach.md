# Tham chiếu hàm: phía trình duyệt (public/)

> **Tệp này được tạo tự động** bởi `may-chu/tools/tao-tham-chieu.mjs`. Đừng sửa tay; sửa chú thích trong mã rồi chạy lại.
Phía khách chưa có hệ module nên nhiều tệp là tập lệnh toàn cục; mục thiếu ở đây phản ánh đúng nợ kỹ thuật (xem tài liệu 09 mục 11).

## avatar.js
_(chưa có chú thích đầu tệp)_

| Tên | Loại | Chữ ký | Dòng | Mô tả |
|---|---|---|---|---|
| `_mat` | hàm | `_mat(c,r,m,two)` | 28 | _chưa có_ |
| `_geo` | hàm | `_geo(k,fn)` | 30 | _chưa có_ |
| `_S` | hàm | `_S()` | 31 | _chưa có_ |
| `_B` | hàm | `_B()` | 32 | _chưa có_ |
| `_C` | hàm | `_C()` | 33 | _chưa có_ |
| `_add` | hàm | `_add(p,geo,mat,x,y,z,sx,sy,sz,rx,ry,rz)` | 34 | _chưa có_ |
| `E` | hàm | `E(p,mat,x,y,z,a,b,c,rx,ry,rz)` | 37 | tiện tay: ellipsoid / box / cylinder (bán kính trên, dưới tuỳ biến bằng tỉ lệ) |
| `X` | hàm | `X(p,mat,x,y,z,w,h,d,rx,ry,rz)` | 38 | _chưa có_ |
| `Y` | hàm | `Y(p,mat,x,y,z,r,h,rx,ry,rz)` | 39 | _chưa có_ |
| `taper` | hàm | `taper(p,mat,x,y,z,rt,rb,h,rx,ry,rz)` | 40 | _chưa có_ |
| `lathe` | hàm | `lathe(pts,key)` | 41 | _chưa có_ |
| `makeAvatar` | hàm | `makeAvatar(idx,colorIdx,scale)` | 48 | _chưa có_ |
| `setBieuCam` | hàm | `setBieuCam(g,name,sec)` | 198 | _chưa có_ |
| `_applyFace` | hàm | `_applyFace(u,open)` | 199 | _chưa có_ |
| `animFace` | hàm | `animFace(g)` | 207 | _chưa có_ |
| `shadeHex` | hàm | `shadeHex(n,f)` | 219 | _chưa có_ |

## bai-hoc.js
Bài học mẫu cho các tầng chủ đề. Soạn lại từ các trang khái niệm trong wiki; BẢN NHÁP, cần giảng viên duyệt trước khi dùng thật. Khóa là số tầng (1-10). Gán vào globalThis (thay vì const) để máy chủ (src/co-van-ai.js) cũng nạp được đúng file này làm tài liệu cho cố vấn AI.

_Không có khai báo cấp cao nhất nhận diện được (tệp có thể là IIFE/tập lệnh toàn cục)._

## canh.js
_(chưa có chú thích đầu tệp)_

| Tên | Loại | Chữ ký | Dòng | Mô tả |
|---|---|---|---|---|
| `resize` | hàm | `resize()` | 21 | _chưa có_ |
| `cvs` | hàm | `cvs(w,h)` | 32 | ---------- tiện ích ---------- |
| `hex` | hàm | `hex(n)` | 33 | _chưa có_ |
| `shade` | hàm | `shade(n,f)` | 34 | _chưa có_ |
| `rng` | hàm | `rng(seed)` | 35 | _chưa có_ |
| `mkTex` | hàm | `mkTex(c,rx,ry)` | 36 | _chưa có_ |
| `texWood` | hàm | `texWood(base)` | 37 | _chưa có_ |
| `texTile` | hàm | `texTile(a,b)` | 42 | _chưa có_ |
| `texNoise` | hàm | `texNoise(base,amp,dots)` | 47 | _chưa có_ |
| `texWall` | hàm | `texWall(base)` | 49 | _chưa có_ |
| `texStripe` | hàm | `texStripe(a,b)` | 52 | _chưa có_ |
| `texSky` | hàm | `texSky(top,bot,w,h)` | 53 | _chưa có_ |
| `texWindow` | hàm | `texWindow(top,bot)` | 54 | _chưa có_ |
| `texChart` | hàm | `texChart()` | 57 | _chưa có_ |
| `texCert` | hàm | `texCert()` | 62 | _chưa có_ |
| `plate` | hàm | `plate(text,w,h,bg,fg,x,y,z,ry,o)` | 67 | _chưa có_ |
| `picture` | hàm | `picture(canv,w,h,x,y,z,ry,emissive)` | 77 | _chưa có_ |
| `M` | hàm | `M(c,o)` | 82 | _chưa có_ |
| `put` | hàm | `put(m,x,y,z,o)` | 83 | _chưa có_ |
| `box` | hàm | `box(w,h,d,c,x,y,z,solid,o)` | 84 | _chưa có_ |
| `cyl` | hàm | `cyl(rt,rb,h,c,x,y,z,solid,o)` | 86 | _chưa có_ |
| `sph` | hàm | `sph(r,c,x,y,z,o)` | 88 | _chưa có_ |
| `grp` | hàm | `grp(x,z,ry)` | 89 | _chưa có_ |
| `glight` | hàm | `glight(color,intensity,dist,x,y,z)` | 90 | _chưa có_ |
| `plant` | hàm | `plant(x,z,s,solid)` | 93 | ---------- đồ nội thất ---------- |
| `tree` | hàm | `tree(x,z,s)` | 98 | _chưa có_ |
| `lamp` | hàm | `lamp(x,z,color)` | 100 | _chưa có_ |
| `sofa` | hàm | `sofa(x,z,ry,c,vl)` | 101 | _chưa có_ |
| `table` | hàm | `table(x,z,w,d,c,h)` | 107 | _chưa có_ |
| `shelf` | hàm | `shelf(x,z,ry,w,rows)` | 108 | _chưa có_ |
| `cushion` | hàm | `cushion(x,z,c,r)` | 114 | _chưa có_ |
| `rug` | hàm | `rug(x,z,w,d,c,round)` | 115 | _chưa có_ |
| `picFrame` | hàm | `picFrame(c,w,h,x,y,z,ry)` | 118 | _chưa có_ |
| `flower` | hàm | `flower(x,z,c)` | 121 | _chưa có_ |
| `awning` | hàm | `awning(x,z,w,col1,col2)` | 122 | _chưa có_ |
| `animatePerson` | hàm | `animatePerson(g,t,speed)` | 124 | _chưa có_ |
| `disposeWorld` | hàm | `disposeWorld()` | 148 | _chưa có_ |
| `buildFloor` | hàm | `buildFloor(i)` | 153 | _chưa có_ |
| `animateWorld` | hàm | `animateWorld(t)` | 241 | _chưa có_ |
| `lectern` | hàm | `lectern()` | 244 | ---------- nội thất riêng ---------- |
| `furnish` | hàm | `furnish(T,S,F)` | 249 | _chưa có_ |

## co-van.js
_(chưa có chú thích đầu tệp)_

_Không có khai báo cấp cao nhất nhận diện được (tệp có thể là IIFE/tập lệnh toàn cục)._

## giong.js
Nói chuyện riêng trong cùng một phòng, hai kiểu:  📞 Gọi một đối một: hai người cùng nói và cùng nghe.  🔊 Nói với người đã chọn: bạn tích chọn một hay nhiều người (tối đa 10), bấm "Nói", CHỈ những người đó nghe bạn (họ phải bấm Nhận). Họ nghe một chiều.  💬 Nhắn riêng bằng chữ. Âm thanh đi thẳng giữa các máy (WebRTC); máy chủ chỉ chuyển tin "bắt tay", không nghe, không lưu. Cần HTTPS (hoặc localhost) để dùng micro. Nói với nhiều người theo kiểu "mỗi người một đường" nên giới hạn 10 người; đông hơn cần máy chủ SFU (xem hang-muc/10).

_Không có khai báo cấp cao nhất nhận diện được (tệp có thể là IIFE/tập lệnh toàn cục)._

## hau-ky.js
_(chưa có chú thích đầu tệp)_

_Không có khai báo cấp cao nhất nhận diện được (tệp có thể là IIFE/tập lệnh toàn cục)._

## kdt-amway-cau-chuyen.js
_(chưa có chú thích đầu tệp)_

_Không có khai báo cấp cao nhất nhận diện được (tệp có thể là IIFE/tập lệnh toàn cục)._

## kdt-amway-hoc.js
_(chưa có chú thích đầu tệp)_

_Không có khai báo cấp cao nhất nhận diện được (tệp có thể là IIFE/tập lệnh toàn cục)._

## kdt-amway-trong.js
_(chưa có chú thích đầu tệp)_

_Không có khai báo cấp cao nhất nhận diện được (tệp có thể là IIFE/tập lệnh toàn cục)._

## kdt-amway.js
_(chưa có chú thích đầu tệp)_

_Không có khai báo cấp cao nhất nhận diện được (tệp có thể là IIFE/tập lệnh toàn cục)._

## kdt-dep.js
_(chưa có chú thích đầu tệp)_

_Không có khai báo cấp cao nhất nhận diện được (tệp có thể là IIFE/tập lệnh toàn cục)._

## kdt-glb.js
_(chưa có chú thích đầu tệp)_

_Không có khai báo cấp cao nhất nhận diện được (tệp có thể là IIFE/tập lệnh toàn cục)._

## kdt-may.js
_(chưa có chú thích đầu tệp)_

_Không có khai báo cấp cao nhất nhận diện được (tệp có thể là IIFE/tập lệnh toàn cục)._

## kdt-nguoi.js
_(chưa có chú thích đầu tệp)_

_Không có khai báo cấp cao nhất nhận diện được (tệp có thể là IIFE/tập lệnh toàn cục)._

## kdt-so-thu.js
_(chưa có chú thích đầu tệp)_

_Không có khai báo cấp cao nhất nhận diện được (tệp có thể là IIFE/tập lệnh toàn cục)._

## kdt-the-gioi.js
_(chưa có chú thích đầu tệp)_

_Không có khai báo cấp cao nhất nhận diện được (tệp có thể là IIFE/tập lệnh toàn cục)._

## khu-do-thi.js
_(chưa có chú thích đầu tệp)_

_Không có khai báo cấp cao nhất nhận diện được (tệp có thể là IIFE/tập lệnh toàn cục)._

## man-chieu.js
Màn chiếu ở Hội trường (tầng 2): chiếu video lên màn trong cảnh 3D. - Tệp video (mp4/webm) từ kho trên máy Xeon (qua /api/video, link có chữ ký) hoặc một link trực tiếp: chiếu THẲNG lên màn 3D. - Link YouTube: mở khung phát nổi (YouTube không cho vẽ lên màn 3D). Danh sách có sẵn nằm ở man-chieu.json: {"video":[{"ten":"Bài 1","f":"khoa1/bai1.mp4"},{"ten":"Trực tiếp","yt":"ID_VIDEO"}]} Hiện mỗi người tự bấm chiếu trên máy mình (chưa đồng bộ cho cả phòng: cần phân quyền người điều khiển, xem hạng mục 06/08).

_Không có khai báo cấp cao nhất nhận diện được (tệp có thể là IIFE/tập lệnh toàn cục)._

## nhan-vat-glb.js
_(chưa có chú thích đầu tệp)_

_Không có khai báo cấp cao nhất nhận diện được (tệp có thể là IIFE/tập lệnh toàn cục)._

## sanh-dep.js
_(chưa có chú thích đầu tệp)_

_Không có khai báo cấp cao nhất nhận diện được (tệp có thể là IIFE/tập lệnh toàn cục)._

## tieng-anh-3d.js
_(chưa có chú thích đầu tệp)_

_Không có khai báo cấp cao nhất nhận diện được (tệp có thể là IIFE/tập lệnh toàn cục)._

## tieng-anh.js
_(chưa có chú thích đầu tệp)_

_Không có khai báo cấp cao nhất nhận diện được (tệp có thể là IIFE/tập lệnh toàn cục)._

## tu-do-ui.js
_(chưa có chú thích đầu tệp)_

_Không có khai báo cấp cao nhất nhận diện được (tệp có thể là IIFE/tập lệnh toàn cục)._

## tuong-tac.js
_(chưa có chú thích đầu tệp)_

_Không có khai báo cấp cao nhất nhận diện được (tệp có thể là IIFE/tập lệnh toàn cục)._

## vrm-co-van.js
_(chưa có chú thích đầu tệp)_

_Không có khai báo cấp cao nhất nhận diện được (tệp có thể là IIFE/tập lệnh toàn cục)._

