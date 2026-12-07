# 02. Cảnh 3D và nội thất 10 tầng

**Là gì:** đồ họa Three.js r160 (bản `three.min.js` cục bộ, có cảnh báo "deprecated" vô hại). Camera nhìn từ trên xuống, phòng vuông 24x24 (ROOM=12), tường nam thấp.

**File:** `may-chu/public/canh.js` (~32 KB). Cấu trúc để Grep thay vì đọc hết:
- Khởi tạo: renderer, đèn, bóng đổ.
- Tiện ích: `texWood/texTile/texNoise/...` (họa tiết vẽ bằng canvas), `plate`, `picture`, `box/cyl/sph`, `grp`.
- Đồ nội thất dùng chung: `plant, tree, lamp, sofa, table, shelf, cushion, rug, picFrame, flower, awning`.
- `animatePerson` (dùng cho mọi nhân vật), `NPC_AV` (mẫu nhân vật cố vấn mỗi loại tầng), `STYLE` (màu/sàn/trời mỗi loại tầng).
- `buildFloor(i)`: dựng phòng, tường, cửa sổ, thang máy, cố vấn, bụi sáng.
- `furnish(T,S,F)`: nội thất RIÊNG từng loại tầng. Tìm `if(T==="hall")`, `"market"`, `"museum"`, `"garden"`, `"health"`, ... Sửa một tầng thì chỉ đọc nhánh của nó.
- `lectern()` bàn bài học các tầng học.
Dữ liệu 10 tầng (tên, mô tả, lời cố vấn) nằm trong `index.html` (`FLOORS`), loại tầng: lobby, hall, health, beauty, relation, finance, inner, market, museum, garden.

**Quy ước:**
- Chỗ trống bắt buộc: cố vấn tại (-8,-6), vòng thang máy tại (9.4,8.6), vị trí xuất phát (0,7).
- Cửa sổ tường bắc ở x=±6.6 và ±9.4; tường tây bị bỏ cửa sổ ở các tầng health/beauty/relation. Đừng đặt biển/tranh chồng lên cửa sổ.
- Mỗi tầng ≤ 6 đèn điểm. Ghế hội trường dùng InstancedMesh.
- Va chạm: `box/cyl` có tham số `solid` tự thêm vào `colliders`.

**Chụp thử (headless Chrome, rất chậm vì vẽ bằng phần mềm):**
`chrome --headless=new --disable-gpu --enable-unsafe-swiftshader --use-angle=swiftshader --user-data-dir=<thư mục riêng> --window-size=1280,720 --virtual-time-budget=1200 --screenshot=<file.png> "file:///F:/TRITHUC_DUONG/toa-nha-3d/may-chu/public/index.html?floor=3&q=low"`
- Luôn thêm `&q=low` (tắt bóng đổ), nếu không mỗi ảnh mất hàng chục giây tới vài phút.
- KHÔNG dùng `&shot=N` (ra khung đen). Chạy nhiều tầng song song bằng `--user-data-dir` khác nhau.
- Bản đã deploy: bỏ `--virtual-time-budget`, dùng `--timeout=9000`.

**Đã xong:** 10 tầng đủ nội thất, ánh sáng, bóng, cửa sổ, thang máy, tự giảm chất lượng khi máy chậm.

**Việc kế tiếp:** chưa đo FPS trên GPU/điện thoại thật; tầng Sắc đẹp (gương) chưa chụp lại sau khi chỉnh; chưa có chỗ ngồi tương tác; chưa có tòa nhà nhìn từ ngoài.

**Sảnh đẹp kiểu game (2026-11-09, CHƯA deploy, user chưa tự xem):** `public/sanh-dep.js` (nạp sau canh.js). Chỉ tầng 1:
sàn gỗ xương cá, tường trát, sofa nhung, mặt quầy đá (`public/vat-lieu/`, Poly Haven CC0, 716 KB, điện thoại chỉ tải ảnh màu),
thảm tròn hoa văn vẽ bằng canvas, nắng chiều thấp từ phía tây + vệt nắng hình cửa sổ + tia sáng + bụi lấp lánh,
bóng mờ dưới mọi vật có va chạm (`colliders`), tối dần ở chân tường. `SanhDep.datLai()` đầu `buildFloor` trả ánh sáng chung về mặc định cho tầng khác (đã thử).
canh.js: `M()` nhận `nm`/`rm` (vân nổi/độ nhám), `sofa(...,vl)`, `world.userData.san/tuong`. So sánh: `?dep=0`. Ảnh trước/sau: `tu-lieu/sanh-truoc-sau.png`.
Muốn áp cho tầng khác: gọi `SanhDep.lam(S)` cuối nhánh tầng đó (cửa sổ tây bị bỏ ở health/beauty/relation thì tia nắng sai chỗ, cần sửa `tiaNang`).

**Cấm:** đừng viết lại cả canh.js; sửa theo nhánh tầng.

## Ngồi ghế (2026-11-13, XONG trên máy, CHƯA deploy, user chưa tự thử)
- Lại gần sofa (sảnh, sắc đẹp, quan hệ), ghế hội trường (194 chỗ) hoặc đệm thiền (tầng Nội tâm, vườn, sức khỏe): hiện gợi ý, bấm E hoặc chạm gợi ý để ngồi; bấm E, chạm gợi ý hoặc đi tiếp để đứng dậy (ra phía trước, vướng thì thử sau/bên).
- Mã: `seats[]` + `addSeat` rải trong `canh.js` (sofa(), cushion(), ghế hội trường); `ngoi*` ở `index.html` (mục "ngồi ghế"); tư thế: `animatePerson` (nhân vật khối), cờ `mv=-1` trong shader `chibi-nv.js`, động tác "Sit" trong `nhan-vat-glb.js` (GLB chưa xem thử). Cờ `userData.ngoi`.
- Người khác thấy bạn ngồi KHÔNG qua máy chủ: bạn đứng im đúng tâm chỗ ngồi (sai số 0,03) thì máy họ tự vẽ là đang ngồi. Không đổi giao thức.
- Chỗ đã có người ngồi thì không gợi ý cho người khác. Chụp thử: sofa sảnh + hội trường đạt; đứng dậy ra chỗ trống ở 3 ghế thử. Chưa thử điện thoại thật (chạm gợi ý), chưa thử nhiều người cùng ngồi.
