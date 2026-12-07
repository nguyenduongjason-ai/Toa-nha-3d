# Kiểm thử nút "Đi tới nơi khác" + nút "Góc nhìn" — 2026-11-13
**Kết luận:** ĐẠT CÓ LƯU Ý. Cả hai tính năng chạy đúng, không lỗi console. Còn 1 lưu ý nhẹ: camera Sau lưng không có chống xuyên tường.
- npm test: 69/69 đạt.
- Máy chủ wrangler dev không khởi động được trong môi trường kiểm (lỗi "spawn UNKNOWN") nên BỎ QUA smoke.mjs; trang được thử bằng Chrome mở thẳng tệp (không có kết nối mạng chơi chung).
- Nút Đi tới nơi khác: đạt cả màn rộng và điện thoại 390px.
- Góc nhìn: vòng Từ trên > Sau lưng > Từ mắt > Từ trên đạt; lưu localStorage gocNhin đạt; kéo chuột xoay đạt; W/A/S/D theo hướng nhìn đạt; ẩn nhân vật ở Từ mắt đạt; chiDuong không lỗi; thang máy mở được.
- Lưu ý nhẹ: camera Sau lưng cách 6.5 đơn vị, không kiểm tường (index.html ~dòng 709); 15/60 vị trí thử rơi vào chỗ bị chặn.
