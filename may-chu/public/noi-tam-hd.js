"use strict";
// Phòng tĩnh tâm (tầng 7): hoạt động + câu hỏi cho CHẶNG 2-7. Nội dung lấy từ
// noi-dung-nhap/tang-7/lo-trinh-noi-tam-7-chang.md: BẢN NHÁP AI soạn, chờ thầy Toàn duyệt (mọi ví dụ tình huống do AI thêm).
// Nạp bởi noi-tam.js: NoiTamChangMoi(X) trả về mảng 6 chặng [chặng 2 ... chặng 7], cùng khuôn với chặng 1.
// Quy ước ở mỗi hoạt động: (vùng, xongViec) -> gọi xongViec() khi người học làm xong; dangKy(fn) chỉ để kiểm thử tự động.
window.NoiTamChangMoi = function (X) {
  const tao = X.tao, N = X.N, datHen = X.datHen, dangKy = X.dangKy;
  const xao = (a) => a.slice().sort(() => Math.random() - 0.5);

  // Chạm các ý theo đúng thứ tự (de = đề bài, ds = thứ tự đúng)
  const xepThuTu = (o) => (v, xong) => {
    v.innerHTML = '<div class="tinh"></div><div class="xep"></div><div class="chip"></div><div class="giai"></div>';
    const tinh = v.querySelector(".tinh"), xe = v.querySelector(".xep"), ch = v.querySelector(".chip"), gi = v.querySelector(".giai");
    tinh.textContent = o.de; gi.textContent = "Chạm ý đứng đầu tiên."; let k = 0; const nut = [];
    xao(o.ds).forEach((t) => {
      const b = tao("button", "", t); nut.push(b);
      b.onclick = () => {
        if (k >= o.ds.length || b.disabled) return;
        if (t === o.ds[k]) {
          b.disabled = true; xe.appendChild(tao("div", "", (k + 1) + ". " + t)); k++; N.vui();
          if (k === o.ds.length) { gi.textContent = o.xong; xong(); } else gi.textContent = "Đúng. Ý kế tiếp là gì?";
        } else { gi.textContent = "Chưa phải ý kế tiếp. Thử ý khác."; N.buon(); }
      };
      ch.appendChild(b);
    });
    dangKy(() => o.ds.forEach((t) => { const b = nut.find((x) => x.textContent === t && !x.disabled); if (b) b.click(); }));
  };

  // Mỗi tình huống thuộc nhóm nào? (vong = tên nhóm, th = [[tình huống, số thứ tự nhóm đúng, lời giải thích ngắn]])
  const phanLoai = (o) => (v, xong) => {
    const TH = xao(o.th); let k = 0;
    v.innerHTML = '<div class="tinh"></div><div class="vong"></div><div class="giai"></div>';
    const tinh = v.querySelector(".tinh"), vg = v.querySelector(".vong"), gi = v.querySelector(".giai");
    if (o.vong.length > 4) vg.classList.add("nhieu"); else if (o.vong.some((t) => t.length > 22)) vg.classList.add("dai");
    const hien = () => { tinh.textContent = "(" + (k + 1) + "/" + TH.length + ") " + TH[k][0]; };
    o.vong.forEach((t, j) => {
      const b = tao("button", "v" + (j % 4), t);
      b.onclick = () => {
        if (k >= TH.length) return;
        if (j === TH[k][1]) {
          gi.textContent = "Đúng rồi: " + t + "." + (TH[k][2] ? " " + TH[k][2] : ""); N.vui(); k++;
          if (k >= TH.length) { tinh.textContent = o.xong || "Bạn đã phân loại xong!"; xong(); } else hien();
        } else { gi.textContent = "Chưa đúng, thử lựa chọn khác."; N.buon(); }
      };
      vg.appendChild(b);
    });
    hien();
    dangKy(() => { while (k < TH.length) vg.children[TH[k][1]].click(); });
  };

  // Một tình huống, chọn một đáp án đúng (d = [[chữ, 1 nếu đúng, lời giải]])
  const chonDung = (o) => (v, xong) => {
    v.innerHTML = '<div class="tinh"></div><div class="dap"></div><div class="giai"></div>';
    const tinh = v.querySelector(".tinh"), dap = v.querySelector(".dap"), gi = v.querySelector(".giai"); let khoa = false; const nut = [];
    tinh.textContent = o.tinh;
    xao(o.d).forEach((x) => {
      const b = tao("button", "", x[0]); nut.push([b, x]);
      b.onclick = () => {
        if (khoa) return; gi.textContent = x[2] || (x[1] ? "Đúng." : "Thử ý khác.");
        if (x[1]) { khoa = true; b.classList.add("dung"); N.vui(); xong(); } else { b.classList.add("sai"); b.disabled = true; N.buon(); }
      };
      dap.appendChild(b);
    });
    dangKy(() => { const r = nut.find((p) => p[1][1]); if (r) r[0].click(); });
  };

  // Chạm chọn tuỳ ý, đủ min ý là xong (không có đáp án đúng/sai: là soi lại mình)
  const chonNhieu = (o) => (v, xong) => {
    v.innerHTML = '<div class="tinh"></div><div class="chip"></div><div class="giai"></div>';
    const tinh = v.querySelector(".tinh"), ch = v.querySelector(".chip"), gi = v.querySelector(".giai"); let n = 0, ok = false;
    tinh.textContent = o.tinh;
    const cap = () => { gi.textContent = "Đã chọn " + n + (n >= o.min ? ". Đủ rồi, bạn có thể chọn thêm." : "/" + o.min + "."); };
    o.ds.forEach((t) => {
      const b = tao("button", "", t);
      b.onclick = () => { n += b.classList.toggle("bat") ? 1 : -1; N.vui(); cap(); if (n >= o.min && !ok) { ok = true; xong(); } };
      ch.appendChild(b);
    });
    cap();
    dangKy(() => Array.prototype.slice.call(ch.children, 0, o.min).forEach((b) => { if (!b.classList.contains("bat")) b.click(); }));
  };

  // Có ý đúng, có ý lạc đề: chạm đủ các ý đúng là xong (ds = [[chữ, 1 nếu đúng]])
  const chonDungNhieu = (o) => (v, xong) => {
    v.innerHTML = '<div class="tinh"></div><div class="chip"></div><div class="giai"></div>';
    const tinh = v.querySelector(".tinh"), ch = v.querySelector(".chip"), gi = v.querySelector(".giai");
    const tong = o.ds.filter((x) => x[1]).length; let tim = 0; tinh.textContent = o.tinh; gi.textContent = "Tìm được 0/" + tong + ".";
    xao(o.ds).forEach((x) => {
      const b = tao("button", "", x[0]); b.dataset.ok = x[1] ? "1" : "0";
      b.onclick = () => {
        if (b.disabled) return; b.disabled = true;
        if (x[1]) { b.classList.add("dung"); tim++; N.vui(); gi.textContent = "Đúng. Tìm được " + tim + "/" + tong + "."; if (tim === tong) { gi.textContent = o.xong; xong(); } }
        else { b.classList.add("sai"); gi.textContent = "Ý này không nằm trong bài. Thử ý khác."; N.buon(); }
      };
      ch.appendChild(b);
    });
    dangKy(() => Array.prototype.forEach.call(ch.children, (b) => { if (b.dataset.ok === "1" && !b.disabled) b.click(); }));
  };

  // Đi từng bước: mỗi bước một nút bấm (buoc = [[nội dung, chữ trên nút]])
  const lanLuot = (o) => (v, xong) => {
    v.innerHTML = '<div class="tinh"></div><div class="hang"></div><div class="giai"></div>';
    const tinh = v.querySelector(".tinh"), h = v.querySelector(".hang"), gi = v.querySelector(".giai"); let k = 0;
    const b = tao("button", "nut la", ""); h.appendChild(b);
    const hien = () => { tinh.textContent = "Bước " + (k + 1) + "/" + o.buoc.length + ". " + o.buoc[k][0]; b.textContent = o.buoc[k][1]; };
    b.onclick = () => {
      if (k >= o.buoc.length) return; N.vui(); k++;
      if (k >= o.buoc.length) { b.disabled = true; tinh.textContent = o.xong; xong(); } else hien();
    };
    hien();
    dangKy(() => { while (k < o.buoc.length) b.onclick(); });
  };

  // Dừng lại vài giây, chỉ biết mình đang nghe/thấy (đếm ngược, bấm một lần)
  const dungYen = (o) => (v, xong) => {
    v.innerHTML = '<div class="tinh"></div><div class="dem"></div><div class="hang"></div><div class="giai"></div>';
    const tinh = v.querySelector(".tinh"), dem = v.querySelector(".dem"), h = v.querySelector(".hang"), gi = v.querySelector(".giai");
    tinh.textContent = o.tinh; dem.textContent = "·"; let chay = false, id = null;
    const b = tao("button", "nut la", o.nut); h.appendChild(b);
    const hoanTat = () => { if (id) { clearInterval(id); id = null; datHen(null); } N.noi(false); dem.textContent = "✓"; gi.textContent = o.xong; b.disabled = true; N.vui(); xong(); };
    b.onclick = () => {
      if (chay) return; chay = true; b.disabled = true; let s = o.giay; dem.textContent = s; gi.textContent = "Chỉ biết, chưa vội làm gì..."; N.noi(true);
      id = setInterval(() => { s--; if (s <= 0) hoanTat(); else dem.textContent = s; }, 1000); datHen(id);
    };
    dangKy(() => { chay = true; hoanTat(); });
  };

  // Chặng 3: cây trong vườn. Tưới cảm xúc cũ thì cây thêm quả; chỉ biết "mình đang nhớ" thì cây ngừng ra quả.
  const cayVuon = (v, xong) => {
    v.innerHTML = '<div class="tinh">Một chuyện cũ làm bạn khó chịu lại hiện lên trong đầu. Mỗi lần ghé thăm cái cây ấy, bạn chọn cách nào?</div><div class="cay"></div><div class="hang"></div><div class="giai"></div>';
    const cay = v.querySelector(".cay"), h = v.querySelector(".hang"), gi = v.querySelector(".giai"); let qua = 3, ok = false;
    const ve = () => { cay.textContent = "🌳 " + (qua ? "🍎".repeat(qua) : "🌿"); };
    const tuoi = tao("button", "nut xam", "💧 Tưới đúng cảm xúc cũ"), biet = tao("button", "nut la", "👁️ Chỉ biết: mình đang nhớ");
    tuoi.onclick = () => { if (ok) return; qua = Math.min(7, qua + 1); ve(); gi.textContent = "Cây ra thêm quả khó chịu: tưới cảm xúc cũ thì cây càng sai quả."; N.buon(); };
    biet.onclick = () => {
      if (ok) return; qua = Math.max(0, qua - 1); ve(); N.vui();
      if (qua === 0) { ok = true; gi.textContent = "Cây ngừng ra quả. Chuyện cũ vẫn là chuyện cũ, chỉ là bạn không tưới thêm."; xong(); } else gi.textContent = "Bạn chỉ biết mình đang nhớ. Cây bớt quả.";
    };
    h.appendChild(tuoi); h.appendChild(biet); ve();
    dangKy(() => { while (qua > 0) biet.onclick(); });
  };

  // Chặng 4: làm lớn điểm tốt nơi người thân (chữ gõ vào chỉ hiện trên màn hình, không lưu, không gửi đi đâu)
  const diemTot = (v, xong) => {
    v.innerHTML = '<div class="tinh">Nghĩ tới một người sống gần bạn. Gõ một điểm tốt của họ (một câu ngắn), rồi bấm để làm lớn điểm tốt ấy ba lần.</div><input class="nhap" type="text" maxlength="80" placeholder="Ví dụ: Anh ấy luôn nhớ giờ đón con" autocomplete="off"><div class="lon"></div><div class="hang"></div><div class="giai"></div>';
    const inp = v.querySelector(".nhap"), lon = v.querySelector(".lon"), h = v.querySelector(".hang"), gi = v.querySelector(".giai"); let n = 0;
    const b = tao("button", "nut la", "🔍 Làm lớn điểm tốt này"); h.appendChild(b);
    b.onclick = () => {
      const t = inp.value.trim();
      if (!t) { gi.textContent = "Hãy gõ một điểm tốt trước đã."; N.buon(); inp.focus(); return; }
      if (n >= 3) return; n++; inp.disabled = true; lon.textContent = t; lon.style.fontSize = (18 + n * 8) + "px"; lon.classList.add("sang"); N.vui();
      if (n >= 3) { b.disabled = true; gi.textContent = "Điểm tốt ấy đã rõ và lớn lên. Hôm nay hãy nói điều này với họ."; xong(); } else gi.textContent = "Làm lớn lần " + n + "/3.";
    };
    dangKy(() => { if (!inp.value.trim()) inp.value = "Người ấy luôn nhớ việc nhỏ của mình"; while (n < 3) b.onclick(); });
  };

  // ------------------------------------------------------------------ CHẶNG 2 - 7
  const chang2 = {
    the: [
      { bieu: "🔗", ten: "Lần ngược về cội nguồn", hd: "Kết quả cuộc sống đang ở trên cùng. Chạm lần lượt các mắt xích, từ cái đứng ngay sau kết quả, đi ngược về tới gốc.",
        lam: xepThuTu({ de: "Kết quả cuộc sống ← ? ← ? ← ... ← gốc", ds: ["Chọn lựa", "Tính cách", "Thói quen", "Hành động", "Suy nghĩ", "Niềm tin", "Hình ảnh trong tâm trí"], xong: "Đã về tới gốc: hình ảnh trong tâm trí." }),
        nho: "Kết quả cuộc sống đi ngược về: chọn lựa, tính cách, thói quen, hành động, suy nghĩ, niềm tin, rồi hình ảnh trong tâm trí. Hình ảnh là gốc dễ nhìn và dễ đổi nhất." },
      { bieu: "🪞", ten: "Của tôi, nhưng không phải lỗi của tôi", hd: "Mỗi câu dưới đây là cách nghĩ nào? Chạm vào nhóm đúng.",
        lam: phanLoai({ vong: ["Đổ lỗi cho người khác", "Tự trách mình", "Nhận phần chọn, không tự trách"], th: [
          ["Tại con hư nên mình mới cáu.", 0, "Câu này đặt hết quyền thay đổi vào tay người khác."],
          ["Mình xấu tính quá, lỗi hết ở mình.", 1, "Tự trách làm mất sức và không giúp đổi được gì."],
          ["Phần chọn phản ứng là của mình, nhưng không phải lỗi; mình đổi được hình ảnh và cách phản ứng.", 2, "Đây là cách bài muốn bạn nhìn."],
          ["Do chồng/vợ mình mà ra hết.", 0, "Chờ người khác đổi thì mình hết quyền."],
          ["Lúc đó mình đã chọn điều mình thấy là tốt nhất; bây giờ mình chọn lại được.", 2, "Lúc chọn, ai cũng chọn điều thấy là tốt nhất."]] }),
        nho: "\"Cội nguồn cuộc sống bắt nguồn từ chính tôi, nhưng không phải lỗi của tôi.\" Nhận ra mình có phần chọn là để lấy lại quyền thay đổi, không phải để tự trách. Lúc chọn, mình đã chọn điều thấy là tốt nhất." },
      { bieu: "🖼️", ten: "Đã rõ hình chưa mà làm?", hd: "Trước mỗi việc, hãy hỏi: đã rõ hình chưa? Chọn cách đổi hình nhanh nhất.",
        lam: chonDung({ tinh: "Bạn cứ hình dung công việc của mình theo hướng nặng nề. Theo bài, cách đổi hình ảnh nhanh nhất là gì?", d: [
          ["Đổi điều mình biết, nói, nghe, thấy về việc ấy (ví dụ nghe, đọc, hỏi thêm một điều mới).", 1, "Đúng: cái quyết định hình ảnh là những gì mình biết, nói, nghe, thấy."],
          ["Chờ hoàn cảnh bên ngoài tự đổi.", 0, "Ngồi chờ là trao quyền cho hoàn cảnh."],
          ["Ép mình đừng nghĩ nữa.", 0, "Ép không nghĩ thì hình ảnh cũ vẫn còn đó."]] }),
        nho: "Trước mỗi việc, tự hỏi \"Đã rõ hình chưa mà làm?\". Cái quyết định hình ảnh là những gì mình biết, nói, nghe, thấy; đổi cái mình biết là cách đổi hình nhanh nhất." },
      { bieu: "🧅", ten: "Bốn lớp: tâm, tánh, tình, thân", hd: "Có người nói một câu với bạn. Mỗi phản ứng dưới đây là bạn đang đón lời ấy bằng lớp nào?",
        lam: phanLoai({ vong: ["Bằng tình", "Bằng tánh", "Bằng tâm"], th: [
          ["Nghe xong vui hoặc buồn ngay.", 0, "Tình là vui buồn tức thì."],
          ["Nghe xong ngồi phân tích, phân biệt đúng sai.", 1, "Tánh là phân tích, phân biệt."],
          ["Nghe xong chỉ biết: mình đang nghe.", 2, "Tâm chỉ biết mình đang nghe."],
          ["Bỗng thấy tủi thân, nước mắt chực trào.", 0, "Đó là tình."],
          ["Tự hỏi: ý họ là gì, họ nói có lý không?", 1, "Đó là tánh."]] }),
        nho: "Con người gồm bốn lớp từ trong ra ngoài: tâm, tánh, tình, thân. Một lời nói đến mình có thể được đón bằng tình, bằng tánh, hoặc bằng tâm. (Đây là cách xếp của lớp học.)" },
      { bieu: "⏳", ten: "Một tích tắc làm chủ", hd: "Thử bước đầu của làm chủ nội tâm: chỉ biết mình đang nghe, rồi mới chọn phản ứng.",
        lam: dungYen({ tinh: "Người ta vừa nói một câu làm bạn chạm tự ái. Hít nhẹ một hơi. Trong vài giây, chỉ biết: \"mình đang nghe\". Chưa vội đáp lại.", giay: 5, nut: "Chỉ biết: mình đang nghe", xong: "Bạn vừa có một tích tắc trước khi chọn phản ứng. Bây giờ mới chọn." }),
        nho: "Làm chủ nội tâm: đón nhận bằng tâm trước một tích tắc, rồi mới chủ động chọn phản ứng. Vẫn được giận, được thích, nhưng không bị cuốn đi. Sự chân thật là cái không đổi qua thời gian: nhà cửa, nghề nghiệp, tình cảm đều đổi; còn việc \"mình đang nghe, đang thấy\" thì luôn có." },
    ],
    hoi: [
      { c: "Bạn nhận ra mình hay cáu với con. Cách hiểu nào đúng với bài?",
        d: ["\"Tại con hư nên mình mới cáu.\"", "\"Tại mình xấu tính, mình có lỗi hết.\"", "\"Phần chọn phản ứng là của mình, nhưng không phải lỗi; mình có thể đổi hình ảnh và cách phản ứng.\""], dung: 2, g: "Đúng: nhận phần chọn để lấy lại quyền thay đổi, không phải để tự trách." },
      { c: "Người ta nói một câu làm bạn chạm tự ái. Theo \"làm chủ nội tâm\", việc làm đầu tiên là gì?",
        d: ["Đáp trả ngay cho hả giận.", "Đón nhận bằng cái \"biết mình đang nghe\" một tích tắc, rồi mới chọn phản ứng.", "Giả vờ không nghe."], dung: 1, g: "Đúng: một tích tắc chỉ biết mình đang nghe, rồi mới chọn." },
      { c: "Trước khi bắt đầu một việc quan trọng, câu hỏi nào đúng tinh thần bài?",
        d: ["\"Mình có làm kịp không?\"", "\"Đã rõ hình kết quả mình muốn chưa?\"", "\"Người khác sẽ nghĩ gì?\""], dung: 1, g: "Đúng: rõ hình trước, làm sau." },
    ],
    chao: "Chặng 2, Cội nguồn. Ta lần ngược từ kết quả cuộc sống về cái gốc, rồi thử một tích tắc làm chủ nội tâm.",
  };

  const chang3 = {
    the: [
      { bieu: "🍚", ten: "Tham tưởng", hd: "Tham tưởng là mong muốn và hình dung của mình về năm thứ. Mỗi mong muốn dưới đây thuộc thứ nào?",
        lam: phanLoai({ vong: ["Tài", "Sắc", "Danh", "Thực (ăn)", "Thuỳ (ngủ nghỉ)"], th: [
          ["Mong lương cao hơn.", 0], ["Mong mình trông đẹp, trẻ hơn.", 1], ["Mong được mọi người khen, công nhận.", 2], ["Mong về nhà có bữa cơm nóng.", 3], ["Mong được ngủ nướng, nghỉ ngơi thoải mái.", 4]] }),
        nho: "Tham tưởng là mong muốn và hình dung của mình về năm thứ: tài, sắc, danh, thực, thuỳ. Mong muốn càng lớn thì càng dễ giận khi không được đáp ứng. Ví dụ: về nhà mong có cơm mà không có thì giận; biết trước là không nấu mà thấy cơm dọn sẵn thì vui." },
      { bieu: "⚖️", ten: "Ba khối đức", hd: "Mỗi việc dưới đây thuộc khối đức nào?",
        lam: phanLoai({ vong: ["Ác đức", "Phước đức", "Công đức"], th: [
          ["Cố ý nói lời làm người khác đau khổ.", 0, "Làm người khác đau khổ là ác đức."],
          ["Giúp một người vui vẻ, thuận lợi hơn trong cuộc sống.", 1, "Đây là phước đức."],
          ["Chia sẻ để một người hiểu ra điều họ chưa hiểu.", 2, "Giúp người khác nâng nhận thức là công đức."],
          ["Mang cơm cho người hàng xóm đang ốm.", 1, "Đây là phước đức."],
          ["Chỉ cho bạn cách học để bạn hiểu bài.", 2, "Đây là công đức."]] }),
        nho: "Ba khối đức: ác đức (làm người khác đau khổ), phước đức (giúp người khác vui, thuận lợi), công đức (giúp người khác nâng nhận thức, hiểu ra). Mỗi ngày mình đều \"tiêu phước\"; không gieo thêm thì hết." },
      { bieu: "🧪", ten: "Thuốc giải của mất phước", hd: "Mất phước nhanh nhất do oán trách và ngạo mạn. Mỗi tình huống cần thuốc giải nào?",
        lam: phanLoai({ vong: ["Trân trọng biết ơn", "Khiêm tốn"], th: [
          ["Mình hay oán trách người xung quanh.", 0], ["Mình hay thấy mình hơn người, khó nghe lời khuyên.", 1], ["Mình hay than phiền chuyện trong nhà.", 0], ["Mình hay muốn ai cũng phải nghe theo mình.", 1]] }),
        nho: "Mất phước nhanh nhất do oán trách và ngạo mạn; thuốc giải là trân trọng biết ơn và khiêm tốn." },
      { bieu: "🌱", ten: "Hạt giống trong tiềm thức", hd: "Mỗi lần nghe, thấy, nói, biết, một hạt giống được cất vào tiềm thức. Hạt ấy mang màu gì?",
        lam: chonDung({ tinh: "Cùng một câu nói, bạn nghe lúc đang vui và lúc đang bực. Hạt giống cất vào tiềm thức mang màu của gì?", d: [
          ["Màu trạng thái nội tâm của mình lúc đó.", 1, "Đúng: hạt mang màu của trạng thái mình đang có."],
          ["Màu của sự việc, giống nhau cả hai lần.", 0, "Thử lại: cùng sự việc mà hai trạng thái khác nhau thì sao?"],
          ["Màu của người nói.", 0, "Thử lại: hạt được cất vào chỗ của mình."]] }),
        nho: "Mỗi lần nghe, thấy, nói, biết, một \"hạt giống\" được cất vào tiềm thức mang đúng trạng thái nội tâm lúc đó. Hạt mang màu của trạng thái mình đang có, không phải màu của sự việc." },
      { bieu: "🌳", ten: "Ông Ý làm vườn", hd: "Mỗi lần nhắc đến một chuyện, mình ghé thăm một cái cây. Thử xem hai cách ghé thăm khác nhau thế nào.", lam: cayVuon,
        nho: "Hình ảnh \"ông Ý làm vườn\": mỗi lần nhắc đến ai hay việc gì, mình ghé thăm cây ấy và tưới đúng cảm xúc cũ. Nếu ghé thăm với trạng thái \"chỉ biết mình đang nhắc\", cây ngừng ra quả." },
      { bieu: "🤝", ten: "Bảy bố thí không cần tiền", hd: "Bố thí không chỉ là tiền. Chạm vào những việc bạn có thể làm hôm nay.",
        lam: chonNhieu({ tinh: "Chọn ít nhất 3 việc bạn có thể làm hôm nay:", min: 3, ds: ["😊 Nụ cười", "👀 Ánh mắt", "💬 Lời nói làm người vui", "🙏 Lòng biết ơn", "🕊️ Lòng bao dung", "🤲 Hành động nhân ái", "🪑 Nhường chỗ ngồi"] }),
        nho: "Bảy bố thí không cần tiền: nụ cười, ánh mắt, lời nói làm người vui, lòng biết ơn, lòng bao dung, hành động nhân ái, nhường chỗ ngồi." },
    ],
    hoi: [
      { c: "Chồng/vợ về nhà muộn, mình giận. Theo bài, điều gì đứng sau cơn giận?",
        d: ["Người kia cố tình làm mình giận.", "Mình đang có một mong muốn (tham tưởng) mà chưa được đáp ứng.", "Mình là người nóng tính bẩm sinh."], dung: 1, g: "Đúng: mong muốn càng lớn thì càng dễ giận khi chưa được đáp ứng." },
      { c: "Việc nào sau đây là \"phước đức\" theo bài?",
        d: ["Giúp một người khác vui vẻ, thuận lợi trong cuộc sống.", "Chỉ nghĩ điều tốt trong đầu.", "Tránh nói chuyện với mọi người để khỏi gây lỗi."], dung: 0, g: "Đúng: phước đức là giúp người khác vui, thuận lợi." },
      { c: "Bạn thấy một người cứ nhắc lại chuyện cũ làm mình khó chịu. Cách làm theo \"ông Ý làm vườn\" là gì?",
        d: ["Nhắc lại thật nhiều để hiểu rõ nó.", "Mỗi lần nghĩ đến chuyện đó, chỉ biết \"mình đang nhớ\" mà không tưới thêm cảm xúc.", "Cố quên bằng mọi giá."], dung: 1, g: "Đúng: không tưới thêm thì cây ngừng ra quả." },
    ],
    chao: "Chặng 3, Bên trong vận hành. Ta nhìn mong muốn, phước đức và những hạt giống mình cất vào tiềm thức mỗi ngày.",
  };

  const chang4 = {
    the: [
      { bieu: "🔺", ten: "Tam giác hiện thực", hd: "Mọi thứ có ba đỉnh. Mỗi điều dưới đây ở đỉnh nào?",
        lam: phanLoai({ vong: ["Thông tin (bên trong)", "Năng lượng", "Biểu hiện bên ngoài"], th: [
          ["Điều mình biết, tin, hiểu.", 0], ["Cảm giác hăng hái, có sức sống.", 1], ["Bộ quần áo, ngôi nhà, chức danh.", 2], ["Cách mình hình dung về bản thân.", 0], ["Đổi kiểu tóc cho giống người thành công.", 2, "Chỉ đổi vỏ bên ngoài thì mọi thứ trở lại như cũ."]] }),
        nho: "Mọi thứ có ba đỉnh: thông tin (cấu trúc bên trong), năng lượng, và biểu hiện vật chất (bên ngoài). Chỉ đổi vỏ bên ngoài mà không đổi bên trong thì mọi thứ trở lại như cũ." },
      { bieu: "🧭", ten: "Khái niệm nguồn", hd: "Khái niệm nguồn là điều mình biết, tin, hiểu. Mỗi câu dưới đây là khái niệm có lợi, bất lợi hay mơ hồ?",
        lam: phanLoai({ vong: ["Có lợi", "Bất lợi", "Mơ hồ"], th: [
          ["Dạ dày tôi khỏe.", 0], ["Con tôi biết ơn.", 0], ["Con bây giờ khó dạy lắm.", 1], ["Hạnh phúc là gì ấy nhỉ?", 2, "Khái niệm mơ hồ thì chưa biết hướng về đâu."],
          ["Tôi sẽ không bao giờ khá lên được.", 1], ["Con tôi đang học tự lập, mỗi ngày tiến một chút.", 0]] }),
        nho: "Khái niệm nguồn là điều mình biết, tin, hiểu. Có khái niệm có lợi (\"dạ dày khoẻ\", \"con tôi biết ơn\") và bất lợi (\"con bây giờ khó dạy lắm\"). Làm rõ khái niệm nào thì thu hút điều đó. Hai lỗi hay gặp: khái niệm mơ hồ và khái niệm theo chiều bất lợi." },
      { bieu: "🔍", ten: "Làm lớn điểm tốt", hd: "Trí tuệ bậc 1 là chủ động nhìn mặt tốt, làm lớn điểm tốt nơi người gần mình trước khi có chuyện.", lam: diemTot,
        nho: "Trí tuệ bậc 1: biết đúng/sai, tốt/xấu, nên/không nên, và chủ động nhìn mặt tốt, làm lớn điểm tốt nơi người gần mình trước khi có chuyện. Sống gần ai mà không làm lớn điểm tốt nơi họ thì điểm chưa tốt sẽ trỗi dậy." },
      { bieu: "🗺️", ten: "Bản đồ gọn của cả khoá", hd: "Sơ đồ 32 chữ là tấm bản đồ gọn của cả khoá. Chạm bốn lĩnh vực có trong sơ đồ (có hai ý lạc đề).",
        lam: chonDungNhieu({ tinh: "Chạm các lĩnh vực có trong sơ đồ:", ds: [["Nội tâm", 1], ["Sức khoẻ", 1], ["Quan hệ", 1], ["Tài chính", 1], ["Du lịch", 0], ["Thể thao", 0]], xong: "Đủ bốn lĩnh vực: nội tâm, sức khoẻ, quan hệ, tài chính." }),
        nho: "Sơ đồ 32 chữ gồm: 3 hệ quy chiếu, 7 sự giàu, 4 lĩnh vực (nội tâm, sức khoẻ, quan hệ, tài chính), 15 khái niệm cần làm rõ, 3 đích đến. Người mới chỉ cần nhớ 3 hệ quy chiếu và 7 sự giàu." },
    ],
    hoi: [
      { c: "Bạn đổi cách ăn mặc, nói chuyện giống một người thành công nhưng sau vài tuần mọi thứ như cũ. Theo tam giác hiện thực, vì sao?",
        d: ["Vì chưa đủ cố gắng.", "Vì chỉ đổi vỏ bên ngoài mà thông tin (điều mình biết, tin, hiểu) bên trong chưa đổi.", "Vì người khác không công nhận."], dung: 1, g: "Đúng: đổi bên trong thì bên ngoài mới đổi bền." },
      { c: "Câu nào là khái niệm \"có lợi\" về con cái?",
        d: ["\"Con mình khó dạy lắm.\"", "\"Con mình đang học cách tự lập, mỗi ngày có tiến bộ nhỏ.\"", "\"Con nhà người ta giỏi hơn.\""], dung: 1, g: "Đúng: khái niệm rõ ràng và theo chiều có lợi." },
      { c: "Bạn sống chung nhà với một người hay làm bạn bực. Theo bài, việc nên làm trước là gì?",
        d: ["Liệt kê lỗi của họ để góp ý.", "Mỗi ngày ghi nhận và nói ra một điểm tốt ở họ.", "Tránh mặt họ."], dung: 1, g: "Đúng: làm lớn điểm tốt nơi người gần mình." },
    ],
    chao: "Chặng 4, Tam giác hiện thực. Ta xem vì sao đổi vỏ ngoài mà không đổi bên trong thì mọi thứ trở lại như cũ.",
  };

  const chang5 = {
    the: [
      { bieu: "🌤️", ten: "Trí tuệ có trước", hd: "Trí tuệ trong lớp là trạng thái nhận thức có TRƯỚC khi đối diện sự việc. Câu nào là trí tuệ, câu nào là nhận thức bình thường?",
        lam: phanLoai({ vong: ["Trí tuệ: có trước khi gặp chuyện", "Nhận thức bình thường: có sau khi gặp chuyện"], th: [
          ["Trước buổi họp khó, mình đã nhắc mình nhìn mặt tốt của mọi người.", 0], ["Gặp chuyện xong, mình mới nghĩ lẽ ra nên nhìn khác.", 1],
          ["Sáng nào mình cũng tự hỏi: hôm nay mình muốn gì, để làm chi?", 0], ["Sau khi cãi nhau, mình mới hiểu vì sao mình giận.", 1]] }),
        nho: "Trí tuệ trong lớp là \"trạng thái nhận thức\" có trước khi mình đối diện sự việc. Nhận thức bình thường thì có sau khi đã gặp chuyện." },
      { bieu: "🪜", ten: "Các bậc trí tuệ", hd: "Mỗi tình huống dùng bậc trí tuệ nào?",
        lam: phanLoai({ vong: ["Bậc 1", "Bậc 2", "Bậc 3", "Bậc 4"], th: [
          ["Có xe lao tới, bước tránh ngay.", 0, "Bậc 1: làm điều đúng, nên làm ngay."],
          ["Không đổ lỗi cho ai, cũng không tự trách; mình đổi từ bên trong.", 1, "Bậc 2: cội nguồn bắt đầu từ chính mình."],
          ["Bị phê bình gay gắt, mình chỉ biết \"mình đang nghe\" cho lắng xuống.", 2, "Bậc 3: sống với thực tại."],
          ["Khởi một ý muốn rồi buông, nhắc mình \"chỉ là một ý niệm mà thôi\".", 3, "Bậc 4: đặt ý rồi buông."]] }),
        nho: "Bậc 1: tốt/xấu, đúng/sai, nên/không nên. Bậc 2: cội nguồn bắt đầu từ chính tôi. Bậc 3: sống với thực tại. Bậc 4: đặt ý rồi buông. Bậc 5 thầy không khuyến khích người mới; dùng đến bậc 3 là đủ. Không ai ở mãi một bậc: tuỳ hoàn cảnh mà dùng bậc nào. Đang gặp nguy hiểm thì dùng bậc 1 ngay." },
      { bieu: "🔄", ten: "Nút khởi động lại", hd: "Trước mỗi lần phân tích luôn có một khoảnh khắc chỉ thấy, chỉ nghe. Thử kéo dài khoảnh khắc đó.",
        lam: dungYen({ tinh: "Hít nhẹ một hơi. Trong vài giây, chỉ nghe những tiếng quanh bạn và chỉ thấy điều trước mắt, chưa phân tích gì.", giay: 6, nut: "Chỉ biết: mình đang nghe, đang thấy", xong: "Đó là nút khởi động lại. Kéo dài khoảnh khắc này ra thì nội tâm lắng xuống." }),
        nho: "Bậc 3 là \"nút khởi động lại\": trước mỗi lần phân tích, luôn có một khoảnh khắc chỉ thấy, chỉ nghe; kéo dài khoảnh khắc đó ra thì nội tâm lắng lại." },
      { bieu: "🎈", ten: "Đặt ý rồi buông", hd: "Đi qua ba bước của việc đặt ý rồi buông.",
        lam: lanLuot({ buoc: [["Bạn đang lo về một việc lớn chưa rõ hình. Khởi một ý muốn rõ ràng, chỉ một lần.", "Khởi ý một lần"], ["Không nghĩ tiếp. Khi lo lắng quay lại, nhắc mình: \"chỉ là một ý niệm mà thôi\".", "Nhắc mình"], ["Việc nào làm được thì vẫn làm, bình thường, như mọi ngày.", "Làm việc của hôm nay"]], xong: "Bạn đã đặt ý rồi buông, và vẫn làm việc của mình." }),
        nho: "Bậc 4: đặt ý rồi buông. Khởi một ý muốn rồi không nghĩ tiếp; giữ câu \"chỉ là một ý niệm mà thôi\" khi lo lắng, kẻo cố ép rõ hình thì càng thấy thiếu. Việc làm được thì vẫn rõ hình và hành động bình thường. Đặt ý không phải lý do để chi những khoản tiền lớn." },
      { bieu: "📒", ten: "Ghi nhận biết ơn", hd: "Mỗi ngày ghi nhận điều tốt đẹp ở người, ở công việc, ở cuộc sống. Chạm những điều bạn thấy được hôm nay.",
        lam: chonNhieu({ tinh: "Chọn ít nhất 3 điều:", min: 3, ds: ["Một người đã làm việc tốt cho mình hôm nay", "Công việc cho mình thu nhập và học hỏi", "Bữa ăn hôm nay", "Một lời nói tử tế mình nhận được", "Cơ thể vẫn làm việc cùng mình", "Một khoảnh khắc yên tĩnh"] }),
        nho: "Ghi nhận biết ơn: mỗi ngày ghi nhận điều tốt đẹp ở người, ở công việc, ở cuộc sống. Bậc 3, bậc 4 là phần khó; người mới không cần hiểu hết ngay." },
    ],
    hoi: [
      { c: "Bạn đang rất lo về một chuyện lớn chưa rõ hình. Theo bài, cách nào phù hợp?",
        d: ["Nghĩ đi nghĩ lại cho đến khi chắc chắn.", "Khởi ý muốn rõ ràng một lần rồi buông, và nhắc mình \"chỉ là một ý niệm mà thôi\".", "Bỏ hẳn, không nghĩ nữa."], dung: 1, g: "Đúng: đặt ý rồi buông, việc làm được thì vẫn làm." },
      { c: "Có người phê bình bạn rất gay gắt. Theo \"bậc 3\", bước đầu là gì?",
        d: ["Phân tích xem họ đúng hay sai.", "Chỉ biết \"mình đang nghe\", để cảm xúc lắng xuống rồi mới chọn cách trả lời.", "Im lặng và giận."], dung: 1, g: "Đúng: nút khởi động lại trước khi phân tích." },
      { c: "Đang băng qua đường và có xe lao tới. Theo bài, nên dùng bậc nào?",
        d: ["Bậc 1 (làm điều đúng, nên làm ngay).", "Bậc 4 (đặt ý rồi buông).", "Bậc 5."], dung: 0, g: "Đúng: gặp nguy hiểm thì dùng bậc 1 ngay." },
    ],
    chao: "Chặng 5, Trí tuệ tầng bậc. Có bậc dễ, có bậc khó; người mới dùng đến bậc 3 là đủ, không cần hiểu hết ngay.",
  };

  const chang6 = {
    the: [
      { bieu: "🍽️", ten: "Hiển nhiên hay biết ơn", hd: "Khi người thân giúp lâu ngày, ta dễ coi là hiển nhiên. Chạm những việc nhỏ bạn hay coi là hiển nhiên.",
        lam: chonNhieu({ tinh: "Chọn ít nhất 3 việc:", min: 3, ds: ["Mẹ nấu cơm mỗi ngày", "Con lấy ly nước cho mình", "Vợ/chồng lo việc nhà", "Cha mẹ nuôi mình lớn", "Đồng nghiệp giúp một tay", "Ai đó mở cửa giúp mình"] }),
        nho: "Trân trọng biết ơn là cảm động trước điều mình \"không xứng đáng có mà lại có\". Coi là hiển nhiên (\"cha mẹ phải nuôi, vợ phải lo\") là chỗ biết ơn biến mất, oán trách xuất hiện. Cách tập: cảm động trước một hành vi nhỏ, nói \"biết ơn\" khi người ta bù đắp cho mình, ôm người thân mỗi ngày. Biết ơn bài học chứ không biết ơn nghịch cảnh. Khi mình làm sai gây hại thì vẫn cần xin lỗi thật." },
      { bieu: "🧑‍🤝‍🧑", ten: "Chín dạng người giúp mình", hd: "Nhận ra họ là đã biết ơn họ. Chạm những dạng người bạn nhận ra đã từng có trong đời.",
        lam: chonNhieu({ tinh: "Chọn ít nhất 3 dạng người:", min: 3, ds: ["Cao nhân", "Quý nhân", "Nhân mạch", "Thần tài", "Nhân tài", "Minh sư", "Thầy cô", "Chuyên gia", "Thiện tri thức"] }),
        nho: "Chín dạng người giúp mình nên thành tựu: cao nhân, quý nhân, nhân mạch, thần tài, nhân tài, minh sư, thầy cô, chuyên gia, thiện tri thức. Nhận ra họ là đã biết ơn họ. Nếu chưa làm được gì cho họ thì ít nhất đừng oán trách họ." },
      { bieu: "🌊", ten: "Bao dung là gì?", hd: "Bao dung khác tha thứ, khoan dung và khác dung túng. Mỗi tình huống dưới đây là gì?",
        lam: phanLoai({ vong: ["Bao dung", "Khoan dung / tha thứ", "Dung túng"], th: [
          ["Không dính mắc vào điều đã xảy ra, vẫn nói rõ điều cần sửa.", 0], ["Nói là bỏ qua nhưng trong lòng vẫn còn \"người ấy có lỗi\".", 1, "Còn \"lỗi\" nhập vào mình thì chưa phải bao dung."],
          ["Phớt lờ nên lỗi cứ lặp lại.", 2], ["Tách con người ra khỏi chuyện đã xảy ra, không giữ hình ảnh \"họ có lỗi với tôi\".", 0],
          ["Cho qua mọi chuyện, không nhắc đến, dù điều xấu tái diễn.", 2]] }),
        nho: "Bao dung: không dính mắc vào điều xảy ra. Khác tha thứ, khoan dung (vẫn còn \"lỗi\" nhập vào mình) và khác dung túng (phớt lờ nên lỗi lặp lại). Bao dung dựa trên ba hiểu biết: mình giữ nội tâm hướng dương thì quả tốt về; quả này là duyên, không người này thì người khác; cội nguồn từ mình. Nhân quả không hồi tố: khi nhận một quả thì nhân đó đã hết; giữ hình ảnh \"người ấy có lỗi với tôi\" là tạo nhân mới. \"Cách đơn giản nhất để cứu lấy tương lai của mình là bao dung cho chính mình.\"" },
      { bieu: "🛡️", ten: "Bao dung và an toàn", hd: "Bao dung không có nghĩa là chịu đựng nguy hiểm. Chọn cách phù hợp.",
        lam: chonDung({ tinh: "Một người thân (hoặc một em nhỏ) đang bị đe doạ hay bạo hành. Bao dung ở đây nghĩa là gì?", d: [
          ["Tìm người có thẩm quyền để bảo vệ họ; bao dung không có nghĩa là chịu đựng nguy hiểm.", 1, "Đúng: an toàn của người bị hại đi trước, rồi mới nói đến bao dung."],
          ["Im lặng chịu đựng, coi như bài học.", 0, "Chịu đựng nguy hiểm không phải bao dung."],
          ["Chờ người kia tự đổi.", 0, "Người đang bị hại cần được bảo vệ ngay."]] }),
        nho: "Bao dung không có nghĩa là chịu đựng nguy hiểm. Nếu có người đang bị đe doạ, bạo hành, hãy tìm người có thẩm quyền giúp. Nếu ai đó có dấu hiệu trầm cảm nặng hoặc ý nghĩ tự hại, hãy giúp họ gặp chuyên gia." },
      { bieu: "🕊️", ten: "An vui là gì?", hd: "An vui không phải thứ bạn nghĩ. Chạm xem đâu là an vui, đâu không phải.",
        lam: phanLoai({ vong: ["Là an vui", "Không phải an vui"], th: [
          ["Biết mình đang nghe, thấy, nói, biết, và vẫn phản ứng phù hợp.", 0], ["Sống cô tịch, tránh mọi người.", 1], ["Nhàn hạ, không làm gì.", 1], ["Thờ ơ với mọi chuyện.", 1], ["Vẫn lo việc nhà, vẫn trò chuyện, nhưng biết mình đang làm.", 0]] }),
        nho: "An vui không phải cô tịch, không phải nhàn hạ, không phải thờ ơ. Là biết mình đang nghe, thấy, nói, biết, và vẫn phản ứng phù hợp. Khi nghe người khác kể khổ: đừng \"chìm\" vào, chỉ biết mình đang nghe, rồi hỏi \"Bạn muốn gì? Cần mình hỗ trợ gì?\". Cách này không thay hỗ trợ chuyên môn khi ai đó trầm cảm nặng." },
      { bieu: "🧭", ten: "Ba bước khi gặp vấn nạn", hd: "Gặp vấn nạn, đi theo ba bước. Chạm đúng thứ tự.",
        lam: xepThuTu({ de: "Một việc làm bạn rất giận vừa xảy ra. Chạm ba bước theo thứ tự:", ds: ["Biết và đón nhận điều đã xảy ra", "Bao dung: tách con người ra khỏi chuyện", "Biết ơn bài học"], xong: "Đón nhận, bao dung, biết ơn bài học." }),
        nho: "Khi gặp vấn nạn, đi ba bước: biết và đón nhận → bao dung (tách con người khỏi chuyện đã xảy ra) → biết ơn bài học." },
    ],
    hoi: [
      { c: "Mẹ nấu cơm mỗi ngày nên mình thấy bình thường. Theo bài, điều gì đang xảy ra?",
        d: ["Mẹ làm đúng bổn phận nên không cần cảm ơn.", "Mình đang coi là hiển nhiên, đó là chỗ biết ơn biến mất; tập cảm động trước việc nhỏ.", "Mình nên mua quà thật to."], dung: 1, g: "Đúng: cảm động trước một việc nhỏ là cách tập biết ơn." },
      { c: "Một đồng nghiệp làm hỏng việc của bạn, bạn rất giận. Cách đi ba bước đúng là gì?",
        d: ["Đón nhận việc đã xảy ra → bao dung (tách người khỏi chuyện) → biết ơn bài học.", "Cho qua ngay, coi như không có gì.", "Ghi nhớ lỗi của họ để lần sau không tin nữa."], dung: 0, g: "Đúng: đón nhận, bao dung, biết ơn bài học." },
      { c: "Bạn bè kể chuyện buồn rất nặng nề, bạn thấy mình cũng chùng xuống theo. Theo bài nên làm gì?",
        d: ["Khóc cùng họ cho họ thấy mình đồng cảm.", "Chỉ biết mình đang nghe, rồi hỏi \"Bạn muốn gì? Mình hỗ trợ gì được?\"; nếu họ có dấu hiệu tự hại thì giúp họ gặp chuyên gia.", "Khuyên họ đừng buồn nữa."], dung: 1, g: "Đúng: đừng chìm vào, hỏi họ cần gì, và nhờ chuyên gia khi cần." },
    ],
    chao: "Chặng 6, Ba tâm thái: an vui, bao dung, biết ơn. Chặng này có nhiều ý, cứ đi chậm. Nếu có điều gì nặng nề, hãy tìm người thật để được giúp.",
  };

  const chang7 = {
    the: [
      { bieu: "🪞", ten: "Chín điều của nhân cách", hd: "Nhân cách kiện toàn thể hiện qua chín điều đối với bản thân và người khác. Chạm ba điều bạn muốn tập nhiều nhất.",
        lam: chonNhieu({ tinh: "Chọn ít nhất 3 điều:", min: 3, ds: ["Vui vẻ", "Hy vọng", "Niềm tin", "Trí tuệ", "Trân trọng biết ơn", "Yêu thương", "Bao dung", "Khiêm tốn", "Chân thật"] }),
        nho: "Nhân cách kiện toàn thể hiện qua chín điều đối với bản thân và người khác: vui vẻ, hy vọng, niềm tin, trí tuệ, trân trọng biết ơn, yêu thương, bao dung, khiêm tốn, chân thật." },
      { bieu: "🏡", ten: "Thế nào là thành công?", hd: "Chọn câu đúng theo bài.",
        lam: chonDung({ tinh: "Theo bài, làm người thành công là khi nào?", d: [
          ["Khi người khác thích ở gần mình.", 1, "Đúng. Làm mẹ thành công là con thích ở gần mẹ."], ["Khi có nhiều tiền nhất.", 0, "Thử lại: bài nói về chỗ đứng trong lòng người khác."], ["Khi luôn thắng trong tranh luận.", 0, "Thử lại: thắng tranh luận có khi làm người ta xa mình."]] }),
        nho: "Làm người thành công là khi người khác thích ở gần mình. Làm mẹ thành công là con thích ở gần mẹ. Giàu năng lực là \"trưởng thành hơn người\"; thành công phụ thuộc phần lớn vào quan niệm và quan hệ, phần chuyên môn là một phần nhỏ." },
      { bieu: "🌾", ten: "Cây lúa và nút like", hd: "Khiêm tốn có hai hình ảnh: cây lúa và nút \"like\". Chọn cách khiêm tốn.",
        lam: chonDung({ tinh: "Đồng nghiệp làm một việc giỏi hơn bạn. Cách nào là khiêm tốn theo bài?", d: [
          ["Bấm \"like\" thật lòng: thừa nhận họ giỏi hơn, và vui khi người đồng hành giỏi lên.", 1, "Đúng: như nút like, như cây lúa biết cúi xuống đúng lúc."], ["Tìm lỗi nhỏ của họ để giữ thể diện.", 0, "Thử lại."], ["Giấu tài của mình để không ai để ý.", 0, "Khiêm tốn không phải là giấu mình; cây lúa vẫn vươn lên đúng lúc."]] }),
        nho: "Khiêm tốn qua hai hình ảnh: cây lúa (vươn lên đúng lúc, cúi xuống phù hợp) và nút \"like\" (thừa nhận người khác giỏi hơn mình). Dấu hiệu: người đồng hành với mình trở nên giỏi hơn." },
      { bieu: "👁️", ten: "Chân thật", hd: "Chạm ba cách người khác thấy mình chân thật (có ý không nằm trong bài).",
        lam: chonDungNhieu({ tinh: "Chạm những dấu hiệu của chân thật:", ds: [["Ánh mắt đơn giản", 1], ["Lời nói ít suy nghĩ thêm thắt", 1], ["Lắng nghe ít suy nghĩ phán xét", 1], ["Nói thẳng mọi điều mình nghĩ", 0], ["Giữ nguyên tính cách, không đổi", 0]], xong: "Đủ ba dấu hiệu: ánh mắt, lời nói, lắng nghe." }),
        nho: "Chân thật: ba cách người khác thấy mình chân thật là ánh mắt đơn giản, lời nói ít suy nghĩ thêm thắt, lắng nghe ít suy nghĩ phán xét. Không phải giữ nguyên tính cách." },
      { bieu: "🎒", ten: "Năm ý mang đi", hd: "Sau cả hành trình, chạm những ý bạn muốn mang theo.",
        lam: chonNhieu({ tinh: "Chọn ít nhất 3 ý:", min: 3, ds: ["Đổi bên trong thì bên ngoài đổi", "Không có \"lỗi của ai\"", "Làm lớn điều tốt nơi người thân và lòng biết ơn", "Gặp vấn nạn: đón nhận, bao dung, biết ơn", "Làm người trước, làm việc sau"] }),
        nho: "Năm ý mang đi: đổi bên trong thì bên ngoài đổi; không có \"lỗi của ai\"; làm lớn điều tốt nơi người thân và lòng biết ơn; gặp vấn nạn thì đón nhận, bao dung, biết ơn; làm người trước, làm việc sau." },
    ],
    hoi: [
      { c: "Bạn giỏi chuyên môn nhưng đồng nghiệp ngại làm việc chung. Theo bài, điều cần chăm trước là gì?",
        d: ["Học thêm chuyên môn.", "Nhân cách và cách làm người: để người ta thấy thoải mái, được ghi nhận khi ở gần mình.", "Làm việc một mình cho yên."], dung: 1, g: "Đúng: làm người trước, làm việc sau." },
      { c: "Hình ảnh nào mô tả khiêm tốn trong bài?",
        d: ["Cây tre luôn thẳng đứng.", "Cây lúa: vươn lên đúng lúc, cúi xuống phù hợp.", "Hòn đá không bị lay động."], dung: 1, g: "Đúng: cây lúa." },
      { c: "\"Chân thật\" theo bài thể hiện ra ngoài như thế nào?",
        d: ["Nói thẳng mọi điều mình nghĩ.", "Ánh mắt đơn giản, lời nói và lắng nghe ít thêm thắt suy nghĩ phán xét.", "Không bao giờ thay đổi tính cách."], dung: 1, g: "Đúng: đơn giản, ít thêm thắt, ít phán xét." },
    ],
    chao: "Chặng 7, Nhân cách, chặng cuối. Cùng nhìn lại chín điều của một con người đáng mến, rồi mang năm ý đi tiếp.",
  };

  return [chang2, chang3, chang4, chang5, chang6, chang7];
};
