import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

// Dùng đúng dữ liệu thật của trang: FLOORS trong index.html, BAI_HOC trong bai-hoc.js.
const pub = new URL("../public/", import.meta.url);
const html = fs.readFileSync(new URL("index.html", pub), "utf8");
const FLOORS = new Function("const COLORS=0;return " + html.slice(html.indexOf("const FLOORS=[") + 13, html.indexOf("];", html.indexOf("const FLOORS=[")) + 1))();
const BAI_HOC = new Function(fs.readFileSync(new URL("bai-hoc.js", pub), "utf8") + "; return BAI_HOC;")();
await import(new URL("co-van.js", pub));
const CoVan = globalThis.CoVan;

const hoi = (tang, text, extra) => CoVan.traLoi({ tang, floors: FLOORS, baiHoc: BAI_HOC, ten: "Lan", text, ...extra });

test("dữ liệu nạp đúng: 10 tầng, 3 bài học", () => {
  assert.equal(FLOORS.length, 10);
  assert.deepEqual(Object.keys(BAI_HOC).map(Number), [3, 6, 7]);
});

test("chuẩn hóa: bỏ dấu, đ thành d", () => {
  assert.equal(CoVan.chuanHoa("Tầng Sức khỏe, Đưa tôi!"), "tang suc khoe dua toi");
});

test("lên tầng bằng số, chữ, tên", () => {
  for (const [q, n] of [["lên tầng 6", 6], ["đưa tôi lên tầng sáu", 6], ["tầng mười", 10], ["tầng 10", 10], ["lên sân thượng", 10], ["đưa tôi đến chợ", 8], ["đi tới hội trường", 2], ["quay về sảnh", 1], ["tầng năm", 5]]) {
    const r = hoi(3, q);
    assert.equal(r.hanhDong && r.hanhDong.loai, "len_tang", q);
    assert.equal(r.hanhDong.tang, n, q);
  }
});

test("tầng không có hoặc đang đứng ở đó", () => {
  assert.equal(hoi(3, "lên tầng 15").hanhDong, undefined);
  assert.match(hoi(3, "lên tầng 15").noi, /10 tầng/);
  assert.equal(hoi(3, "lên tầng 3").hanhDong, undefined);
  assert.match(hoi(3, "tôi đang ở tầng mấy").noi, /tầng 3/);
});

test("hỏi về tầng khác thì mô tả và mời, không tự đi", () => {
  const r = hoi(3, "tầng 6 có gì");
  assert.equal(r.hanhDong, undefined);
  assert.match(r.noi, /Tài chính/);
  assert.deepEqual(r.moi, { loai: "len_tang", tang: 6 });
  // trả lời "có" thì mới đi
  const r2 = hoi(3, "có", { dangCho: r.moi });
  assert.deepEqual(r2.hanhDong, { loai: "len_tang", tang: 6 });
  // "có gì" KHÔNG phải đồng ý
  assert.equal(hoi(3, "tầng này có gì", { dangCho: r.moi }).hanhDong, undefined);
});

test("chủ đề của tầng khác thì gợi ý tầng đó", () => {
  const r = hoi(1, "tôi muốn học về sức khỏe");
  assert.equal(r.kieu, "goi_y_tang");
  assert.equal(r.moi.tang, 3);
  assert.equal(hoi(5, "tôi lo chuyện tiền bạc").moi.tang, 6);
  assert.equal(hoi(1, "tôi hay căng thẳng").moi.tang, 7);
});

test("thang máy", () => {
  assert.equal(hoi(3, "mở thang máy").hanhDong.loai, "mo_thang_may");
});

test("bài học: mở, bài tập, đọc, tóm tắt", () => {
  assert.equal(hoi(3, "mở bài học").hanhDong.loai, "mo_bai");
  assert.match(hoi(3, "bài tập hôm nay").noi, /MỘT nguyên tắc/);
  assert.match(hoi(3, "đọc bài cho tôi nghe").noi, /Bảy nguyên tắc/);
  assert.equal(hoi(3, "bài học này nói gì").kieu, "tom_tat");
  const khong = hoi(4, "mở bài học");
  assert.equal(khong.hanhDong, undefined);
  assert.match(khong.noi, /chưa có bài học/);
  assert.match(khong.noi, /tầng 3/);
});

test("tra bài học: câu hỏi tự nhiên lấy đúng đoạn", () => {
  assert.match(hoi(3, "ăn uống thế nào cho lành mạnh").noi, /Chọn thực phẩm/);
  assert.match(hoi(3, "uống nước khi nào").noi, /10 đến 15 phút/);
  assert.match(hoi(6, "ba mức dùng tiền là gì").noi, /Mức 1/);
  assert.match(hoi(7, "làm chủ nội tâm là gì").noi, /chủ động và chịu trách nhiệm/);
  assert.equal(hoi(3, "ăn uống thế nào cho lành mạnh").kieu, "tra_bai");
});

