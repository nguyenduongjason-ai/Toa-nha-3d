import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const doc = (p) => readFileSync(new URL("../public/" + p, import.meta.url), "utf8");
const window = {};
vm.runInNewContext(doc("chuoi-ngay.js") + "\n" + doc("kho-tu.js"), { window });
const K = window.KhoTu;
const J = (x) => JSON.parse(JSON.stringify(x));

// Kho giả 30 từ, câu ví dụ chứa từ (từ thứ 3 có dạng chia "-s", từ thứ 5 không có trong câu).
const TU = Array.from({ length: 30 }, (_, i) => ({
  tu: "w" + String.fromCharCode(97 + (i % 26)) + (i >= 26 ? "z" : ""),
  nghia: "nghĩa " + i,
  vd: "I like the w" + String.fromCharCode(97 + (i % 26)) + (i >= 26 ? "z" : "") + (i === 2 ? "s" : "") + " a lot.",
  vd_vi: "câu " + i,
  hang: 100 + i,
}));
TU[4].vd = "Nothing here.";
const KHO = { nhom: [{ so: 1, ten: "Nhóm 1", tu: TU.slice(0, 20) }, { so: 2, ten: "Nhóm 2", tu: TU.slice(20) }] };
const ngauNhien = (hat = 1) => () => ((hat = (hat * 16807) % 2147483647) / 2147483647);
const D0 = "2026-12-10";

test("lượt đầu: 10 từ mới theo thứ tự, mỗi từ 2 câu, có ghép cặp, đáp án nằm trong lựa chọn", () => {
  const td = {};
  const p = K.phien(KHO, td, D0, ngauNhien());
  assert.deepEqual(J(p.moi.map((x) => x.tu)), TU.slice(0, 10).map((x) => x.tu));
  assert.equal(p.on.length, 0);
  const theoTu = p.cau.filter((q) => q.tu);
  assert.equal(theoTu.length, 20);
  for (const q of p.cau) {
    if (q.loai === "ghep_cap") { assert.equal(q.cap.length, 5); assert.equal(q.tu, undefined); continue; }
    assert.ok(q.chon.includes(q.dung), q.id);
    assert.equal(new Set(q.chon).size, 4, q.id);
  }
  const dien = p.cau.find((q) => q.id === "k:wc:dien");
  assert.equal(dien.cau, "I like the ___ a lot.");
  assert.equal(dien.dung, "wcs");                          // giữ dạng chia trong câu
  assert.ok(p.cau.find((q) => q.id === "k:we:tu"));        // không có trong câu ví dụ thì chọn từ
  assert.equal(new Set(p.cau.map((q) => q.id)).size, p.cau.length);
});

test("chọn 5 hoặc 15 từ mới mỗi ngày; đã học đủ hôm nay thì không thêm từ mới", () => {
  const td = {};
  assert.equal(K.datMoiNgay(td, 7), false);
  assert.ok(K.datMoiNgay(td, 5));
  let p = K.phien(KHO, td, D0, ngauNhien());
  assert.equal(p.moi.length, 5);
  K.capNhat(td, p.cau, [], D0, 1);
  assert.equal(K.moiHomNay(td, D0), 5);
  assert.equal(K.phien(KHO, td, D0, ngauNhien()).moi.length, 0);
  K.datMoiNgay(td, 15);
  p = K.phien(KHO, td, D0, ngauNhien());
  assert.deepEqual(J(p.moi.map((x) => x.tu)), TU.slice(5, 15).map((x) => x.tu));
});

