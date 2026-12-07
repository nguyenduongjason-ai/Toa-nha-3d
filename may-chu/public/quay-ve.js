"use strict";
// Trang lớp học mở từ hoc.html (địa chỉ có ?tu=hoc) thì nút "← Tòa nhà" đổi thành "← Danh sách lớp" và về hoc.html.
// Không đổi gì khi lớp mở bên trong tòa nhà (?nhung=1) hay mở thẳng.
(function () {
  if (!/[?&]tu=hoc(&|$)/.test(location.search) || /[?&]nhung=1/.test(location.search)) return;
  function sua() {
    document.querySelectorAll('a[href="index.html"],a[href="/"]').forEach((a) => {
      a.setAttribute("href", "hoc.html");
      a.textContent = a.textContent.replace(/Tòa nhà|tòa nhà/, "Danh sách lớp");
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", sua); else sua();
})();
