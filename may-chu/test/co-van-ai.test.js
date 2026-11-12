import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import Anthropic from "@anthropic-ai/sdk";
import { TANG, taoHeThong, docYeuCau, taoTinNhan, lamSachTraLoi, hoiAI, MO_HINH_MAC_DINH } from "../src/co-van-ai.js";
import { HanMuc } from "../src/han-muc.js";

// Khách Claude GIẢ: không gọi mạng, không tốn tiền.
const gia = (phanHoi) => { const goi = []; return { goi, messages: { create: async (p) => { goi.push(p); if (phanHoi instanceof Error) throw phanHoi; return phanHoi; } } }; };
const loiKieu = (Lop) => Object.assign(Object.create(Lop.prototype), { status: 0, message: "giả" });
const tra = (text, extra) => ({ stop_reason: "end_turn", content: [{ type: "thinking", thinking: "" }, { type: "text", text }], ...extra });

test("bảng tầng của máy chủ khớp FLOORS trong index.html (không để lệch tên)", () => {
  const html = fs.readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
  const i = html.indexOf("const FLOORS=[");
  const FLOORS = new Function("return " + html.slice(i + 13, html.indexOf("];", i) + 1))();
  assert.equal(TANG.length, FLOORS.length);
  TANG.forEach(([ten], k) => assert.equal(ten, FLOORS[k].name, "tầng " + (k + 1)));
});

test("lời nhắc hệ thống: có luật an toàn, chủ đề tầng, và bài học đúng tầng", () => {
  const s3 = taoHeThong(3);
  assert.match(s3, /tầng 3, "Sức khỏe"/);
  assert.match(s3, /115/);
  assert.match(s3, /không phải người thật/);
  assert.match(s3, /Bảy nguyên tắc ăn uống lành mạnh/);   // bài học tầng 3 từ public/bai-hoc.js
  assert.match(s3, /chưa được giảng viên duyệt/);
  const s4 = taoHeThong(4);
  assert.doesNotMatch(s4, /Tài liệu của tầng này/);        // tầng 4 chưa có bài
  assert.doesNotMatch(s4, /undefined/);
  for (let n = 1; n <= 10; n++) assert.doesNotMatch(taoHeThong(n), /undefined|null/);
});

test("docYeuCau: kiểm tra dữ liệu từ trình duyệt", () => {
  assert.equal(docYeuCau(null), null);
  assert.equal(docYeuCau({ tang: 0, text: "a" }), null);
  assert.equal(docYeuCau({ tang: 11, text: "a" }), null);
  assert.equal(docYeuCau({ tang: "3", text: "a" }).tang, 3);
  assert.equal(docYeuCau({ tang: 3.5, text: "a" }), null);
  assert.equal(docYeuCau({ tang: 3, text: "   " }), null);
  assert.equal(docYeuCau({ tang: 3, text: 42 }), null);
  assert.equal(docYeuCau({ tang: 3, text: "x".repeat(500) }).text.length, 200);
  assert.equal(docYeuCau({ tang: 3, text: "a\u0000b\nc" }).text, "a b c");
  const r = docYeuCau({ tang: 3, text: "hỏi", ls: [["u", "1"], ["c", "2"], ["x", "bad"], ["u", ""], { r: "u", t: "3" }, ["u", "4"], ["c", "5"], ["u", "6"], ["c", "7"]] });
  assert.ok(r.ls.length <= 6);
  assert.ok(r.ls.every(([k]) => k === "u" || k === "c"));
});

test("taoTinNhan: bắt đầu bằng người dùng, kết thúc bằng câu hiện tại", () => {
  const m = taoTinNhan([["c", "chào"], ["u", "a"], ["c", "b"]], "câu mới");
  assert.equal(m[0].role, "user");
  assert.equal(m[0].content, "a");
  assert.deepEqual(m[m.length - 1], { role: "user", content: "câu mới" });
  assert.deepEqual(taoTinNhan([], "x"), [{ role: "user", content: "x" }]);
});

test("lamSachTraLoi: bỏ markdown, gộp dòng, không quá dài", () => {
  assert.equal(lamSachTraLoi("**Chào** bạn!\n\n- một\n- hai"), "Chào bạn! một hai");
  assert.equal(lamSachTraLoi("  # Tiêu đề\n`code`  "), "Tiêu đề code");
  assert.equal(lamSachTraLoi(null), "");
  const dai = "Câu một khá dài. ".repeat(80);
  const s = lamSachTraLoi(dai);
  assert.ok(s.length <= 700 && /\.$/.test(s));
});

