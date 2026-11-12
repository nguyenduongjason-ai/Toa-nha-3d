"use strict";
// Nói chuyện với cố vấn mỗi tầng bằng micro.
// Luồng: nghe (SpeechRecognition) -> CoVan.traLoi (co-van.js) -> đọc to (speechSynthesis) -> nghe tiếp.
// Cần Chrome hoặc Edge (Firefox chưa nghe được giọng nói) và địa chỉ https hoặc localhost.
// Dùng các biến chung của trang tại thời điểm chạy: FLOORS, BAI_HOC, NHAN_VAT, NPC_AV, player, myName,
// goFloor, openLift, openLesson, world, npcPos, canvas.
(function () {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const TTS = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  const $ = (id) => document.getElementById(id);
  const talk = $("talk"), tname = $("tname"), ttext = $("ttext"), ttag = $("ttag"), theard = $("theard"), tchips = $("tchips"),
    tmic = $("tmic"), tmict = $("tmict"), tin = $("tin"), tstat = $("tstat"), ttsOn = $("ttsOn");
  const TT = (window.TT = { state: "idle", near: false });
  // trạng thái: idle (rảnh) | listening (đang nghe) | thinking (đang nghĩ) | speaking (đang nói)
  let rec = null, rid = 0, luot = 0, hands = false, noSpeech = 0, offer = null, npc = null, bub = null, voices = [], sayRun = 0, sayTimer = 0;

  try { ttsOn.checked = localStorage.getItem("toanha_doc") !== "0"; } catch (e) {}
  ttsOn.addEventListener("change", () => { try { localStorage.setItem("toanha_doc", ttsOn.checked ? "1" : "0"); } catch (e) {} if (!ttsOn.checked) stopSpeech(); });

  // ---------- giọng đọc ----------
  function napGiong() { if (TTS) voices = speechSynthesis.getVoices().filter((v) => /^vi/i.test(v.lang)); }
  if (TTS) {
    napGiong();
    if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", napGiong); else speechSynthesis.onvoiceschanged = napGiong;
  }
  function gioiTinh() { try { return NHAN_VAT[NPC_AV[FLOORS[player.floor].type] || 1].gt; } catch (e) { return "f"; } }
  function chonGiong() {
    if (!voices.length) return null;
    const nu = (n) => /female|hoaimy|nữ|linh/i.test(n);
    const nam = (n) => !nu(n) && /male|namminh|\bnam\b/i.test(n);
    const f = gioiTinh() === "f";
    return voices.find((v) => (f ? nu(v.name) : nam(v.name))) || voices[0];
  }
  // cắt câu để đọc từng đoạn ngắn (Chrome hay ngắt giữa chừng khi đoạn đọc quá dài)
  function chia(text) {
    const cau = (text.match(/[^.!?…]+[.!?…]*\s*/g) || [text]).map((s) => s.trim()).filter(Boolean);
    const nho = [];
    cau.forEach((s) => {
      if (s.length <= 160) { nho.push(s); return; }
      let buf = "";
      (s.match(/[^,;:]+[,;:]?\s*/g) || [s]).forEach((p) => { if ((buf + p).length > 140 && buf) { nho.push(buf.trim()); buf = p; } else buf += p; });
      if (buf.trim()) nho.push(buf.trim());
    });
    const out = []; let buf = "";
    nho.forEach((s) => { buf = buf ? buf + " " + s : s; if (buf.length >= 30) { out.push(buf); buf = ""; } });
    if (buf) { if (out.length) out[out.length - 1] += " " + buf; else out.push(buf); }
    return out;
  }

  // ---------- bong bóng chữ trên đầu cố vấn ----------
  function ve(text) {
    if (!bub) return;
    const g = bub.cv.getContext("2d"), W = bub.cv.width, H = bub.cv.height;
    g.clearRect(0, 0, W, H);
    if (!text) { bub.sp.visible = false; return; }
    g.font = "36px 'Times New Roman',Times,serif";
    const lines = []; let cur = "";
    text.split(/\s+/).forEach((w) => { const t = cur ? cur + " " + w : w; if (g.measureText(t).width > W - 70 && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur);
    const L = lines.slice(0, 3);
    if (lines.length > 3) { let s = L[2]; while (s.length > 3 && g.measureText(s + "…").width > W - 70) s = s.replace(/\s*\S+$/, ""); L[2] = s.replace(/[\s.,;:!?]+$/, "") + "…"; }
    const h = 34 + L.length * 46, y0 = H - 30 - h, r = 22, x0 = 10, w = W - 20;
    g.fillStyle = "#fbf3dc"; g.strokeStyle = "#b8862b"; g.lineWidth = 5;
    g.beginPath(); g.moveTo(x0 + r, y0); g.arcTo(x0 + w, y0, x0 + w, y0 + h, r); g.arcTo(x0 + w, y0 + h, x0, y0 + h, r); g.arcTo(x0, y0 + h, x0, y0, r); g.arcTo(x0, y0, x0 + w, y0, r); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(W / 2 - 18, y0 + h - 1); g.lineTo(W / 2, y0 + h + 26); g.lineTo(W / 2 + 18, y0 + h - 1); g.closePath(); g.fill();
    g.fillStyle = "#2b2418"; g.textAlign = "center"; g.textBaseline = "middle";
    L.forEach((s, i) => g.fillText(s, W / 2, y0 + 17 + 23 + i * 46));
    bub.tex.needsUpdate = true; bub.sp.visible = true;
  }

  // ---------- trạng thái ----------
  const NHAN = { idle: "Nói chuyện", listening: "Đang nghe... (bấm để dừng)", thinking: "Đang nghĩ...", speaking: "Bấm để ngắt lời" };
  function setState(s, note) {
    TT.state = s;
    tmict.textContent = NHAN[s];
    tmic.classList.toggle("on", s === "listening");
    tmic.disabled = s === "thinking";
    if (note !== undefined) tstat.textContent = note;
  }
  function trangThaiDau() {
    if (!SR) return "Trình duyệt này chưa nghe được giọng nói (hãy dùng Chrome hoặc Edge). Bạn vẫn gõ câu hỏi ở ô bên cạnh được.";
    let s = "Bấm Nói chuyện (hoặc phím E) rồi nói với cố vấn.";
    if (TTS && !voices.length) s += " Máy bạn chưa có giọng đọc tiếng Việt nên cố vấn chỉ hiện chữ.";
    return s;
  }
  function chips(ds) {
    tchips.textContent = "";
    (ds || []).slice(0, 4).forEach((s) => { const b = document.createElement("button"); b.textContent = s; b.onclick = () => hoi(s, "chip"); tchips.appendChild(b); });
  }

  // ---------- nói ----------
  function stopSpeech() {
    sayRun++; clearTimeout(sayTimer);
    if (TTS) { try { speechSynthesis.cancel(); } catch (e) {} }
    ve(null);
  }
  function noi(text, xong) {
    const song = ++sayRun;
    clearTimeout(sayTimer);
    const chot = () => { if (song !== sayRun) return; clearTimeout(sayTimer); ve(null); if (xong) xong(); };
    const parts = chia(text);
    if (!(TTS && ttsOn.checked && voices.length)) {
      // không đọc to: giữ chữ trên màn hình đủ lâu để đọc
      ve(parts[0] || text);
      sayTimer = setTimeout(chot, Math.min(9000, 1500 + text.length * 40));
      return;
    }
    try { speechSynthesis.cancel(); } catch (e) {}
    const gv = chonGiong(), nu = gioiTinh() === "f";
    let i = 0;
    const tiep = () => {
      if (song !== sayRun) return;
      if (i >= parts.length) { chot(); return; }
      const p = parts[i++]; ve(p);
      const u = new SpeechSynthesisUtterance(p);
      u.lang = "vi-VN"; if (gv) u.voice = gv; u.pitch = nu ? 1.05 : 0.9; u.rate = 1;
      u.onend = tiep; u.onerror = tiep;
      try { speechSynthesis.speak(u); } catch (e) { tiep(); }
    };
    // dự phòng: nếu trình duyệt không báo "đọc xong" thì tự đi tiếp
    sayTimer = setTimeout(() => { if (song === sayRun) { try { speechSynthesis.cancel(); } catch (e) {} chot(); } }, 6000 + text.length * 120);
    tiep();
  }

  function lam(a) {
    if (a.loai === "len_tang") goFloor(a.tang - 1);
    else if (a.loai === "mo_bai") openLesson();
    else if (a.loai === "mo_thang_may") openLift();
  }

  // ---------- cố vấn AI (máy chủ, src/co-van-ai.js) ----------
  // Lệnh (lên tầng, mở bài...), cảnh báo y tế và an toàn luôn do kịch bản xử lý tại chỗ: nhanh, miễn phí, chắc chắn.
  // Chỉ khi kịch bản không có câu trả lời tốt (LOAI_AI) mới hỏi AI. AI lỗi, hết hạn mức hay chưa bật khóa thì dùng kịch bản.
  const AI = { tat: location.protocol === "file:", den: 0 };   // tat: máy chủ chưa bật AI hoặc hết hạn mức ngày; den: tạm nghỉ tới thời điểm này
  const LOAI_AI = ["khong_hieu", "tang", "tra_bai", "tom_tat"];
  let hist = [];                                              // lịch sử cuộc trò chuyện này: ["u"|"c", chữ]
  async function hoiAI(tang, text) {
    if (AI.tat || Date.now() < AI.den) return null;
    const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 25000);
    try {
      const code = typeof net !== "undefined" && net.code ? net.code : "";
      const res = await fetch("/api/hoi?code=" + encodeURIComponent(code), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ tang: tang, text: text, ls: hist.slice(-6) }), signal: ctrl.signal });
      const j = await res.json();
      if (j && j.ok && j.noi) return j.noi;
      const loi = j && j.loi;
      if (loi === "chua_bat" || loi === "het_ngay" || loi === "khoa" || loi === "ma") AI.tat = true;
      else if (loi === "het_gio") AI.den = Date.now() + 10 * 60000;
      else AI.den = Date.now() + 30000;                       // lỗi tạm: nghỉ 30 giây rồi thử lại
    } catch (e) { AI.den = Date.now() + 30000; }
    finally { clearTimeout(to); }
    return null;
  }

  // ---------- hỏi và trả lời ----------
  function hoi(text, nguon) {
    text = String(text || "").trim().slice(0, 200);
    if (!text) return;
    if (rec) { rid++; try { rec.abort(); } catch (e) {} rec = null; }
    stopSpeech();
    const my = ++luot, tang0 = player.floor;
    theard.textContent = "Bạn: " + text;
    setState("thinking", ""); ve("…");
    const ctx = { tang: tang0 + 1, floors: FLOORS, baiHoc: typeof BAI_HOC !== "undefined" ? BAI_HOC : {}, ten: myName, text: text, dangCho: offer, nguon: nguon, ai: !AI.tat };
    Promise.resolve().then(async () => {
      const local = await CoVan.traLoi(ctx);
      if (LOAI_AI.indexOf(local.kieu) >= 0) {
        const noi = await hoiAI(tang0 + 1, text);
        if (noi) return { kieu: "ai", noi: noi, goiY: local.goiY, ai: true };   // không giữ lời mời của kịch bản (moi)
      }
      return local;
    }).catch(() => ({ kieu: "loi", noi: "Xin lỗi, tôi gặp trục trặc nhỏ. Bạn hỏi lại giúp tôi nhé.", goiY: [] })).then((r) => {
      if (my !== luot || player.floor !== tang0) return;   // bạn đã hỏi câu khác hoặc rời đi
      offer = r.moi || null;
      hist.push(["u", text], ["c", r.noi]); if (hist.length > 8) hist = hist.slice(-8);
      ttext.textContent = r.noi; ttext.scrollTop = 0; chips(r.goiY);
      ttag.textContent = r.ai ? "Câu trả lời do trí tuệ nhân tạo soạn, có thể chưa chính xác. Không thay thế bác sĩ hay chuyên gia." : "";
      setState("speaking", "");
      noi(r.noi, () => {
        if (my !== luot) return;
        if (r.hanhDong) { hands = false; setState("idle", ""); lam(r.hanhDong); return; }
        if (r.kieu === "dung" || r.kieu === "tam_biet" || r.kieu === "khan_cap") { hands = false; setState("idle", ""); return; }
        if (hands && TT.near) nghe(); else setState("idle", "");
      });
    });
  }

  // ---------- nghe ----------
  function dung(note) {
    luot++; rid++; hands = false;
    if (rec) { try { rec.abort(); } catch (e) {} rec = null; }
    stopSpeech();
    setState("idle", note || "");
  }
  function xuLyLoi(loi) {
    if (loi === "aborted") return;
    if (loi === "not-allowed" || loi === "service-not-allowed") return dung("Trình duyệt đang chặn micro. Bấm biểu tượng ổ khóa cạnh địa chỉ trang, cho phép micro rồi bấm lại. Hoặc gõ câu hỏi ở ô bên cạnh.");
    if (loi === "audio-capture") return dung("Không tìm thấy micro trên máy này.");
    if (loi === "network") return dung("Dịch vụ nhận dạng giọng nói không kết nối được (cần có mạng). Bạn có thể gõ câu hỏi.");
    if (loi === "language-not-supported") return dung("Trình duyệt này chưa nghe được tiếng Việt. Hãy thử Chrome hoặc Edge.");
    noSpeech++;
    if (hands && noSpeech < 2 && TT.near) { nghe(); return; }
    dung("Tôi chưa nghe thấy gì. Bấm Nói chuyện để thử lại và nói gần micro hơn.");
  }
  function nghe() {
    if (!SR) { setState("idle", trangThaiDau()); return; }
    stopSpeech();
    const my = ++rid; let final = "", interim = "", loi = "";
    let r;
    try { r = new SR(); } catch (e) { setState("idle", "Không mở được micro."); return; }
    rec = r; r.lang = "vi-VN"; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
    r.onstart = () => { if (my === rid) { setState("listening", "Tôi đang nghe. Hãy nói một câu ngắn."); theard.textContent = ""; ve("Đang nghe bạn…"); } };
    r.onresult = (e) => {
      if (my !== rid) return;
      final = ""; interim = "";
      for (let i = 0; i < e.results.length; i++) { const x = e.results[i]; if (x.isFinal) final += x[0].transcript; else interim += x[0].transcript; }
      theard.textContent = "Bạn: " + (final || interim);
    };
    r.onerror = (e) => { if (my === rid) loi = e.error || "loi"; };
    r.onend = () => {
      if (my !== rid) return;
      rec = null;
      const t = (final || interim).trim();
      if (t) { noSpeech = 0; hoi(t, "giong"); } else xuLyLoi(loi);
    };
    setState("listening", "Đang bật micro... Nếu trình duyệt hỏi, hãy bấm Cho phép.");
    try { r.start(); } catch (e) { rec = null; setState("idle", "Không bật được micro, bạn thử lại nhé."); }
  }

  tmic.onclick = () => {
    if (TT.state === "listening") { dung(""); return; }
    if (TT.state === "speaking") { stopSpeech(); luot++; hands = true; noSpeech = 0; nghe(); return; }   // ngắt lời
    if (TT.state === "thinking") return;
    hands = true; noSpeech = 0; nghe();
  };
  tin.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { const t = tin.value.trim(); tin.value = ""; if (t) hoi(t, "go"); }
    else if (e.key === "Escape") tin.blur();
  });
  canvas.addEventListener("pointerdown", () => tin.blur());
  addEventListener("keydown", (e) => {
    if (!TT.near || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if ($("lesson").style.display === "flex" || $("lift").style.display === "flex") return;
    if (e.key === "e" || e.key === "E") { e.preventDefault(); tmic.click(); }
  });

  // ---------- móc vào trang ----------
  // canh.js gọi mỗi lần dựng tầng: có cố vấn mới, bong bóng mới
  TT.npc = function (g, mk) {
    dung(); bub = null; TT.near = false; document.body.classList.remove("noi"); offer = null; hist = [];
    npc = { g: g, mk: mk };
    const cv = document.createElement("canvas"); cv.width = 640; cv.height = 256;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, toneMapped: false }));
    sp.scale.set(8, 3.2, 1); sp.position.set(npcPos.x, 3.95 + 1.6, npcPos.z); sp.renderOrder = 10; sp.visible = false;
    world.add(sp); bub = { cv: cv, tex: tex, sp: sp };
  };
  // index.html gọi mỗi khung hình: người chơi có đang đứng gần cố vấn không
  TT.gan = function (near) {
    if (near === TT.near) return;
    TT.near = near;
    if (near) {
      const f = FLOORS[player.floor];
      tname.textContent = "Cố vấn tầng " + f.n + " · " + f.name;
      ttext.textContent = f.npc; ttag.textContent = ""; theard.textContent = ""; offer = null; hist = [];
      chips(CoVan.goiY({ tang: f.n, floors: FLOORS, baiHoc: typeof BAI_HOC !== "undefined" ? BAI_HOC : {} }));
      talk.style.display = "block"; document.body.classList.add("noi");
      setState("idle", trangThaiDau());
    } else {
      dung(""); talk.style.display = "none"; document.body.classList.remove("noi");
    }
  };
  // canh.js gọi trong vòng lặp hoạt họa của cố vấn: quay mặt về người chơi, cử chỉ khi nói, đèn báo
  TT.npcAnim = function (g, mk, t) {
    const u = g.userData, st = TT.state;
    if (TT.near) {
      const want = Math.atan2(player.pos.x - g.position.x, player.pos.z - g.position.z);
      let d = want - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); g.rotation.y += d * 0.12;
    }
    if (typeof setBieuCam === "function") setBieuCam(g, st === "speaking" ? "speaking" : st === "listening" ? "listening" : st === "thinking" ? "thinking" : "content");
    if (u && u.armR) {
      if (st === "speaking") {
        u.armR.rotation.x = -0.85 + Math.sin(t * 5.5) * 0.28; u.armL.rotation.x = -0.25 + Math.sin(t * 4.1 + 1) * 0.12;
        u.body.position.y = Math.abs(Math.sin(t * 5.5)) * 0.025;
      } else if (st === "listening") {
        u.body.position.y = Math.sin(t * 3) * 0.02 + 0.01;
      }
    }
    if (u && u.vrm && typeof animVrm === "function") animVrm(g);
    if (mk && mk.material) {
      mk.material.emissive.setHex(st === "listening" ? 0x35d07f : st === "thinking" ? 0x6ab0ff : 0xffc233);
      mk.scale.setScalar(st === "idle" ? 1 : 1.2 + 0.25 * Math.sin(t * 8));
    }
  };
  TT.hoi = hoi;
  TT.dung = dung;
  TT.ai = AI;   // để kiểm tra: bật/tắt cố vấn AI
})();
