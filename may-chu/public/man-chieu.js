// Màn chiếu ở Hội trường (tầng 2): chiếu video lên màn trong cảnh 3D.
// - Tệp video (mp4/webm) từ kho trên máy Xeon (qua /api/video, link có chữ ký) hoặc một link trực tiếp: chiếu THẲNG lên màn 3D.
// - Link YouTube: mở khung phát nổi (YouTube không cho vẽ lên màn 3D).
// Danh sách có sẵn nằm ở man-chieu.json: {"video":[{"ten":"Bài 1","f":"khoa1/bai1.mp4"},{"ten":"Trực tiếp","yt":"ID_VIDEO"}]}
// Hiện mỗi người tự bấm chiếu trên máy mình (chưa đồng bộ cho cả phòng: cần phân quyền người điều khiển, xem hạng mục 06/08).
(function () {
  const st = { video: null, tex: null, mesh: null, oldMap: null, yt: null, list: [] };
  const css = document.createElement("style");
  css.textContent = "#mc{position:fixed;right:12px;top:118px;width:min(300px,86vw);padding:8px;display:none;font-size:14px;z-index:5}" +
    "#mc select,#mc input{font:inherit;font-size:14px;width:100%;box-sizing:border-box;padding:5px 6px;border:1px solid var(--line);border-radius:6px;background:#fff;color:var(--ink);margin-top:5px}" +
    "#mc .row{display:flex;gap:6px;margin-top:5px}#mc button{min-height:32px;padding:2px 10px;font-size:14px;flex:1}" +
    "#mcmsg{margin-top:5px;font-size:13px;color:#7a5a20}" +
    "#mcov{position:fixed;left:50%;top:70px;transform:translateX(-50%);width:min(760px,94vw);aspect-ratio:16/9;background:#000;z-index:8;display:none;border-radius:8px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.6)}" +
    "#mcov iframe,#mcov video{width:100%;height:100%;border:0;background:#000}";
  document.head.appendChild(css);
  const box = document.createElement("div");
  box.id = "mc"; box.className = "panel";
  box.innerHTML = '<b>Màn chiếu</b><select id="mcsel"><option value="">— Chọn video —</option></select>' +
    '<input id="mclink" placeholder="hoặc dán link YouTube / link video .mp4">' +
    '<div class="row"><button id="mcplay">▶ Chiếu</button><button id="mcbig">⤢ Phóng to</button><button id="mcstop">■ Dừng</button></div><div id="mcmsg"></div>';
  document.body.appendChild(box);
  const ov = document.createElement("div"); ov.id = "mcov"; document.body.appendChild(ov);
  // Bảng mặc định ĐÓNG để không che cảnh (nhất là trên điện thoại); bấm nút 🎬 để mở, bấm ✕ hoặc chiếu xong để đóng.
  let mo = false;
  const tg = document.createElement("button");
  tg.id = "mctg"; tg.type = "button"; tg.textContent = "🎬"; tg.setAttribute("aria-label", "Mở màn chiếu");
  tg.style.cssText = "position:fixed;right:12px;top:232px;width:44px;height:44px;min-height:44px;border-radius:50%;font-size:22px;padding:0;display:none;z-index:5;cursor:pointer";
  document.body.appendChild(tg);
  const x = document.createElement("button");
  x.id = "mcx"; x.type = "button"; x.textContent = "✕"; x.setAttribute("aria-label", "Đóng bảng màn chiếu");
  x.style.cssText = "position:absolute;right:6px;top:4px;width:32px;min-height:32px;flex:none;padding:0;cursor:pointer";
  box.appendChild(x);
  function datMo(v) { mo = v; hienThi(); }
  function hienThi() {
    const trong = typeof player !== "undefined" && player.floor === 1 && !!window.manChieu;
    box.style.display = trong && mo ? "block" : "none";
    tg.style.display = trong && !mo ? "block" : "none";
    return trong;
  }
  tg.onclick = () => datMo(true);
  x.onclick = () => datMo(false);
  const $ = (id) => document.getElementById(id);
  const msg = (s) => { $("mcmsg").textContent = s || ""; };

  fetch("man-chieu.json").then((r) => r.json()).then((j) => {
    st.list = (j && j.video) || [];
    st.list.forEach((v, i) => { const o = document.createElement("option"); o.value = String(i); o.textContent = v.ten || ("Video " + (i + 1)); $("mcsel").appendChild(o); });
  }).catch(() => {});

  function ytId(u) {
    const m = String(u).match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|live\/|shorts\/))([A-Za-z0-9_-]{11})/);
    return m ? m[1] : (/^[A-Za-z0-9_-]{11}$/.test(String(u)) ? String(u) : null);
  }

  function dung() {
    if (st.video) {
      st.video.onerror = null; st.video.onended = null;
      try { st.video.pause(); } catch (e) { /* đã dừng */ }
      st.video.removeAttribute("src"); try { st.video.load(); } catch (e) { /* bỏ qua */ }
      if (st.video.parentNode) st.video.parentNode.removeChild(st.video);
    }
    if (st.mesh && st.mesh.material && st.oldMap) { st.mesh.material.map = st.oldMap; st.mesh.material.needsUpdate = true; }
    if (st.tex) st.tex.dispose();
    ov.textContent = ""; ov.style.display = "none";
    st.video = st.tex = st.yt = null; st.mesh = null; st.oldMap = null;
  }

  async function layLink(v) {
    if (v.f) {
      const r = await fetch("/api/video?f=" + encodeURIComponent(v.f) + (typeof net !== "undefined" && net.code ? "&code=" + encodeURIComponent(net.code) : ""));
      const j = await r.json().catch(() => ({}));
      if (!j.ok) throw new Error(j.loi === "chua_bat" ? "Kho video chưa được bật (chưa cài máy Xeon)." : "Không lấy được link video.");
      return j.url;
    }
    return v.url;
  }

  async function chieu(v) {
    dung();
    const id = v.yt ? ytId(v.yt) : null;
    if (id) {
      const f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0";
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
      ov.appendChild(f); ov.style.display = "block"; st.yt = id; msg("Đang chiếu YouTube trong khung nổi.");
      datMo(false);
      return;
    }
    const mesh = window.manChieu;
    if (!mesh) { msg("Hãy vào Hội trường (tầng 2) để chiếu lên màn."); return; }
    let url;
    try { url = await layLink(v); } catch (e) { msg(e.message); return; }
    if (!url) { msg("Chưa có link video."); return; }
    const vd = document.createElement("video");
    vd.crossOrigin = "anonymous"; vd.playsInline = true; vd.controls = false; vd.loop = false;
    vd.style.cssText = "width:100%;height:100%;background:#000";
    vd.src = url;
    vd.onerror = () => { msg("Không phát được video này (sai link, hết hạn hoặc định dạng không hỗ trợ)."); };
    document.body.appendChild(vd); vd.style.display = "none";
    try { await vd.play(); } catch (e) { msg("Trình duyệt chặn tự phát: bấm ▶ Chiếu lần nữa."); dung(); return; }
    const tex = new THREE.VideoTexture(vd); tex.colorSpace = THREE.SRGBColorSpace;
    st.oldMap = mesh.material.map; mesh.material.map = tex; mesh.material.needsUpdate = true;
    st.video = vd; st.tex = tex; st.mesh = mesh;
    vd.onended = () => { msg("Video đã hết."); dung(); };
    msg("Đang chiếu lên màn. Bấm ⤢ để xem phóng to có thanh tua.");
    datMo(false);
  }

  $("mcplay").onclick = () => {
    const link = $("mclink").value.trim(), i = $("mcsel").value;
    if (link) { chieu(ytId(link) && /youtu/.test(link) ? { yt: link } : { url: link }); return; }
    if (i !== "") { chieu(st.list[+i]); return; }
    msg("Chọn một video trong danh sách hoặc dán link.");
  };
  $("mcstop").onclick = () => { dung(); msg(""); };
  $("mcbig").onclick = () => {
    if (st.yt) return;
    if (!st.video) { msg("Chưa chiếu video nào."); return; }
    if (ov.style.display === "block") {   // thu nhỏ lại
      st.video.style.display = "none"; st.video.controls = false; document.body.appendChild(st.video); ov.style.display = "none"; return;
    }
    st.video.style.display = "block"; st.video.controls = true; ov.appendChild(st.video); ov.style.display = "block";
  };

  // Chỉ hiện bảng điều khiển khi đang ở Hội trường; đổi tầng thì tự dừng (màn cũ đã bị dựng lại).
  setInterval(() => {
    const trongHoiTruong = hienThi();
    if (!trongHoiTruong && (st.video || st.yt)) { dung(); msg(""); }
    else if (st.mesh && st.mesh !== window.manChieu) { dung(); msg(""); }
  }, 600);
  window.ManChieu = { chieu, dung };
})();
