// Nói chuyện riêng trong cùng một phòng, hai kiểu:
//  📞 Gọi một đối một: hai người cùng nói và cùng nghe.
//  🔊 Nói với người đã chọn: bạn tích chọn một hay nhiều người (tối đa 10), bấm "Nói", CHỈ những người đó nghe bạn (họ phải bấm Nhận). Họ nghe một chiều.
//  💬 Nhắn riêng bằng chữ.
// Âm thanh đi thẳng giữa các máy (WebRTC); máy chủ chỉ chuyển tin "bắt tay", không nghe, không lưu. Cần HTTPS (hoặc localhost) để dùng micro.
// Nói với nhiều người theo kiểu "mỗi người một đường" nên giới hạn 10 người; đông hơn cần máy chủ SFU (xem hang-muc/10).
(function () {
  const MAX_NGHE = 10, CHO = 30000;
  const conns = new Map();   // id người kia -> { pc, kind: "call"|"say"|"hear", name, audio, pend, timer, state }
  const rings = new Map();   // id người gọi -> { name, sdp, mode, timer }
  const sel = new Set();
  const mic = { stream: null, muted: false, p: null };
  let ice = null;

  const css = document.createElement("style");
  css.textContent = "#people{position:fixed;left:72px;bottom:12px;width:min(280px,72vw);padding:8px;display:none;font-size:14px;max-height:55vh;overflow:auto}" +
    "#people .row{display:flex;gap:6px;align-items:center;margin:3px 0}#people .row span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    "#people button{min-height:32px;padding:2px 9px;font-size:14px}#people input[type=checkbox]{width:18px;height:18px;margin:0}" +
    "#pfoot{margin-top:6px;padding-top:6px;border-top:1px solid var(--line)}#pfoot button{width:100%;margin-top:4px}" +
    "#people:not(.mo) #plist,#people:not(.mo) #pfoot,#people:not(.mo) #pall{display:none}#people:not(.mo){width:auto;padding:4px 10px}#phead{cursor:pointer;user-select:none}" +
    "#cstat .row span{font-size:13px}#pmsg{font-size:12px;color:#7a5a20;margin-top:4px}" +
    // khung cuộc gọi đến (to, giữa màn hình) và bong bóng "đứng gần nhau"
    "#cuocgoi{position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:70;display:none;flex-direction:column;align-items:center;gap:6px;padding:18px 22px;width:min(330px,88vw);text-align:center;font-size:16px}" +
    "#cuocgoi .cg-i{font-size:42px;animation:cgrung .5s ease-in-out infinite alternate}#cgten{font-size:21px;font-weight:bold;word-break:break-word}" +
    "#cuocgoi .row{display:flex;gap:12px;margin-top:8px;width:100%}#cuocgoi button{flex:1;min-height:48px;font-size:17px;border-radius:24px;border:0;color:#fff;cursor:pointer}" +
    "#cgnhan{background:#2e9b4f}#cgtu{background:#c8423b}@keyframes cgrung{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}" +
    "#gannhau{position:fixed;left:50%;bottom:150px;transform:translateX(-50%);z-index:4;display:none;align-items:center;gap:6px;padding:7px 10px;max-width:94vw;flex-wrap:wrap;justify-content:center;font-size:15px}" +
    "#gannhau button{min-height:38px;padding:2px 11px;font-size:15px}#ganten{font-weight:bold;max-width:60vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    "#gtoast{position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:70;display:none;padding:8px 14px;max-width:90vw;font-size:15px}" +
    // thanh điều khiển cuộc gọi: đồng hồ, mic, loa ngoài/trong, âm lượng, cúp máy
    "#thanhgoi{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:66;display:none;flex-direction:column;align-items:center;gap:6px;padding:10px 12px;width:min(360px,94vw);text-align:center;font-size:15px}" +
    "#tgten{font-weight:bold;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#thanhgoi .tgrow{display:flex;gap:8px;width:100%}" +
    "#thanhgoi button{flex:1;min-height:46px;font-size:15px;border-radius:23px;border:0;cursor:pointer;padding:2px 6px}" +
    "#tgmic.tat{background:#c8423b;color:#fff}#tgend{background:#c8423b;color:#fff}#tgloa.ngoai{background:#2e9b4f;color:#fff}" +
    "#tgvol{display:flex;gap:6px;align-items:center;width:100%}#tgvol input{flex:1}#tgghichu{font-size:12px;color:#7a5a20;line-height:1.35}";
  document.head.appendChild(css);
  const box = document.createElement("div");
  box.id = "people"; box.className = "panel";
  box.innerHTML = '<div class="row"><b id="phead" style="flex:1" title="Bấm để mở hoặc thu gọn">Người trong phòng</b><button id="pall" title="Chọn tất cả / bỏ chọn">☑</button></div>' +
    '<div id="plist"></div><div id="ringlist"></div>' +
    '<div id="pfoot"><button id="psay">🔊 Nói với người đã chọn</button><div id="cstat"></div>' +
    '<div class="row"><button id="callmute" style="display:none">Tắt mic</button><button id="callend" style="display:none">Dừng hết</button></div><div id="pmsg"></div></div>';
  document.body.appendChild(box);
  box.querySelector("#phead").onclick = () => { box.classList.toggle("mo"); ve(true); };
  const $ = (id) => document.getElementById(id);
  const send = (o) => { if (net.ws && net.ws.readyState === 1) net.ws.send(JSON.stringify(o)); };
  const sig = (to, d) => send({ t: "sig", to, d });
  const loi = (s) => { try { chatLine("Hệ thống", s); } catch (e) { /* chưa sẵn sàng */ } };
  const tenCua = (id) => (net.names && net.names[id]) || ("Người " + id.slice(0, 3));
  const nhan = (kind) => (kind === "say" ? "🔊 Bạn đang nói với " : kind === "hear" ? "🎧 Đang nghe " : "📞 Đang nói chuyện với ");

  // ---------- giao diện ----------
  let lastKey = "";
  function ve(force) {
    const dang = net.ok && net.remotes.size > 0;
    box.style.display = dang || conns.size || rings.size ? "block" : "none";
    if (conns.size || rings.size) box.classList.add("mo");
    { const h = box.querySelector("#phead"); if (h) h.textContent = (box.classList.contains("mo") ? "▾ " : "▸ ") + "Người trong phòng (" + net.remotes.size + ")"; }
    for (const id of Array.from(sel)) if (!net.remotes.has(id)) sel.delete(id);
    for (const [id, c] of Array.from(conns)) if (!net.remotes.has(id)) { loi(c.name + " đã rời phòng."); dongConn(id, false); }
    const key = Array.from(net.remotes.keys()).map((id) => id + tenCua(id) + (sel.has(id) ? "1" : "0") + (conns.has(id) ? "c" : "")).join(",");
    if (!force && key === lastKey) return;
    lastKey = key;
    const list = $("plist"); list.textContent = "";
    for (const id of net.remotes.keys()) {
      const ten = tenCua(id), row = document.createElement("div"); row.className = "row";
      const cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = sel.has(id); cb.title = "Chọn để nói với người này";
      cb.onchange = () => { if (cb.checked) { if (sel.size >= MAX_NGHE) { cb.checked = false; tin("Tối đa " + MAX_NGHE + " người nghe cùng lúc."); return; } sel.add(id); } else sel.delete(id); capNhatNut(); lastKey = ""; };
      const sp = document.createElement("span"); sp.textContent = ten;
      const b1 = document.createElement("button"); b1.textContent = "💬"; b1.title = "Nhắn riêng";
      b1.onclick = () => nhanRieng(id);
      const b2 = document.createElement("button"); b2.textContent = "📞"; b2.title = "Gọi một đối một (hai bên cùng nói)";
      b2.onclick = () => goi(id);
      row.append(cb, sp, b1, b2); list.appendChild(row);
    }
    capNhatNut(); renderConns();
  }
  function tin(s) { $("pmsg").textContent = s || ""; }
  function capNhatNut() {
    const nutSay = $("psay"), nghe = Array.from(conns.values()).some((c) => c.kind === "say");
    nutSay.textContent = nghe ? "⏹ Ngừng nói với những người đang nghe" : "🔊 Nói với " + (sel.size ? sel.size + " người đã chọn" : "người đã chọn");
    const coMic = Array.from(conns.values()).some((c) => c.kind !== "hear");
    $("callend").style.display = conns.size ? "block" : "none";
    $("callmute").style.display = coMic ? "block" : "none";
    try { capNhatBar(); } catch (e) { /* thanh cuộc gọi chưa dựng xong */ }
  }
  function renderConns() {
    const st = $("cstat"); st.textContent = "";
    for (const [id, c] of conns) {
      const row = document.createElement("div"); row.className = "row";
      const sp = document.createElement("span"); sp.textContent = (c.state === "connected" ? nhan(c.kind) : (c.kind === "say" ? "⏳ Đang mời " : "⏳ Đang nối với ")) + c.name;
      const x = document.createElement("button"); x.textContent = "✕"; x.title = "Dừng với người này"; x.onclick = () => dongConn(id, true);
      row.append(sp, x); st.appendChild(row);
    }
    capNhatNut();
  }
  function veRings() {
    const rl = $("ringlist"); rl.textContent = "";
    for (const [from, r] of rings) {
      const row = document.createElement("div"); row.className = "row";
      const sp = document.createElement("span"); sp.style.whiteSpace = "normal";
      sp.textContent = r.mode === "bc" ? r.name + " muốn nói với bạn (bạn chỉ nghe)" : r.name + " gọi bạn";
      const ok = document.createElement("button"); ok.textContent = "Nhận"; ok.onclick = () => chapNhan(from);
      const no = document.createElement("button"); no.textContent = "Từ chối"; no.onclick = () => tuChoi(from, "tu_choi");
      row.append(sp, ok, no); rl.appendChild(row);
    }
    box.style.display = "block";
    baoGoi();
  }
  function nhanRieng(id, coSan) {
    const ten = tenCua(id), t = coSan || prompt("Nhắn riêng cho " + ten + ":");
    if (t && t.trim()) { send({ t: "dm", to: id, text: t }); chatLine("(riêng → " + ten + ")", t.trim().slice(0, 160)); }
  }

  // ---------- báo cuộc gọi đến: khung to giữa màn hình, chuông, rung (Android), tiêu đề tab nhấp nháy ----------
  const goiBox = document.createElement("div");
  goiBox.id = "cuocgoi"; goiBox.className = "panel";
  goiBox.innerHTML = '<div class="cg-i">📞</div><div id="cgten"></div><div id="cgchu"></div><div class="row"><button id="cgtu">Từ chối</button><button id="cgnhan">Nhận</button></div>';
  document.body.appendChild(goiBox);
  const toast = document.createElement("div");
  toast.id = "gtoast"; toast.className = "panel"; document.body.appendChild(toast);
  let toastT = null;
  function baoNhanh(s) { toast.textContent = s; toast.style.display = "block"; clearTimeout(toastT); toastT = setTimeout(() => (toast.style.display = "none"), 5000); }
  let actx = null, chuongT = null, tieuDeT = null, tieuDeGoc = document.title, dangReo = null;
  // Trình duyệt chỉ cho phát tiếng sau khi người dùng đã chạm/bấm một lần: mở sẵn bộ âm thanh lúc đó.
  const moAm = () => {
    try {
      if (!actx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) actx = new AC(); }
      if (actx && actx.state === "suspended") actx.resume();
    } catch (e) { /* máy không hỗ trợ: chỉ hiện khung */ }
  };
  addEventListener("pointerdown", moAm, { passive: true });
  addEventListener("keydown", moAm);
  function tiengChuong() {   // hai hồi "reng reng" tự tạo, không cần file âm thanh
    if (!actx || actx.state !== "running") return;
    const t0 = actx.currentTime;
    for (let i = 0; i < 2; i++) {
      const s = t0 + i * 0.55, g = actx.createGain();
      g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(0.16, s + 0.03);
      g.gain.setValueAtTime(0.16, s + 0.38);
      g.gain.exponentialRampToValueAtTime(0.0001, s + 0.45);
      g.connect(actx.destination);
      for (const f of [440, 480]) { const o = actx.createOscillator(); o.frequency.value = f; o.connect(g); o.start(s); o.stop(s + 0.47); }
    }
  }
  function baoGoi() {
    const dau = rings.entries().next().value;
    if (!dau) { tatBao(); return; }
    const [from, r] = dau;
    $("cgten").textContent = r.name;
    $("cgchu").textContent = r.mode === "bc" ? "muốn nói với bạn (bạn chỉ nghe)" : "đang gọi bạn";
    goiBox.dataset.from = from; goiBox.style.display = "flex";
    if (dangReo === from) return;
    dangReo = from; quayVe(from); anGan();
    clearInterval(chuongT);
    const reo = () => { tiengChuong(); try { if (navigator.vibrate) navigator.vibrate([400, 200, 400]); } catch (e) { /* iPhone không rung được */ } };
    reo(); chuongT = setInterval(reo, 2500);
    if (!tieuDeT) tieuDeGoc = document.title; else clearInterval(tieuDeT);
    let b = false;
    tieuDeT = setInterval(() => { b = !b; document.title = b ? "📞 " + r.name + " gọi bạn" : tieuDeGoc; }, 1000);
  }
  function tatBao() {
    goiBox.style.display = "none"; delete goiBox.dataset.from; dangReo = null;
    clearInterval(chuongT); chuongT = null;
    if (tieuDeT) { clearInterval(tieuDeT); tieuDeT = null; document.title = tieuDeGoc; }
    try { if (navigator.vibrate) navigator.vibrate(0); } catch (e) { /* bỏ qua */ }
  }
  $("cgnhan").onclick = () => { const f = goiBox.dataset.from; if (f) chapNhan(f); };
  $("cgtu").onclick = () => { const f = goiBox.dataset.from; if (f) tuChoi(f, "tu_choi"); };
  // Quay mặt nhân vật của mình về phía người kia (gửi lên như khi tự xoay, nên người kia cũng thấy).
  function quayVe(id) {
    const r = net.remotes.get(id);
    if (!r || typeof player === "undefined" || !player.mesh) return;
    const dx = r.g.position.x - player.pos.x, dz = r.g.position.z - player.pos.z;
    if (Math.hypot(dx, dz) > 0.2) player.mesh.rotation.y = Math.atan2(dx, dz);
  }

  // ---------- đứng gần nhau thì hiện bong bóng: Chào / Gọi / Nhắn. Tắt bằng ?gan=0 ----------
  const GAN = 2.5, XA = 4;
  const ganBat = !/[?&]gan=0(&|$)/.test(location.search);
  const gan = document.createElement("div");
  gan.id = "gannhau"; gan.className = "panel";
  gan.innerHTML = '<span id="ganten"></span><button id="ganchao">👋 Chào</button><button id="gangoi">📞 Gọi</button><button id="gannhan">💬 Nhắn</button><button id="gantat" title="Ẩn">✕</button>';
  document.body.appendChild(gan);
  let ganId = null;
  const hoan = new Map();   // id -> thời điểm được hiện lại (tránh hiện đi hiện lại liên tục)
  const truoc = new Map();  // id -> khoảng cách lần xét trước
  function anGan(choMs) { if (ganId && choMs) hoan.set(ganId, Date.now() + choMs); ganId = null; gan.style.display = "none"; }
  const dangMo = (id) => { const e = document.getElementById(id); return !!e && getComputedStyle(e).display !== "none"; };
  const khoangCach = (r) => Math.hypot(r.tx - player.pos.x, r.tz - player.pos.z);   // vị trí mới nhất máy chủ gửi về
  function xetGan() {
    if (dangHoc) return;
    if (!ganBat || typeof player === "undefined") return;
    const ban = conns.size || rings.size || dangMo("lesson") || dangMo("lift") || dangMo("chaoDlg") || !net.ok;
    // Chỉ hiện khi hai người ĐI LẠI GẦN nhau (trước đó xa hơn GAN), để lúc mới vào tầng, đứng sát nhau ở thang máy, không bật lên.
    let best = null, bd = GAN;
    for (const [id, r] of net.remotes) {
      const d = khoangCach(r), cu = truoc.get(id);
      truoc.set(id, d);
      if (ban || ganId || cu === undefined || cu < GAN || (hoan.get(id) || 0) > Date.now()) continue;
      if (d < bd) { bd = d; best = id; }
    }
    for (const id of Array.from(truoc.keys())) if (!net.remotes.has(id)) truoc.delete(id);
    if (ganId) {
      const r = net.remotes.get(ganId);
      if (ban || !r) anGan();
      else if (khoangCach(r) > XA) anGan(15000);
      return;
    }
    if (!best) return;
    ganId = best;
    $("ganten").textContent = "Bạn đang gặp " + tenCua(best);
    gan.style.display = "flex";
  }
  $("ganchao").onclick = () => { const id = ganId; if (!id) return; quayVe(id); nhanRieng(id, "👋 Xin chào!"); anGan(60000); };
  $("gangoi").onclick = () => { const id = ganId; if (!id) return; anGan(60000); goi(id); };
  $("gannhan").onclick = () => { const id = ganId; if (!id) return; anGan(60000); nhanRieng(id); };
  $("gantat").onclick = () => anGan(120000);
  setInterval(xetGan, 400);

  // ---------- thanh cuộc gọi: mic, loa ngoài / loa trong (như Zalo, Zoom), âm lượng, cúp máy ----------
  // Web KHÔNG tự bật được loa ngoài: chỉ chọn được thiết bị phát khi trình duyệt cho liệt kê (Chrome/Edge trên Android và máy tính).
  // iPhone (Safari) không cho web đổi loa: người dùng dùng tai nghe hoặc nút âm lượng/Trung tâm điều khiển của máy.
  const UA = navigator.userAgent || "";
  const diDong = /Android|iPhone|iPad|iPod/i.test(UA) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(UA));
  const laIOS = /iPhone|iPad|iPod/i.test(UA) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(UA));
  const RE_NGOAI = /speaker|loa|ngoài/i, RE_TRONG = /earpiece|receiver|handset|loa trong|听筒/i;
  const loa = { ds: [], i: 0, sinkId: "", vol: 1, t0: 0, thu: false };
  const bar = document.createElement("div");
  bar.id = "thanhgoi"; bar.className = "panel";
  bar.innerHTML = '<div id="tgten"></div><div class="tgrow"><button id="tgmic">🎤 Mic</button><button id="tgloa" style="display:none">🔊 Loa</button><button id="tgend">📵 Cúp máy</button></div>' +
    '<div id="tgvol"><span>🔈</span><input id="tgvolr" type="range" min="0" max="100" value="100" aria-label="Âm lượng"><span>🔊</span></div><div id="tgghichu"></div>';
  document.body.appendChild(bar);
  const tenLoa = (d) => (RE_TRONG.test(d.label) ? "📱 Loa trong" : RE_NGOAI.test(d.label) ? "🔊 Loa ngoài" : "🎧 " + (d.label || "Tai nghe").slice(0, 18));
  async function quetLoa() {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return [];
      const all = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "audiooutput" && d.deviceId !== "communications");
      const rieng = all.filter((d) => d.deviceId !== "default");
      return rieng.length ? rieng : all;
    } catch (e) { return []; }
  }
  const audios = () => Array.from(conns.values()).map((c) => c.audio).filter(Boolean);
  async function ap(sinkId) {   // phát ra thiết bị đã chọn, cho mọi âm thanh đang có
    loa.sinkId = sinkId;
    for (const a of audios()) if (a.setSinkId) { try { await a.setSinkId(sinkId); } catch (e) { return false; } }
    return true;
  }
  async function khoiLoa() {   // gọi sau khi đã có quyền micro (lúc đó trình duyệt mới cho thấy tên thiết bị)
    if (loa.thu) return; loa.thu = true;
    loa.ds = await quetLoa();
    if (diDong && loa.ds.length >= 2 && audios().some((a) => a.setSinkId)) {
      // Mặc định như cuộc gọi thường: loa trong (áp tai), không phát ra ngoài
      const j = loa.ds.findIndex((d) => RE_TRONG.test(d.label));
      if (j >= 0 && await ap(loa.ds[j].deviceId)) loa.i = j;
    }
    capNhatBar();
  }
  function capNhatBar() {
    const dang = Array.from(conns.values());
    bar.style.display = dang.length ? "flex" : "none";
    if (!dang.length) { loa.t0 = 0; loa.thu = false; loa.ds = []; return; }
    const c = dang.find((x) => x.kind === "call") || dang[0];
    const noi = dang.some((x) => x.state === "connected");
    if (noi && !loa.t0) loa.t0 = Date.now();
    const gi = loa.t0 ? Math.floor((Date.now() - loa.t0) / 1000) : 0;
    $("tgten").textContent = (c.kind === "hear" ? "🎧 " : "📞 ") + c.name + " · " + (noi ? String(Math.floor(gi / 60)).padStart(2, "0") + ":" + String(gi % 60).padStart(2, "0") : "đang nối…");
    const coMic = dang.some((x) => x.kind !== "hear");
    $("tgmic").style.display = coMic ? "" : "none";
    $("tgmic").textContent = mic.muted ? "🔇 Mic tắt" : "🎤 Mic bật"; $("tgmic").classList.toggle("tat", !!mic.muted);
    const nut = $("tgloa"), chon = diDong && loa.ds.length >= 2 && audios().some((a) => a.setSinkId);
    nut.style.display = diDong ? "" : "none";
    if (chon) { const d = loa.ds[loa.i % loa.ds.length]; nut.textContent = tenLoa(d); nut.classList.toggle("ngoai", RE_NGOAI.test(d.label) && !RE_TRONG.test(d.label)); nut.disabled = false; }
    else { nut.textContent = "🔊 Loa"; nut.classList.remove("ngoai"); nut.disabled = true; }
    $("tgvol").style.display = laIOS ? "none" : "flex";
    $("tgghichu").textContent = diDong && !chon && noi ? (laIOS ? "iPhone: trình duyệt không cho web đổi loa. Dùng tai nghe, hoặc chọn loa ở Trung tâm điều khiển." : "Máy này không cho web chọn loa. Dùng tai nghe để không bị vang.") : (noi ? "Nếu bị vang: đeo tai nghe, hoặc đứng xa người kia." : "");
  }
  $("tgloa").onclick = async () => {
    if (loa.ds.length < 2) return;
    const j = (loa.i + 1) % loa.ds.length;
    if (await ap(loa.ds[j].deviceId)) loa.i = j; else tin("Không đổi được loa.");
    capNhatBar();
  };
  $("tgvolr").oninput = (e) => { loa.vol = e.target.value / 100; for (const a of audios()) a.volume = loa.vol; };
  $("tgmic").onclick = () => $("callmute").onclick();
  $("tgend").onclick = () => dongHet();
  setInterval(capNhatBar, 1000);

  // ---------- micro và kết nối ----------
  async function layMic() {
    if (mic.stream) return mic.stream;
    if (!mic.p) {
      mic.p = (async () => {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error("Trình duyệt này không cho dùng micro (cần HTTPS).");
        const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false });
        s.getAudioTracks().forEach((t) => (t.enabled = !mic.muted));
        mic.stream = s; return s;
      })().finally(() => { mic.p = null; });
    }
    return mic.p;
  }
  function traMic() {
    if (Array.from(conns.values()).some((c) => c.kind !== "hear")) return;
    if (mic.stream) mic.stream.getTracks().forEach((t) => t.stop());
    mic.stream = null; mic.muted = false; $("callmute").textContent = "Tắt mic";
  }
  async function layIce() {
    if (ice) return ice;
    try { const r = await fetch("/api/turn" + (net.code ? "?code=" + encodeURIComponent(net.code) : "")); if (r.ok) { ice = await r.json(); return ice; } } catch (e) { /* dự phòng */ }
    return { iceServers: [{ urls: "stun:stun.cloudflare.com:3478" }] };
  }
  async function taoConn(id, kind, name) {
    const pc = new RTCPeerConnection(await layIce());
    const c = { pc, kind, name, audio: null, pend: [], timer: null, state: "new" };
    conns.set(id, c);
    pc.onicecandidate = (e) => { if (e.candidate) sig(id, { k: "ice", c: e.candidate.toJSON() }); };
    pc.ontrack = (e) => {
      if (!c.audio) { c.audio = document.createElement("audio"); c.audio.autoplay = true; document.body.appendChild(c.audio); }
      c.audio.setAttribute("playsinline", ""); c.audio.volume = loa.vol;
      if (loa.sinkId && c.audio.setSinkId) c.audio.setSinkId(loa.sinkId).catch(() => {});
      c.audio.srcObject = e.streams[0]; c.audio.play().catch(() => {});
    };
    pc.onconnectionstatechange = () => {
      c.state = pc.connectionState;
      if (c.state === "connected") { clearTimeout(c.timer); quayVe(id); renderConns(); khoiLoa(); }
      if (c.state === "failed" || c.state === "disconnected" || c.state === "closed") { if (conns.get(id) === c) { loi("Kết nối với " + c.name + " bị ngắt."); dongConn(id, false); } }
    };
    c.timer = setTimeout(() => { if (conns.get(id) === c && c.state !== "connected") { loi(c.name + " không trả lời."); dongConn(id, true, "het_gio"); } }, CHO);
    renderConns();
    return c;
  }
  function dongConn(id, guiBye, why) {
    const c = conns.get(id); if (!c) return;
    if (guiBye) sig(id, { k: "bye", why: why || "" });
    clearTimeout(c.timer);
    try { c.pc.close(); } catch (e) { /* đã đóng */ }
    if (c.audio) { c.audio.srcObject = null; if (c.audio.parentNode) c.audio.parentNode.removeChild(c.audio); }
    conns.delete(id);
    traMic(); renderConns(); lastKey = "";
  }
  function dongHet() { for (const id of Array.from(conns.keys())) dongConn(id, true); for (const id of Array.from(rings.keys())) tuChoi(id, "tu_choi"); }

  // ---------- bên gọi / bên nói ----------
  async function moi(id, kind) {
    const ten = tenCua(id);
    if (conns.has(id)) { tin("Bạn đã nối với " + ten + " rồi."); return false; }
    try {
      const stream = await layMic();
      const c = await taoConn(id, kind, ten);
      stream.getTracks().forEach((t) => c.pc.addTransceiver(t, { direction: kind === "say" ? "sendonly" : "sendrecv", streams: [stream] }));
      await c.pc.setLocalDescription(await c.pc.createOffer());
      const d = { k: "offer", sdp: c.pc.localDescription.sdp }; if (kind === "say") d.m = "bc";
      sig(id, d);
      return true;
    } catch (e) { loi("Không nối được với " + ten + ": " + (e.message || e)); dongConn(id, false); traMic(); return false; }
  }
  function goi(id) { if (Array.from(conns.values()).some((c) => c.kind === "call")) { tin("Bạn đang trong một cuộc gọi. Cúp máy trước khi gọi người khác."); return; } tin(""); quayVe(id); moi(id, "call"); }
  async function noiVoi() {
    if (Array.from(conns.values()).some((c) => c.kind === "say")) { for (const [id, c] of Array.from(conns)) if (c.kind === "say") dongConn(id, true); tin(""); return; }
    const ids = Array.from(sel).filter((id) => net.remotes.has(id) && !conns.has(id));
    if (!ids.length) { tin("Hãy tích chọn ít nhất một người ở danh sách trên."); return; }
    tin("Đang mời " + ids.length + " người nghe. Họ phải bấm Nhận.");
    for (const id of ids) await moi(id, "say");
  }

  // ---------- bên nhận ----------
  let dangHoc = false;   // đang ở trong một lớp học: không nhận cuộc gọi, tắt mic (chỉ máy này)
  function dangDen(from, name, sdp, mode) {
    if (dangHoc) { sig(from, { k: "bye", why: "ban" }); return; }
    if (conns.has(from) || rings.has(from)) { sig(from, { k: "bye", why: "ban" }); return; }
    if (mode !== "bc" && Array.from(conns.values()).some((c) => c.kind === "call")) { sig(from, { k: "bye", why: "ban" }); return; }
    const r = { name: name || tenCua(from), sdp, mode, pend: [], timer: setTimeout(() => tuChoi(from, "het_gio"), CHO) };
    rings.set(from, r); veRings();
  }
  function tuChoi(from, why) {
    const r = rings.get(from); if (!r) return;
    clearTimeout(r.timer); rings.delete(from); sig(from, { k: "bye", why }); veRings(); ve(true);
  }
  async function chapNhan(from) {
    const r = rings.get(from); if (!r) return;
    clearTimeout(r.timer); rings.delete(from); veRings();
    const kind = r.mode === "bc" ? "hear" : "call";
    try {
      const c = await taoConn(from, kind, r.name);
      if (kind === "call") { const s = await layMic(); s.getTracks().forEach((t) => c.pc.addTrack(t, s)); }
      await c.pc.setRemoteDescription({ type: "offer", sdp: r.sdp });
      for (const x of r.pend) await c.pc.addIceCandidate(x).catch(() => {});
      for (const x of c.pend) await c.pc.addIceCandidate(x).catch(() => {});
      c.pend = [];
      await c.pc.setLocalDescription(await c.pc.createAnswer());
      sig(from, { k: "answer", sdp: c.pc.localDescription.sdp });
    } catch (e) { loi("Không nhận được: " + (e.message || e)); sig(from, { k: "bye", why: "loi" }); dongConn(from, false); }
  }

  const LY_DO = { tu_choi: " từ chối.", ban: " đang bận.", het_gio: " không trả lời.", vang: " đã rời phòng.", loi: " không nhận được." };
  async function on(m) {
    if (m.t === "dm") { chatLine("(riêng) " + m.name, m.text); baoNhanh("💬 " + (m.name || "Ai đó") + ": " + String(m.text).slice(0, 120)); if (/^👋/.test(m.text) && m.from) quayVe(m.from); return; }
    if (m.t !== "sig" || !m.d) return;
    const d = m.d, from = m.from;
    if (d.k === "offer") return dangDen(from, m.name, d.sdp, d.m);
    const r = rings.get(from), c = conns.get(from);
    if (d.k === "ice") {
      if (c && c.pc.remoteDescription) await c.pc.addIceCandidate(d.c).catch(() => {});
      else if (c) c.pend.push(d.c);
      else if (r) r.pend.push(d.c);
      return;
    }
    if (d.k === "answer" && c) {
      await c.pc.setRemoteDescription({ type: "answer", sdp: d.sdp }).catch(() => {});
      for (const x of c.pend) await c.pc.addIceCandidate(x).catch(() => {});
      c.pend = []; return;
    }
    if (d.k === "bye") {
      if (r) { clearTimeout(r.timer); rings.delete(from); veRings(); loi("Cuộc gọi nhỡ từ " + r.name + "."); ve(true); return; }
      if (c) { loi(c.name + (LY_DO[d.why] || (c.kind === "hear" ? " đã ngừng nói." : " đã cúp máy."))); dongConn(from, false); }
    }
  }

  $("psay").onclick = noiVoi;
  $("pall").onclick = () => {
    if (sel.size) sel.clear(); else Array.from(net.remotes.keys()).slice(0, MAX_NGHE).forEach((id) => sel.add(id));
    if (net.remotes.size > MAX_NGHE) tin("Chỉ chọn được tối đa " + MAX_NGHE + " người."); else tin("");
    ve(true);
  };
  $("callend").onclick = dongHet;
  $("callmute").onclick = () => {
    mic.muted = !mic.muted;
    if (mic.stream) mic.stream.getAudioTracks().forEach((t) => (t.enabled = !mic.muted));
    $("callmute").textContent = mic.muted ? "Bật mic" : "Tắt mic";
    capNhatBar();
  };
  setInterval(() => ve(false), 700);
  window.Giong = { on, hoc: (b) => { dangHoc = !!b; if (b) { anGan(); dongHet(); } }, hangup: () => { for (const id of Array.from(conns.keys())) dongConn(id, false); for (const [id, r] of Array.from(rings)) { clearTimeout(r.timer); rings.delete(id); } veRings(); } };
})();
