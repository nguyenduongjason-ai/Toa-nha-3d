import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const doc = (p) => readFileSync(new URL("../public/" + p, import.meta.url), "utf8");
const window = {};
vm.runInNewContext(doc("chuoi-ngay.js"), { window });
const C = window.ChuoiNgay;
const J = (x) => JSON.parse(JSON.stringify(x));
const D = JSON.parse(doc("tieng-anh-nguoi-lon/bai.json"));
// 2026-12-07 là thứ Hai (tuần 2026-W50).
const dat = (...ngay) => ({ dat_ngay: Object.fromEntries(ngay.map((d) => [d, 1])) });

test("ngày và tuần", () => {
  assert.equal(C.congNgay("2026-12-31", 1), "2027-01-01");
  assert.equal(C.congNgay("2026-03-01", -1), "2026-02-28");
  assert.equal(C.tuanCua("2026-12-07"), "2026-W50");
  assert.equal(C.tuanCua("2026-12-13"), "2026-W50");     // Chủ nhật vẫn cùng tuần
  assert.equal(C.tuanCua("2026-12-14"), "2026-W51");
  assert.equal(C.tuanCua("2027-01-01"), "2026-W53");     // đầu năm thuộc tuần cuối năm trước
  assert.equal(C.ngayCua(new Date(2026, 11, 10, 23, 59)), "2026-12-10");
});

test("điểm: mỗi câu đúng 1 điểm, xong lượt thêm 5, đạt mục tiêu thì ghi ngày", () => {
  const td = {};
  assert.equal(C.congDiem(td, { dung: 10, tong: 12 }, "2026-12-10"), 15);
  assert.equal(td.dat_ngay?.["2026-12-10"], undefined);  // mục tiêu mặc định 20
  assert.equal(C.congDiem(td, { dung: 0, tong: 10 }, "2026-12-10"), 5);
  assert.equal(td.xp_ngay["2026-12-10"], 20);
  assert.equal(td.dat_ngay["2026-12-10"], 1);
  assert.equal(C.congDiem(td, { dung: 99, tong: 10 }, "2026-12-11"), 15);   // không tin số đúng lớn hơn số câu
  assert.equal(C.congDiem(td, { dung: 0, tong: 0 }, "2026-12-11"), 0);
  assert.equal(C.datMucTieu(td, 25), false);
  assert.equal(C.datMucTieu(td, 10, "2026-12-11"), true);                    // hạ mục tiêu: hôm nay đạt luôn
  assert.equal(td.dat_ngay["2026-12-11"], 1);
});

test("chuỗi: hôm nay chưa học không làm đứt chuỗi", () => {
  assert.equal(C.chuoi({}, "2026-12-10").so, 0);
  const td = dat("2026-12-08", "2026-12-09");
  assert.equal(C.chuoi(td, "2026-12-10").so, 2);
  assert.equal(C.chuoi(td, "2026-12-10").homNayDat, false);
  td.dat_ngay["2026-12-10"] = 1;
  assert.equal(C.chuoi(td, "2026-12-10").so, 3);
});

test("chuỗi: mỗi tuần nghỉ phép được 1 ngày, nghỉ 2 ngày trong một tuần thì mất chuỗi", () => {
  let c = C.chuoi(dat("2026-12-07", "2026-12-09", "2026-12-10"), "2026-12-10");   // nghỉ thứ Ba
  assert.equal(c.so, 3);
  assert.deepEqual(J(c.nghi), ["2026-12-08"]);
  assert.equal(c.conNghiTuanNay, false);
  c = C.chuoi(dat("2026-12-07", "2026-12-10"), "2026-12-10");                      // nghỉ thứ Ba và thứ Tư
  assert.equal(c.so, 1);
  assert.equal(c.conNghiTuanNay, false);
  c = C.chuoi(dat("2026-12-05", "2026-12-07", "2026-12-08"), "2026-12-08");        // nghỉ Chủ nhật tuần trước
  assert.equal(c.so, 3);
  assert.equal(c.conNghiTuanNay, true);
  c = C.chuoi(dat("2026-12-04", "2026-12-07"), "2026-12-08");                      // nghỉ T7+CN tuần trước: đứt
  assert.equal(c.so, 1);
  c = C.chuoi(dat("2026-12-07"), "2026-12-09");                                     // hôm qua nghỉ, hôm nay chưa học
  assert.equal(c.so, 1);
  c = C.chuoi(dat("2026-12-01"), "2026-12-10");                                     // bỏ học lâu: về 0
  assert.equal(c.so, 0);
  assert.deepEqual(J(c.nghi), []);
});