test("lịch ôn: đúng thì 1, 3, 7, 14, 30 ngày; sai thì mai; thuộc khi qua mốc 7 ngày", () => {
  const td = {};
  K.datMoiNgay(td, 5);
  let p = K.phien(KHO, td, D0, ngauNhien());
  const sai = p.cau.filter((q) => q.tu === "wb").map((q) => q.id).slice(0, 1);
  K.capNhat(td, p.cau, sai, D0, 1);
  assert.deepEqual(J(td.kho.tu.wa), { m: 1, h: "2026-12-11", d: D0, t: 1 });
  assert.deepEqual(J(td.kho.tu.wb), { m: 0, h: "2026-12-11", d: D0, t: 1 });  // một câu sai là cả từ sai
  assert.equal(K.soCanOn(td, D0), 0);
  assert.equal(K.soCanOn(td, "2026-12-11"), 5);

  // Ôn đúng liên tục: mức 1 → 3 ngày, mức 2 → 7 ngày, mức 3 → đã thuộc.
  let ngay = "2026-12-11";
  for (const [moc, m] of [["2026-12-14", 2], ["2026-12-21", 3], ["2027-01-04", 4]]) {
    p = K.phien(KHO, { kho: { ...td.kho, moi_ngay: 5, tu: { wa: td.kho.tu.wa } } }, ngay, ngauNhien());
    const q = p.cau.filter((x) => x.tu === "wa");
    assert.equal(q.length, 1);                                // từ ôn chỉ 1 câu
    K.capNhat(td, q, [], ngay, 2);
    assert.equal(td.kho.tu.wa.h, moc);
    assert.equal(td.kho.tu.wa.m, m);
    assert.equal(td.kho.tu.wa.d, D0);                        // giữ ngày học lần đầu
    ngay = moc;
  }
  assert.equal(K.soDaThuoc(td), 1);
  assert.equal(K.soDaHoc(td), 5);
});

test("ôn trước từ quá hạn lâu nhất, tối đa 20 từ, rồi mới tới từ mới", () => {
  const tu = {};
  TU.slice(0, 25).forEach((x, i) => { tu[x.tu] = { m: 1, h: i < 3 ? "2026-12-01" : "2026-12-09", d: "2026-12-01", t: 1 }; });
  tu.wa.h = "2026-12-05";
  const p = K.phien(KHO, { kho: { tu } }, D0, ngauNhien());
  assert.equal(p.on.length, 20);
  assert.deepEqual(J(p.on.slice(0, 3).map((x) => x.tu)), ["wb", "wc", "wa"]);
  assert.deepEqual(J(p.moi.map((x) => x.tu)), TU.slice(25).map((x) => x.tu));   // 5 từ còn lại chưa học
});

test("gộp hai bản: mỗi từ lấy bản cập nhật sau, giữ số từ mới mỗi ngày của bản mới", () => {
  const cu = { tu: { wa: { m: 2, h: "2026-12-20", d: D0, t: 5 }, wb: { m: 1, h: "2026-12-11", d: D0, t: 9 } }, moi_ngay: 5 };
  const moi = { tu: { wa: { m: 0, h: "2026-12-11", d: D0, t: 8 }, wb: { m: 3, h: "2026-12-30", d: D0, t: 2 }, wc: { m: 1, h: "2026-12-11", d: D0, t: 3 } }, moi_ngay: 15 };
  const g = J(K.gop(cu, moi));
  assert.equal(g.tu.wa.t, 8);
  assert.equal(g.tu.wb.t, 9);
  assert.ok(g.tu.wc);
  assert.equal(g.moi_ngay, 15);
  assert.equal(J(K.gop(cu, {})).moi_ngay, 5);
});

test("kho-tu.json (nếu đã dựng): đủ từ, có nghĩa và câu ví dụ, không trùng với từ của khóa", { skip: !existsSync(new URL("../public/tieng-anh-nguoi-lon/kho-tu.json", import.meta.url)) }, () => {
  const kho = JSON.parse(doc("tieng-anh-nguoi-lon/kho-tu.json"));
  const D = JSON.parse(doc("tieng-anh-nguoi-lon/bai.json"));
  const ds = K.dsTu(kho);
  assert.ok(ds.length >= 1000, "ít nhất 1.000 từ");
  const khoa = new Set(D.bai.flatMap((b) => b.tu_vung.map((x) => x.tu.toLowerCase())));
  const thay = new Set();
  for (const x of ds) {
    assert.ok(x.tu && x.nghia && x.vd && x.vd_vi, x.tu);
    assert.ok(!khoa.has(x.tu.toLowerCase()), "trùng từ cốt lõi: " + x.tu);
    assert.ok(!thay.has(x.tu), "trùng: " + x.tu);
    thay.add(x.tu);
  }
  const p = window.KhoTu.phien(kho, {}, D0, ngauNhien());
  assert.equal(p.moi.length, 10);
  for (const q of p.cau) if (q.chon) assert.ok(q.chon.includes(q.dung), q.id);
});
