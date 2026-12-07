"use strict";
// Cảnh 3D TÙY CHỌN cho trang lớp học. Mặc định TẮT: trang học như một trang web thường, không tải three.js, máy không nóng.
// Bật bằng nút "🎬 Bật 3D" trên thanh (nhớ lựa chọn trong máy) hoặc thêm ?3d=1 vào địa chỉ; ?3d=0 để tắt.
// Dùng trong trang (đặt SAU khung #canh3d, TRƯỚC mã của trang):
//   <script src="canh3d-tuy-chon.js" data-ten="NoiTam3D" data-ham="den,noi,vui,buon,chiaSang"
//           data-ds="three.min.js,avatar.js,noi-tam-3d.js"></script>
//   data-ten: tên đối tượng 3D mà mã của trang gọi; data-ham: các hàm của nó (khi tắt 3D thì mỗi hàm là hàm rỗng);
//   data-ds: các tệp cần nạp CHỈ KHI bật 3D, theo đúng thứ tự.
(function () {
  const sc = document.currentScript;
  const ten = sc.getAttribute("data-ten"), ham = (sc.getAttribute("data-ham") || "").split(",").filter(Boolean);
  const ds = (sc.getAttribute("data-ds") || "").split(",").filter(Boolean);
  let bat = false;
  try { bat = localStorage.getItem("canh3d") === "1"; } catch (e) { /* không đọc được: coi như tắt */ }
  if (/[?&]3d=1(&|$)/.test(location.search)) bat = true;
  if (/[?&]3d=0(&|$)/.test(location.search)) bat = false;

  const t = document.getElementById("thanh");
  if (t) {
    const b = document.createElement("button");
    b.className = "nho"; b.id = "nut3d"; b.type = "button";
    b.textContent = bat ? "⏹ Tắt 3D" : "🎬 Bật 3D";
    b.title = bat ? "Tắt cảnh 3D cho nhẹ máy" : "Bật cảnh 3D (máy sẽ nặng hơn)";
    b.onclick = () => { try { localStorage.setItem("canh3d", bat ? "0" : "1"); } catch (e) { /* bỏ qua */ } location.reload(); };
    t.appendChild(b);
  }
  document.documentElement.setAttribute("data-canh3d", bat ? "1" : "0");
  if (bat) {
    ds.forEach((f) => document.write('<script src="' + f + '"><\/script>'));
    return;
  }
  const rong = {}; ham.forEach((h) => { rong[h] = function () {}; });
  window[ten] = rong;
  const k = document.getElementById("canh3d");
  if (k) k.classList.add("khong3d", "gon");
  document.body.classList.add("gon3d");
})();
