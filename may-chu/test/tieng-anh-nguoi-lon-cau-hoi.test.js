import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const { bai, khoa, nguon_mo } = JSON.parse(readFileSync(
  new URL("../public/tieng-anh-nguoi-lon/bai.json", import.meta.url), "utf8",
));
const soLuaChon = { chon_nghia: 4, chon_tu: 4, dien_trong: 4, nghe_chon: 3 };

test("giữ dữ liệu cũ và chia 36 bài thành 144 phần có mã câu hỏi riêng", () => {
  assert.ok(khoa.tieu_de);
  assert.ok(nguon_mo.length);
  assert.equal(bai.length, 36);
  assert.equal(bai.filter((b) => b.nghe).length, 12);
  const ids = new Set();
  for (const [i, b] of bai.entries()) {
    assert.equal(b.so, i + 1);
    assert.equal(b.doan.length, 4);
    assert.equal(b.tu_vung.length, 25);
    assert.ok(b.bai_tap);
    assert.equal(b.bai_nho.length, 4);
    for (const [j, p] of b.bai_nho.entries()) {
      assert.equal(p.so, j + 1);
      assert.equal(p.ten, `Phần ${p.so}`);
      assert.ok(p.cau_hoi.length >= 10 && p.cau_hoi.length <= 15, b.ten);
      for (const [k, q] of p.cau_hoi.entries()) {
        assert.equal(q.id, `b${b.so}-p${p.so}-q${k + 1}`);
        assert.ok(!ids.has(q.id), q.id);
        ids.add(q.id);
      }
    }
  }
});

test("đủ tám kiểu, mỗi câu hỏi có dữ liệu hợp lệ", () => {
  const cacKieu = new Set();
  for (const b of bai) {
    for (const p of b.bai_nho) {
      const dem = new Map();
      let lapLienTiep = false;
      for (const [i, q] of p.cau_hoi.entries()) {
        cacKieu.add(q.loai);
        dem.set(q.loai, (dem.get(q.loai) ?? 0) + 1);
        lapLienTiep ||= q.loai === p.cau_hoi[i - 1]?.loai;
        if (q.chon || Object.hasOwn(soLuaChon, q.loai)) {
          assert.equal(q.chon.length, soLuaChon[q.loai], q.id);
          assert.equal(new Set(q.chon.map((tu) => tu.toLowerCase())).size, q.chon.length, q.id);
          assert.ok(q.chon.includes(q.dung), q.id);
        }
        if (q.loai === "xep_cau") {
          const chu = [...q.chu];
          for (const tu of q.dung.split(/\s+/)) {
            const viTri = chu.indexOf(tu);
            assert.notEqual(viTri, -1, q.id);
            chu.splice(viTri, 1);
          }
          assert.equal(chu.length, 2, q.id);
          assert.ok(q.nghia, q.id);
        }
        if (q.loai === "dien_trong") {
          assert.equal(q.cau.split("___").length, 2, q.id);
          assert.ok(q.goi_y, q.id);
        }
        if (q.loai === "ghep_cap") {
          assert.equal(q.cap.length, 5, q.id);
          assert.equal(new Set(q.cap.map(([tu]) => tu)).size, 5, q.id);
          assert.ok(q.cap.every((cap) => cap.length === 2 && cap.every(Boolean)), q.id);
        }
        if (q.loai === "nghe_go" || q.loai === "nghe_chon") {
          assert.equal(q.doc, q.dung, q.id);
        }
        if (q.loai === "noi_theo") {
          assert.ok(q.cau.split(/\s+/).length >= 2, q.id);
        }
      }
      if (lapLienTiep) {
        assert.ok(Math.max(...dem.values()) > Math.ceil(p.cau_hoi.length / 2), `b${b.so}-p${p.so}`);
      }
    }
  }
  assert.deepEqual(cacKieu, new Set([
    ...Object.keys(soLuaChon), "ghep_cap", "xep_cau", "nghe_go", "noi_theo",
  ]));
});

test("từ trong bài hợp lệ và xuất hiện một lần ngoài từ vựng cốt lõi", () => {
  const cotLoi = new Set(bai.flatMap((b) => b.tu_vung.map((w) => w.tu.toLowerCase())));
  const daGap = new Set();
  for (const b of bai) {
    for (const w of b.tu_trong_bai) {
      assert.ok(!cotLoi.has(w.tu), w.tu);
      assert.ok(!daGap.has(w.tu), w.tu);
      // hang null: số đếm hoặc từ ngoài NGSL đã có nghĩa trong tu-trong-bai.tsv
      assert.ok(w.hang === null || (Number.isInteger(w.hang) && w.hang > 60), w.tu);
      assert.ok(w.nhom && w.cau, w.tu);
      assert.ok(w.nghia === null || (typeof w.nghia === "string" && w.nghia.trim()), w.tu);
      daGap.add(w.tu);
    }
  }
  assert.ok(daGap.size);
});
