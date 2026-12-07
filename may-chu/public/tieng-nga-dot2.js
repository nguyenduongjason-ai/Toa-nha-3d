"use strict";
// Đợt 2 của lớp Tiếng Nga: Thẻ từ vựng (lặp lại ngắt quãng), Bảng biến cách bấm thử, Góc nghe FSI.
// Dùng các hàm của tieng-nga.html qua window.TNGA_API (m, esc, dung, gan, noi, trangChinh, $).
// Dữ liệu: tieng-nga/the-tu.json, tieng-nga/bien-cach.json (OpenRussian, CC BY-SA 4.0), tieng-nga/fsi/*.
// Dựng dữ liệu bằng tools/xay-tieng-nga-dot2.py.
(function () {
  const A = () => window.TNGA_API;
  const BD = (t) => t.replace(/́/g, "").toLowerCase();

  // ====================== THẺ TỪ VỰNG ======================
  const KEYT = "tnga_the", NGAY = 86400000, KHOANG = [0, 1, 3, 7, 14, 30];   // số ngày chờ theo hộp 0..5
  let theTD = {}, THE = null;
  try { theTD = JSON.parse(localStorage.getItem(KEYT) || "{}"); } catch (e) { /* không lưu được: vẫn học */ }
  const luuThe = () => { try { localStorage.setItem(KEYT, JSON.stringify(theTD)); } catch (e) { /* bỏ qua */ } };
  const taiThe = () => (THE ? Promise.resolve(THE) : fetch("tieng-nga/the-tu.json").then((r) => r.json()).then((j) => (THE = j.the)));

  function the(loc) {
    const { m, esc, dung, gan, $, trangChinh } = A();
    dung(); loc = loc || { cap: "all", de: "all" };
    taiThe().then((all) => {
      const de = [...new Set(all.map((c) => c.d))];
      const pool = all.filter((c) => (loc.cap === "all" || c.c === loc.cap) && (loc.de === "all" || c.d === loc.de));
      const bay = Date.now();
      const han = pool.filter((c) => theTD[BD(c.tu)] && theTD[BD(c.tu)].due <= bay);
      const moi = pool.filter((c) => !theTD[BD(c.tu)]).slice(0, 10);
      const hang = han.concat(moi);
      const daHoc = pool.filter((c) => theTD[BD(c.tu)]).length;
      let h = '<div class="hang"><button class="nut" id="veDs">☰ Danh sách bài</button></div><h1>🃏 Thẻ từ vựng</h1>' +
        '<div class="co"><div class="mat">👩‍🏫</div><div><p><b>Học mỗi ngày một ít.</b> Nhìn từ tiếng Nga, nhớ nghĩa rồi bấm "Hiện nghĩa". Nhớ rồi thì thẻ sẽ hiện lại sau 1, 3, 7, 14 ngày; chưa nhớ thì hiện lại ngay. Mỗi lần học tối đa 10 từ mới.</p></div></div>' +
        '<div class="hang"><label>Cấp <select id="lCap"><option value="all">Tất cả</option><option value="A1">A1</option><option value="A2">A2</option><option value="B1">B1</option><option value="B2">B2</option><option value="PD">Phiên dịch</option></select></label> ' +
        '<label>Chủ đề <select id="lDe"><option value="all">Tất cả</option>' + de.map((d) => '<option value="' + esc(d) + '">' + esc(d) + "</option>").join("") + "</select></label></div>" +
        '<p class="nho" id="thongKe">Đã học ' + daHoc + "/" + pool.length + " thẻ · đến hạn ôn " + han.length + " · từ mới hôm nay " + moi.length + '</p><div id="theKhung"></div>';
      m.innerHTML = h; $("veDs").onclick = trangChinh;
      $("lCap").value = loc.cap; $("lDe").value = loc.de;
      $("lCap").onchange = () => the({ cap: $("lCap").value, de: loc.de });
      $("lDe").onchange = () => the({ cap: loc.cap, de: $("lDe").value });
      let i = 0, nho = 0;
      const khung = $("theKhung");
      function ve() {
        const c = hang[i];
        if (!c) {
          khung.innerHTML = '<div class="co"><div class="mat">🌟</div><div><p><b>' + (hang.length ? "Xong lượt ôn hôm nay!" : "Chưa có thẻ nào đến hạn.") + "</b> " +
            (hang.length ? "Bạn nhớ " + nho + "/" + hang.length + " thẻ. Mai quay lại để ôn những thẻ đến hạn." : "Chọn chủ đề khác hoặc quay lại vào ngày mai.") + "</p></div></div>";
          return;
        }
        khung.innerHTML = '<div class="theT"><div class="nho">' + esc(c.c) + " · " + esc(c.d) + " · thẻ " + (i + 1) + "/" + hang.length + '</div>' +
          '<div class="tuTo"><button class="en" data-c="' + esc(c.tu) + '">' + esc(c.tu) + "</button></div>" +
          '<div id="mat" style="display:none"><div class="ngTo">' + esc(c.n) + "</div>" + (c.vd ? '<div class="vd"><button class="en" data-c="' + esc(c.vd) + '">' + esc(c.vd) + "</button></div>" : "") + "</div></div>" +
          '<div class="hang" id="nutThe"><button class="nut chinh" id="hien">Hiện nghĩa</button></div>';
        gan(khung);
        $("hien").onclick = () => {
          $("mat").style.display = "block";
          $("nutThe").innerHTML = '<button class="nut" id="chua">😕 Chưa nhớ</button><button class="nut chinh" id="nhoRoi">✅ Nhớ rồi</button>';
          $("chua").onclick = () => tra(false); $("nhoRoi").onclick = () => tra(true);
        };
      }
      function tra(ok) {
        const c = hang[i], k = BD(c.tu), cu = theTD[k] || { box: 0 };
        cu.box = ok ? Math.min(5, cu.box + 1) : 0;
        cu.due = Date.now() + KHOANG[cu.box] * NGAY;
        theTD[k] = cu; luuThe();
        if (ok) nho++; else hang.push(c);   // chưa nhớ: gặp lại cuối lượt
        i++; ve();
      }
      ve();
    }).catch(() => { A().m.innerHTML = '<p class="nhap">Không tải được thẻ từ vựng. Kiểm tra mạng rồi thử lại.</p>'; });
    window.scrollTo(0, 0);
  }

  // ====================== BẢNG BIẾN CÁCH ======================
  let BC = null;
  const taiBC = () => (BC ? Promise.resolve(BC) : fetch("tieng-nga/bien-cach.json").then((r) => r.json()).then((j) => (BC = j)));
  const GIONG = { m: "giống đực", f: "giống cái", n: "giống trung" };
  const CAU_HOI = ["ai? cái gì? (chủ ngữ)", "của ai? (không có…)", "cho ai? (đưa cho…)", "ai? cái gì? (bị tác động)", "bằng gì? với ai?", "ở đâu? về ai, về gì?"];

  // tô đậm phần đuôi khác với chủ cách (so không tính dấu trọng âm)
  function toDam(nom, f) {
    const esc = A().esc, a = BD(nom), cs = [...f];
    let p = 0; while (p < a.length && p < BD(f).length && a[p] === BD(f)[p]) p++;
    let dem = 0, kq = "", mo = false;
    cs.forEach((c) => {
      if (c === "́") { kq += esc(c); return; }
      if (dem === p && !mo && p < BD(f).length) { kq += '<b class="doi">'; mo = true; }
      kq += esc(c); dem++;
    });
    return kq + (mo ? "</b>" : "");
  }

  function bienCach(tu) {
    const { m, esc, dung, gan, $, trangChinh } = A();
    dung();
    taiBC().then((D) => {
      let w = D.tu.find((x) => BD(x.tu) === BD(tu || "дом")) || D.tu[0];
      let h = '<div class="hang"><button class="nut" id="veDs">☰ Danh sách bài</button><button class="nut" id="thuTai">🎯 Thử tài (10 câu)</button></div><h1>📐 Bảng biến cách</h1>' +
        '<div class="co"><div class="mat">👩‍🏫</div><div><p><b>Gõ một danh từ, cô cho xem đủ 6 cách.</b> Phần <b class="doi">tô màu</b> là đuôi đã đổi so với dạng gốc. Bấm vào từ để nghe. Nhớ: ở đâu thì cách 6, muốn gì thì cách 4.</p></div></div>' +
        '<div class="hang"><input id="tim" type="search" placeholder="Gõ từ tiếng Nga (vd: дом) hoặc nghĩa tiếng Anh (vd: house)" style="flex:1;min-width:200px;font:inherit;padding:8px;border:1px solid var(--vien);border-radius:8px"></div>' +
        '<div id="dsTu" class="hang"></div><div id="bang"></div>' +
        '<p class="nguon">Dạng biến cách: ' + esc(D.nguon) + ". Nghĩa gợi ý bằng tiếng Anh.</p>";
      m.innerHTML = h; $("veDs").onclick = trangChinh; $("thuTai").onclick = () => thuTai(D);
      function bang() {
        const sg = w.sg.length === 6, pl = w.pl.length === 6;
        let t = '<h2><button class="en" data-c="' + esc(w.tu) + '">' + esc(w.tu) + "</button> <small>" + esc(GIONG[w.g] || "") + (w.dong ? ", chỉ người/động vật" : "") + " · " + esc(w.en) + "</small></h2>" +
          '<div style="overflow-x:auto"><table class="bc"><tr><th>Cách</th><th>Trả lời câu hỏi</th><th>Số ít</th><th>Số nhiều</th></tr>';
        D.cach.forEach((c, i) => {
          t += "<tr><td><b>" + (i + 1) + "</b> " + esc(c.split(" (")[0]) + "</td><td>" + esc(CAU_HOI[i]) + "</td>" +
            "<td>" + (sg ? '<button class="en" data-c="' + esc(w.sg[i]) + '">' + toDam(w.sg[0], w.sg[i]) + "</button>" : "–") + "</td>" +
            "<td>" + (pl ? '<button class="en" data-c="' + esc(w.pl[i]) + '">' + toDam(w.pl[0] || w.sg[0], w.pl[i]) + "</button>" : "–") + "</td></tr>";
        });
        t += "</table></div>";
        if (w.dong) t += '<p class="nho">Từ chỉ người hoặc động vật: ở đối cách, giống đực số ít và mọi giống số nhiều dùng dạng giống sở hữu cách.</p>';
        $("bang").innerHTML = t; gan($("bang"));
      }
      function ds(q) {
        q = (q || "").trim().toLowerCase();
        const kq = (q ? D.tu.filter((x) => BD(x.tu).includes(q) || x.en.toLowerCase().includes(q)) : D.tu.slice(0, 24)).slice(0, 30);
        $("dsTu").innerHTML = kq.length ? kq.map((x) => '<button class="nut tu" data-t="' + esc(x.tu) + '">' + esc(x.tu) + "</button>").join("") : '<span class="nho">Chưa có từ này trong bảng.</span>';
        $("dsTu").querySelectorAll(".tu").forEach((b) => { b.onclick = () => { w = D.tu.find((x) => x.tu === b.dataset.t); bang(); }; });
      }
      $("tim").oninput = () => ds($("tim").value);
      ds(""); bang();
    }).catch(() => { A().m.innerHTML = '<p class="nhap">Không tải được bảng biến cách. Kiểm tra mạng rồi thử lại.</p>'; });
    window.scrollTo(0, 0);
  }

  function thuTai(D) {
    const { m, esc, dung, $ } = A();
    dung();
    const nguon = D.tu.filter((x) => x.sg.length === 6 && new Set(x.sg).size >= 4);
    const mang = (a) => a.map((v) => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
    const cauHoi = mang(nguon).slice(0, 10).map((w) => {
      const i = 1 + Math.floor(Math.random() * 5), dung_ = w.sg[i];   // bỏ chủ cách cho đỡ dễ
      const khac = mang([...new Set(w.sg.filter((f) => f !== dung_))]).slice(0, 3);
      return { w, i, dung: dung_, chon: mang([dung_, ...khac]) };
    });
    let q = 0, diem = 0;
    function ve() {
      if (q >= cauHoi.length) {
        m.innerHTML = '<div class="co"><div class="mat">🌟</div><div><p><b>Kết quả: ' + diem + "/" + cauHoi.length + ".</b> " + (diem >= 8 ? "Rất tốt!" : "Quay lại bảng, xem kỹ phần đuôi tô màu rồi thử lại.") + "</p></div></div>" +
          '<div class="hang"><button class="nut chinh" id="lai">🎯 Thử lại</button><button class="nut" id="ve">📐 Về bảng biến cách</button></div>';
        $("lai").onclick = () => thuTai(D); $("ve").onclick = () => bienCach(); return;
      }
      const c = cauHoi[q];
      m.innerHTML = '<div class="hang"><span class="nho">Câu ' + (q + 1) + "/" + cauHoi.length + " · đúng " + diem + '</span></div><h1>Dạng nào đúng?</h1>' +
        '<div class="doan">Danh từ <b>' + esc(c.w.tu) + "</b> (" + esc(c.w.en) + "), " + esc(GIONG[c.w.g] || "") + ". Số ít, <b>cách " + (c.i + 1) + "</b>: " + esc(D.cach[c.i].split(" (")[0]) + " (" + esc(CAU_HOI[c.i]) + ")</div>" +
        '<div class="hang" id="lc">' + c.chon.map((f) => '<button class="nut" data-f="' + esc(f) + '">' + esc(f) + "</button>").join("") + '</div><p class="nho" id="ph"></p>';
      m.querySelectorAll("#lc .nut").forEach((b) => {
        b.onclick = () => {
          const ok = b.dataset.f === c.dung; if (ok) diem++;
          m.querySelectorAll("#lc .nut").forEach((x) => { x.disabled = true; if (x.dataset.f === c.dung) x.classList.add("chinh"); });
          $("ph").innerHTML = (ok ? "✅ Đúng rồi!" : "❌ Chưa đúng. Đáp án: <b>" + esc(c.dung) + "</b>") + ' <button class="nut chinh" id="tiep">Câu tiếp ›</button>';
          $("tiep").onclick = () => { q++; ve(); };
        };
      });
    }
    ve(); window.scrollTo(0, 0);
  }

  // ====================== GÓC NGHE FSI ======================
  const BANG = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ ten: "Băng " + n, f: "tape-" + n + ".mp3" })).concat([{ ten: "Băng bổ sung", f: "supplement.mp3" }]);
  const SACH = [["Bài 1–5", "lessons-1-5.pdf"], ["Bài 6–8", "lessons-6-8.pdf"], ["Bài 9–11", "lessons-9-11.pdf"]];
  function gocNghe() {
    const { m, esc, dung, $, trangChinh } = A();
    dung();
    m.innerHTML = '<div class="hang"><button class="nut" id="veDs">☰ Danh sách bài</button></div><h1>🎧 Góc nghe: khoá FSI Russian FAST</h1>' +
      '<div class="co"><div class="mat">🎧</div><div><p><b>Nghe người bản xứ, rất nhiều.</b> Đây là khoá học nhanh của Viện Dịch vụ Ngoại giao Hoa Kỳ (FSI), tài liệu của chính phủ Mỹ nên được dùng tự do. Phần giải thích bằng tiếng Anh và nhịp học khá nhanh, nên học sau khi xong Khoá 1. Mở sách PDF cùng lúc để theo dõi; băng nào ứng với bài nào xem ở đầu mỗi bài trong sách.</p></div></div>' +
      "<h2>Sách (PDF, bản scan)</h2><div class='hang'>" + SACH.map((s) => '<a class="nut" target="_blank" rel="noopener" href="tieng-nga/fsi/' + s[1] + '">📖 ' + esc(s[0]) + "</a>").join("") + "</div>" +
      "<h2>Băng nghe</h2><div class='tv'>" + BANG.map((b) => '<div class="tvd"><b>' + esc(b.ten) + '</b><audio controls preload="none" src="tieng-nga/fsi/' + b.f + '"></audio></div>').join("") + "</div>" +
      '<p class="nguon">Nguồn: FSI Russian FAST, Foreign Service Institute, U.S. Department of State; bản lưu tại fsi-language-courses.org. Xem sổ giấy phép: tu-lieu/nguon-mo/TIENG-NGA-NGUON.md.</p>';
    $("veDs").onclick = trangChinh; window.scrollTo(0, 0);
  }

  // ====================== GÓC NGHE NGƯỜI THẬT (bài nói công khai, luyện nghe và phiên dịch) ======================
  // Dữ liệu: tieng-nga/nghe/bai-nghe.json (tools/tai-bai-noi-kremlin.py). Nguồn kremlin.ru, giấy phép CC BY 4.0: phải hiện ghi công dưới bài.
  let NGHE = null;
  const taiNghe = () => (NGHE ? Promise.resolve(NGHE) : fetch("tieng-nga/nghe/bai-nghe.json").then((r) => r.json()).then((j) => (NGHE = j)));
  function ngheThat(loc) {
    const { m, esc, dung, $, trangChinh } = A();
    dung(); loc = loc || { de: "all", cap: "all" };
    taiNghe().then((D) => {
      const de = Array.from(new Set(D.bai.map((b) => b.chu_de)));
      const ds = D.bai.filter((b) => (loc.de === "all" || b.chu_de === loc.de) && (loc.cap === "all" || b.cap === loc.cap));
      m.innerHTML = '<div class="hang"><button class="nut" id="veDs">☰ Danh sách bài</button></div><h1>🎙 Góc nghe người thật: bài nói công khai</h1>' +
        '<div class="co"><div class="mat">🎙</div><div><p><b>Nghe người Nga nói thật, không phải giọng máy.</b> Mỗi bài có bản ghi âm và văn bản đi kèm. Cách học đúng của người phiên dịch: nghe trước, chưa xem chữ; ghi từ khoá và số liệu; tóm tắt miệng; rồi mới mở văn bản đối chiếu. Bài ngắn (2–4 phút) hợp luyện dịch tuần tự; bài dài hợp luyện nghe và ghi chú.</p></div></div>' +
        '<div class="hang"><label>Chủ đề <select id="nDe"><option value="all">Tất cả</option>' + de.map((x) => '<option value="' + esc(x) + '">' + esc(x) + "</option>").join("") +
        '</select></label> <label>Cấp <select id="nCap"><option value="all">Tất cả</option><option value="B1">B1</option><option value="B2">B2</option></select></label> <span class="nho">' + ds.length + " bài</span></div>" +
        '<div class="tv">' + ds.map((b) => '<div class="tvd"><b>' + esc(b.tieu_de) + '</b><div class="nho">' + esc(b.chu_de) + " · " + esc(b.cap) + " · " + b.phut + " phút · " + esc(b.ngay) + '</div><button class="nut" data-id="' + esc(b.id) + '">▶ Mở bài</button></div>').join("") + "</div>" +
        '<p class="nguon">' + esc(D.nguon) + " Giấy phép: " + esc(D.giay_phep) + ' (<a target="_blank" rel="noopener" href="http://creativecommons.org/licenses/by/4.0/deed.vi">chi tiết</a>).</p>';
      $("nDe").value = loc.de; $("nCap").value = loc.cap;
      $("nDe").onchange = () => ngheThat({ de: $("nDe").value, cap: loc.cap });
      $("nCap").onchange = () => ngheThat({ de: loc.de, cap: $("nCap").value });
      $("veDs").onclick = trangChinh;
      m.querySelectorAll("button[data-id]").forEach((bt) => { bt.onclick = () => moNghe(bt.dataset.id, loc); });
      window.scrollTo(0, 0);
    }).catch(() => { m.innerHTML = '<div class="hang"><button class="nut" id="veDs">☰ Danh sách bài</button></div><p class="nhap">Chưa tải được danh sách bài nghe.</p>'; $("veDs").onclick = trangChinh; });
  }

  function moNghe(id, loc) {
    const { m, esc, dung, $ } = A();
    dung();
    const b = NGHE.bai.find((x) => x.id === id); if (!b) return;
    m.innerHTML = '<div class="hang"><button class="nut" id="veNghe">‹ Các bài nghe</button></div><h1>' + esc(b.tieu_de) + '</h1><div class="nho">' + esc(b.chu_de) + " · " + esc(b.cap) + " · " + b.phut + " phút · " + esc(b.ngay) + (b.noi ? " · " + esc(b.noi) : "") + "</div>" +
      '<div class="tvd"><audio id="au" controls preload="none" src="' + esc(b.mp3) + '" style="width:100%"></audio>' +
      '<div class="hang"><span class="nho">Tốc độ:</span><button class="nut" data-v="0.75">0,75×</button><button class="nut chinh" data-v="1">1×</button><button class="nut" data-v="1.25">1,25×</button><button class="nut" id="lui">⏪ Lùi 10 giây</button></div></div>' +
      "<h2>Cách luyện (làm lần lượt)</h2><ol class='nho' style='font-size:16px;line-height:1.6'><li><b>Nghe lần 1, chưa xem chữ.</b> Ghi 5 từ khoá và mọi con số, ngày tháng, tên riêng.</li><li><b>Tóm tắt miệng</b> 3 câu bằng tiếng Việt, rồi 3 câu bằng tiếng Nga. Thu âm bằng điện thoại.</li><li><b>Nghe lần 2</b> chậm hơn (0,75×), bổ sung ý còn thiếu.</li><li><b>Mở văn bản</b>, đối chiếu, gạch từ lạ, tra rồi thêm vào bảng thuật ngữ của bạn.</li><li><b>Dịch tuần tự</b> từng đoạn (nghe một đoạn, dịch ngay, thu âm), chấm bằng phiếu ở tài liệu phiên dịch.</li></ol>" +
      '<div class="hang"><button class="nut chinh" id="hienVan">📄 Hiện văn bản</button></div><div id="van" style="display:none"></div>' +
      '<p class="nguon">Nguồn: <a target="_blank" rel="noopener" href="' + esc(b.nguon) + '">kremlin.ru</a> · CC BY 4.0 · ' + esc(NGHE.nguon) + "</p>";
    $("veNghe").onclick = () => ngheThat(loc);
    const au = $("au");
    m.querySelectorAll("button[data-v]").forEach((bt) => { bt.onclick = () => { au.playbackRate = parseFloat(bt.dataset.v); m.querySelectorAll("button[data-v]").forEach((x) => x.classList.toggle("chinh", x === bt)); }; });
    $("lui").onclick = () => { au.currentTime = Math.max(0, au.currentTime - 10); };
    $("hienVan").onclick = () => {
      const v = $("van");
      if (v.style.display === "none") { v.innerHTML = b.doan.map((d) => "<p lang='ru'>" + esc(d) + "</p>").join(""); v.style.display = "block"; $("hienVan").textContent = "🙈 Ẩn văn bản"; }
      else { v.style.display = "none"; $("hienVan").textContent = "📄 Hiện văn bản"; }
    };
    window.scrollTo(0, 0);
  }

  window.TNGA2 = { the: the, bienCach: bienCach, gocNghe: gocNghe, ngheThat: ngheThat, moNghe: moNghe, theTienDo: () => theTD };
})();
