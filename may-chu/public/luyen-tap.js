"use strict";
(function (w) {
  const rutGon = {
    "i'm": "i am", "let's": "let us", "can't": "cannot", "won't": "will not",
    "shan't": "shall not", "cannot": "can not"
  };
  // Số viết bằng chữ -> chữ số, để "fifty" và "50", "twenty-five thousand" và "25,000" coi như nhau.
  const SO = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
    eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
    twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
  const THU = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10,
    eleventh: 11, twelfth: 12, thirteenth: 13, fourteenth: 14, fifteenth: 15, sixteenth: 16, seventeenth: 17,
    eighteenth: 18, nineteenth: 19, twentieth: 20, thirtieth: 30 };
  const BOI = { hundred: 100, thousand: 1000, million: 1000000 };
  function doiSo(cau) {
    const ra = [], tu = cau.split(" ");
    for (let i = 0; i < tu.length; i++) {
      if (!(tu[i] in SO || tu[i] in THU || (tu[i] in BOI && /^\d+$/.test(ra[ra.length - 1] || "")))) { ra.push(tu[i]); continue; }
      let tong = 0, cur = 0, thu = false;
      if (tu[i] in BOI) cur = +ra.pop();   // "25 thousand"
      for (; i < tu.length; i++) {
        const t = tu[i];
        if (t in SO) cur += SO[t];
        else if (t in THU) { cur += THU[t]; thu = true; i++; break; }
        else if (t === "hundred") cur = (cur || 1) * 100;
        else if (t in BOI) { tong += (cur || 1) * BOI[t]; cur = 0; }
        else if (t === "and" && (tu[i + 1] in SO || tu[i + 1] in THU)) continue;
        else break;
      }
      i--;
      ra.push(tong + cur + (thu ? "th" : ""));
    }
    return ra.join(" ");
  }
  function gon(s) {
    s = String(s ?? "").normalize("NFC").toLowerCase().replace(/[’‘]/g, "'")
      .replace(/(\d),(?=\d{3}\b)/g, "$1")            // 25,000 -> 25000 (dấu phẩy nhóm số)
      .replace(/\bo'? ?clock\b/g, "oclock")
      .replace(/\b([ap])\.? ?m\b\.?/g, "$1m")       // a.m. / AM / a m -> am
      .replace(/\b(\d+)(st|nd|rd|th)\b/g, "$1th")
      .replace(/(\d)\.(\d)/g, "$1 cham $2");         // 25.000 là số thập phân, khác 25000
    return doiSo(s
      .replace(/\b[a-z]+(?:'[a-z]+)*\b/g, (tu) => {
        const dayDu = rutGon[tu] || tu.replace(/n't$/, " not").replace(/'re$/, " are")
          .replace(/'ve$/, " have").replace(/'ll$/, " will").replace(/'d$/, " would")
          .replace(/^(he|she|it|that|there|what|who|where|when|how)'s$/, "$1 is");
        return dayDu === "cannot" ? "can not" : dayDu;
      }).replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim());
  }
  const soTrong = (x) => (x.match(/\d+(?:th)?/g) || []).join(" ");
  const PHU_DINH = /\b(not|no|never)\b/;
  function khoangCach(a, b) {
    let hang = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const ke = [i];
      for (let j = 1; j <= b.length; j++) {
        ke[j] = Math.min(ke[j - 1] + 1, hang[j] + 1, hang[j - 1] + Number(a[i - 1] !== b[j - 1]));
      }
      hang = ke;
    }
    return hang[b.length];
  }
  function cham(q, traLoi) {
    const dapAn = q.dung;
    const a = gon(Array.isArray(traLoi) ? traLoi.join(" ") : traLoi), b = gon(dapAn);
    const dung = a === b || (q.dung_khac || []).some((d) => gon(d) === a);
    // Gõ nhầm nhẹ chỉ được tha khi số giống hệt (35,000 thay 25,000 là sai).
    const gan = !dung && q.loai === "nghe_go" && !!a && soTrong(a) === soTrong(b) &&
      khoangCach(a, b) <= Math.max(1, Math.floor(b.length / 10));
    return { dung: dung || gan, gan, dapAn };
  }
  function khopNoi(nghe, cau) {
    const dich = gon(cau).split(" ").filter(Boolean);
    if (!dich.length) return 0;
    const goc = dich.join(" ");
    return nghe.reduce((tot, ban) => {
      // Câu nói đổi nghĩa (mất "not", sai số) thì không tính.
      const g = gon(ban);
      if (PHU_DINH.test(g) !== PHU_DINH.test(goc) || soTrong(g) !== soTrong(goc)) return tot;
      // Dãy từ chung dài nhất, cho phép chèn hoặc bỏ từ.
      let hang = new Array(dich.length + 1).fill(0);
      for (const tu of gon(ban).split(" ")) {
        const ke = [0];
        dich.forEach((x, j) => { ke[j + 1] = x === tu ? hang[j] + 1 : Math.max(ke[j], hang[j + 1]); });
        hang = ke;
      }
      return Math.max(tot, hang[dich.length] / dich.length);
    }, 0);
  }
  function tao(cha, the, chu, lop) {
    const e = cha.ownerDocument.createElement(the);
    if (chu != null) e.textContent = chu;
    if (lop) e.className = lop;
    cha.append(e);
    return e;
  }
  function nut(cha, chu, bam, lop = "") {
    const e = tao(cha, "button", chu, "nut " + lop);
    e.type = "button";
    e.onclick = bam;
    return e;
  }
  function tron(ds) {
    for (let i = ds.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ds[i], ds[j]] = [ds[j], ds[i]];
    }
    return ds;
  }
  const huongDan = {
    chon_nghia: "Chọn nghĩa tiếng Việt", chon_tu: "Chọn từ tiếng Anh",
    dien_trong: "Chọn từ điền vào chỗ trống", ghep_cap: "Ghép từ với nghĩa",
    xep_cau: "Xếp chữ thành câu", nghe_chon: "Nghe rồi chọn câu",
    nghe_go: "Gõ lại câu bạn nghe được", noi_theo: "Đọc to câu tiếng Anh"
  };
  const dapAnCua = (q) => q.loai === "ghep_cap" ? q.cap.map((c) => c.join(" – ")).join("; ") : q.dung ?? q.cau;
  let phien = null;

  function mo({ goc, cauHoi, noi, tieuDe, xong, thoat, baoLoi, luuKetQua, maPhan = tieuDe, nhanXong = "Tiếp tục bài học" }) {
    phien?.dong();
    goc.replaceChildren();
    const man = tao(goc, "section", null, "lt");
    const tren = tao(man, "header", null, "lt-tren");
    const giua = tao(man, "div", null, "lt-giua");
    const duoi = tao(man, "footer", null, "lt-duoi");
    let hang, viTri, batDau, dung, boQua, sai, daLam, xuLy;
    let q, traLoi, daCham, kiemTra, tiep, mic, henMic, am;
    const baoDaGui = new Set();
    const doc = (cau, chamDoc) => {
      try { Promise.resolve(noi(cau, chamDoc)).catch(() => {}); } catch { /* vẫn làm bài */ }
    };
    function dungMic() {
      clearTimeout(henMic);
      if (!mic) return;
      const r = mic;
      mic = null;
      try { r.abort(); } catch { /* đã dừng */ }
      if (!daCham) giua.querySelectorAll(".lt-loa").forEach((b) => { b.disabled = false; });
    }
    const hienThi = { hienTai: () => q, dong };
    phien = hienThi;
    function dong() {
      dungMic();
      if (am) void am.close().catch(() => {});
      man.remove();
      if (phien === hienThi) phien = null;
    }
    function amBao(dat) {
      try {
        const Audio = w.AudioContext || w.webkitAudioContext;
        if (!Audio) return;
        am ??= new Audio();
        void am.resume().catch(() => {});
        const song = am.createOscillator(), nho = am.createGain(), luc = am.currentTime;
        song.frequency.value = dat ? 660 : 220;
        nho.gain.setValueAtTime(0.04, luc);
        nho.gain.exponentialRampToValueAtTime(0.001, luc + 0.15);
        song.connect(nho).connect(am.destination);
        song.start(luc);
        song.stop(luc + 0.15);
      } catch { /* vẫn làm bài */ }
    }
    function veTren() {
      tren.replaceChildren();
      nut(tren, "✕", () => {
        if (daLam && !w.confirm("Thoát phần luyện tập này?")) return;
        dong();
        thoat();
      }).setAttribute("aria-label", "Thoát luyện tập");
      const thanh = tao(tren, "progress", null, "lt-tien");
      thanh.max = cauHoi.length || 1;
      thanh.value = xuLy;
      thanh.setAttribute("aria-label", "Tiến độ luyện tập");
      tao(tren, "span", Math.min(viTri + 1, cauHoi.length) + "/" + cauHoi.length);
    }
    function nutBao() {
      if (!baoLoi) return;
      const daGui = baoDaGui.has(q.id);
      const b = nut(duoi, daGui ? "Đã báo, cảm ơn" : "⚑ Báo câu hỏi sai", () => {
        if (baoLoi(q.id) === false) { b.textContent = "Chưa lưu được, bấm thử lại"; return; }
        baoDaGui.add(q.id);
        b.textContent = "Đã báo, cảm ơn";
        b.disabled = true;
      }, "lt-phu");
      b.disabled = daGui;
    }
    function phanHoi(dat, gan = false, bo = false) {
      if (daCham || !q) return;
      daCham = true;
      daLam = true;
      dungMic();
      if (bo) boQua++;
      else if (dat) dung++;
      else if (viTri < cauHoi.length) hang.push(q);   // làm lại một lần ở cuối
      else sai.push(q);
      if (bo || dat || viTri >= cauHoi.length) xuLy++;
      veTren();
      giua.querySelectorAll("button, input").forEach((e) => { if (!e.classList.contains("lt-loa")) e.disabled = true; });
      duoi.replaceChildren();
      duoi.className = "lt-duoi" + (bo ? "" : dat ? " lt-dung" : " lt-sai");
      const loi = bo ? "Đã bỏ qua câu nói" : gan ? "Gần đúng, chú ý chính tả: " + dapAnCua(q) : dat ? "Đúng rồi!" : "Chưa đúng";
      tao(duoi, "strong", loi).setAttribute("role", "status");
      if (!dat && !bo) tao(duoi, "div", "Đáp án: " + dapAnCua(q), "lt-dap-an");
      tiep = nut(duoi, "Tiếp tục", () => {
        viTri++;
        veCau();
      }, "chinh lt-rong");
      nutBao();
      tiep.focus({ preventScroll: true });
      if (!bo) amBao(dat);
      if (dat && q.loai === "ghep_cap") doc(q.cap.map(([tu]) => tu).join(". "));
      else if (dat) doc(q.loai === "chon_nghia" ? q.hoi : q.loai === "dien_trong" ? q.cau.replace("___", q.dung) : dapAnCua(q));
    }
    function loa(cau, chamDoc = false, chu = "🔊 Nghe") {
      return nut(giua, chu, () => doc(cau, chamDoc), "lt-loa");
    }
    function chon() {
      const ds = tao(giua, "div", null, "lt-chon");
      const cacNut = q.chon.map((c) => nut(ds, c, () => {
        traLoi = c;
        cacNut.forEach((b) => b.setAttribute("aria-pressed", String(b.textContent === c)));
        kiemTra.disabled = false;
      }, "lt-lua"));
      cacNut.forEach((b) => b.setAttribute("aria-pressed", "false"));
    }
    function ghep() {
      tao(giua, "p", "Chọn một từ tiếng Anh rồi chọn nghĩa tiếng Việt.");
      const ds = tao(giua, "div", null, "lt-cap");
      const anh = tao(ds, "div"), viet = tao(ds, "div");
      let dangChon = -1, loi = 0, con = q.cap.length;
      const tu = q.cap.map(([a], i) => nut(anh, a, () => {
        dangChon = i;
        tu.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
      }));
      tu.forEach((b) => b.setAttribute("aria-pressed", "false"));
      tron(q.cap.map((_, i) => i)).forEach((i) => {
        const b = nut(viet, q.cap[i][1], () => {
          if (dangChon < 0) return;
          const a = tu[dangChon];
          a.setAttribute("aria-pressed", "false");
          if (dangChon === i) {
            a.disabled = b.disabled = true;
            a.classList.add("lt-da-ghep");
            b.classList.add("lt-da-ghep");
            if (--con === 0) phanHoi(loi <= 1);
          } else {
            loi++;
            for (const e of [a, b]) {
              e.classList.add("lt-nhay");
              setTimeout(() => e.classList.remove("lt-nhay"), 350);
            }
          }
          dangChon = -1;
        });
      });
    }
    function xep() {
      tao(giua, "p", q.nghia, "lt-de");
      const tren = tao(giua, "div", null, "lt-the lt-tra-loi");
      tren.setAttribute("aria-label", "Câu trả lời");
      const kho = tao(giua, "div", null, "lt-the lt-kho");
      const daChon = [];
      const the = q.chu.map((tu, i) => nut(kho, tu, () => {
        const at = daChon.indexOf(i);
        if (at < 0) daChon.push(i);
        else daChon.splice(at, 1);
        tren.replaceChildren(...daChon.map((j) => the[j]));
        kho.replaceChildren(...the.filter((_, j) => !daChon.includes(j)));
        the[i].focus();
        traLoi = daChon.map((j) => q.chu[j]);
        kiemTra.disabled = !traLoi.length;
      }));
    }
    function noiTheo() {
      tao(giua, "p", q.cau, "lt-de");
      loa(q.cau);
      const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
      const bam = nut(giua, "🎤 Bấm rồi đọc to", nhan, "chinh");
      const thongBao = tao(giua, "p");
      thongBao.setAttribute("role", "status");
      const bo = nut(giua, "Bỏ qua câu nói", () => phanHoi(false, false, true));
      bo.hidden = true;
      nut(giua, "Không nói được lúc này", () => phanHoi(false, false, true), "lt-phu");
      function khongNghe() {
        thongBao.textContent = "Máy này chưa nghe được giọng nói";
        bam.disabled = true;
        bo.hidden = false;
      }
      function nhan() {
        try {
          w.speechSynthesis?.cancel();
          const r = mic = new SR();
          r.lang = "en-US";
          r.maxAlternatives = 5;
          bam.disabled = true;
          giua.querySelectorAll(".lt-loa").forEach((b) => { b.disabled = true; });   // loa không lọt vào micro
          thongBao.textContent = "Đang nghe…";
          r.onresult = (e) => {
            if (mic !== r) return;
            const nghe = Array.from(e.results[0], (a) => a.transcript);
            phanHoi(khopNoi(nghe, q.cau) >= 0.7);
          };
          r.onerror = (e) => {
            if (mic !== r) return;
            dungMic();
            if (e.error === "no-speech") {
              bam.disabled = false;
              thongBao.textContent = "Chưa nghe thấy tiếng. Bạn có thể thử lại.";
            } else khongNghe();
          };
          r.onend = () => {
            if (mic !== r) return;
            dungMic();
            bam.disabled = false;
            thongBao.textContent = "Chưa nghe thấy tiếng. Bạn có thể thử lại.";
          };
          r.start();
          henMic = setTimeout(() => { try { r.stop(); } catch { /* đã dừng */ } }, 8000);
        } catch {
          dungMic();
          khongNghe();
        }
      }
      if (!SR) khongNghe();
    }
    function veCau() {
      w.speechSynthesis?.cancel();
      q = hang[viTri];
      daCham = false;
      traLoi = kiemTra = tiep = null;
      giua.replaceChildren();
      duoi.replaceChildren();
      duoi.className = "lt-duoi";
      giua.scrollTop = 0;
      veTren();
      if (!q) return ketThuc();
      tao(giua, "p", tieuDe, "nho");
      if (viTri >= cauHoi.length) tao(giua, "p", "Làm lại câu sai", "lt-lam-lai");
      const de = tao(giua, "h1", huongDan[q.loai]);
      de.tabIndex = -1;
      de.focus({ preventScroll: true });
      if (q.loai === "ghep_cap") ghep();
      else if (q.loai === "noi_theo") noiTheo();
      else {
        kiemTra = nut(duoi, "Kiểm tra", () => {
          const kq = cham(q, traLoi);
          phanHoi(kq.dung, kq.gan);
        }, "chinh lt-rong");
        kiemTra.disabled = true;
        if (q.loai === "xep_cau") xep();
        else if (q.loai === "nghe_go") {
          loa(q.doc);
          loa(q.doc, true, "🐢 Nghe chậm");
          const o = tao(giua, "input", null, "lt-go");
          o.setAttribute("aria-label", "Câu tiếng Anh bạn nghe được");
          o.autocomplete = "off";
          o.spellcheck = false;
          o.oninput = () => { traLoi = o.value; kiemTra.disabled = !o.value.trim(); };
        } else {
          if (q.loai === "nghe_chon") loa(q.doc);
          else tao(giua, "p", q.hoi ?? q.cau, "lt-de");
          if (q.loai === "chon_nghia") loa(q.hoi);
          if (q.goi_y) tao(giua, "p", "(nghĩa: " + q.goi_y + ")");
          chon();
          if (q.loai === "nghe_chon") doc(q.doc);
        }
      }
      nutBao();
    }
    function ketThuc() {
      const tong = cauHoi.length, phut = (Date.now() - batDau) / 60000;
      const ketQua = { tong, dung, boQua, sai: sai.map((c) => c.id), phut };
      luuKetQua?.(ketQua);
      const diem = tong ? Math.round(dung * 100 / tong) : 0;
      const de = tao(giua, "h1", "Xong phần!");
      de.tabIndex = -1;
      de.focus({ preventScroll: true });
      tao(giua, "p", dung + "/" + tong + " câu đúng · " + diem + "%", "lt-ket-qua");
      tao(giua, "p", phut.toLocaleString("vi-VN", { maximumFractionDigits: 1 }) + " phút" + (boQua ? " · Bỏ qua " + boQua + " câu" : ""));
      if (sai.length) {
        tao(giua, "h2", "Câu cần xem lại");
        const ds = tao(giua, "ul");
        sai.forEach((c) => {
          const hoi = c.hoi ?? c.nghia ?? (c.loai === "dien_trong" ? c.cau : null);
          tao(ds, "li", (hoi ? hoi + " — " : "") + dapAnCua(c));
        });
      }
      nut(duoi, nhanXong, () => {
        dong();
        xong(ketQua);
      }, "chinh lt-rong");
      nut(duoi, "Làm lại phần này", batDauLai, "lt-rong");
    }
    function batDauLai() {
      hang = cauHoi.slice();
      batDau = Date.now();
      viTri = dung = boQua = xuLy = 0;
      sai = [];
      daLam = false;
      w.SoGhi?.tuongTac?.(maPhan);
      veCau();
    }
    man.onkeydown = (e) => {
      if (e.key !== "Enter" || e.isComposing || e.repeat || !q) return;
      const b = daCham ? tiep : kiemTra;
      if (!b || b.disabled || e.target.closest(".lt-tren, .lt-giua button, .lt-phu")) return;
      e.preventDefault();
      b.click();
    };
    batDauLai();
  }
  w.LuyenTap = { mo, cham, khopNoi, hienTai: () => phien?.hienTai(), dong: () => phien?.dong() };
})(window);