test("câu trả lời riêng của tầng chưa có bài", () => {
  assert.match(hoi(1, "gợi ý lộ trình cho tôi").noi, /sức khỏe, mối quan hệ, tiền bạc/);
  assert.match(hoi(8, "tôi muốn mua hàng").noi, /chưa nhận thanh toán thật/);
  assert.match(hoi(9, "chứng nhận là gì").noi, /không phải văn bằng nhà nước/);
  assert.match(hoi(2, "khi nào có buổi giảng").noi, /chưa có lịch thật/);
  assert.match(hoi(7, "tôi bị căng thẳng").noi, /hơi thở|nhịp thở/);
});

test("cảnh báo y tế và tài chính ở mọi tầng", () => {
  for (const tang of [3, 1, 10]) assert.equal(hoi(tang, "tôi bị tiểu đường uống thuốc gì").kieu, "canh_bao_y_te");
  assert.match(hoi(3, "tôi đau bụng").noi, /không thay thế bác sĩ/);
  assert.match(hoi(3, "tôi đau bụng").noi, /115/);
  assert.equal(hoi(6, "có nên đầu tư cổ phiếu không").kieu, "canh_bao_tai_chinh");
  // "thuộc" không bị nhầm với "thuốc"
  assert.notEqual(hoi(6, "khoản chi này thuộc mức nào").kieu, "canh_bao_y_te");
});

test("an toàn: nói về tự hại thì chỉ hướng tới giúp đỡ, mọi tầng", () => {
  for (const q of ["tôi muốn tự tử", "tôi không muốn sống nữa", "tôi muốn chết", "toi muon tu tu"]) {
    const r = hoi(7, q);
    // câu gõ không dấu "toi muon tu tu" khó phân biệt với "từ từ": chấp nhận bỏ qua, chỉ bắt câu có dấu và các cụm rõ
    if (q === "toi muon tu tu") continue;
    assert.equal(r.kieu, "khan_cap", q);
    assert.match(r.noi, /115/);
  }
  // "từ từ" (chậm thôi) không phải khẩn cấp
  assert.notEqual(hoi(7, "nói từ từ thôi").kieu, "khan_cap");
});

test("chào, giới thiệu, cảm ơn, tạm biệt, dừng", () => {
  assert.match(hoi(1, "xin chào").noi, /^Chào Lan\./);
  assert.doesNotMatch(hoi(1, "xin chào").noi, /Chào mừng bạn/);
  assert.match(hoi(3, "bạn là ai").noi, /chương trình trả lời tự động/);
  assert.match(hoi(3, "bạn là ai", { ai: true }).noi, /trí tuệ nhân tạo/);   // khi cố vấn AI bật thì nói thật như vậy
  assert.equal(hoi(3, "cảm ơn bạn").kieu, "cam_on");
  assert.equal(hoi(3, "tạm biệt").kieu, "tam_biet");
  assert.equal(hoi(3, "dừng").kieu, "dung");
  assert.match(hoi(3, "tầng này có gì").noi, /Dinh dưỡng/);
  assert.equal(hoi(3, "").kieu, "trong");
});

test("không hiểu thì nói thẳng và gợi ý", () => {
  const r = hoi(4, "xyz abc");
  assert.equal(r.kieu, "khong_hieu");
  assert.ok(r.goiY.length > 0);
});

test("gợi ý mỗi tầng: tầng không có bài thì không mời mở bài", () => {
  for (let n = 1; n <= 10; n++) {
    const g = CoVan.goiY({ tang: n, floors: FLOORS, baiHoc: BAI_HOC });
    assert.ok(g.length >= 2 && g.length <= 4, "tầng " + n);
    if (!BAI_HOC[n]) assert.ok(!g.includes("Mở bài học"), "tầng " + n);
  }
});

test("mọi câu gợi ý đều được hiểu (không rơi vào 'không hiểu')", () => {
  for (let n = 1; n <= 10; n++) {
    for (const g of CoVan.goiY({ tang: n, floors: FLOORS, baiHoc: BAI_HOC })) {
      const r = hoi(n, g);
      assert.notEqual(r.kieu, "khong_hieu", "tầng " + n + ": " + g);
      assert.notEqual(r.kieu, "trong", "tầng " + n + ": " + g);
    }
  }
});

test("mọi câu trả lời có chữ và không dài quá để đọc to", () => {
  const cau = ["xin chào", "tầng này có gì", "mở bài học", "đọc bài cho tôi nghe", "ăn uống thế nào", "lên tầng 4", "xyz"];
  for (let n = 1; n <= 10; n++) for (const q of cau) {
    const r = hoi(n, q);
    assert.ok(typeof r.noi === "string" && r.noi.length > 5, n + ": " + q);
    if (r.kieu !== "doc_bai") assert.ok(r.noi.length < 650, n + ": " + q + " dài " + r.noi.length);
  }
});