test("hoiAI: gọi đúng tham số và trả câu trả lời sạch", async () => {
  const c = gia(tra("**Bạn nên ăn chậm,** nhai kỹ. Đó là một trong bảy nguyên tắc."));
  const r = await hoiAI({ env: {}, tang: 3, text: "ăn thế nào", ls: [["u", "chào"], ["c", "Chào bạn"]], client: c });
  assert.deepEqual(r, { ok: true, noi: "Bạn nên ăn chậm, nhai kỹ. Đó là một trong bảy nguyên tắc." });
  const p = c.goi[0];
  assert.equal(p.model, MO_HINH_MAC_DINH);
  assert.equal(p.model, "claude-haiku-5-5");
  assert.equal(p.output_config.effort, "low");
  assert.ok(p.max_tokens >= 1000, "phải chừa chỗ cho phần suy nghĩ");
  assert.equal(p.thinking, undefined, "không gửi cấu hình thinking nào (mô hình tự dùng adaptive)");
  assert.equal(p.temperature, undefined, "mô hình mới không nhận temperature");
  assert.match(p.system, /Sức khỏe/);
  assert.equal(p.messages[p.messages.length - 1].content, "ăn thế nào");
});

test("hoiAI: đổi mô hình bằng biến CLAUDE_MODEL", async () => {
  const c = gia(tra("ok"));
  await hoiAI({ env: { CLAUDE_MODEL: "claude-opus-5-5" }, tang: 1, text: "x", ls: [], client: c });
  assert.equal(c.goi[0].model, "claude-opus-5-5");
});

test("hoiAI: từ chối, rỗng, và các loại lỗi đều trả ok:false (trình duyệt sẽ dùng kịch bản)", async () => {
  const hoi = (c) => hoiAI({ env: {}, tang: 3, text: "x", ls: [], client: c });
  assert.deepEqual(await hoi(gia(tra("...", { stop_reason: "refusal" }))), { ok: false, loi: "tu_choi" });
  assert.deepEqual(await hoi(gia({ stop_reason: "end_turn", content: [{ type: "thinking", thinking: "" }] })), { ok: false, loi: "rong" });
  assert.equal((await hoi(gia(loiKieu(Anthropic.AuthenticationError)))).loi, "khoa");
  assert.equal((await hoi(gia(loiKieu(Anthropic.PermissionDeniedError)))).loi, "khoa");
  assert.equal((await hoi(gia(loiKieu(Anthropic.RateLimitError)))).loi, "ban");
  assert.equal((await hoi(gia(loiKieu(Anthropic.APIConnectionError)))).loi, "mang");
  assert.equal((await hoi(gia(loiKieu(Anthropic.InternalServerError)))).loi, "loi");
  assert.equal((await hoi(gia(new Error("lạ")))).loi, "loi");
});

// ----- hạn mức -----
function doGia() {
  const kv = new Map();
  return { storage: { get: async (k) => kv.get(k), put: async (k, v) => { kv.set(k, JSON.parse(JSON.stringify(v))); } } };
}
const han = (d, ip, ngay, gio) => d.fetch(new Request("https://han/", { method: "POST", body: JSON.stringify({ ip, ngay, gio }) })).then((r) => r.json());

test("hạn mức: mỗi IP mỗi giờ và tổng mỗi ngày", async () => {
  let t = Date.UTC(2026, 10, 6, 3, 0, 0);   // 10:00 giờ Việt Nam
  const d = new HanMuc(doGia(), {}, () => t);
  assert.equal((await han(d, "1.1.1.1", 100, 2)).ok, true);
  assert.equal((await han(d, "1.1.1.1", 100, 2)).ok, true);
  assert.deepEqual(await han(d, "1.1.1.1", 100, 2), { ok: false, loi: "het_gio" });
  assert.equal((await han(d, "2.2.2.2", 100, 2)).ok, true, "IP khác không bị ảnh hưởng");
  t += 3600 * 1000;                         // sang giờ sau
  assert.equal((await han(d, "1.1.1.1", 100, 2)).ok, true);
});

test("hạn mức: hết ngày thì dừng tất cả, sang ngày mới (giờ Việt Nam) thì đếm lại", async () => {
  let t = Date.UTC(2026, 10, 6, 10, 0, 0);  // 17:00 ngày 6 giờ Việt Nam
  const d = new HanMuc(doGia(), {}, () => t);
  assert.equal((await han(d, "a", 3, 99)).ok, true);
  assert.equal((await han(d, "b", 3, 99)).ok, true);
  assert.equal((await han(d, "c", 3, 99)).ok, true);
  assert.deepEqual(await han(d, "d", 3, 99), { ok: false, loi: "het_ngay" });
  t = Date.UTC(2026, 10, 6, 16, 59, 0);     // vẫn là 23:59 ngày 6
  assert.equal((await han(d, "e", 3, 99)).loi, "het_ngay");
  t = Date.UTC(2026, 10, 6, 17, 1, 0);      // 00:01 ngày 7 giờ Việt Nam
  assert.equal((await han(d, "e", 3, 99)).ok, true);
});

test("hạn mức: đặt bằng 0 thì tắt hẳn AI", async () => {
  const d = new HanMuc(doGia(), {}, () => Date.now());
  assert.equal((await han(d, "x", 0, 20)).loi, "het_ngay");
  assert.equal((await han(d, "x", 300, 0)).loi, "het_gio");
});
