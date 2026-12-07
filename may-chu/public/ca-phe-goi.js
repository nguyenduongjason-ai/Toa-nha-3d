"use strict";
// ===== Gọi nhóm theo bàn ở Quán cà phê (khu đô thị 3D), 2026-11-20 =====
// Đi bộ lại gần một bàn -> thẻ "Bàn N" hiện ai đang ngồi -> "Ngồi vào bàn": vào phòng gọi nhóm của bàn đó
// (tiếng + hình qua máy chủ LiveKit ở máy Xeon, giống phòng họp /hop/). "Mời bạn": gửi link ?ca-phe=N, người nhận mở ra là đứng ngay cạnh bàn N.
// Máy chủ Cloudflare chỉ phát vé (/api/ca-phe/vao) và cho biết ai ngồi bàn nào (/api/ca-phe/ban); không nghe, không lưu.
// Thư viện livekit-client (600 KB) chỉ tải khi bấm Ngồi, người chỉ đi dạo không tốn gì.
(function () {
  const TKEY = "kdtCaPheTen", GAN = 2.9, ROI = 6.5;
  const CP = { near: null, seat: null, room: null, me: null, ban: {}, tat: false, lk: null, poll: 0, loi: "", cam: false, mic: true, nho: false, moi: null, t0: 0 };
  const web = /^https?:$/.test(location.protocol);
  const inApp = /Zalo|FBAN|FBAV|Instagram|Line\//i.test(navigator.userAgent);
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tenToi = () => { try { return localStorage.getItem(TKEY) || ""; } catch (e) { return CP.tenMem || ""; } };
  const luuTen = (t) => { CP.tenMem = t; try { localStorage.setItem(TKEY, t); } catch (e) {} };
  const linkMoi = (ban) => location.origin + location.pathname + "?ca-phe=" + ban;

  // ---------- giao diện ----------
  function buildUI() {
    if ($("cpCard")) return;
    const css = document.createElement("style");
    css.textContent = `
#cpCard{position:fixed;z-index:13;left:50%;transform:translateX(-50%);bottom:calc(122px + var(--sa,0px));display:none;flex-direction:column;align-items:center;gap:6px;background:rgba(31,52,46,.93);color:#fff;border-radius:18px;padding:10px 14px;box-shadow:0 6px 24px rgba(0,0,0,.3);font-family:'Times New Roman',serif;text-align:center;width:max-content;max-width:calc(100vw - 24px)}
body.walk #cpCard.on{display:flex}#cpCard .t{font-size:19px;font-weight:bold}#cpCard .s{font-size:15px;opacity:.9;max-width:420px}#cpCard .r{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
#cpCard button,#cpBar button{font-family:inherit;font-size:16px;border:0;border-radius:999px;padding:8px 14px;min-height:42px;cursor:pointer;background:#ffd98a;color:#3a2a10;font-weight:bold}
#cpCard button.g{background:#7bd389;color:#10301a}#cpCard button.w{background:rgba(255,255,255,.16);color:#fff}#cpCard input{font:16px 'Times New Roman',serif;padding:8px 10px;border-radius:10px;border:0;min-width:200px}
#cpCard .note{font-size:13px;color:#ffe3a3;max-width:380px}
#cpBar{position:fixed;z-index:66;left:50%;top:8px;transform:translateX(-50%);display:none;flex-direction:column;gap:6px;align-items:center;background:rgba(31,52,46,.94);color:#fff;border-radius:16px;padding:8px 10px;font-family:'Times New Roman',serif;box-shadow:0 6px 24px rgba(0,0,0,.3);width:min(560px,96vw)}
#cpBar.on{display:flex}#cpBar .h{font-size:16px;font-weight:bold;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}#cpBar .r{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
#cpBar button{min-height:40px;padding:6px 11px;font-size:15px}#cpBar button.tat{background:#c8423b;color:#fff}#cpBar button.bat{background:#7bd389;color:#10301a}#cpBar button.roi{background:#c8423b;color:#fff}
#cpVid{display:flex;gap:6px;overflow-x:auto;max-width:100%;padding:2px}#cpBar.nho #cpVid{display:none}
.cpT{position:relative;flex:0 0 auto;width:132px;height:99px;border-radius:12px;overflow:hidden;background:#24362e;border:3px solid transparent;cursor:pointer}
.cpT.noi{border-color:#7bd389}.cpT video{width:100%;height:100%;object-fit:cover;background:#000}.cpT.toi video{transform:scaleX(-1)}
.cpT .a{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:40px;font-weight:bold;color:#fff}
.cpT .n{position:absolute;left:0;right:0;bottom:0;font-size:13px;background:rgba(0,0,0,.5);padding:2px 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cpT.to{position:fixed;inset:auto;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,720px);height:auto;aspect-ratio:4/3;z-index:80}
#cpNghe{position:fixed;z-index:81;left:50%;top:45%;transform:translateX(-50%);display:none;font:bold 20px 'Times New Roman',serif;padding:14px 22px;border:0;border-radius:999px;background:#ffd98a;color:#3a2a10;box-shadow:0 8px 26px rgba(0,0,0,.35)}
#cpToast{position:fixed;z-index:82;left:50%;top:18%;transform:translateX(-50%);display:none;background:#fff7d6;color:#5a3d00;border-radius:14px;padding:10px 16px;font:bold 17px 'Times New Roman',serif;box-shadow:0 8px 26px rgba(0,0,0,.25);max-width:calc(100vw - 32px);text-align:center}
@media (max-width:600px){#cpCard{bottom:calc(268px + var(--sa,0px))}.cpT{width:104px;height:78px}}
@media (max-height:520px){#cpCard{bottom:calc(96px + var(--sa,0px))}}`;
    document.head.appendChild(css);
    const mk = (tag, id) => { const e = document.createElement(tag); e.id = id; document.body.appendChild(e); return e; };
    const card = mk("div", "cpCard"), bar = mk("div", "cpBar"), nghe = mk("button", "cpNghe"); mk("div", "cpToast"); mk("div", "cpAudio").style.display = "none";
    nghe.textContent = "🔊 Chạm để nghe mọi người";
    nghe.onclick = () => { if (CP.room) CP.room.startAudio().catch(() => {}); phatLai(); nghe.style.display = "none"; };
    [card, bar, nghe].forEach((el) => ["pointerdown", "touchstart", "mousedown", "click", "keydown"].forEach((ev) => el.addEventListener(ev, (e) => e.stopPropagation())));
    card.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) lam(b.dataset.a); });
    bar.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) return lam(b.dataset.a); const t = e.target.closest(".cpT"); if (t) t.classList.toggle("to"); });
    card.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.tagName === "INPUT") lam("tenOk"); });
  }
  function toast(s, ms) { const t = $("cpToast"); if (!t) return; t.textContent = s; t.style.display = "block"; clearTimeout(CP.toastT); CP.toastT = setTimeout(() => { t.style.display = "none"; }, ms || 3000); }

  let lastCard = "";
  function veCard() {
    const card = $("cpCard"); if (!card) return;
    const tb = CP.seat ? null : CP.near;
    card.classList.toggle("on", !!tb);
    if (!tb) { lastCard = ""; return; }
    const ds = (CP.ban[tb.i] || []), key = [tb.i, CP.hoiTen ? 1 : 0, CP.dangVao ? 1 : 0, CP.loi, ds.map((p) => p.id).join(","), CP.moi === tb.i].join("|");
    if (key === lastCard) return; lastCard = key;
    let h = `<div class="t">☕ Bàn ${tb.i} · ${esc(tb.ten)}</div>`;
    h += `<div class="s">${ds.length ? "Đang ngồi: " + ds.map((p) => esc(p.ten)).join(", ") : "Bàn đang trống. Ngồi xuống rồi mời bạn bè vào nói chuyện."}</div>`;
    if (CP.moi === tb.i) h += `<div class="note">Bạn được mời vào bàn này. Bấm “Ngồi vào bàn” để nói chuyện.</div>`;
    if (CP.hoiTen) h += `<div class="r"><input id="cpTen" maxlength="24" placeholder="Tên của bạn" value="${esc(tenToi())}"><button class="g" data-a="tenOk">Vào bàn</button><button class="w" data-a="tenHuy">Thôi</button></div>`;
    else if (CP.dangVao) h += `<div class="s">Đang vào bàn…</div>`;
    else h += `<div class="r"><button class="g" data-a="ngoi">🪑 Ngồi vào bàn</button><button data-a="moi">📨 Mời bạn</button></div>`;
    if (CP.loi) h += `<div class="note">${esc(CP.loi)}</div>`;
    if (!web) h += `<div class="note">Gọi nhóm chỉ chạy trên bản web (địa chỉ https). Bản mở từ máy chỉ xem được quán.</div>`;
    card.innerHTML = h;
    if (CP.hoiTen) { const i = $("cpTen"); if (i) setTimeout(() => i.focus(), 30); }
  }
  function dongHo() { const s = Math.floor((Date.now() - CP.t0) / 1000); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); }
  function veBar() {
    const bar = $("cpBar"); if (!bar) return;
    bar.classList.toggle("on", !!CP.seat); bar.classList.toggle("nho", CP.nho);
    if (!CP.seat) { bar.innerHTML = ""; return; }
    const n = CP.room ? CP.room.remoteParticipants.size + 1 : 1;
    if (!bar.querySelector(".h")) {
      bar.innerHTML = `<div class="h"></div><div class="r"><button data-a="mic"></button><button data-a="cam"></button><button data-a="moi">📨 Mời</button><button data-a="nho"></button><button class="roi" data-a="roi">🚪 Rời bàn</button></div><div id="cpVid"></div>`;
    }
    bar.querySelector(".h").textContent = "☕ Bàn " + CP.seat.ban + " · " + n + " người · " + dongHo();
    const bm = bar.querySelector("[data-a=mic]"), bc = bar.querySelector("[data-a=cam]"), bn = bar.querySelector("[data-a=nho]");
    bm.textContent = CP.mic ? "🎤 Mic bật" : "🔇 Mic tắt"; bm.className = CP.mic ? "bat" : "tat";
    bc.textContent = CP.cam ? "📷 Tắt hình" : "📷 Bật hình"; bc.className = CP.cam ? "bat" : "";
    bn.textContent = CP.nho ? "▾ Hiện hình" : "▴ Thu gọn";
  }
  // ô hình mỗi người: video nếu có, không thì chữ cái đầu tên
  function veVid() {
    const box = $("cpVid"); if (!box || !CP.room) return;
    const LK = window.LivekitClient, ps = [CP.room.localParticipant].concat(Array.from(CP.room.remoteParticipants.values()));
    const co = new Set();
    ps.forEach((p) => {
      const id = "cpT-" + p.identity.replace(/[^a-z0-9-]/gi, ""); co.add(id);
      let tile = $(id);
      if (!tile) { tile = document.createElement("div"); tile.id = id; tile.className = "cpT" + (p === CP.room.localParticipant ? " toi" : ""); tile.innerHTML = '<div class="a"></div><div class="n"></div>'; box.appendChild(tile); }
      const ten = (p.name || "Khách") + (p === CP.room.localParticipant ? " (bạn)" : "");
      tile.querySelector(".n").textContent = (p.isMicrophoneEnabled === false ? "🔇 " : "") + ten;
      tile.querySelector(".a").textContent = (p.name || "K").trim().charAt(0).toUpperCase();
      tile.querySelector(".a").style.background = ["#2f7d5b", "#b5543a", "#2b4c7e", "#d9a441", "#7b4fa0", "#1f8a8a"][(p.name || "").length % 6];
      const pub = p.getTrackPublication(LK.Track.Source.Camera), tr = pub && !pub.isMuted && pub.track;
      let v = tile.querySelector("video");
      if (tr) { if (!v || v._tr !== tr) { if (v) { try { v._tr.detach(v); } catch (e) {} v.remove(); } v = tr.attach(); v.muted = true; v.playsInline = true; v.setAttribute("playsinline", ""); v._tr = tr; tile.appendChild(v); v.play && v.play().catch(() => { $("cpNghe").style.display = "block"; }); } }
      else if (v) { try { v._tr.detach(v); } catch (e) {} v.remove(); }
      tile.classList.toggle("noi", !!p.isSpeaking);
    });
    Array.from(box.children).forEach((t) => { if (!co.has(t.id)) { const v = t.querySelector("video"); if (v && v._tr) { try { v._tr.detach(v); } catch (e) {} } t.remove(); } });
  }
  function phatLai() { document.querySelectorAll("#cpAudio audio, #cpVid video").forEach((a) => { try { const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }); }

  // ---------- máy chủ ----------
  async function taiBan() {
    if (!web) return;
    try {
      const r = await fetch("/api/ca-phe/ban", { cache: "no-store" });
      const d = await r.json().catch(() => ({}));
      if (r.status === 501) { CP.tat = true; return; }
      if (!d.ok) return;
      CP.tat = false; CP.ban = {}; for (const k in d.ban) CP.ban[k] = d.ban[k];
      veNguoiNgoi();
    } catch (e) { /* mất mạng: giữ danh sách cũ */ }
  }
  // vẽ người đang ngồi ở mọi bàn; bàn mình đang ngồi thì lấy thẳng từ phòng gọi (nhanh hơn)
  function veNguoiNgoi() {
    if (!KDT.cafe || !KDT.cafeSeat) return;
    for (let b = 1; b <= KDT.cafe.tables.length; b++) {
      let ds = (CP.ban[b] || []).map((p) => ({ id: p.id, ten: p.ten }));
      if (CP.seat && CP.seat.ban === b) {
        ds = [{ id: CP.me ? CP.me.id : "toi", ten: (CP.me ? CP.me.ten : tenToi()) || "Bạn", toi: true }];
        if (CP.room) CP.room.remoteParticipants.forEach((p) => ds.push({ id: p.identity, ten: p.name || "Khách" }));
      } else if (CP.me) ds = ds.filter((p) => p.id !== CP.me.id);
      KDT.cafeSeat(b, ds);
    }
  }
  function napLK() {
    if (window.LivekitClient) return Promise.resolve();
    if (CP.lk) return CP.lk;
    CP.lk = new Promise((ok, loi) => { const s = document.createElement("script"); s.src = "lk/livekit-client.umd.js"; s.onload = ok; s.onerror = () => { CP.lk = null; loi(new Error("lk")); }; document.head.appendChild(s); });
    return CP.lk;
  }

  // ---------- ngồi / rời ----------
  async function ngoi(tb, ten) {
    if (!web) { CP.loi = "Gọi nhóm chỉ chạy trên bản web."; return veCard(); }
    if (CP.room) await roi(true);
    CP.dangVao = true; CP.loi = ""; veCard();
    try {
      const r = await fetch("/api/ca-phe/vao", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ban: tb.i, ten: ten }) });
      const d = await r.json().catch(() => ({}));
      if (!d.ok) throw new Error(d.loi === "chua_bat" ? "Gọi nhóm chưa được bật trên máy chủ (thiếu khóa LiveKit)." : d.loi === "ws_nhieu" ? "Bạn vào ra quá nhanh, đợi một phút rồi thử lại." : "Không lấy được vé vào bàn (" + (d.loi || r.status) + ").");
      await napLK();
      const LK = window.LivekitClient, E = LK.RoomEvent;
      const room = new LK.Room({ adaptiveStream: false, dynacast: true, audioCaptureDefaults: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, videoCaptureDefaults: { resolution: LK.VideoPresets.h360.resolution } });
      const ve = () => { veBar(); veVid(); veNguoiNgoi(); };
      room.on(E.TrackSubscribed, (track) => { if (track.kind === "audio") { const a = track.attach(); $("cpAudio").appendChild(a); const p = a.play(); if (p && p.catch) p.catch(() => { $("cpNghe").style.display = "block"; }); } setTimeout(ve, 0); })
        .on(E.TrackUnsubscribed, (track) => { if (track.kind === "audio") track.detach().forEach((el) => el.remove()); setTimeout(ve, 0); })
        .on(E.TrackMuted, ve).on(E.TrackUnmuted, ve).on(E.LocalTrackPublished, ve).on(E.LocalTrackUnpublished, ve).on(E.TrackUnpublished, () => setTimeout(ve, 0))
        .on(E.ParticipantConnected, (p) => { toast("☕ " + (p.name || "Một người") + " vừa ngồi vào bàn"); ve(); })
        .on(E.ParticipantDisconnected, (p) => { toast((p.name || "Một người") + " đã rời bàn"); ve(); })
        .on(E.ActiveSpeakersChanged, () => veVid())
        .on(E.AudioPlaybackStatusChanged, () => { $("cpNghe").style.display = room.canPlaybackAudio ? "none" : "block"; })
        .on(E.Disconnected, (ly) => { CP.lyDo = "disconnected:" + ly; if (CP.room === room) { CP.room = null; if (CP.seat) { toast("Mất kết nối với bàn."); dungLai(); } } });
      try { await room.connect(d.url, d.token, { websocketTimeout: 12000, peerConnectionTimeout: 20000, maxRetries: 2 }); }
      catch (e1) { await new Promise((r) => setTimeout(r, 1200)); await room.connect(d.url, d.token, { websocketTimeout: 15000, peerConnectionTimeout: 25000, maxRetries: 2 }); }   // mạng chập chờn: thử lại một lần
      CP.room = room; CP.me = { id: d.id, ten: d.ten }; CP.t0 = Date.now(); CP.cam = false; CP.mic = true;
      // đặt người chơi vào ghế trống, ẩn nhân vật đứng (thay bằng người ngồi)
      const ch = tb.chairs.find((c) => !c.fig || c.fig.id === d.id) || tb.chairs[0];
      CP.seat = { ban: tb.i, tb: tb, ch: ch };
      try { KDT_APP.walk({ spawn: [ch.x, ch.z, ch.yaw] }); const st = KDT_APP.state(); if (st.P.holder) st.P.holder.visible = false; st.look.pitch = 0.42; } catch (e) {}   // cúi nhìn xuống bàn
      try { await room.localParticipant.setMicrophoneEnabled(true); } catch (e) { CP.mic = false; toast("Chưa mở được micro. Bạn vẫn nghe được mọi người. Hãy cho phép micro trong trình duyệt.", 5000); }
      try { await room.startAudio(); } catch (e) {}
      if (!room.canPlaybackAudio) $("cpNghe").style.display = "block";
      CP.dangVao = false; CP.near = null; CP.moi = null; veCard(); ve();
      toast(room.remoteParticipants.size ? "Bạn đã ngồi vào Bàn " + tb.i + ". Mọi người nghe được bạn." : "Bạn đã ngồi vào Bàn " + tb.i + ". Bấm “Mời” để rủ bạn bè vào.", 3500);
      if (inApp) setTimeout(() => toast("Nếu không nghe/thấy hình: bấm ••• góc trên rồi chọn “Mở bằng trình duyệt”.", 6000), 3600);
    } catch (e) {
      CP.dangVao = false; CP.loi = e && e.message && !/^lk$/.test(e.message) ? e.message : "Không vào được bàn. Kiểm tra mạng rồi thử lại."; veCard();
      if (CP.room) { try { CP.room.disconnect(); } catch (x) {} CP.room = null; }
    }
  }
  function dungLai() {
    CP.seat = null; CP.cam = false; CP.nho = false;
    document.querySelectorAll("#cpAudio audio").forEach((a) => a.remove()); $("cpNghe").style.display = "none";
    try { const st = KDT_APP.state(); if (st.P.holder) st.P.holder.visible = true; } catch (e) {}
    veBar(); veNguoiNgoi(); taiBan();
  }
  async function roi(im) {
    const room = CP.room; CP.room = null;
    if (room) { try { await room.disconnect(); } catch (e) {} }
    dungLai(); if (!im) toast("Bạn đã rời bàn.");
  }
  async function moi(ban) {
    const url = linkMoi(ban), text = "Mời bạn ngồi Bàn " + ban + " ở Quán cà phê trong Khu đô thị 3D, mình nói chuyện nhé:";
    try { if (navigator.share) { await navigator.share({ title: "Mời vào bàn cà phê", text: text, url: url }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(text + " " + url); toast("Đã chép link mời. Dán vào Zalo/Messenger để gửi cho bạn bè.", 4000); }
    catch (e) { window.prompt("Chép link này gửi cho bạn bè:", url); }
  }
  async function lam(a) {
    const tb = CP.seat ? CP.seat.tb : CP.near;
    if (a === "ngoi" && tb) { if (!tenToi()) { CP.hoiTen = true; return veCard(); } return ngoi(tb, tenToi()); }
    if (a === "tenOk" && tb) { const v = ($("cpTen") || {}).value || ""; const t = v.trim().slice(0, 24); if (!t) return; luuTen(t); CP.hoiTen = false; return ngoi(tb, t); }
    if (a === "tenHuy") { CP.hoiTen = false; return veCard(); }
    if (a === "moi" && tb) return moi(tb.i);
    if (a === "roi") return roi();
    if (a === "nho") { CP.nho = !CP.nho; return veBar(); }
    if (a === "mic" && CP.room) { try { await CP.room.localParticipant.setMicrophoneEnabled(!CP.mic); CP.mic = !CP.mic; } catch (e) { toast("Không mở được micro: hãy cho phép micro trong trình duyệt."); } veBar(); return veVid(); }
    if (a === "cam" && CP.room) {
      try { await CP.room.localParticipant.setCameraEnabled(!CP.cam); CP.cam = !CP.cam; if (CP.cam) CP.nho = false; }
      catch (e) { toast(inApp ? "Ứng dụng này chặn camera. Bấm ••• rồi “Mở bằng trình duyệt” (Safari/Chrome)." : "Không mở được camera: hãy cho phép camera trong trình duyệt.", 5000); }
      veBar(); return veVid();
    }
  }

  // ---------- mỗi 0,3 giây: đứng gần bàn nào? còn ngồi ở bàn không? ----------
  function nhip() {
    const cf = KDT.cafe, app = window.KDT_APP; if (!cf || !app || !app.ready || !app.state) return;
    const st = app.state(), P = st.P, walk = st.mode === "walk" && !P.in;
    if (CP.seat) {
      const ch = CP.seat.ch; if (!walk || Math.hypot(P.x - ch.x, P.z - ch.z) > ROI) { CP.lyDo = !walk ? "khong-di-bo:" + st.mode + ":" + P.in : "di-xa:" + Math.hypot(P.x - ch.x, P.z - ch.z).toFixed(1); roi(); toast("Bạn đã đi xa nên rời Bàn " + CP.seat.ban + ".", 3000); }
      if (CP.seat) veBar();
      return;
    }
    let near = null;
    if (walk && cf.inside(P.x, P.z)) { let bd = GAN; cf.tables.forEach((tb) => { const d = Math.hypot(P.x - tb.x, P.z - tb.z); if (d < bd) { bd = d; near = tb; } }); }
    if (near !== CP.near) { CP.near = near; CP.hoiTen = false; CP.loi = ""; }
    veCard();
  }
  function demGio() {    // hỏi ai đang ngồi: 6 giây/lần khi ở gần quán (hoặc đang ngồi), không hỏi khi ở xa
    const cf = KDT.cafe, app = window.KDT_APP; if (!cf || !app || !app.ready) return;
    const st = app.state(), P = st.P, cam = st.cam;
    const gan = CP.seat || Math.hypot(P.x - cf.x, P.z - cf.z) < 120 || (st.mode !== "walk" && cam && Math.hypot(cam.tx - cf.x, cam.tz - cf.z) < 120);
    if (gan && !CP.tat && document.visibilityState !== "hidden") taiBan();
  }
  // link mời ?ca-phe=N: mở ra là đứng cạnh bàn N, nhìn về phía bàn
  function theoLinkMoi() {
    const n = parseInt(new URLSearchParams(location.search).get("ca-phe") || "", 10), cf = KDT.cafe;
    if (!cf || !(n >= 1 && n <= cf.tables.length)) return;
    const tb = cf.tables[n - 1], gx = cf.toW(0, 19), dx = gx[0] - tb.x, dz = gx[1] - tb.z, l = Math.hypot(dx, dz) || 1;
    const x = tb.x + dx / l * 2.1, z = tb.z + dz / l * 2.1;
    try { KDT_APP.walk({ spawn: [x, z, Math.atan2(tb.x - x, tb.z - z)] }); } catch (e) { return; }
    CP.moi = n; toast("☕ Bạn được mời vào Bàn " + n + " · " + tb.ten, 4000);
  }

  function batDau() {
    buildUI();
    let doi = 0; const cho = setInterval(() => { if (window.KDT_APP && KDT_APP.ready && KDT.cafe) { clearInterval(cho); theoLinkMoi(); taiBan(); } else if (++doi > 400) clearInterval(cho); }, 150);
    setInterval(nhip, 300); setInterval(demGio, 6000);
    window.addEventListener("pagehide", () => { if (CP.room) try { CP.room.disconnect(); } catch (e) {} });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", batDau); else batDau();
  KDT.cafeGoi = { CP: CP, lam: lam, nhip: nhip, taiBan: taiBan, linkMoi: linkMoi, veNguoiNgoi: veNguoiNgoi };
})();
