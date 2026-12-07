"use strict";
// Lớp tiếng Anh cho bé: đăng nhập gia đình -> chọn bé -> chọn bài -> học (xem thẻ, nghe chạm hình, đọc chọn chữ, nói theo, mẫu câu).
// Nội dung ở tieng-anh/bai.json, giọng đọc ở tieng-anh/am/ (tạo bằng TaoGiongTiengAnh.bat). Máy chủ: /api/be (src/lop-tieng-anh.js).
(function () {
  const $ = (s) => document.querySelector(s);
  const man = $("#man"), loiCo = $("#loiCo"), oAi = $("#ai");
  const L3 = window.Lop3D || { bang() {}, noi() {}, vui() {}, buon() {} };
  const HINH = ["🐱", "🐶", "🐰", "🐻", "🐼", "🦁", "🐯", "🐸", "🐵", "🦊", "🐨", "🐷"];
  const DAN = ["🦄", "🐳", "🦋", "🐢", "🦖", "🐙", "🦒", "🐧", "🦜", "🐞", "🌈", "🚀", "🍭", "🎠", "🏰", "🌻", "🍉", "🎁", "🧁", "🐬", "🦩", "🐝", "🪐", "⛄", "🎡", "🦕", "🦔", "🌟", "🎪", "🐿️"];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tron = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const homNay = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* chế độ riêng tư */ } }, del(k) { try { localStorage.removeItem(k); } catch { /* bỏ qua */ } } };

  let D = null, AM = {};
  const S = { amRieng: {}, amHua: {}, giongTat: false, gd: null, phien: null, khach: false, con: [], be: null, luot: 0, moThem: 0, dangHoc: false };
  const HUY = { huy: true };
  function moiMan() { S.luot++; S.dangHoc = false; huyAm(); return S.luot; }
  function con(l) { if (l !== S.luot) throw HUY; }

  // ---------------- âm thanh ----------------
  const au = new Audio();
  let amLuot = 0;
  function huyAm() { amLuot++; try { au.pause(); } catch { /* bỏ qua */ } if (window.speechSynthesis) speechSynthesis.cancel(); L3.noi(false); }
  function chuCuaKhoa(k) {
    const [loai, id] = [k.slice(0, k.indexOf(":")), k.slice(k.indexOf(":") + 1)];
    if (loai === "en") return [D.tu[id] && D.tu[id].en, "en-US"];
    if (loai === "vi") return [D.tu[id] && D.tu[id].vi, "vi-VN"];
    if (loai === "cau") return [D.cau[id] && D.cau[id].en, "en-US"];
    if (loai === "cauvi") return [D.cau[id] && D.cau[id].vi, "vi-VN"];
    if (loai === "abc") { const c = D.chu.find((x) => x[0] === id); return [c && `${id}. ${id} is for ${D.tu[c[1]].en}.`, "en-US"]; }
    if (loai === "co") return [D.co[id] && D.co[id].t, D.co[id] && D.co[id].l === "en" ? "en-US" : "vi-VN"];
    if (loai === "ten") return [boDau(id) + "!", "en-US"];
    if (loai === "txen") return [id, "en-US"];      // chữ bất kỳ (Góc truyện): máy tự đọc
    if (loai === "txvi") return [id, "vi-VN"];
    if (loai === "may") { const c = D.coTen[id]; return [c && c.t.replace(/\{ten\}/g, c.l === "en" ? tenEn() : tenNha()), c && c.l === "en" ? "en-US" : "vi-VN"]; }
    if (loai === "rieng") { if (id === "ten") return [tenEn() + "!", "en-US"]; const c = D.coTen[id]; return [c && c.t.replace(/\{ten\}/g, c.l === "en" ? tenEn() : tenNha()), "en-US"]; }
    if (loai === "coten") { const c = D.coTen[id.split(":")[0]]; return [c && c.t.replace(/\{ten\}/g, c.l === "en" ? tenEn() : tenNha()), c && c.l === "en" ? "en-US" : "vi-VN"]; }
    return [null, "en-US"];
  }
  function phatMot(k, l) {
    return new Promise((ok) => {
      if (l !== amLuot) return ok();
      const [chu, lang] = chuCuaKhoa(k);
      if ((k.startsWith("co:") || k.startsWith("coten:") || k.startsWith("may:") || (k.startsWith("rieng:") && k !== "rieng:ten")) && chu) loiCo.textContent = chu;
      if (k === "rieng:ten") loiCo.textContent += " " + tenEn() + "!";
      if (k.startsWith("rieng:") && S.amRieng[k.slice(6)]) {          // câu có tên bé do máy chủ thu (Azure)
        au.src = S.amRieng[k.slice(6)];
        au.onended = au.onerror = () => ok();
        au.play().catch(() => ok());
        return;
      }
      if (k.startsWith("ten:")) loiCo.textContent += " " + k.slice(4) + "!";
      const fk = k.startsWith("ten:") ? "ten:" + slugTen(k.slice(4)) : k;   // tên đã thu sẵn bằng giọng cô (ten-be.txt)
      if (AM[fk]) {
        au.src = "tieng-anh/am/" + AM[fk] + "?to=3";   // ?to=3: bản đã làm to + cân bằng độ to (tránh trình duyệt dùng file cũ)
        au.onended = au.onerror = () => ok();
        au.play().catch(() => ok());
        return;
      }
      // chưa có mp3: máy tự đọc bằng giọng có sẵn (Edge có đúng giọng Jenny/HoaiMy của cô)
      if (!chu) return ok();
      const gm = giongMay(lang.slice(0, 2));
      if (!gm) return setTimeout(ok, 300);
      const u = new SpeechSynthesisUtterance(chu); u.voice = gm.v; u.lang = gm.v.lang; u.rate = gm.tot ? 0.95 : 0.9; u.volume = 1;
      u.onend = u.onerror = () => ok();
      speechSynthesis.speak(u);
      setTimeout(ok, 8000);
    });
  }
  // Giọng đọc có sẵn trong máy của bé (không cần dịch vụ ngoài). Ưu tiên đúng giọng của cô: Jenny / HoaiMy
  // (trình duyệt Edge có sẵn bản "Natural"), rồi tới giọng tự nhiên khác (Natural, Google, Siri...), cuối cùng là giọng bất kỳ cùng ngôn ngữ.
  let _giong = null;
  const moGiongMay = () => { try { if (window.speechSynthesis && !moGiongMay.xong) { moGiongMay.xong = true; const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); } } catch { /* bỏ qua */ } };
  document.addEventListener("pointerdown", moGiongMay, { once: true, passive: true });
  if (window.speechSynthesis) speechSynthesis.addEventListener && speechSynthesis.addEventListener("voiceschanged", () => (_giong = null));
  function giongMay(ng) {
    if (!window.speechSynthesis) return null;
    if (!_giong) _giong = {};
    if (ng in _giong) return _giong[ng];
    const ds = speechSynthesis.getVoices().filter((x) => x.lang && x.lang.replace("_", "-").toLowerCase().startsWith(ng));
    const ten = ng === "en" ? /jenny/i : /hoaimy|hoai my/i, tot = /natural|online|neural|google|siri|enhanced|premium|linh/i;
    const uuTienMy = (x) => (ng === "en" && /en-us/i.test(x.lang.replace("_", "-")) ? 1 : 0);
    const v = ds.find((x) => ten.test(x.name)) || ds.filter((x) => tot.test(x.name)).sort((a, b) => uuTienMy(b) - uuTienMy(a))[0] || ds.sort((a, b) => uuTienMy(b) - uuTienMy(a))[0];
    const kq = v ? { v, tot: ten.test(v.name) || tot.test(v.name) } : null;
    if (ds.length) _giong[ng] = kq;      // danh sách giọng có thể nạp chậm: chưa có thì lần sau tìm lại
    return kq;
  }
  // Tên bé: câu tiếng Anh dùng "tên cô gọi", câu tiếng Việt dùng tên gọi ở nhà (bỏ chữ "Bé")
  const tenNha = () => (S.be ? S.be.ten.replace(/^bé\s+/i, "") : "");
  const tenEn = () => (S.be ? S.be.goi || tenNha() : "");
  const GOI_TEN_SAU = new Set(["dung-1", "dung-2", "dung-3", "dung-4", "good-try", "your-turn", "bye", "happy-bday"]);
  // Đổi câu "co:X" thành câu có tên bé đã thu sẵn ("coten:X:tên"); chưa thu thì câu tiếng Anh được gọi tên ngay sau đó.
  function coTen(ks) {
    const r = [];
    for (const k of ks) {
      const id = k.startsWith("co:") ? k.slice(3) : null, c = id && S.be && D.coTen && D.coTen[id];
      if (!c) { r.push(k); continue; }
      const ten = c.l === "en" ? tenEn() : tenNha(), pk = "coten:" + id + ":" + slugTen(ten);
      if (ten && AM[pk]) r.push(pk);
      else if (ten && S.amRieng[id]) r.push("rieng:" + id);
      // máy tự đọc trọn câu có tên: tiếng Việt thì giọng Việt nào cũng được (máy không có giọng Việt thì thôi),
      // tiếng Anh thì chỉ khi máy có giọng tự nhiên, không thì giữ giọng cô (mp3) và gọi tên ngay sau
      else if (ten && giongMay(c.l) && (c.l === "vi" || giongMay(c.l).tot)) r.push("may:" + id);
      else { r.push(k); if (ten && GOI_TEN_SAU.has(id)) r.push(S.amRieng.ten ? "rieng:ten" : "ten:" + tenEn()); }
    }
    return r;
  }
  async function phat(...ks) {
    huyAm(); const l = amLuot;
    L3.noi(true);
    for (const k of coTen(ks.flat())) {
      if (l !== amLuot) return;
      if (k === "-") { await new Promise((r) => setTimeout(r, 550)); continue; }   // file giọng đã cắt lặng đầu/cuối: nhịp nghỉ do đây quyết định
      await phatMot(k, l);
    }
    if (l === amLuot) L3.noi(false);
  }
  const slugTen = (t) => boDau(String(t).toLowerCase()).replace(/[^a-z0-9]+/g, " ").trim().replace(/ /g, "-");
  // Xin máy chủ các câu cô nói có tên bé (lấy từ hồ sơ bé bố mẹ đã gõ). Máy chủ thu một lần bằng Azure rồi lưu lại.
  const UU_TIEN = ["hello-name", "ten", "chon-bai", "lan-dau", "nho-con", "chuoi-ngay", "happy-bday", "sn-vi"];
  function xoaGiongRieng() { for (const u of Object.values(S.amRieng)) try { URL.revokeObjectURL(u); } catch { /* bỏ qua */ } S.amRieng = {}; S.amHua = {}; }
  function taiGiongRieng(be) {
    xoaGiongRieng();
    if (S.khach || S.giongTat || !S.phien || !D.coTen) return;
    const khoa = [...UU_TIEN, ...Object.keys(D.coTen).filter((k) => !k.startsWith("_") && !UU_TIEN.includes(k))];
    const hang = khoa.slice(), rieng = S.amRieng, xong = {};
    khoa.forEach((k) => (S.amHua[k] = new Promise((r) => (xong[k] = r))));
    const chay = async () => {
      while (hang.length && !S.giongTat && S.amRieng === rieng) {
        const k = hang.shift();
        try {
          const r = await fetch("/api/be", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ gd: S.gd, phien: S.phien, viec: "giong", id: be.id, khoa: k }) });
          if (r.ok && (r.headers.get("content-type") || "").startsWith("audio/")) { if (S.amRieng === rieng) rieng[k] = URL.createObjectURL(await r.blob()); }
          else if (r.status === 501) S.giongTat = true;      // máy chủ chưa đặt khóa Azure: dùng cách gọi tên dự phòng
        } catch { /* mất mạng: dùng dự phòng */ }
        xong[k]();
      }
      khoa.forEach((k) => xong[k]());
    };
    for (let i = 0; i < 4; i++) chay();
  }
  const khen = () => "co:dung-" + (1 + Math.floor(Math.random() * 4));

  // ---------------- nghe giọng bé (micro) ----------------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function nghe(lang) {
    return new Promise((ok) => {
      if (!SR) return ok(null);
      huyAm();
      const r = new SR(); r.lang = lang; r.maxAlternatives = 5; r.interimResults = false; r.continuous = false;
      let xong = false; const het = (v) => { if (!xong) { xong = true; ok(v); } };
      r.onresult = (e) => het([...e.results[0]].map((a) => a.transcript));
      r.onerror = () => het([]); r.onend = () => het([]);
      try { r.start(); } catch { het([]); }
      setTimeout(() => { try { r.stop(); } catch { /* bỏ qua */ } }, 7000);
    });
  }
  const gon = (s) => String(s).toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
  function giongChu(a, b) {          // tỉ lệ giống nhau 0..1 (khoảng cách Levenshtein)
    if (!a || !b) return 0;
    const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return 1 - d[m][n] / Math.max(m, n);
  }
  function noiDung(alts, dich) {
    const t = gon(dich);
    return alts.some((a) => { a = gon(a); return a === t || a.includes(t) || giongChu(a, t) >= 0.6 || a.split(" ").some((w) => giongChu(w, t) >= 0.75); });
  }

  // ---------------- lưu tiến độ ----------------
  async function api(viec, them) {
    const r = await fetch("/api/be", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ gd: S.gd, phien: S.phien, viec, ...them }) });
    let j = {}; try { j = await r.json(); } catch { /* bỏ qua */ }
    return { s: r.status, j };
  }
  let henLuu = 0;
  function luu() {
    if (!S.be) return;
    if (S.khach) { ls.set("ta_khach", { con: S.con }); return; }
    ls.set("ta_td_" + S.be.id, S.be.tienDo);
    clearTimeout(henLuu);
    const be = S.be;
    henLuu = setTimeout(async () => {
      try {
        const r = await api("luu", { id: be.id, tienDo: be.tienDo });
        if (r.j.ok) { be.tienDo = r.j.tienDo; ls.del("ta_td_" + be.id); }
        else if (r.s === 401) { ls.del("ta_phien"); }
      } catch { /* mất mạng: đã giữ bản trong máy, lần sau gửi lại */ }
      hienAi();
    }, 1200);
  }
  function td() { return S.be.tienDo; }
  function themSao(n) { td().sao = (td().sao || 0) + n; hienAi(); }
  function hienAi() { oAi.innerHTML = S.be ? `${S.be.hinh} ${esc(S.be.ten)} · <span class="sao">⭐ ${td().sao || 0}</span> · 📒 ${(td().dan || []).length}` : ""; }
  function phutHomNay() { return (td().phut || {})[homNay()] || 0; }

  setInterval(() => {
    if (!S.be || !S.dangHoc || document.hidden) return;
    const k = homNay(); td().phut = td().phut || {}; td().phut[k] = (td().phut[k] || 0) + 1; luu();
    if (phutHomNay() >= S.be.phutNgay + S.moThem) manNghi();
  }, 60000);

  // ---------------- hiệu ứng ----------------
  function phaoHoa() {
    for (let i = 0; i < 14; i++) {
      const s = document.createElement("span"); s.className = "phao";
      s.textContent = ["⭐", "🎉", "✨", "🎈", "💛"][i % 5];
      s.style.left = Math.random() * 92 + "vw"; s.style.top = (8 + Math.random() * 20) + "vh"; s.style.animationDelay = Math.random() * 0.3 + "s";
      document.body.appendChild(s); setTimeout(() => s.remove(), 1900);
    }
  }
  function hinhCua(k, lon) {   // trả về HTML hình của một từ
    const w = D.tu[k];
    if (w.mau) return `<span class="tron" style="background:${w.mau};font-size:${lon ? "1em" : "60px"}"></span>`;
    if (w.so) return `<span style="font-size:${lon ? ".42em" : "26px"};line-height:1.15;display:inline-block;max-width:${lon ? "5.2em" : "150px"}">${"🍎".repeat(w.so)}</span><br><b style="font-size:${lon ? ".5em" : "34px"}">${w.so}</b>`;
    return w.h;
  }
  function bangCua(k) { const w = D.tu[k]; L3.bang(w.mau ? null : (w.so ? "🍎".repeat(Math.min(w.so, 5)) + (w.so > 5 ? "…" : "") : w.h), w.en, w.mau || null); }
  const choBam = (el) => new Promise((ok) => el.addEventListener("click", ok, { once: true }));
  const ngu = (ms) => new Promise((r) => setTimeout(r, ms));

  // ================= MÀN HÌNH =================
  function manDangNhap(loi) {
    moiMan(); S.be = null; hienAi(); nutTren(false);
    L3.bang("👋", "Hello!", null);
    loiCo.textContent = "Chào bố mẹ! Đăng nhập tài khoản gia đình để lưu bài học của các bé.";
    man.innerHTML = `<h1>Lớp tiếng Anh cho bé</h1>
      <div class="hop"><form id="fVao"><h2 style="margin-top:0">Bố mẹ đăng nhập</h2>
        <div class="dong"><input id="gd" placeholder="Tên đăng nhập gia đình" autocomplete="username" autocapitalize="none" style="flex:1"></div>
        <div class="dong"><input id="mk" type="password" placeholder="Mật khẩu" autocomplete="current-password" style="flex:1"></div>
        <p class="loi" id="loi">${esc(loi || "")}</p>
        <div class="hang" style="margin-top:4px"><button class="nut xanh">Đăng nhập</button></div></form></div>
      <div class="hang" style="margin-top:18px"><button class="nut la" id="nTao">Tạo tài khoản gia đình</button><button class="nut xam" id="nThu">Học thử (không lưu lên mạng)</button></div>`;
    $("#fVao").onsubmit = async (e) => {
      e.preventDefault();
      const gd = $("#gd").value.trim().toLowerCase(), mk = $("#mk").value;
      $("#loi").textContent = "Đang kiểm tra...";
      S.gd = gd; S.phien = null;
      try {
        const r = await api("vao", { mk });
        if (r.j.ok) { S.phien = r.j.phien; S.khach = false; S.con = r.j.con; ls.set("ta_phien", { gd, phien: S.phien }); return manChonBe(); }
        $("#loi").textContent = { sai: "Sai mật khẩu.", khong_co: "Chưa có tài khoản này. Bấm \"Tạo tài khoản gia đình\".", tam_khoa: "Sai quá nhiều lần, đợi 15 phút rồi thử lại.", ten_gd: "Tên đăng nhập chỉ gồm chữ thường không dấu, số, dấu _ (3 đến 24 ký tự)." }[r.j.loi] || "Chưa đăng nhập được, thử lại sau.";
      } catch { $("#loi").textContent = "Mất mạng, thử lại sau."; }
    };
    $("#nTao").onclick = manTaoGd;
    $("#nThu").onclick = () => {
      S.khach = true; S.gd = null; S.phien = null;
      S.con = (ls.get("ta_khach") || {}).con || [{ id: "khach001", ten: "Bé lớn", tuoi: 6, hinh: "🐰", phutNgay: 25, tienDo: rong() }, { id: "khach002", ten: "Bé nhỏ", tuoi: 3, hinh: "🐶", phutNgay: 15, tienDo: rong() }];
      manChonBe();
    };
  }
  const rong = () => ({ sao: 0, tu: {}, bai: {}, phut: {}, dan: [], gan: {} });
  function dongBe(b, i) {
    return `<div class="dong" data-i="${i}"><input class="bTen" placeholder="Tên gọi ở nhà" value="${esc(b.ten || "")}" maxlength="20" style="flex:1 1 130px">
      <label>Tuổi <select class="bTuoi">${[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((t) => `<option ${t === b.tuoi ? "selected" : ""}>${t}</option>`).join("")}</select></label>
      <select class="bHinh">${HINH.map((h) => `<option ${h === b.hinh ? "selected" : ""}>${h}</option>`).join("")}</select>
      <label>Phút/ngày <select class="bPhut">${[10, 15, 20, 25, 30, 45, 60].map((t) => `<option ${t === (b.phutNgay || (b.tuoi <= 4 ? 15 : 25)) ? "selected" : ""}>${t}</option>`).join("")}</select></label>
      ${oThongTin(b)}</div>`;
  }
  function chonTu(lop, baiId, chon, rongChu) {
    const bai = D.bai.find((x) => x.id === baiId);
    return `<select class="${lop}"><option value="">${rongChu}</option>${bai.tu.map((k) => `<option value="${k}" ${k === chon ? "selected" : ""}>${D.tu[k].h || "●"} ${esc(D.tu[k].vi)}</option>`).join("")}</select>`;
  }
  function oThongTin(b) {     // "Thông tin để cô chào bé" (không bắt buộc)
    const t = b.thich || {}, [ng, th] = String(b.sn || "").split("/");
    const so = (lop, n, chon, chu) => `<select class="${lop}"><option value="">${chu}</option>${[...Array(n)].map((_, i) => `<option ${String(i + 1) === String(+chon || "") ? "selected" : ""}>${i + 1}</option>`).join("")}</select>`;
    return `<details style="flex:1 1 100%;background:#fffaf0;border:1px dashed var(--vien);border-radius:12px;padding:6px 10px" ${b.goi || b.sn || t.cv ? "open" : ""}>
      <summary style="cursor:pointer;font-size:17px">💬 Thông tin để cô chào bé (không bắt buộc)</summary>
      <div class="dong"><input class="bGoi" placeholder="Tên cô gọi, ví dụ Na, Bin" value="${esc(b.goi || "")}" maxlength="20" style="flex:1 1 150px"><button type="button" class="nho bNghe">🔊 Nghe cô gọi</button></div>
      <div class="dong"><label>Sinh nhật ${so("bNgay", 31, ng, "ngày")} / ${so("bThang", 12, th, "tháng")}</label></div>
      <div class="dong"><label>Con vật thích ${chonTu("bCv", "con-vat", t.cv, "chưa chọn")}</label></div>
      <div class="dong"><label>Màu thích ${chonTu("bMau", "mau-sac", t.mau, "chưa chọn")}</label></div>
      <div class="dong"><label>Món thích ${chonTu("bMon", "do-an", t.mon, "chưa chọn")}</label></div>
      <p style="font-size:14px;margin:2px 0;color:#8a6a2a">Cô sẽ gọi tên bé bằng tiếng Anh, chúc mừng đúng ngày sinh nhật và nhắc tới thứ bé thích. Nếu cô đọc tên chưa đúng, thử viết theo cách đọc (ví dụ "Too" cho "Thư").</p></details>`;
  }
  document.addEventListener("click", (e) => {
    const n = e.target.closest && e.target.closest(".bNghe"); if (!n) return;
    const d = n.closest(".dong[data-i]"), ten = (d.querySelector(".bGoi").value.trim() || d.querySelector(".bTen").value.trim().replace(/^bé\s+/i, ""));
    if (!ten) return;
    (async () => {
      if (!S.khach && S.phien && !S.giongTat) {
        try {
          const r = await fetch("/api/be", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ gd: S.gd, phien: S.phien, viec: "giong-thu", ten, khoa: "hello-name" }) });
          if (r.ok && (r.headers.get("content-type") || "").startsWith("audio/")) { huyAm(); au.src = URL.createObjectURL(await r.blob()); loiCo.textContent = "Hello, " + ten + "! Nice to see you!"; return au.play().catch(() => {}); }
          if (r.status === 501) S.giongTat = true;
        } catch { /* dùng dự phòng */ }
      }
      const gm = giongMay("en");
      if (gm && gm.tot) { huyAm(); const u = new SpeechSynthesisUtterance("Hello, " + ten + "! Nice to see you!"); u.voice = gm.v; u.lang = gm.v.lang; u.rate = 0.92; loiCo.textContent = u.text; speechSynthesis.speak(u); }
      else phat("co:hello-pre", "ten:" + ten);
    })();
  });
  function docBe(khung, cu) {
    return [...khung.querySelectorAll(".dong[data-i]")].map((d) => {
      const i = +d.dataset.i, c = (cu && cu[i]) || {};
      const v = (s) => d.querySelector(s).value, ng = v(".bNgay"), th = v(".bThang");
      return { id: c.id, ten: v(".bTen").trim(), tuoi: +v(".bTuoi"), hinh: v(".bHinh"), phutNgay: +v(".bPhut"), tienDo: c.tienDo,
        goi: v(".bGoi").trim(), sn: ng && th ? ng + "/" + th : "", thich: { cv: v(".bCv") || undefined, mau: v(".bMau") || undefined, mon: v(".bMon") || undefined } };
    }).filter((b) => b.ten);
  }
  function manTaoGd() {
    moiMan();
    loiCo.textContent = "Bố mẹ đặt tên đăng nhập và mật khẩu, rồi ghi tên gọi ở nhà của các bé.";
    let ds = [{ ten: "", tuoi: 6, hinh: "🐰" }, { ten: "", tuoi: 3, hinh: "🐶" }];
    man.innerHTML = `<h1>Tạo tài khoản gia đình</h1><div class="hop"><form id="fTao">
      <div class="dong"><input id="gd" placeholder="Tên đăng nhập, ví dụ nha_duong" autocapitalize="none" autocomplete="username" style="flex:1"></div>
      <div class="dong"><input id="mk" type="password" placeholder="Mật khẩu (ít nhất 6 ký tự)" autocomplete="new-password" style="flex:1"></div>
      <div class="dong"><input id="mk2" type="password" placeholder="Nhập lại mật khẩu" autocomplete="new-password" style="flex:1"></div>
      <h2 style="font-size:20px;text-align:left;margin:14px 0 4px">Các bé</h2><div id="dsBe">${ds.map(dongBe).join("")}</div>
      <button type="button" class="nho" id="themBe">+ Thêm bé</button>
      <p style="font-size:15px;color:#8a6a2a">Chỉ lưu tên gọi ở nhà và tuổi để chọn bài phù hợp. Không cần họ tên thật, email hay số điện thoại.</p>
      <p class="loi" id="loi"></p><div class="hang"><button class="nut la">Tạo tài khoản</button><button type="button" class="nut xam" id="huy">Quay lại</button></div></form></div>`;
    $("#themBe").onclick = () => { const k = $("#dsBe"); if (k.children.length < 6) k.insertAdjacentHTML("beforeend", dongBe({ ten: "", tuoi: 5, hinh: HINH[k.children.length + 2] }, k.children.length)); };
    $("#huy").onclick = () => manDangNhap();
    $("#fTao").onsubmit = async (e) => {
      e.preventDefault();
      const gd = $("#gd").value.trim().toLowerCase(), mk = $("#mk").value, loi = $("#loi");
      if (!/^[a-z0-9_]{3,24}$/.test(gd)) return (loi.textContent = "Tên đăng nhập: 3 đến 24 ký tự, chỉ chữ thường không dấu, số, dấu _.");
      if (mk.length < 6) return (loi.textContent = "Mật khẩu cần ít nhất 6 ký tự.");
      if (mk !== $("#mk2").value) return (loi.textContent = "Hai lần nhập mật khẩu chưa giống nhau.");
      const be = docBe($("#dsBe"));
      if (!be.length) return (loi.textContent = "Ghi tên ít nhất một bé.");
      loi.textContent = "Đang tạo...";
      S.gd = gd; S.phien = null;
      try {
        const r = await api("tao", { mk, con: be });
        if (r.j.ok) { S.phien = r.j.phien; S.khach = false; S.con = r.j.con; ls.set("ta_phien", { gd, phien: S.phien }); return manChonBe(); }
        loi.textContent = r.j.loi === "da_co" ? "Tên đăng nhập này đã có người dùng, chọn tên khác." : "Chưa tạo được, thử lại sau.";
      } catch { loi.textContent = "Mất mạng, thử lại sau."; }
    };
  }

  function nutTren(on) { $("#nutBoMe").style.display = on ? "" : "none"; $("#nutDoiBe").style.display = on && S.be ? "" : "none"; }

  function manChonBe() {
    moiMan(); S.be = null; S.moThem = 0; xoaGiongRieng(); hienAi(); nutTren(true);
    L3.bang("🧒", "Who are you?", null);
    phat("co:chao");
    man.innerHTML = `<h1>Con là bạn nào?</h1><div class="luoi">${S.con.map((b, i) => `<button class="o" data-i="${i}"><span class="h">${b.hinh}</span><span class="t">${esc(b.ten)}</span><span class="s">${b.tuoi} tuổi · ⭐ ${(b.tienDo && b.tienDo.sao) || 0}</span></button>`).join("")}</div>
      ${S.khach ? `<p style="text-align:center;font-size:16px">Đang học thử: bài học chỉ lưu trong máy này. <a href="#" id="dk">Tạo tài khoản gia đình</a> để lưu trên mạng.</p>` : ""}`;
    man.querySelectorAll(".o").forEach((o) => (o.onclick = () => {
      S.be = S.con[+o.dataset.i];
      S.be.tienDo = S.be.tienDo || rong();
      const cache = ls.get("ta_td_" + S.be.id);   // phần học lúc mất mạng chưa gửi được
      if (cache) { S.be.tienDo = gop(S.be.tienDo, cache); luu(); }
      hienAi(); taiGiongRieng(S.be); manChonBai(true);
    }));
    const dk = $("#dk"); if (dk) dk.onclick = (e) => { e.preventDefault(); manTaoGd(); };
  }
  function gop(a, b) {
    const m = (x, y) => { const r = { ...x }; for (const k in y) r[k] = Math.max(r[k] || 0, y[k]); return r; };
    return { sao: Math.max(a.sao || 0, b.sao || 0), tu: m(a.tu || {}, b.tu || {}), bai: m(a.bai || {}, b.bai || {}), phut: m(a.phut || {}, b.phut || {}), gan: m(a.gan || {}, b.gan || {}), dan: [...new Set([...(a.dan || []), ...(b.dan || [])])] };
  }
  const laBe = () => S.be && S.be.tuoi <= 4;
  function dsBai() { return D.bai.filter((b) => !laBe() || !b.lop1); }
  // Lộ trình của bé: bé lớn học theo sách (Tiếng Anh 1) trước, rồi các chủ đề vui; bé nhỏ chỉ có chủ đề vui.
  function loTrinh() { const ds = dsBai(); return [...ds.filter((b) => b.sach), ...ds.filter((b) => !b.sach)]; }
  const giayBayGio = () => Math.floor(Date.now() / 1e3);
  function baiCuoi() { const g = td().gan || {}; let k = null; for (const id in g) if (D.bai.some((b) => b.id === id) && (!k || g[id] > g[k])) k = id; return k ? D.bai.find((b) => b.id === k) : null; }
  // Bài tiếp theo = bài đầu tiên trong lộ trình chưa có sao; học hết rồi thì ôn bài ít sao nhất, lâu chưa học nhất.
  function baiTiep() {
    const r = loTrinh(), s = td().bai || {}, g = td().gan || {};
    const chua = r.find((b) => !s[b.id]);
    if (chua) return { bai: chua, het: false };
    return { bai: r.slice().sort((a, b) => (s[a.id] || 0) - (s[b.id] || 0) || (g[a.id] || 0) - (g[b.id] || 0))[0], het: true };
  }
  const tenNgan = (b) => (b.sach ? `Unit ${b.so}${b.am ? " · " + b.am : ""}` : b.ten);

  // Cô chào riêng từng bé: gọi tên, chào theo buổi, sinh nhật, ngày học liền, thứ bé thích (đổi mỗi ngày)
  async function chaoBe() {
    const l = S.luot;
    loiCo.textContent = "...";
    await Promise.race([Promise.all(UU_TIEN.map((k) => S.amHua[k]).filter(Boolean)), ngu(5000)]);
    if (l !== S.luot) return;
    const be = S.be, ten = tenEn(), now = new Date(), h = now.getHours();
    const coSan = AM["coten:hello-name:" + slugTen(ten)] || S.amRieng["hello-name"] || (giongMay("en") && giongMay("en").tot);
    const seq = [...(coSan ? ["co:hello-name"] : ["co:hello-pre", "ten:" + ten]), "-", h < 11 ? "co:good-morning" : h < 18 ? "co:good-afternoon" : "co:good-evening", "-"];
    let hinh = be.hinh, chu = "Hi, " + ten + "!";
    // sinh nhật
    const [sd, sm] = String(be.sn || "").split("/").map(Number);
    let snNay = false;
    if (sd && sm) {
      const sn = new Date(now.getFullYear(), sm - 1, sd), homNay0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const cach = Math.round((sn - homNay0) / 864e5);
      if (cach === 0) { snNay = true; seq.push("co:happy-bday", "-", "co:sn-vi", "-"); hinh = "🎂"; chu = "Happy birthday, " + ten + "!"; phaoHoa(); setTimeout(phaoHoa, 900); setTimeout(phaoHoa, 1800); }
      else if (cach > 0 && cach <= 7) seq.push("co:sn-sap", "-");
    }
    // ngày học: lần đầu / lâu không gặp / học liền mấy ngày
    const ngay = Object.keys(td().phut || {}).filter((d) => td().phut[d] > 0).sort();
    const k = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const truoc = ngay.filter((d) => d < homNay());
    if (!ngay.length && !(td().sao > 0)) seq.push("co:lan-dau", "-");
    else if (truoc.length && (now - new Date(truoc[truoc.length - 1] + "T00:00")) / 864e5 >= 3) seq.push("co:nho-con", "-");
    else { let n = 0; for (let i = 1; i < 30 && ngay.includes(k(new Date(now - i * 864e5))); i++) n++; if (n >= 2) seq.push("co:chuoi-ngay", "-"); }
    // thứ bé thích (mỗi ngày nhắc một thứ)
    if (!snNay) {
      const t = be.thich || {}, co = [["cv", "co:thich-cv", "co:so-cute"], ["mau", "co:thich-mau", "co:so-pretty"], ["mon", "co:thich-mon", "co:yummy"]].filter(([x]) => t[x] && D.tu[t[x]]);
      if (co.length) {
        const [x, a, b] = co[Math.floor(now / 864e5) % co.length], w = D.tu[t[x]];
        seq.push(a, "en:" + t[x], "-", "en:" + t[x], "-", b, "-");
        if (w.h) hinh = w.h;
        if (w.mau) { L3.bang(null, chu, w.mau); hinh = null; }
      } else if (!coSan) seq.push("co:nice-see", "-");
    }
    if (hinh) L3.bang(hinh, chu, null);
    L3.vui();
    phat(...seq, "co:chon-bai");
  }
  function manChonBai(chao) {
    moiMan(); nutTren(true);
    if (phutHomNay() >= S.be.phutNgay + S.moThem) return manNghi();
    S.dangHoc = true;
    L3.bang(S.be.hinh, "Hi, " + S.be.ten.replace(/^bé\s+/i, "") + "!", null);
    if (chao) chaoBe(); else loiCo.textContent = "Con chọn một bài học nhé.";
    const dan = td().dan || [], { bai: tiep, het } = baiTiep(), cuoi = baiCuoi(), sao = td().bai || {};
    const o = (b) => { const n = sao[b.id] || 0; return `<button class="o${b === tiep ? " tiep" : ""}" data-id="${b.id}"><span class="h">${b.h}</span><span class="t">${esc(tenNgan(b))}</span>${b.sach ? `<span class="s">${esc(b.ten.replace(/^Unit \d+: /, ""))}</span>` : ""}<span class="s sao">${"★".repeat(n)}${"☆".repeat(3 - n)}</span></button>`; };
    const sach = dsBai().filter((b) => b.sach), vui = dsBai().filter((b) => !b.sach), ttSach = sach.length && D.sach && D.sach[sach[0].sach];
    man.innerHTML = `${tiep ? `<button class="hocTiep" id="hocTiep"><span class="h">${tiep.h}</span><span><b>${het ? "▶ Ôn lại" : "▶ Học tiếp"}: ${esc(tiep.ten)}</b>
        <small>${cuoi ? "Lần trước con học: " + esc(cuoi.sach ? "Unit " + cuoi.so : cuoi.ten) + " " + "★".repeat(sao[cuoi.id] || 0) : "Bài đầu tiên của con!"}</small></span></button>` : ""}
      ${sach.length ? `<h2 class="nhom">📘 ${esc(ttSach ? ttSach.ten : "Sách")}</h2><div class="luoi">${sach.map(o).join("")}</div><h2 class="nhom">🎈 Chủ đề vui</h2>` : `<h1>Hôm nay con học gì?</h1>`}
      <div class="luoi">${vui.map(o).join("")}</div>
      <div class="hang" style="margin-top:18px"><button class="nut xanh" id="hoiCo">🙋 Hỏi cô giáo</button><button class="nut" id="soDan">📒 Hình dán (${dan.length})</button><button class="nut la" id="gocTv">📺 Góc TV</button><button class="nut xanh" id="gocTruyen">📚 Góc truyện</button></div>`;
    man.querySelectorAll(".o").forEach((o) => (o.onclick = () => chayBai(D.bai.find((b) => b.id === o.dataset.id))));
    const ht = $("#hocTiep"); if (ht) ht.onclick = () => chayBai(tiep);
    $("#hoiCo").onclick = manHoiCo; $("#soDan").onclick = manDan; $("#gocTv").onclick = () => manTV();
    $("#gocTruyen").onclick = () => manTruyen();
  }

  // ---------------- chạy một bài ----------------
  async function chayBai(bai) {
    const l = moiMan(); S.dangHoc = true;
    const kq = { dung: 0, tong: 0 };
    td().gan = td().gan || {}; td().gan[bai.id] = giayBayGio(); luu();     // nhớ bé đang học bài này
    try {
      if (bai.chuCai) await buocChuCai(l, kq);
      else {
        const nguon = laBe() ? bai.be : bai.tu;
        const lv = td().tu || {};
        // mỗi lượt tối đa 6 từ (bé nhỏ) / 8 từ (bé lớn), ưu tiên từ còn yếu
        const tu = nguon.map((k, i) => [k, lv[k] || 0, i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).slice(0, laBe() ? 6 : 8).map((x) => x[0]);
        const buoc = laBe()
          ? [["Học từ", () => buocHocTu(l, tu)], ["Nghe và chạm", () => buocNgheCham(l, tu, nguon, 3, kq)], ["Nói theo", () => buocNoiTheo(l, tron(tu).slice(0, 3), kq)]]
          : [...(bai.am ? [["Âm " + bai.am, () => buocAm(l, bai)]] : []), ["Học từ", () => buocHocTu(l, tu)], ["Nghe và chạm", () => buocNgheCham(l, tu, nguon, 4, kq)], ["Đọc và chọn", () => buocDocChon(l, tron(tu).slice(0, 5), nguon, kq)],
            ["Nói theo", () => buocNoiTheo(l, tron(tu).slice(0, 4), kq)], ...(bai.cau && bai.cau.length ? [["Mẫu câu", () => buocMauCau(l, bai.cau, kq)]] : [])];
        for (let i = 0; i < buoc.length; i++) { S.buoc = `${bai.h} ${bai.sach ? "Unit " + bai.so : bai.ten} · ${i + 1}/${buoc.length}: ${buoc[i][0]}`; await buoc[i][1](); con(l); }
      }
      await xongBai(l, bai, kq);
    } catch (e) { if (e !== HUY) { console.error(e); manChonBai(); } }
  }
  function khungBuoc(phan, tong, noiDung) {
    man.innerHTML = `<div style="text-align:center;font-size:17px">${esc(S.buoc || "")}</div><div class="tien"><i style="width:${Math.round((phan / tong) * 100)}%"></i></div>${noiDung}
      <div class="hang" style="margin-top:22px"><button class="nho" id="veBai">⬅ Chọn bài khác</button></div>`;
    $("#veBai").onclick = () => manChonBai();
  }
  async function loiDan(l, khoa, hinh) {
    man.innerHTML = `<div style="text-align:center;font-size:17px">${esc(S.buoc || "")}</div><div class="the-lon" style="margin-top:14px"><div class="h">${hinh}</div><p style="font-size:22px">${esc(chuCuaKhoa(khoa)[0] || "")}</p></div>`;
    await phat(khoa); con(l);
  }
  function tangTu(k, n) { td().tu = td().tu || {}; td().tu[k] = Math.min(5, (td().tu[k] || 0) + n); }

  async function buocHocTu(l, tu) {
    await loiDan(l, "co:hoc-tu", "📖");
    for (let i = 0; i < tu.length; i++) {
      const k = tu[i], w = D.tu[k];
      khungBuoc(i, tu.length, `<div class="the-lon" id="the"><div class="h">${hinhCua(k, true)}</div><div class="en">${esc(w.en)}</div><div class="vi">${esc(w.vi)}</div></div>
        <div class="hang"><button class="nut xanh" id="lai">🔊 Nghe lại</button><button class="nut la" id="tiep">Tiếp ➜</button></div>`);
      bangCua(k);
      const doc = () => phat(laBe() ? ["en:" + k, "-", "vi:" + k, "-", "en:" + k] : ["en:" + k, "-", "en:" + k, "-", "vi:" + k]);
      $("#the").onclick = doc; $("#lai").onclick = doc;
      doc();
      await choBam($("#tiep")); con(l);
      if (!((td().tu || {})[k])) tangTu(k, 1);
    }
    luu();
  }

  // Âm của bài (sách Tiếng Anh 1: mỗi bài một chữ cái): chữ to + các từ có chữ đó
  async function buocAm(l, bai) {
    const c = bai.am, thuong = c.toLowerCase();
    const tu = bai.tu.filter((k) => D.tu[k].en.toLowerCase().includes(thuong));
    const chu = (w) => esc(w).replace(new RegExp(thuong, "gi"), (m) => `<b style="color:var(--do)">${m}</b>`);
    khungBuoc(0, 1, `<div class="the-lon"><div style="font-size:min(120px,26vw);font-weight:bold;line-height:1">${c} ${thuong}</div></div>
      <div class="luoi" style="grid-template-columns:repeat(auto-fit,minmax(clamp(150px,22vmin,230px),1fr));max-width:min(100%,900px);margin:14px auto 0">${tu.map((k) => `<button class="o" data-k="${k}"><span class="h" style="font-size:clamp(64px,13vmin,130px)">${hinhCua(k)}</span><span class="t">${chu(D.tu[k].en)}</span></button>`).join("")}</div>
      <div class="hang"><button class="nut xanh" id="lai">🔊 Nghe lại</button><button class="nut la" id="tiep">Tiếp ➜</button></div>`);
    L3.bang(null, c + " " + thuong, null);
    const doc = () => phat("co:am-bai", "-", ...(D.chu.some((x) => x[0] === c) ? ["abc:" + c, "-"] : []), ...tu.flatMap((k) => ["en:" + k, "-"]));
    man.querySelectorAll(".o[data-k]").forEach((o) => (o.onclick = () => { bangCua(o.dataset.k); phat("en:" + o.dataset.k); }));
    $("#lai").onclick = doc; doc();
    await choBam($("#tiep")); con(l);
  }

  async function buocNgheCham(l, tu, nguon, soChon, kq) {
    await loiDan(l, "co:nghe-cham", "👂");
    const dsLot = nguon.length >= soChon ? nguon : Object.keys(D.tu);
    for (let i = 0; i < tu.length; i++) {
      const k = tu[i];
      const chon = tron([k, ...tron(dsLot.filter((x) => x !== k)).slice(0, soChon - 1)]);
      khungBuoc(i, tu.length, `<h2>🔊 Con nghe và chạm đúng hình</h2><div class="luoi" style="grid-template-columns:repeat(${soChon === 3 ? 3 : 2},1fr);max-width:min(100%,900px);margin:0 auto">${chon.map((c) => `<button class="o" data-k="${c}"><span class="h">${hinhCua(c)}</span></button>`).join("")}</div>
        <div class="hang"><button class="nut xanh" id="lai">🔊 Nghe lại</button></div>`);
      L3.bang("❓", "?", null); S.dich = k;
      const goi = () => phat("co:touch", "en:" + k);
      $("#lai").onclick = goi; goi();
      await new Promise((xong) => {
        let sai = 0;
        man.querySelectorAll(".o").forEach((o) => (o.onclick = async () => {
          if (o.dataset.k === k) {
            o.classList.add("dung"); man.querySelectorAll(".o").forEach((x) => { if (x !== o) x.classList.add("mo"); x.onclick = null; });
            kq.tong++; if (sai === 0) { kq.dung++; themSao(1); tangTu(k, 1); }
            bangCua(k); L3.vui(); phaoHoa();
            await phat(khen(), "-", "en:" + k); xong();
          } else {
            sai++; o.classList.remove("sai"); void o.offsetWidth; o.classList.add("sai"); L3.buon();
            if (sai >= 2) man.querySelector(`.o[data-k="${k}"]`).classList.add("dung");
            phat(laBe() ? "co:sai-vi" : "co:sai-en", "-", "en:" + k);
          }
        }));
      });
      con(l); luu();
    }
  }

  async function buocDocChon(l, tu, nguon, kq) {
    await loiDan(l, "co:doc-chon", "🔤");
    for (let i = 0; i < tu.length; i++) {
      const k = tu[i];
      const chon = tron([k, ...tron(nguon.filter((x) => x !== k)).slice(0, 2)]);
      khungBuoc(i, tu.length, `<div class="the-lon"><div class="h">${hinhCua(k, true)}</div></div>
        <div class="luoi" style="grid-template-columns:repeat(3,1fr);max-width:min(100%,900px);margin:14px auto 0">${chon.map((c) => `<button class="o" data-k="${c}"><span class="t" style="font-size:clamp(30px,6vmin,56px)">${esc(D.tu[c].en)}</span></button>`).join("")}</div>`);
      L3.bang(D.tu[k].mau ? null : (D.tu[k].h || "❓"), "?", D.tu[k].mau || null); S.dich = k;
      await new Promise((xong) => {
        let sai = 0;
        man.querySelectorAll(".o").forEach((o) => (o.onclick = async () => {
          if (o.dataset.k === k) {
            o.classList.add("dung"); man.querySelectorAll(".o").forEach((x) => (x.onclick = null));
            kq.tong++; if (sai === 0) { kq.dung++; themSao(1); tangTu(k, 1); }
            bangCua(k); L3.vui(); phaoHoa();
            await phat("en:" + o.dataset.k, "-", khen()); xong();
          } else { sai++; o.classList.remove("sai"); void o.offsetWidth; o.classList.add("sai"); L3.buon(); phat("en:" + o.dataset.k, "-", "co:sai-en"); }
        }));
      });
      con(l); luu();
    }
  }

  async function buocNoi(l, khoaAm, dich, khungHtml, phan, tong, kq, tuKhoa) {
    khungBuoc(phan, tong, `${khungHtml}<div class="hang" style="align-items:center">${SR ? `<button class="mic" id="mic">🎤</button>` : `<button class="nut la" id="daNoi">✓ Con đã nói</button>`}</div>
      <div class="hang"><button class="nut xanh" id="lai">🔊 Nghe lại</button><button class="nho" id="boQua">Bỏ qua</button></div><p id="ketQua" style="text-align:center;min-height:1.4em"></p>`);
    $("#lai").onclick = () => phat(khoaAm);
    await phat(khoaAm, "-", "co:your-turn"); con(l);
    await new Promise((xong) => {
      let lan = 0;
      const dat = async (tot) => {
        kq.tong++; if (tot) { kq.dung++; themSao(1); if (tuKhoa) tangTu(tuKhoa, 1); }
        L3.vui(); phaoHoa(); await phat(tot ? khen() : "co:good-try"); xong();
      };
      $("#boQua").onclick = () => { huyAm(); xong(); };
      const dn = $("#daNoi"); if (dn) dn.onclick = () => dat(true);
      const mic = $("#mic");
      if (mic) mic.onclick = async () => {
        mic.classList.add("nghe"); $("#ketQua").textContent = "Cô đang nghe...";
        const alts = await nghe("en-US"); if (l !== S.luot) return;
        mic.classList.remove("nghe"); lan++;
        if (alts === null) { $("#ketQua").textContent = ""; return dat(true); }
        if (!alts.length) {
          $("#ketQua").textContent = "Cô chưa nghe thấy.";
          if (lan >= 2) return dat(false);
          return phat("co:nghe-chua-ro");
        }
        $("#ketQua").textContent = "Con nói: " + alts[0];
        if (laBe() || noiDung(alts, dich)) return dat(true);   // bé 3-4 tuổi: chịu nói là khen
        if (lan >= 2) return dat(false);
        L3.buon(); phat("co:sai-vi", "-", khoaAm);
      };
    });
  }
  async function buocNoiTheo(l, tu, kq) {
    await loiDan(l, SR ? "co:noi-theo" : "co:mic-khong-co", "🎤");
    for (let i = 0; i < tu.length; i++) {
      const k = tu[i]; bangCua(k);
      await buocNoi(l, "en:" + k, D.tu[k].en, `<div class="the-lon"><div class="h">${hinhCua(k, true)}</div><div class="en">${esc(D.tu[k].en)}</div></div>`, i, tu.length, kq, k);
      con(l); luu();
    }
  }

  async function buocMauCau(l, cauIds, kq) {
    await loiDan(l, "co:mau-cau", "💬");
    const ds = cauIds.filter((c) => D.cau[c]);
    const tatCa = Object.keys(D.cau);
    for (let i = 0; i < ds.length; i++) {
      const c = ds[i], cau = D.cau[c];
      const khac = tron(tatCa.filter((x) => x !== c && D.cau[x].h !== cau.h));
      const chon = tron([c, ...khac.slice(0, 2)]);
      khungBuoc(i, ds.length, `<h2>🔊 Con nghe câu và chạm đúng hình</h2><div class="luoi" style="grid-template-columns:repeat(3,1fr);max-width:min(100%,900px);margin:0 auto">${chon.map((x) => `<button class="o" data-k="${x}"><span class="h" style="font-size:${[...D.cau[x].h].length > 2 ? "clamp(36px,8vmin,80px)" : "clamp(72px,16vmin,170px)"}">${D.cau[x].h}</span></button>`).join("")}</div>
        <div class="hang"><button class="nut xanh" id="lai">🔊 Nghe lại</button></div>`);
      L3.bang("💬", "Listen!", null); S.dich = c;
      $("#lai").onclick = () => phat("cau:" + c); phat("cau:" + c);
      await new Promise((xong) => {
        let sai = 0;
        man.querySelectorAll(".o").forEach((o) => (o.onclick = async () => {
          if (o.dataset.k === c) {
            o.classList.add("dung"); man.querySelectorAll(".o").forEach((x) => (x.onclick = null));
            kq.tong++; if (sai === 0) { kq.dung++; themSao(1); }
            L3.vui(); phaoHoa(); L3.bang(cau.h.length > 6 ? cau.h.slice(0, 6) : cau.h, cau.en, null);
            await phat(khen(), "-", "cau:" + c, "-", "cauvi:" + c); xong();
          } else { sai++; o.classList.remove("sai"); void o.offsetWidth; o.classList.add("sai"); L3.buon(); phat("co:sai-en", "-", "cau:" + c); }
        }));
      });
      con(l);
      // nói theo cả câu
      await buocNoi(l, "cau:" + c, cau.en, `<div class="the-lon"><div class="h" style="font-size:80px">${cau.h}</div><div class="en" style="font-size:30px">${esc(cau.en)}</div><div class="vi">${esc(cau.vi)}</div></div>`, i, ds.length, kq);
      con(l); luu();
    }
  }

  async function buocChuCai(l, kq) {
    S.buoc = "🔤 Bảng chữ cái";
    khungBuoc(0, 1, `<div class="chu-cai">${D.chu.map(([c, k]) => `<button class="o" data-c="${c}"><span class="h">${c}</span><span class="s">${D.tu[k].h}</span></button>`).join("")}</div>
      <div class="hang"><button class="nut la" id="choi">Chơi trò chơi ➜</button></div>`);
    L3.bang("🔤", "A B C", null);
    phat("co:chu-cai");
    man.querySelectorAll(".o").forEach((o) => (o.onclick = () => { const c = o.dataset.c, k = D.chu.find((x) => x[0] === c)[1]; L3.bang(D.tu[k].h, c + " " + c.toLowerCase() + " · " + D.tu[k].en, null); phat("abc:" + c); }));
    await choBam($("#choi")); con(l);
    const muc = tron(D.chu).slice(0, 8);
    for (let i = 0; i < muc.length; i++) {
      const [c] = muc[i];
      const chon = tron([c, ...tron(D.chu.map((x) => x[0]).filter((x) => x !== c)).slice(0, 2)]);
      S.buoc = "🔤 Nghe và chọn chữ";
      khungBuoc(i, muc.length, `<h2>🔊 Con nghe và chạm đúng chữ</h2><div class="luoi" style="grid-template-columns:repeat(3,1fr);max-width:min(100%,900px);margin:0 auto">${chon.map((x) => `<button class="o" data-c="${x}"><span class="h" style="font-size:72px">${x}</span></button>`).join("")}</div>
        <div class="hang"><button class="nut xanh" id="lai">🔊 Nghe lại</button></div>`);
      L3.bang("❓", "?", null); S.dich = c;
      $("#lai").onclick = () => phat("abc:" + c); phat("abc:" + c);
      await new Promise((xong) => {
        let sai = 0;
        man.querySelectorAll(".o").forEach((o) => (o.onclick = async () => {
          if (o.dataset.c === c) {
            o.classList.add("dung"); man.querySelectorAll(".o").forEach((x) => (x.onclick = null));
            kq.tong++; if (sai === 0) { kq.dung++; themSao(1); }
            const k = muc[i][1]; L3.bang(D.tu[k].h, c + " " + c.toLowerCase(), null); L3.vui(); phaoHoa();
            await phat(khen()); xong();
          } else { sai++; o.classList.remove("sai"); void o.offsetWidth; o.classList.add("sai"); L3.buon(); phat("co:sai-en", "-", "abc:" + c); }
        }));
      });
      con(l); luu();
    }
  }

  const tuDan = (id) => (D.dan || [])[+id.slice(1) - 1];      // "s3" -> từ tiếng Anh của hình dán thứ 3
  async function xongBai(l, bai, kq) {
    const ti = kq.tong ? kq.dung / kq.tong : 1;
    const sao = ti >= 0.85 ? 3 : ti >= 0.6 ? 2 : 1;
    td().bai = td().bai || {}; td().bai[bai.id] = Math.max(td().bai[bai.id] || 0, sao);
    td().dan = td().dan || [];
    const conLai = DAN.map((_, i) => "s" + (i + 1)).filter((s) => !td().dan.includes(s));
    const moi = conLai.length ? conLai[Math.floor(Math.random() * conLai.length)] : null;
    if (moi) td().dan.push(moi);
    luu(); hienAi();
    const { bai: tiep } = baiTiep();
    await napBaiHat(); con(l);
    const hinh = moi ? DAN[+moi.slice(1) - 1] : "🏆", tk = moi && tuDan(moi), w = tk && D.tu[tk];
    L3.bang(moi ? "🎁" : "🏆", "Well done!", null); L3.vui(); phaoHoa(); setTimeout(phaoHoa, 700);
    man.innerHTML = `<div class="the-lon" style="margin-top:10px"><div style="font-size:clamp(30px,5vmin,52px);font-weight:bold">Hoan hô ${esc(S.be.ten)}!</div>
      <div style="font-size:clamp(44px,8vmin,80px)" class="sao">${"★".repeat(sao)}${"☆".repeat(3 - sao)}</div><p style="margin:4px 0;font-size:clamp(18px,3vmin,30px)">Con trả lời đúng ${kq.dung}/${kq.tong} câu.</p>
      ${moi ? `<button class="qua" id="qua" aria-label="Mở quà"><span class="hop-qua">🎁</span><b>Chạm để mở quà!</b></button>`
            : `<div class="h">🏆</div><p>Con đã sưu tập đủ ${DAN.length} hình dán. Giỏi quá!</p>`}</div>
      <div class="hang">${tiep && tiep !== bai ? `<button class="nut xanh" id="tiepBai">▶ Bài tiếp: ${esc(tenNgan(tiep))}</button>` : ""}<button class="nut" id="lai">Học lại bài này</button><button class="nut la" id="khac">Chọn bài khác</button>${baiHatCua(bai).length ? `<button class="nut xam" id="tv">📺 Hát bài về chủ đề này</button>` : ""}</div>`;
    $("#lai").onclick = () => chayBai(bai); $("#khac").onclick = () => manChonBai();
    if ($("#tiepBai")) $("#tiepBai").onclick = () => chayBai(tiep);
    if ($("#tv")) $("#tv").onclick = () => manTV(chuDeCua(bai));
    if (!moi) return phat("co:xong-" + sao);
    const qua = $("#qua");
    let daMo = false;
    const mo = async () => {
      if (daMo || l !== S.luot) return; daMo = true;
      qua.classList.add("mo"); qua.disabled = true;
      await ngu(450); if (l !== S.luot) return;
      qua.innerHTML = `<span class="dan-moi">${hinh}</span>${w ? `<b class="en">${esc(w.en)}</b><span class="vi">${esc(w.vi)}</span>` : ""}<small>Hình dán mới trong sổ của con!</small>`;
      qua.classList.add("da-mo");
      L3.bang(hinh, w ? w.en : "Sticker!", null); L3.vui(); phaoHoa(); setTimeout(phaoHoa, 500); setTimeout(phaoHoa, 1000);
      await phat("co:dan-la", ...(tk && AM["en:" + tk] ? ["en:" + tk, "-", "en:" + tk] : []), "-", "co:xong-bai");
    };
    qua.onclick = mo;
    await phat("co:xong-" + sao, "-", "co:mo-qua");
  }

  function manDan() {
    moiMan(); S.dangHoc = true;
    const co = td().dan || [];
    L3.bang("📒", "My stickers", null);
    loiCo.textContent = co.length ? `Con đã có ${co.length} hình dán. Chạm vào hình để nghe tên tiếng Anh nhé!` : "Học xong một bài để nhận hình dán đầu tiên nhé!";
    man.innerHTML = `<h1>Sổ hình dán của ${esc(S.be.ten)} (${co.length}/${DAN.length})</h1><div class="luoi" style="grid-template-columns:repeat(auto-fill,minmax(96px,1fr))">${DAN.map((h, i) => {
      const id = "s" + (i + 1), coRoi = co.includes(id), tk = tuDan(id);
      return coRoi ? `<button class="o" data-k="${tk || ""}"><span class="h" style="font-size:46px">${h}</span><span class="s">${esc(tk && D.tu[tk] ? D.tu[tk].en : "")}</span></button>`
                   : `<div class="o" style="cursor:default"><span class="h" style="font-size:46px;filter:grayscale(1) opacity(.18)">${h}</span><span class="s">?</span></div>`;
    }).join("")}</div>
      <div class="hang"><button class="nut la" id="ve">⬅ Quay lại</button></div>`;
    man.querySelectorAll("button.o[data-k]").forEach((o) => (o.onclick = () => { const k = o.dataset.k; if (k && D.tu[k]) { bangCua(k); phat("en:" + k, "-", "vi:" + k); } }));
    $("#ve").onclick = () => manChonBai();
  }

  // ---------------- Góc TV: bài hát YouTube chọn sẵn theo chủ đề (tieng-anh/bai-hat.json) ----------------
  // Video phát từ máy chủ YouTube (youtube-nocookie, rel=0), máy chủ của mình không tốn gì.
  let BH = null;
  async function napBaiHat() { if (!BH) { try { BH = await (await fetch("tieng-anh/bai-hat.json")).json(); } catch { BH = { chuDe: [] }; } } return BH; }
  // Bài trong sách gắn với một chủ đề hát qua trường "hat" trong bai.json; bài chủ đề vui dùng chính id của nó.
  const chuDeCua = (bai) => bai.hat || bai.id;
  const baiHatCua = (bai) => { const c = BH && BH.chuDe.find((x) => x.id === chuDeCua(bai)); return c ? c.bai : []; };
  async function manTV(chon) {
    const l = moiMan(); S.dangHoc = true; nutTren(true);
    await napBaiHat(); if (l !== S.luot) return;
    L3.bang("📺", "Let's sing!", null);
    const cd = BH.chuDe.find((x) => x.id === chon);
    if (!cd) {
      phat("co:xem-tv");
      man.innerHTML = `<h1>📺 Góc TV: hát cùng cô</h1><div class="luoi">${BH.chuDe.map((c) => `<button class="o" data-c="${c.id}"><span class="h">${c.h}</span><span class="t">${esc(c.ten)}</span><span class="s">${c.bai.length} bài hát</span></button>`).join("")}</div>
        <div class="hang"><button class="nut la" id="ve">⬅ Quay lại</button></div>`;
      man.querySelectorAll(".o").forEach((o) => (o.onclick = () => manTV(o.dataset.c)));
      $("#ve").onclick = () => manChonBai();
      return;
    }
    man.innerHTML = `<h1>${cd.h} ${esc(cd.ten)}</h1><div class="luoi" style="grid-template-columns:repeat(auto-fill,minmax(210px,1fr))">${cd.bai.map((b) => `<button class="o vid" data-v="${esc(b.id)}"><img src="https://i.ytimg.com/vi/${encodeURIComponent(b.id)}/mqdefault.jpg" alt="" loading="lazy"><span class="t" style="font-size:18px">${esc(b.ten)}</span></button>`).join("")}</div>
      <div class="hang"><button class="nut la" id="ve">⬅ Các chủ đề</button></div><p style="text-align:center;font-size:14px;color:#8a6a2a">Video phát từ YouTube. Bố mẹ nên ngồi cùng bé.</p>`;
    man.querySelectorAll(".vid").forEach((o) => (o.onclick = () => xemVideo(o.dataset.v)));
    $("#ve").onclick = () => manTV();
  }
  function xemVideo(id) {
    huyAm();
    const k = document.createElement("div"); k.className = "manTv";
    k.innerHTML = `<div class="khungTv"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&playsinline=1&modestbranding=1" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen title="Bài hát"></iframe></div><button class="nut" id="dongTv">✕ Đóng</button>`;
    document.body.appendChild(k);
    const phim = (e) => { if (e.key === "Escape") dong(); };
    const dong = () => { k.remove(); document.removeEventListener("keydown", phim); };
    k.querySelector("#dongTv").onclick = dong; document.addEventListener("keydown", phim);
  }

  // ---------------- Góc truyện: truyện tranh song ngữ Anh-Việt (tieng-anh/truyen/truyen.json) ----------------
  // Truyện mở từ Global Digital Library (CC BY / CC BY-SA), tải bằng tools/tai-truyen-gdl.py. Máy của bé tự đọc chữ.
  let TR = null;
  async function napTruyen() { if (!TR) { try { TR = await (await fetch("tieng-anh/truyen/truyen.json")).json(); } catch { TR = { truyen: [] }; } } return TR; }
  const TEN_CAP = { 1: "Cấp 1: rất ít chữ", 2: "Cấp 2: câu ngắn" };
  async function manTruyen() {
    const l = moiMan(); S.dangHoc = true; nutTren(true);
    await napTruyen(); if (l !== S.luot) return;
    L3.bang("📚", "Story time!", null);
    const daDoc = ls.get("truyen_da_doc") || {};
    const the = (x) => `<button class="o truyen" data-id="${esc(x.id)}"><img src="tieng-anh/truyen/${esc(x.trang[0].anh || "")}" alt="" loading="lazy"><span class="t">${esc(x.en)}</span><span class="s">${esc(x.vi)}${daDoc[x.id] ? " ✓" : ""}</span></button>`;
    let h = "<h1>📚 Góc truyện</h1>";
    if (!TR.truyen.length) h += "<p style=\"text-align:center\">Chưa có truyện. Bố mẹ chạy tools/tai-truyen-gdl.py để tải truyện.</p>";
    for (const c of [1, 2]) {
      const ds = TR.truyen.filter((x) => x.cap === c);
      if (ds.length) h += `<h2 class="nhom">${TEN_CAP[c]}</h2><div class="luoi" style="grid-template-columns:repeat(auto-fill,minmax(170px,1fr))">${ds.map(the).join("")}</div>`;
    }
    h += `<div class="hang"><button class="nut la" id="ve">⬅ Quay lại</button></div><p style="text-align:center;font-size:14px;color:#8a6a2a">Truyện mở từ Global Digital Library, giữ tên tác giả, người vẽ, người dịch.</p>`;
    man.innerHTML = h;
    man.querySelectorAll(".truyen").forEach((o) => (o.onclick = () => docTruyen(TR.truyen.find((x) => x.id === o.dataset.id), 0)));
    $("#ve").onclick = () => manChonBai();
  }
  function docTruyen(x, i) {
    moiMan(); S.dangHoc = true;
    if (!x) return manTruyen();
    const N = x.trang.length, tr = x.trang[i], cuoi = i === N - 1, hienVi = ls.get("truyen_hien_vi") !== false;
    L3.bang("📖", x.en, null);
    man.innerHTML = `<div class="sach-truyen">
        ${tr.anh ? `<img class="anh-truyen" src="tieng-anh/truyen/${esc(tr.anh)}" alt="">` : ""}
        <div class="chu-truyen"><p class="en-truyen">${esc(tr.en)}</p>${hienVi && tr.vi ? `<p class="vi-truyen">${esc(tr.vi)}</p>` : ""}</div>
        ${i === 0 || cuoi ? `<p class="cong-truyen">${esc(x.tac_gia.en)}${x.tac_gia.vi ? "<br>" + esc(x.tac_gia.vi) : ""}<br>Giấy phép ${esc(x.giay_phep.en)} · <a href="${esc(x.nguon.en)}" target="_blank" rel="noopener">bản gốc</a> · <a href="${esc(x.nguon.vi)}" target="_blank" rel="noopener">bản tiếng Việt</a></p>` : ""}
        ${cuoi && x.ghi_cong && x.ghi_cong.length ? `<details class="cong-truyen" style="text-align:left"><summary>Ghi công đầy đủ (cho bố mẹ)</summary>${x.ghi_cong.map((c) => "<p>" + esc(c) + "</p>").join("")}</details>` : ""}
      </div>
      <div class="hang"><button class="nut xam" id="truoc" ${i === 0 ? "disabled" : ""}>◀</button><button class="nut xanh" id="doc">🔊 Cô đọc</button>
        ${cuoi ? `<button class="nut" id="xong">🌟 Đọc xong!</button>` : `<button class="nut" id="sau">▶</button>`}</div>
      <div class="hang"><span style="font-size:16px">Trang ${i + 1}/${N}</span><button class="nut la" id="ve" style="font-size:18px;padding:8px 16px">⬅ Các truyện</button>
        <button class="nut xam" id="vi" style="font-size:18px;padding:8px 16px">${hienVi ? "Ẩn" : "Hiện"} tiếng Việt</button></div>`;
    const doc = () => phat("txen:" + tr.en, ...(hienVi && tr.vi ? ["-", "txvi:" + tr.vi] : []));
    $("#doc").onclick = doc;
    if (i > 0) $("#truoc").onclick = () => docTruyen(x, i - 1);
    if (!cuoi) $("#sau").onclick = () => docTruyen(x, i + 1);
    else $("#xong").onclick = () => { const d = ls.get("truyen_da_doc") || {}; d[x.id] = 1; ls.set("truyen_da_doc", d); L3.vui(); phat("co:dung-1"); setTimeout(() => manTruyen(), 1800); };
    $("#ve").onclick = () => manTruyen();
    $("#vi").onclick = () => { ls.set("truyen_hien_vi", !hienVi); docTruyen(x, i); };
    doc();
  }

  // ---------------- Hỏi cô giáo (trợ lý từ điển nhỏ) ----------------
  const boDau = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D");
  const TIEN_TO = /^(con|qua|cai|mau|so|chum|bong|doi|ngoi|bup)\s+/;   // bỏ chữ đứng trước để "mèo" khớp "con mèo"; không bỏ "máy", "tàu"... vì dễ khớp nhầm
  function traTu(cau) {
    const q = " " + boDau(String(cau).toLowerCase()).replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim() + " ";
    let tot = null, dai = 0;
    for (const [k, w] of Object.entries(D.tu)) {
      const bien = [w.en];
      for (const v of w.vi.split(",")) { const b = boDau(v.trim().toLowerCase()); bien.push(b, b.replace(TIEN_TO, "")); }
      for (const b of bien) if (b && b.length >= 2 && q.includes(" " + b + " ") && b.length > dai) { tot = k; dai = b.length; }
    }
    return tot;
  }
  function manHoiCo() {
    const l = moiMan(); S.dangHoc = true;
    L3.bang("🙋", "Ask me!", null);
    phat("co:hoi-co");
    man.innerHTML = `<h1>🙋 Hỏi cô giáo</h1><p style="text-align:center">Con nói hoặc gõ một từ tiếng Việt (ví dụ "con voi", "màu đỏ"), cô sẽ nói tiếng Anh cho con nghe.</p>
      <div class="hang" style="align-items:center">${SR ? `<button class="mic" id="mic">🎤</button>` : ""}</div>
      <form id="fHoi" class="hang"><input id="hoi" placeholder="Gõ từ tiếng Việt hoặc tiếng Anh" style="flex:1;max-width:340px"><button class="nut xanh">Hỏi</button></form>
      <div id="dap" style="margin-top:14px"></div><div class="hang"><button class="nut la" id="ve">⬅ Quay lại</button></div>`;
    const tl = (cau) => {
      if (l !== S.luot) return;
      const k = traTu(cau);
      if (!k) { $("#dap").innerHTML = `<p style="text-align:center">Con hỏi: "${esc(cau)}"</p>`; L3.buon(); return phat("co:chua-biet"); }
      $("#dap").innerHTML = `<div class="the-lon" id="the"><div class="h">${hinhCua(k, true)}</div><div class="en">${esc(D.tu[k].en)}</div><div class="vi">${esc(D.tu[k].vi)}</div></div>`;
      bangCua(k); L3.vui();
      $("#the").onclick = () => phat("en:" + k);
      phat("vi:" + k, "-", "co:tieng-anh-la", "-", "en:" + k, "-", "en:" + k);
    };
    $("#fHoi").onsubmit = (e) => { e.preventDefault(); const v = $("#hoi").value.trim(); if (v) tl(v); };
    const mic = $("#mic");
    if (mic) mic.onclick = async () => {
      mic.classList.add("nghe"); const alts = await nghe("vi-VN"); mic.classList.remove("nghe");
      if (alts && alts.length) { $("#hoi").value = alts[0]; tl(alts.find((a) => traTu(a)) || alts[0]); } else phat("co:nghe-chua-ro");
    };
    $("#ve").onclick = () => manChonBai();
  }

  // ---------------- nghỉ mắt + cổng bố mẹ ----------------
  function manNghi() {
    moiMan(); nutTren(true);
    L3.bang("😴", "Time to rest!", null);
    phat("co:nghi-mat", "-", "co:bye");
    man.innerHTML = `<div class="the-lon" style="margin-top:10px"><div class="h">🌙</div><div style="font-size:28px;font-weight:bold">Hôm nay ${esc(S.be.ten)} học ${phutHomNay()} phút rồi!</div><p>Mình nghỉ cho mắt nghỉ ngơi, ngày mai học tiếp nhé.</p></div>
      <div class="hang"><button class="nut la" id="doi">Đổi bé khác</button><button class="nut xam" id="them">Bố mẹ cho học thêm 10 phút</button></div>`;
    $("#doi").onclick = manChonBe;
    $("#them").onclick = () => congBoMe(() => { S.moThem += 10; manChonBai(); });
  }
  function congBoMe(xong) {
    moiMan();
    const a = 3 + Math.floor(Math.random() * 7), b = 4 + Math.floor(Math.random() * 6);
    L3.bang("🔒", "Grown-ups only", null);
    loiCo.textContent = "Phần này dành cho bố mẹ.";
    man.innerHTML = `<div class="hop" style="text-align:center"><h2>Dành cho bố mẹ</h2><p>Trả lời phép tính để tiếp tục:</p><form id="fCong"><p style="font-size:30px;margin:6px 0"><b>${a} × ${b} = </b><input id="kq" inputmode="numeric" style="width:90px;font-size:26px"></p>
      <p class="loi" id="loi"></p><div class="hang"><button class="nut xanh">Tiếp tục</button><button type="button" class="nut xam" id="huy">Quay lại</button></div></form></div>`;
    $("#kq").focus();
    $("#huy").onclick = () => (S.be ? manChonBai() : manChonBe());
    $("#fCong").onsubmit = (e) => { e.preventDefault(); if (+$("#kq").value === a * b) xong(); else $("#loi").textContent = "Chưa đúng."; };
  }
  function manBoMe() {
    moiMan(); nutTren(true); S.be = null; hienAi();
    L3.bang("👪", "Parents", null);
    loiCo.textContent = "Bố mẹ xem các bé học tới đâu, sửa tên, tuổi, thời gian học mỗi ngày.";
    const ngay = [...Array(7)].map((_, i) => { const d = new Date(Date.now() - i * 864e5); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); });
    const dong = S.con.map((b) => {
      const t = b.tienDo || rong(), tu = Object.values(t.tu || {});
      const xong = Object.keys(t.bai || {}).length, tuan = ngay.reduce((s, d) => s + ((t.phut || {})[d] || 0), 0);
      return `<tr><td>${b.hinh} <b>${esc(b.ten)}</b> (${b.tuoi})</td><td>${t.sao || 0}</td><td>${tu.filter((x) => x >= 1).length} / ${tu.filter((x) => x >= 3).length}</td><td>${xong}</td><td>${(t.phut || {})[ngay[0]] || 0} / ${b.phutNgay}</td><td>${tuan}</td></tr>`;
    }).join("");
    man.innerHTML = `<h1>Góc bố mẹ</h1><div class="hop" style="max-width:720px;overflow:auto"><table><tr><th>Bé</th><th>⭐ Sao</th><th>Từ đã gặp / đã thuộc</th><th>Bài xong</th><th>Phút hôm nay / tối đa</th><th>Phút 7 ngày</th></tr>${dong}</table>
      <p style="font-size:15px;color:#8a6a2a">"Đã thuộc" là từ bé trả lời đúng ít nhất 3 lần. Nên ngồi cạnh bé 3 tuổi khi học, và cùng bé nói lại từ mới trong ngày.</p></div>
      <div class="hop" style="max-width:720px;margin-top:14px"><h2 style="font-size:21px;text-align:left;margin:0 0 6px">Sửa thông tin các bé</h2><form id="fSua"><div id="dsBe">${S.con.map(dongBe).join("")}</div>
      <button type="button" class="nho" id="themBe">+ Thêm bé</button><p class="loi" id="loi"></p><div class="hang"><button class="nut la">Lưu</button></div></form></div>
      <div class="hang" style="margin-top:16px"><button class="nut xanh" id="veBe">⬅ Về chọn bé</button>${S.khach ? `<button class="nut" id="dk">Tạo tài khoản để lưu trên mạng</button>` : `<button class="nut xam" id="ra">Đăng xuất máy này</button>`}</div>
      <p style="text-align:center;font-size:15px">${S.khach ? "Đang học thử: dữ liệu chỉ ở trong máy này." : "Tài khoản gia đình: <b>" + esc(S.gd) + "</b>. Đăng nhập cùng tên này trên điện thoại/máy khác để học tiếp."}</p>`;
    $("#themBe").onclick = () => { const k = $("#dsBe"); if (k.children.length < 6) k.insertAdjacentHTML("beforeend", dongBe({ ten: "", tuoi: 5, hinh: HINH[k.children.length + 2] }, k.children.length)); };
    $("#veBe").onclick = manChonBe;
    $("#fSua").onsubmit = async (e) => {
      e.preventDefault();
      const ds = docBe($("#dsBe"), S.con);
      if (!ds.length) return ($("#loi").textContent = "Cần ít nhất một bé.");
      if (S.khach) { S.con = ds.map((b, i) => ({ ...b, id: b.id || "khach" + String(i + 1).padStart(3, "0") + Date.now() % 1000, tienDo: b.tienDo || rong() })); ls.set("ta_khach", { con: S.con }); return manBoMe(); }
      $("#loi").textContent = "Đang lưu...";
      try { const r = await api("sua", { con: ds }); if (r.j.ok) { S.con = r.j.con; return manBoMe(); } $("#loi").textContent = r.s === 401 ? "Phiên đăng nhập đã hết, đăng nhập lại." : "Chưa lưu được."; }
      catch { $("#loi").textContent = "Mất mạng, thử lại sau."; }
    };
    const dk = $("#dk"); if (dk) dk.onclick = manTaoGd;
    const ra = $("#ra"); if (ra) ra.onclick = async () => { try { await api("ra", {}); } catch { /* bỏ qua */ } ls.del("ta_phien"); S.phien = null; manDangNhap(); };
  }
  $("#nutBoMe").onclick = () => congBoMe(manBoMe);
  $("#nutDoiBe").onclick = manChonBe;

  // ---------------- khởi động ----------------
  (async function () {
    try { D = await (await fetch("tieng-anh/bai.json")).json(); }
    catch { man.innerHTML = "<p>Chưa tải được bài học. Kiểm tra mạng rồi tải lại trang.</p>"; return; }
    try { AM = await (await fetch("tieng-anh/am.json")).json(); } catch { AM = {}; }
    napBaiHat();
    if (window.speechSynthesis) speechSynthesis.getVoices();
    const p = ls.get("ta_phien");
    if (p && p.gd && p.phien) {
      S.gd = p.gd; S.phien = p.phien;
      try {
        const r = await api("xem", {});
        if (r.j.ok) { S.con = r.j.con; return manChonBe(); }
        if (r.s === 401) ls.del("ta_phien");
      } catch { /* mất mạng */ }
      return manDangNhap(p.phien && !navigator.onLine ? "Đang mất mạng." : "Phiên đăng nhập đã hết, bố mẹ đăng nhập lại nhé.");
    }
    manDangNhap();
  })();
  window.__ta = { S, traTu, noiDung, AM: () => AM, coTen, baiTiep, loTrinh };    // để kiểm thử
})();
