import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const doc = (p) => readFileSync(new URL("../public/" + p, import.meta.url), "utf8");
const window = {};
vm.runInNewContext(doc("duong-hoc.js") + "\n" + doc("ruong-qua.js"), { window });
const { RuongQua: R, DuongHoc: H } = window;
const D = JSON.parse(doc("tieng-anh-nguoi-lon/bai.json"));
const rnd = () => 0.5;
const xongBai = (td, so) => D.bai.find((b) => b.so === so).bai_nho.forEach((n) => { td.luyen[so + "-" + n.so] = { tot: 9, tong: 10 }; });

test("mỗi bài một hộp nhỏ, mỗi phần một hộp lớn; đủ hình dán cho mọi hộp, không trùng", () => {
  const ds = R.dsRuong(D);
  assert.equal(ds.filter((r) => r.loai === "nho").length, D.bai.length);
  assert.equal(ds.filter((r) => r.loai === "lon").length, D.khoa.phan.length);
  assert.ok(ds.reduce((s, r) => s + r.so_dan, 0) <= R.DAN.length);
  assert.equal(new Set(R.DAN.map((d) => d.en)).size, R.DAN.length);
});

test("hộp nhỏ chỉ mở khi xong cả 4 vòng; mở lại trả đúng quà cũ", () => {
  const td = { luyen: {} };
  const so = D.khoa.phan[0].bai[0];
  td.luyen[so + "-1"] = { tot: 1, tong: 10 };
  assert.equal(R.mo(D, td, H.trangThai(D, td), "b" + so, rnd), null);
  xongBai(td, so);
  const q = R.mo(D, td, H.trangThai(D, td), "b" + so, rnd);
  assert.equal(q.moi, true);
  assert.equal(q.dan.length, 1);
  const lai = R.mo(D, td, H.trangThai(D, td), "b" + so, () => 0);
  assert.equal(lai.moi, false);
  assert.deepEqual(lai.dan, q.dan);
  assert.equal(R.trangThai(D, td, H.trangThai(D, td)).find((r) => r.ma === "b" + so).da_mo, true);
});

test("hộp lớn mở khi qua phần (kể cả nhảy cóc), cho 3 hình chưa có", () => {
  const td = { luyen: {}, mo_phan: 2 };
  const q = R.mo(D, td, H.trangThai(D, td), "p1", rnd);
  assert.equal(q.dan.length, 3);
  assert.equal(R.mo(D, td, H.trangThai(D, td), "p2", rnd), null);
  assert.equal(R.daCo(td).size, 3);
});

test("mở hết mọi hộp thì không hình nào trùng", () => {
  const td = { luyen: {}, mo_phan: D.khoa.phan.length + 1 };
  D.bai.forEach((b) => xongBai(td, b.so));
  let i = 0;
  for (const r of R.dsRuong(D)) R.mo(D, td, H.trangThai(D, td), r.ma, () => (i++ * 0.37) % 1);
  const tat = Object.values(td.ruong).flatMap((r) => r.dan);
  assert.equal(new Set(tat).size, tat.length);
  assert.equal(R.daCo(td).size, tat.length);
});

test("gộp hai tab giữ bản mở sớm hơn", () => {
  const a = { b1: { t: 5, dan: [1] } }, b = { b1: { t: 3, dan: [2] }, b2: { t: 9, dan: [4] } };
  assert.deepEqual(JSON.parse(JSON.stringify(R.gop(a, b))), { b1: { t: 3, dan: [2] }, b2: { t: 9, dan: [4] } });
  assert.deepEqual(JSON.parse(JSON.stringify(R.gop(undefined, a))), a);
});