test("chuỗi dài qua nhiều tuần, mỗi tuần nghỉ 1 ngày", () => {
  const ngay = [];
  for (let i = 0; i < 70; i++) { const d = C.congNgay("2026-10-05", i); if (!d.endsWith("-") && new Date(d).getUTCDay() !== 3) ngay.push(d); }  // nghỉ mọi thứ Tư
  const c = C.chuoi(dat(...ngay), ngay.at(-1));
  assert.equal(c.so, ngay.length);
  assert.equal(c.nghi.length, 10);
});

test("lịch ôn: đúng thì giãn 1-3-7-14-30 ngày, sai thì mai ôn lại", () => {
  const td = {}, q = [{ id: "a" }, { id: "b" }];
  C.capNhatOn(td, q, ["b"], "2026-12-10", 1);
  assert.deepEqual(J(td.on), { a: { m: 1, h: "2026-12-11", t: 1 }, b: { m: 0, h: "2026-12-11", t: 1 } });
  const han = [];
  for (let i = 0; i < 6; i++) { C.capNhatOn(td, [q[0]], [], "2026-12-20", 2); han.push(td.on.a.h); }
  assert.deepEqual(han, ["2026-12-23", "2026-12-27", "2027-01-03", "2027-01-19", "2027-01-19", "2027-01-19"]);
  assert.equal(td.on.a.m, 5);
  C.capNhatOn(td, [q[0]], ["a"], "2026-12-21", 3);
  assert.deepEqual(J(td.on.a), { m: 0, h: "2026-12-22", t: 3 });
  assert.equal(C.soCanOn(td, "2026-12-10"), 0);
  assert.equal(C.soCanOn(td, "2026-12-22"), 2);
});

test("câu ôn hôm nay: lấy từ bộ câu thật, quá hạn lâu trước, không có câu nói", () => {
  const cau = D.bai[0].bai_nho[0].cau_hoi;
  const noi = cau.find((q) => q.loai === "noi_theo");
  const td = { on: { [cau[0].id]: { m: 2, h: "2026-12-09" }, [cau[1].id]: { m: 0, h: "2026-12-01" }, [cau[2].id]: { m: 1, h: "2026-12-20" }, "khong-co": { m: 0, h: "2026-01-01" } } };
  if (noi) td.on[noi.id] = { m: 0, h: "2026-11-01" };
  const ds = C.cauOn(D, td, "2026-12-10");
  assert.deepEqual(J(ds.map((q) => q.id)), [cau[1].id, cau[0].id].filter((id) => id !== noi?.id));
  assert.equal(C.cauOn(D, td, "2026-12-10", 1).length, 1);
});

test("gộp hai bản: không mất điểm, lịch ôn lấy bản mới hơn", () => {
  const g = C.gop(
    { xp_ngay: { a: 30, b: 5 }, dat_ngay: { a: 1 }, on: { x: { m: 3, h: "2027-01-01", t: 5 }, y: { m: 1, h: "z", t: 1 } }, muc_tieu: 30 },
    { xp_ngay: { a: 10, c: 7 }, dat_ngay: { c: 1 }, on: { x: { m: 0, h: "2026-12-11", t: 9 }, y: { m: 9, h: "w", t: 0 } } });
  assert.deepEqual(J(g), {
    xp_ngay: { a: 30, b: 5, c: 7 }, dat_ngay: { a: 1, c: 1 },
    on: { x: { m: 0, h: "2026-12-11", t: 9 }, y: { m: 1, h: "z", t: 1 } }, muc_tieu: 30 });
});
