import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const doc = (p) => readFileSync(new URL("../public/" + p, import.meta.url), "utf8");
const window = {};
vm.runInNewContext(doc("duong-hoc.js"), { window });
const { dsVong, trangThai, deKiem, deNhay, datDiem } = window.DuongHoc;
const D = JSON.parse(doc("tieng-anh-nguoi-lon/bai.json"));
const ds = dsVong(D);
const J = (x) => JSON.parse(JSON.stringify(x));   // mảng tạo trong vm khác nguyên mẫu
const td = (them = {}) => ({ luyen: {}, kiem: {}, ...them });
const xongVong = (ds, phan) => Object.fromEntries(ds.filter((v) => v.loai === "vong" && v.phan <= phan).map((v) => [v.khoa, { tot: 10, tong: 10 }]));
let hat = 1;
const rand = () => ((hat = (hat * 16807) % 2147483647) - 1) / 2147483646;

test("9 phần, mỗi phần 4 bài x 4 vòng + 1 kiểm tra", () => {
  assert.equal(ds.length, 9 * (16 + 1));
  assert.equal(new Set(ds.map((v) => v.khoa)).size, ds.length);
  assert.deepEqual(J(ds.slice(0, 2).map((v) => v.khoa)), ["1-1", "1-2"]);
  assert.equal(ds[16].loai, "kiem");
});

test("người mới: chỉ mở vòng đầu", () => {
  const t = trangThai(D, td());
  assert.equal(t.tiep.khoa, "1-1");
  assert.deepEqual(J(t.ds.filter((v) => v.mo).map((v) => v.khoa)), ["1-1"]);
});

test("mở khóa đúng thứ tự, kiểm tra cuối phần mở khi xong 16 vòng", () => {
  let t = trangThai(D, td({ luyen: { "1-1": { tot: 3, tong: 12 } } }));   // điểm thấp vẫn tính là xong vòng
  assert.equal(t.tiep.khoa, "1-2");
  t = trangThai(D, td({ luyen: { "1-2": { tot: 9, tong: 10 } } }));      // làm vòng 2 mà chưa làm vòng 1
  assert.equal(t.ds.find((v) => v.khoa === "1-2").mo, true);             // đã làm thì vẫn mở lại được
  assert.equal(t.ds.find((v) => v.khoa === "1-3").mo, false);
  assert.equal(t.tiep.khoa, "1-1");
  const l = xongVong(ds, 1);
  t = trangThai(D, td({ luyen: l }));
  assert.equal(t.tiep.khoa, "k1");
  assert.equal(t.phanMo[2], false);
});

test("kiểm tra cuối phần: dưới 80% chưa qua, từ 80% mở phần sau", () => {
  const l = xongVong(ds, 1);
  assert.equal(trangThai(D, td({ luyen: l, kiem: { 1: { tot: 11, tong: 15 } } })).tiep.khoa, "k1");
  const t = trangThai(D, td({ luyen: l, kiem: { 1: { tot: 12, tong: 15 } } }));
  assert.equal(t.phanMo[2], true);
  assert.equal(t.tiep.khoa, ds.find((v) => v.phan === 2).khoa);
  assert.equal(datDiem({ tot: 0, tong: 0 }), false);
});

test("nhảy cóc tới phần 3: mở hết phần 1-2, phần 3 học từ vòng đầu", () => {
  const t = trangThai(D, td({ mo_phan: 3 }));
  assert.ok(t.ds.filter((v) => v.phan < 3).every((v) => v.mo));
  const p3 = t.ds.filter((v) => v.phan === 3);
  assert.deepEqual(J(p3.filter((v) => v.mo).map((v) => v.khoa)), [p3[0].khoa]);
  assert.equal(t.phanMo[4], false);
  assert.equal(t.tiep.khoa, p3[0].khoa);       // học tiếp từ phần vừa nhảy tới
});

test("xong hết thì không còn vòng tiếp", () => {
  const kiem = Object.fromEntries(D.khoa.phan.map((_, i) => [i + 1, { tot: 15, tong: 15 }]));
  const t = trangThai(D, td({ luyen: xongVong(ds, D.khoa.phan.length), kiem }));
  assert.equal(t.xongHet, true);
});

test("đề kiểm tra: đủ câu, không trùng, không có câu nói, đúng phần", () => {
  const cuaPhan = (i) => new Set(D.khoa.phan[i - 1].bai.flatMap((sb) => D.bai.find((b) => b.so === sb).bai_nho.flatMap((n) => n.cau_hoi.map((q) => q.id))));
  const de = deKiem(D, 2, rand);
  assert.equal(de.length, 15);
  assert.equal(new Set(de.map((q) => q.id)).size, 15);
  assert.ok(de.every((q) => q.loai !== "noi_theo" && cuaPhan(2).has(q.id)));
  assert.ok(new Set(de.map((q) => q.id.split("-p")[0])).size >= 3, "rải trên nhiều bài");
  const nhay = deNhay(D, td(), 3, rand);        // chỉ phần 1 đang mở: hỏi phần 1-2
  assert.equal(nhay.length, 20);
  assert.ok(nhay.every((q) => cuaPhan(1).has(q.id) || cuaPhan(2).has(q.id)));
  assert.ok(nhay.some((q) => cuaPhan(2).has(q.id)));
});
