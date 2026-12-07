"use strict";
// Phòng tĩnh tâm (tầng 7) - BẢN XEM THỬ. Chặng 1 ở file này; chặng 2-7 ở noi-tam-hd.js (nạp trước file này).
// Luồng một chặng: các thẻ ý (người dẫn nói) -> 3 câu hỏi tình huống -> thắp đèn. Bỏ phần thu âm (user bỏ ngày 2026-11-11).
// Nội dung lấy từ noi-dung-nhap/tang-7/lo-trinh-noi-tam-7-chang.md: BẢN NHÁP AI soạn, chờ thầy Toàn duyệt.
// Tiến độ: tạm lưu trong trình duyệt (localStorage); chưa nối tài khoản. Mặc định mở hết 7 chặng; thêm ?khoa=1 để khóa theo thứ tự.
(function () {
  const $man = document.getElementById("man"), $loi = document.getElementById("loiNguoi"), $xem = document.getElementById("xem");
  const KEY = "nt_xong", moHet = !/[?&]khoa=1/.test(location.search); // mặc định mở hết 7 chặng (2026-11-20); thêm ?khoa=1 để khóa theo thứ tự
  let xong = {};
  try { xong = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { xong = {}; }
  const luu = () => { try { localStorage.setItem(KEY, JSON.stringify(xong)); } catch (e) { /* bị chặn: vẫn chạy */ } };
  const TEN = NoiTam3D.ten || ["Mở đèn", "Cội nguồn", "Bên trong vận hành", "Tam giác hiện thực", "Trí tuệ tầng bậc", "Ba tâm thái", "Nhân cách"];
  const mo = (i) => moHet || i === 0 || !!xong[i - 1];


  // ---- Các hoạt động tương tác: mỗi hàm nhận (vùng, xongViec); gọi xongViec() khi người học làm xong ----
  let hen = null;                                        // bộ đếm của hoạt động đang chạy (dọn khi đổi thẻ)
  const donDep = () => { if (hen) { clearInterval(hen); hen = null; } window.NoiTamGiai = null; NoiTam3D.chiaSang(1); };
  function lamThuyen(v, xongViec) {
    v.innerHTML = '<div class="song"><span class="thuyen">⛵</span><span class="dich">🏁</span></div><div class="hang"></div><div class="giai"></div>';
    const song = v.querySelector(".song"), thuyen = v.querySelector(".thuyen"), gi = v.querySelector(".giai"), h = v.querySelector(".hang");
    let pos = 12, thuan = false, ok = false;
    const cheo = tao("button", "nut", "🚣 Chèo!"), doi = tao("button", "nut xam", "🔁 Đổi dòng nước");
    h.appendChild(cheo); h.appendChild(doi);
    const ve = () => { thuyen.style.left = pos + "%"; song.className = "song " + (thuan ? "thuan" : "nguoc"); };
    cheo.onclick = () => { pos = Math.min(94, pos + 5); NoiTam3D.noi(true); setTimeout(() => NoiTam3D.noi(false), 300); };
    doi.onclick = () => { thuan = !thuan; gi.textContent = thuan ? "Dòng nước đã thuận chiều. Thử ngừng chèo xem sao." : "Dòng nước đang ngược chiều: chèo mệt mà ngừng là trôi về."; };
    gi.textContent = "Dòng nước đang ngược chiều. Bấm Chèo thật nhanh!";
    hen = setInterval(() => {
      pos = Math.max(2, Math.min(94, pos + (thuan ? 1.4 : -1.6))); ve();
      if (thuan && pos >= 92 && !ok) { ok = true; gi.textContent = "Thuyền tự trôi tới đích mà không cần chèo!"; clearInterval(hen); hen = null; xongViec(); }
    }, 100);
    ve();
  }
  function lamAnhSang(v, xongViec) {
    const DS = ["Mẹ nấu cơm cho mình", "Một người đã giúp mình lúc khó", "Mình còn khỏe mạnh", "Có người đang chờ mình về", "Hôm nay mình có việc để làm", "Một nụ cười ai đó dành cho mình"];
    v.innerHTML = '<div class="toi"><span class="ngon">🕯️</span><div class="mau"></div></div><div class="chip"></div><div class="giai"></div>';
    const mau = v.querySelector(".mau"), ch = v.querySelector(".chip"), gi = v.querySelector(".giai"); let n = 0, ok = false;
    const dat = () => { mau.style.opacity = Math.max(0, 0.85 - n * 0.2); NoiTam3D.chiaSang(Math.min(1, n / 4)); gi.textContent = "Đã thắp " + n + " ngọn biết ơn."; };
    DS.forEach((t) => { const b = tao("button", "", t); b.onclick = () => { const on = b.classList.toggle("bat"); n += on ? 1 : -1; dat(); NoiTam3D.vui();
      if (n >= 3 && !ok) { ok = true; xongViec(); } }; ch.appendChild(b); });
    dat();
  }
  function lamBayDen(v, xongViec) {
    const DS = [["Trí tuệ", "Hiểu đúng quy luật, biết nhìn mặt tốt."], ["Tâm thái", "Vui vẻ, bao dung, biết ơn."], ["Nhân cách", "Người khác thấy thoải mái khi ở gần mình."],
      ["Phẩm chất", "Những nét tốt bền bỉ nơi mình."], ["Năng lực", "Làm được việc, trưởng thành hơn người."], ["Thể chất", "Cơ thể khỏe để làm điều mình muốn."], ["Vật chất", "Đủ đầy để sống và giúp người."]];
    v.innerHTML = '<div class="bay"></div><div class="giai"></div>';
    const bay = v.querySelector(".bay"), gi = v.querySelector(".giai"); let da = 0;
    gi.textContent = "Chạm vào từng ngọn đèn (0/7).";
    DS.forEach((d) => { const b = tao("button", "den2", "🕯️"); b.appendChild(tao("span", "", d[0]));
      b.onclick = () => { if (!b.classList.contains("sang")) { b.classList.add("sang"); da++; } gi.textContent = d[0] + ": " + d[1] + " (" + da + "/7)"; NoiTam3D.vui(); if (da === 7) xongViec(); }; bay.appendChild(b); });
  }
  function lamNghiVan(v, xongViec) {
    v.innerHTML = '<div class="tinh">Người ấy lại làm bạn buồn. Câu hỏi cứ quay lại trong đầu: <b>"Tại sao người ấy làm khổ tôi?"</b></div><div class="dap"></div><div class="giai"></div>';
    const dap = v.querySelector(".dap"), gi = v.querySelector(".giai"); let khoa = false;
    [["Ai là người sai trong chuyện này?", "Câu này tìm người có lỗi, hướng đi vẫn là đổ lỗi. Thử câu khác.", 0], ["Làm sao để tôi và người ấy sống hòa thuận hơn?", "Đúng: câu hỏi này đổi hướng sang điều bạn muốn.", 1], ["Tại sao tôi xui như vậy?", "Câu này kéo thêm cảm giác bất lực. Thử câu khác.", 0]]
      .sort(() => Math.random() - 0.5).forEach((x) => { const b = tao("button", "", x[0]);
        b.onclick = () => { if (khoa) return; gi.textContent = x[1];
          if (x[2]) { khoa = true; b.classList.add("dung"); NoiTam3D.vui(); xongViec(); } else { b.classList.add("sai"); b.disabled = true; NoiTam3D.buon(); } };
        dap.appendChild(b); });
  }
  function lamBonVong(v, xongViec) {
    const VONG = ["Mình biết", "Biết mà đã quên", "Biết là mình chưa biết", "Chưa biết là mình chưa biết"];
    const TH = [["Bạn biết cách nấu cơm.", 0], ["Hồi nhỏ bạn thuộc một bài thơ, giờ nhớ không ra.", 1], ["Bạn biết có môn thiên văn nhưng chưa học.", 2], ["Có một kiến thức rất hữu ích cho bạn, nhưng bạn chưa nghe tới, và cũng không biết là mình chưa nghe.", 3]]
      .sort(() => Math.random() - 0.5);
    v.innerHTML = '<div class="tinh"></div><div class="vong"></div><div class="giai"></div>';
    const tinh = v.querySelector(".tinh"), vg = v.querySelector(".vong"), gi = v.querySelector(".giai"); let k = 0;
    const hien = () => { tinh.textContent = "(" + (k + 1) + "/4) " + TH[k][0]; };
    VONG.forEach((t, j) => { const b = tao("button", "v" + j, t);
      b.onclick = () => { if (k >= 4) return;
        if (j === TH[k][1]) { gi.textContent = "Đúng rồi: " + VONG[j] + "."; NoiTam3D.vui(); k++; if (k >= 4) { tinh.textContent = "Bạn đã phân loại đủ cả bốn vòng!"; xongViec(); } else hien(); }
        else { gi.textContent = "Chưa đúng, thử vòng khác."; NoiTam3D.buon(); } };
      vg.appendChild(b); });
    hien();
  }

  const CHANG = [{
    the: [
      { bieu: "⛵", ten: "Hình con thuyền", hd: "Bạn đang chèo một chiếc thuyền ngược dòng. Hãy bấm Chèo liên tục, rồi thử đổi dòng nước xem chuyện gì xảy ra.", lam: lamThuyen,
        nho: "Nước thuận chiều thì không chèo cũng tới; nước ngược chiều thì chèo mệt mà ngừng là trôi về. Nếu nỗ lực rất nhiều mà vẫn không tới, có thể mình đang đi ngược dòng." },
      { bieu: "💡", ten: "Nguyên lý ánh sáng", hd: "Căn phòng đang tối. Hãy chạm vào những điều đáng biết ơn của bạn để thắp sáng nó (chọn ít nhất 3).", lam: lamAnhSang,
        nho: "Phòng tối sáng lên bằng cách đưa ánh sáng vào. Oán trách là bóng tối, trân trọng biết ơn là ánh sáng. Không cần cố \"hết oán trách\", chỉ cần thắp đèn biết ơn." },
      { bieu: "🕯️", ten: "Bảy ngọn đèn của sự giàu", hd: "Chạm lần lượt vào từng ngọn đèn để xem mỗi ngọn là gì.", lam: lamBayDen,
        nho: "Một ngọn đèn vẫn có bóng dưới chân; bảy ngọn soi cho nhau thì nhà mới sáng." },
      { bieu: "❓", ten: "Nghi vấn và ngộ", hd: "Câu hỏi cứ quay lại trong đầu sẽ dẫn mình đi. Hãy chọn câu hỏi nào sẽ đổi hướng đi cho tình huống bên dưới.", lam: lamNghiVan,
        nho: "Nghi vấn là câu hỏi cứ quay lại trong đầu. Đổi câu hỏi thì đổi hướng đi. Trước khi hỏi, hãy tự trả lời: mình muốn gì, để làm chi?" },
      { bieu: "🔄", ten: "Bốn vòng hiểu biết", hd: "Mỗi tình huống thuộc vòng hiểu biết nào? Chạm vào vòng bạn chọn.", lam: lamBonVong,
        nho: "Điều mình biết, điều biết mà đã quên, điều biết là mình không biết, điều không biết là mình không biết. Nói với ai thì nên bắt đầu từ cái họ đang biết, bằng cách hỏi họ." },
    ],
    hoi: [
      { c: "Bạn cố gắng rất nhiều cho một việc nhưng càng làm càng mệt, không tiến. Theo hình con thuyền, điều đầu tiên nên làm là gì?",
        d: ["Cố hơn nữa, tăng tốc.", "Dừng lại xem mình có đang đi ngược dòng (ngược quy luật) không.", "Đổi sang việc khác ngay."], dung: 1, g: "Đúng rồi: trước khi chèo mạnh hơn, hãy nhìn xem dòng nước đang chảy về đâu." },
      { c: "Bạn thấy trong nhà hay oán trách nhau. Theo nguyên lý ánh sáng, cách bắt đầu là gì?",
        d: ["Tìm ra ai sai để nhắc nhở.", "Cấm nhau không được oán trách.", "Chủ động ghi nhận và nói ra một điều tốt, một điều biết ơn ở người thân."], dung: 2, g: "Đúng: không đuổi bóng tối, chỉ cần thắp một ngọn đèn." },
      { c: "Câu hỏi nào \"thuận chiều\" với mong muốn có một gia đình hòa thuận?",
        d: ["\"Tại sao anh ấy không bao giờ thay đổi?\"", "\"Làm sao để mình và anh ấy cùng thương nhau nhiều hơn?\"", "\"Ai là người làm hỏng chuyện này?\""], dung: 1, g: "Đúng: câu hỏi đổi thì hướng đi đổi." },
    ],
    chao: "Chào bạn. Đây là chặng 1, Mở đèn. Mình đi qua năm ý ngắn, rồi ba câu hỏi nhỏ, và ngọn đèn đầu tiên sẽ sáng.",
  }];
  const LOI_CUA = "Đây là cách nhìn của một khoá học cụ thể, không phải khoa học đã kiểm chứng. Thấy hợp thì thử, chưa hợp thì cứ để đó. Không thay bác sĩ hay chuyên gia tâm lý; nếu bạn đang rất buồn kéo dài, mất ngủ, hoảng sợ hoặc có ý nghĩ làm hại bản thân, hãy tìm người thật để được giúp ngay.";

  const nguoiNoi = (s) => { $loi.textContent = s || ""; };
  const dem = () => TEN.filter((_, i) => xong[i]).length;
  function capNhatDen() { for (let i = 0; i < 7; i++) NoiTam3D.den(i + 1, !!xong[i]); $xem.textContent = "🪔 " + dem() + "/7 ngọn đèn"; }
  const tao = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  // Chặng 2-7 nằm ở noi-tam-hd.js (cùng khuôn với chặng 1). dangKy chỉ để bài thử tự động giải nhanh hoạt động hiện tại.
  if (window.NoiTamChangMoi) NoiTamChangMoi({ tao, N: NoiTam3D, datHen: (id) => { hen = id; }, dangKy: (f) => { window.NoiTamGiai = f; } }).forEach((c) => CHANG.push(c));

  function trangChinh() {
    $man.textContent = ""; capNhatDen();
    $man.appendChild(tao("h1", "", "Phòng tĩnh tâm"));
    $man.appendChild(tao("div", "luu-y", LOI_CUA));
    let tiep = 0; while (tiep < 6 && xong[tiep]) tiep++;
    const b = tao("button", "hocTiep"); b.innerHTML = '<span class="h">🪔</span><span><b></b><small></small></span>';
    b.querySelector("b").textContent = dem() ? "▶ Học tiếp: Chặng " + (tiep + 1) + " - " + TEN[tiep] : "▶ Bắt đầu: Chặng 1 - " + TEN[0];
    b.querySelector("small").textContent = CHANG[tiep] ? "Khoảng 5 phút" : "Chặng này sắp có";
    b.onclick = () => vaoChang(tiep); $man.appendChild(b);
    const lu = tao("div", "luoi");
    TEN.forEach((t, i) => {
      const o = tao("button", "o" + (xong[i] ? " xong" : "")), mo_ = mo(i) && !!CHANG[i];
      o.disabled = !mo_;
      o.innerHTML = '<span class="so"></span><span><b></b><small></small></span>';
      o.querySelector(".so").textContent = xong[i] ? "✓" : (mo(i) ? i + 1 : "🔒");
      o.querySelector("b").textContent = "Chặng " + (i + 1) + ": " + t;
      o.querySelector("small").textContent = xong[i] ? "Đã sáng đèn" : (CHANG[i] ? (mo(i) ? "Bấm để học" : "Học chặng trước để mở") : "Sắp có");
      o.onclick = () => vaoChang(i); lu.appendChild(o);
    });
    $man.appendChild(lu);
    nguoiNoi("Chào bạn. Mỗi chặng học xong sẽ thắp sáng một ngọn đèn phía trên.");
    NoiTam3D.noi(false);
  }

  function vaoChang(i) {
    const C = CHANG[i]; if (!C) return;
    let k = 0; nguoiNoi(C.chao);
    function the() {
      donDep(); $man.textContent = "";
      const tien = tao("div", "tien"), bar = tao("i"); bar.style.width = (k / (C.the.length + C.hoi.length)) * 100 + "%"; tien.appendChild(bar); $man.appendChild(tien);
      const T = C.the[k], d = tao("div", "the-lon");
      d.appendChild(tao("div", "bieu", T.bieu)); d.appendChild(tao("h3", "", T.ten)); d.appendChild(tao("p", "hd", T.hd));
      const vung = tao("div", "vung"); d.appendChild(vung);
      const nho = tao("div", "nho-lai", "📌 Điều cần nhớ: " + T.nho); nho.style.display = "none"; d.appendChild(nho);
      const h = tao("div", "hang"), lui = tao("button", "nut xam", "← Quay lại"), toi = tao("button", "nut", k + 1 < C.the.length ? "Tiếp →" : "Sang câu hỏi →");
      toi.disabled = true;
      lui.onclick = () => { if (k > 0) { k--; the(); } else { donDep(); trangChinh(); } };
      toi.onclick = () => { k++; if (k < C.the.length) the(); else { donDep(); hoi(0, 0); } };
      h.appendChild(lui); h.appendChild(toi); d.appendChild(h); $man.appendChild(d);
      nguoiNoi(T.hd);
      T.lam(vung, () => { nho.style.display = "block"; toi.disabled = false; nguoiNoi("Tốt lắm. " + T.nho); NoiTam3D.vui(); });
    }
    function hoi(q, dungSo) {
      if (q >= C.hoi.length) return ket(dungSo);
      $man.textContent = "";
      const tien = tao("div", "tien"), bar = tao("i"); bar.style.width = ((C.the.length + q) / (C.the.length + C.hoi.length)) * 100 + "%"; tien.appendChild(bar); $man.appendChild(tien);
      const Q = C.hoi[q], d = tao("div", "the-lon");
      d.appendChild(tao("h3", "", "Câu hỏi " + (q + 1) + "/" + C.hoi.length)); d.appendChild(tao("p", "", Q.c));
      const dap = tao("div", "dap"), gi = tao("div", "giai"); let khoa = false, lanDau = true;
      // xáo thứ tự đáp án để đáp án đúng không luôn ở một chỗ
      Q.d.map((t, j) => ({ t, j })).sort(() => Math.random() - 0.5).forEach((x) => {
        const b = tao("button", "", x.t);
        b.onclick = () => {
          if (khoa) return;
          if (x.j === Q.dung) { khoa = true; b.classList.add("dung"); gi.textContent = Q.g; NoiTam3D.vui(); nguoiNoi(Q.g); nut.disabled = false; nut.dataset.d = lanDau ? 1 : 0; }
          else { lanDau = false; b.classList.add("sai"); b.disabled = true; gi.textContent = "Chưa đúng, bạn thử lại nhé. Nghĩ xem ý nào trong bài gần với tình huống này."; NoiTam3D.buon(); }
        };
        dap.appendChild(b);
      });
      d.appendChild(dap); d.appendChild(gi);
      const h = tao("div", "hang"), nut = tao("button", "nut", q + 1 < C.hoi.length ? "Câu kế →" : "Xong →"); nut.disabled = true;
      nut.onclick = () => hoi(q + 1, dungSo + (nut.dataset.d === "1" ? 1 : 0));
      h.appendChild(nut); d.appendChild(h); $man.appendChild(d);
    }
    function ket(dungSo) {
      xong[i] = 1; luu(); $man.textContent = ""; capNhatDen();
      const d = tao("div", "the-lon");
      d.appendChild(tao("div", "thang", "🪔")); d.appendChild(tao("h3", "", "Ngọn đèn thứ " + (i + 1) + " đã sáng!"));
      d.appendChild(tao("p", "", "Bạn đã đi hết chặng " + (i + 1) + ": " + TEN[i] + ". Trả lời đúng ngay lần đầu " + dungSo + "/" + C.hoi.length + " câu. Nhìn lên phía trên để thấy ngọn đèn."));
      const h = tao("div", "hang"), b = tao("button", "nut la", "Về danh sách chặng"); b.onclick = trangChinh; h.appendChild(b); d.appendChild(h); $man.appendChild(d);
      NoiTam3D.vui();
      nguoiNoi(i === 0 ? "Ngọn đèn đầu tiên đã sáng. Cảm ơn bạn đã đi cùng." : i === 6 ? "Cả bảy ngọn đèn đã sáng. Cảm ơn bạn đã đi cùng cả hành trình." : "Ngọn đèn thứ " + (i + 1) + " đã sáng. Nghỉ một chút rồi đi tiếp khi bạn muốn.");
    }
    the();
  }

  // Chỉ để xem thử: ?thu=N thắp sẵn N ngọn đèn (không lưu); ?chang=1 mở thẳng chặng 1
  const th = /[?&]thu=(\d)/.exec(location.search);
  if (th) for (let i = 0; i < +th[1] && i < 7; i++) xong[i] = 1;
  trangChinh();
  const cg = /[?&]chang=([1-7])/.exec(location.search);
  if (cg) vaoChang(+cg[1] - 1);
})();
