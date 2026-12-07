// Học bằng video: nút "Bắt đầu học" ở tầng có danh sách trong hoc-video.json (khóa = số tầng, hiện có tầng 7 Nội tâm).
// Bấm nút thì mở MÀN HÌNH LỚN phủ cả trang, phát video của chặng; xem xong chặng này mới mở chặng kế (lưu trong trình duyệt).
// Thêm ?mo=1 vào địa chỉ để mở hết các chặng khi thử. Chưa có: thu âm, kiểm tra nhỏ, cộng điểm (xem noi-dung-nhap/tang-7).
(function () {
  const KEY = "hv_xong";
  let cfg = {}, tang = 0, chang = 0, xong = {};
  try { xong = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { xong = {}; }
  const luu = () => { try { localStorage.setItem(KEY, JSON.stringify(xong)); } catch (e) { /* trình duyệt chặn lưu: vẫn chạy */ } };
  const moHet = /[?&]mo=1/.test(location.search);

  const css = document.createElement("style");
  css.textContent =
    "#hvbtn{position:fixed;right:12px;top:118px;z-index:5;display:none;padding:10px 16px;font-size:16px;min-height:44px}" +
    "#hv{position:fixed;inset:0;z-index:9;display:none;background:rgba(15,12,8,.94);color:#fff;flex-direction:column;font-family:inherit}" +
    "#hv .bar{display:flex;align-items:center;gap:10px;padding:8px 12px}" +
    "#hv .bar b{flex:1;font-size:18px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    "#hv .bar button{min-height:40px;padding:4px 14px;font-size:16px}" +
    "#hv .man{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:0 8px}" +
    "#hv video{width:100%;max-height:100%;aspect-ratio:16/9;background:#000;border-radius:8px}" +
    "#hv .chips{display:flex;gap:6px;overflow-x:auto;padding:8px 12px}" +
    "#hv .chips button{flex:0 0 auto;min-height:40px;padding:4px 12px;font-size:15px;border-radius:20px}" +
    "#hv .chips button.cur{outline:2px solid #e8c26a}#hv .chips button:disabled{opacity:.45}" +
    "#hv .nho{padding:2px 14px 12px;font-size:14px;line-height:1.4;color:#d9cfb8;max-width:900px}" +
    "#hv .xong{display:none;padding:6px 14px;font-size:16px;color:#e8c26a}";
  document.head.appendChild(css);

  const btn = document.createElement("button");
  btn.id = "hvbtn"; btn.textContent = "▶ Bắt đầu học";
  document.body.appendChild(btn);

  const ov = document.createElement("div");
  ov.id = "hv";
  ov.innerHTML = '<div class="bar"><b id="hvt"></b><button id="hvx">✕ Đóng</button></div>' +
    '<div class="man"><video id="hvv" controls playsinline preload="metadata"></video></div>' +
    '<div class="xong" id="hvok"></div><div class="chips" id="hvc"></div><div class="nho" id="hvn"></div>';
  document.body.appendChild(ov);
  const $ = (id) => document.getElementById(id);
  const vid = $("hvv");
  ov.addEventListener("keydown", (e) => e.stopPropagation());   // phím trong màn hình lớn không làm nhân vật đi bộ
  ov.addEventListener("keyup", (e) => e.stopPropagation());

  const ds = () => (cfg[tang] && cfg[tang].video) || [];
  const mo = (i) => moHet || i === 0 || !!xong[tang + ":" + (i - 1)];

  function veChips() {
    const c = $("hvc"); c.textContent = "";
    ds().forEach((v, i) => {
      const b = document.createElement("button");
      b.textContent = (xong[tang + ":" + i] ? "✓ " : (mo(i) ? "" : "🔒 ")) + (i + 1);
      b.title = v.ten; b.disabled = !mo(i); b.className = i === chang ? "cur" : "";
      b.onclick = () => phat(i);
      c.appendChild(b);
    });
  }

  function phat(i) {
    const v = ds()[i]; if (!v || !mo(i)) return;
    chang = i;
    $("hvt").textContent = v.ten; $("hvok").style.display = "none";
    vid.src = v.f; vid.load();
    const p = vid.play(); if (p && p.catch) p.catch(() => { /* trình duyệt chặn tự phát: bấm ▶ trên màn */ });
    veChips();
  }

  vid.onended = () => {
    xong[tang + ":" + chang] = 1; luu();
    const co = chang + 1 < ds().length;
    const m = $("hvok"); m.style.display = "block";
    m.textContent = "Đã xem xong " + ds()[chang].ten + "." + (co ? " Chặng kế đã mở: bấm số " + (chang + 2) + " để học tiếp." : " Bạn đã xem hết các chặng.") +
      " Phần thu âm và kiểm tra nhỏ sẽ có sau.";
    veChips();
  };
  vid.onerror = () => { const m = $("hvok"); m.style.display = "block"; m.textContent = "Không phát được video này. Kiểm tra mạng rồi thử lại."; };

  function mn() {
    tang = (typeof player !== "undefined" ? player.floor : 0) + 1;
    if (!cfg[tang]) return;
    $("hvn").textContent = cfg[tang].ghi_chu || "";
    ov.style.display = "flex";
    let i = 0; while (i < ds().length - 1 && xong[tang + ":" + i] && mo(i + 1)) i++;   // vào đúng chặng đang học dở
    phat(i);
  }
  function dong() { try { vid.pause(); } catch (e) { /* đã dừng */ } vid.removeAttribute("src"); vid.load(); ov.style.display = "none"; }
  btn.onclick = mn; $("hvx").onclick = dong;
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && ov.style.display === "flex") dong(); });

  fetch("hoc-video.json").then((r) => r.json()).then((j) => { cfg = j || {}; }).catch(() => { cfg = {}; });
  // theo dõi tầng hiện tại (không động vào mã đổi tầng): chỉ hiện nút ở tầng có video
  setInterval(() => {
    const t = (typeof player !== "undefined" ? player.floor : -1) + 1;
    const nhung = window.LopNhung && window.LopNhung.TANG[t];   // tầng đã có lớp tương tác (lop-nhung.js) thì không hiện nút video
    btn.style.display = (cfg[t] && !nhung && ov.style.display !== "flex") ? "block" : "none";
  }, 400);
})();
