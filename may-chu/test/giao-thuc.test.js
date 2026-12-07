import test from "node:test";
import assert from "node:assert/strict";
import { lamSachCid, lamSachTen, lamSachMau, lamSachNv, lamSachTuoi, lamSachBo, laMaGiaoVien, lamSachChat, kep, gocQuay, docPhong, NUA_CANH } from "../src/giao-thuc.js";

test("mã trình duyệt: chỉ chữ/số/_/-, 8-40 ký tự, sai thì rỗng", () => {
  assert.equal(lamSachCid("a1b2c3d4e5f6"), "a1b2c3d4e5f6");
  assert.equal(lamSachCid("ngan"), "");
  assert.equal(lamSachCid("x".repeat(41)), "");
  assert.equal(lamSachCid("co khoang trang!"), "");
  assert.equal(lamSachCid(null), "");
});

test("tên: bỏ ký tự điều khiển và <>, cắt 24 ký tự, mặc định Khách", () => {
  assert.equal(lamSachTen("  An <b>  Nhiên "), "An b Nhiên");
  assert.equal(lamSachTen(""), "Khách");
  assert.equal(lamSachTen(null), "Khách");
  assert.equal(lamSachTen("x".repeat(100)).length, 24);
  assert.equal(lamSachTen("a\u0000b\nc"), "abc");
});
test("màu: chỉ nhận 0-4", () => {
  assert.equal(lamSachMau(3), 3);
  assert.equal(lamSachMau("2"), 2);
  assert.equal(lamSachMau(9), 0);
  assert.equal(lamSachMau(-1), 0);
  assert.equal(lamSachMau("abc"), 0);
  assert.equal(lamSachMau(1.7), 1);
});
test("chat: cắt 160 ký tự, bỏ <>", () => {
  assert.equal(lamSachChat("<script>"), "script");
  assert.equal(lamSachChat("   "), "");
  assert.equal(lamSachChat("a".repeat(500)).length, 160);
});
test("vị trí: kẹp trong phòng, NaN về 0", () => {
  assert.equal(kep(100), NUA_CANH);
  assert.equal(kep(-100), -NUA_CANH);
  assert.equal(kep("abc"), 0);
  assert.equal(kep(Infinity), 0);
  assert.equal(kep(3.5), 3.5);
  assert.equal(gocQuay(99), 7);
  assert.equal(gocQuay(undefined), 0);
});
test("đường dẫn phòng", () => {
  const u = (q) => new URL("https://x/ws?" + q);
  assert.deepEqual(docPhong(u("floor=3&shard=2")), { tang: 3, phong: 2, ten: "t3-p2" });
  assert.equal(docPhong(u("floor=3")).phong, 1);
  assert.equal(docPhong(u("floor=0")), null);
  assert.equal(docPhong(u("floor=11")), null);
  assert.equal(docPhong(u("floor=3&shard=501")), null);
  assert.equal(docPhong(u("floor=3.5")), null);
  assert.equal(docPhong(u("")), null);
});

test("bộ đồ tự chọn: chỉ giữ ký tự an toàn", () => {
  assert.equal(lamSachBo("nam|short02|toigo_male_suit_tie_and_jacket|||shoes06"), "nam|short02|toigo_male_suit_tie_and_jacket|||shoes06");
  assert.equal(lamSachBo("<script>"), "");
  assert.equal(lamSachBo("a|b|c|d|e|f|g"), "");
  assert.equal(lamSachBo("x".repeat(300)), "");
  assert.equal(lamSachBo(undefined), "");
});
test("nhân vật: chỉ nhận 0-16", () => {
  assert.equal(lamSachNv(7), 7);
  assert.equal(lamSachNv("3"), 3);
  assert.equal(lamSachNv(11), 11);
  assert.equal(lamSachNv(13), 13);
  assert.equal(lamSachNv(16), 16);
  assert.equal(lamSachNv(17), 0);
  assert.equal(lamSachNv(-2), 0);
  assert.equal(lamSachNv(undefined), 0);
});

test("tuổi: số nguyên 1-120, ngoài ra là 0", () => {
  assert.equal(lamSachTuoi(7), 7);
  assert.equal(lamSachTuoi("35"), 35);
  assert.equal(lamSachTuoi(0), 0);
  assert.equal(lamSachTuoi(200), 0);
  assert.equal(lamSachTuoi("abc"), 0);
  assert.equal(lamSachTuoi(undefined), 0);
});

test("mã giáo viên: chỉ đúng mã mới được dấu hiệu", () => {
  assert.equal(laMaGiaoVien("abc123", "abc123"), true);
  assert.equal(laMaGiaoVien("abc124", "abc123"), false);
  assert.equal(laMaGiaoVien("abc", "abc123"), false);
  assert.equal(laMaGiaoVien("abc123x", "abc123"), false);
  assert.equal(laMaGiaoVien("", ""), false);          // chưa đặt bí mật thì không ai là thầy cô
  assert.equal(laMaGiaoVien("", undefined), false);
  assert.equal(laMaGiaoVien(undefined, "abc123"), false);
  assert.equal(laMaGiaoVien({}, "abc123"), false);
  assert.equal(laMaGiaoVien("x".repeat(200), "x".repeat(200)), false);   // quá dài thì bỏ
});
