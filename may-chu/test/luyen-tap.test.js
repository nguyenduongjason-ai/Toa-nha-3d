import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const doc = (p) => readFileSync(new URL("../public/" + p, import.meta.url), "utf8");
const window = {};
vm.runInNewContext(doc("luyen-tap.js"), { window });
const { cham, khopNoi } = window.LuyenTap;

for (const [loai, dapAn, sai] of [
  ["chon_nghia", "cửa hàng", "nhà"],
  ["chon_tu", "shop", "home"],
  ["dien_trong", "meet", "name"],
  ["nghe_chon", "I'm from Vietnam.", "I work here."],
  ["nghe_go", "Hello, I am Lan.", "Good evening, Minh."],
  ["xep_cau", "Nice to meet you.", ["Nice", "meet", "to", "you."]]
]) {
  test(loai, () => {
    const q = { loai, dung: dapAn };
    const dung = loai === "xep_cau" ? dapAn.split(" ") : dapAn;
    for (const a of [dung, "?! " + dapAn.toUpperCase().replaceAll(" ", "   ") + " !!!"]) {
      assert.deepEqual({ ...cham(q, a) }, { dung: true, gan: false, dapAn });
    }
    assert.equal(cham(q, sai).dung, false);
  });
}

test("chuẩn hóa dấu nháy, dấu câu và dạng rút gọn", () => {
  const q = { loai: "nghe_chon", dung: "I'm here; I do not know what she will say." };
  assert.equal(cham(q, "I am here! I don’t know what she’ll say.").dung, true);
  assert.equal(cham(q, "I’m here… I don't know what she'll say").dung, true);
});

test("nghe rồi gõ cho phép lỗi chính tả nhẹ, không chấp nhận ô trống", () => {
  const q = { loai: "nghe_go", dung: "Hello, my name is Lan." };
  assert.deepEqual({ ...cham(q, "Hello, my nme is Lan.") }, { dung: true, gan: true, dapAn: q.dung });
  assert.equal(cham(q, "Hello, my nxxx is Lan.").dung, false);
  assert.equal(cham({ loai: "nghe_go", dung: "I" }, "").dung, false);
});

test("nhận giọng nói chọn bản nghe tốt nhất và giữ thứ tự tương đối", () => {
  assert.equal(khopNoi(["yes", "hello my uh name lan"], "Hello, my name is Lan."), 0.8);
  assert.equal(khopNoi(["Lan is name my hello"], "Hello, my name is Lan."), 0.2);
  assert.equal(khopNoi(["I am Lan"], "I’m Lan"), 1);
  assert.equal(khopNoi([], "Hello"), 0);
  assert.equal(khopNoi(["hi"], "hi hi"), 0.5);
});

test("đáp án của mọi câu trong khóa đều được chấm đúng", () => {
  const { bai } = JSON.parse(doc("tieng-anh-nguoi-lon/bai.json"));
  for (const b of bai) for (const p of b.bai_nho) for (const q of p.cau_hoi) {
    if (q.loai === "ghep_cap" || q.loai === "noi_theo") continue;
    const a = q.loai === "xep_cau" ? q.dung.split(" ") : q.dung;
    assert.equal(cham(q, a).dung, true, q.id);
  }
});

// Các lỗi soát chéo lần 2 (plans/reports/261210-0800-soat-cheo-lan-2.md)
test("số: sai số tiền không được tha, số viết chữ và chữ số như nhau", () => {
  const q = { loai: "nghe_go", dung: "It's 25,000 dong." };
  assert.equal(cham(q, "It's 35,000 dong.").dung, false);
  assert.equal(cham(q, "It's 25.000 dong.").dung, false);
  assert.equal(cham(q, "it is twenty-five thousand dong").dung, true);
  assert.equal(cham({ loai: "nghe_go", dung: "It's nine o'clock." }, "It's 9 o'clock").dung, true);
  assert.equal(cham({ loai: "nghe_go", dung: "My birthday is on May 5th." }, "My birthday is on May fifth.").dung, true);
  assert.equal(cham({ loai: "nghe_go", dung: "I get up at 6 a.m." }, "I get up at six AM").dung, true);
  assert.equal(cham({ loai: "nghe_go", dung: "one hundred" }, "100").dung, true);
});

test("xếp câu nhận đáp án thay thế", () => {
  const q = { loai: "xep_cau", dung: "Sales grew by 20 percent last year.", dung_khac: ["Sales grew 20 percent last year."] };
  assert.equal(cham(q, ["Sales", "grew", "20", "percent", "last", "year."]).dung, true);
  assert.equal(cham(q, ["Sales", "grew", "percent", "20", "last", "year."]).dung, false);
});

test("nói theo: mất phủ định hoặc sai số thì không đạt", () => {
  assert.ok(khopNoi(["She does drink coffee"], "She doesn't drink coffee.") < 0.7);
  assert.ok(khopNoi(["she doesn't drink coffee"], "She doesn't drink coffee.") >= 0.7);
  assert.ok(khopNoi(["I have 3 meetings today"], "I have two meetings today.") < 0.7);
});
