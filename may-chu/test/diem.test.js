import test from "node:test";
import assert from "node:assert/strict";
import { batChua, bangBai, kyPhien, docPhien, docPhienDay } from "../src/diem.js";

const env = { DIEM_URL: "https://x", DIEM_KEY: "k".repeat(30), PHIEN_KEY: "p".repeat(30), DIEM_BAI: "3:1, 6:2,x:9,7:0" };

test("chỉ bật khi đủ cấu hình", () => {
  assert.equal(batChua(env), true);
  assert.equal(batChua({ ...env, DIEM_KEY: "" }), false);
  assert.equal(batChua({ ...env, PHIEN_KEY: "ngan" }), false);
});
test("bảng bài bỏ dòng sai", () => assert.deepEqual(bangBai(env), { 3: 1, 6: 2 }));
test("cookie có vé: đọc lại đúng vé; sửa vé hoặc bỏ vé thì hỏng; cookie cũ không vé vẫn dùng được", async () => {
  const now = 1_800_000_000_000;
  const ve = "1800014400-" + "a".repeat(64);
  const c = await kyPhien(env, "CTV001", now, ve);
  assert.deepEqual(await docPhienDay(env, `diem=${c}`, now), { code: "CTV001", ve });
  assert.equal(await docPhien(env, `diem=${c}`, now), "CTV001");
  const phan = c.split(".");
  const sua = [...phan]; sua[2] = "1800014400-" + "b".repeat(64);
  assert.equal(await docPhienDay(env, `diem=${sua.join(".")}`, now), null);
  const bo = [phan[0], phan[1], phan[3]];                          // bỏ vé nhưng giữ chữ ký cũ
  assert.equal(await docPhienDay(env, `diem=${bo.join(".")}`, now), null);
  const cu = await kyPhien(env, "CTV001", now);
  assert.deepEqual(await docPhienDay(env, `diem=${cu}`, now), { code: "CTV001", ve: "" });
  const rac = await kyPhien(env, "CTV001", now, "khong-phai-ve");
  assert.equal(await docPhienDay(env, `diem=${rac}`, now), null);
});
test("phiên ký: đúng thì đọc được, sửa mã/hạn/chữ ký hoặc quá hạn thì không", async () => {
  const now = 1_800_000_000_000;
  const c = await kyPhien(env, "CTV001", now);
  assert.equal(await docPhien(env, `a=1; diem=${c}`, now), "CTV001");
  const [code, han, sig] = c.split(".");
  assert.equal(await docPhien(env, `diem=CTV002.${han}.${sig}`, now), null);
  assert.equal(await docPhien(env, `diem=${code}.${Number(han) + 99}.${sig}`, now), null);
  assert.equal(await docPhien(env, `diem=${code}.${han}.${sig.slice(0, -1)}${sig.endsWith("0") ? "1" : "0"}`, now), null);
  assert.equal(await docPhien(env, `diem=${c}`, now + 8 * 86400_000), null);
  assert.equal(await docPhien({ ...env, PHIEN_KEY: "q".repeat(30) }, `diem=${c}`, now), null);
  assert.equal(await docPhien(env, "", now), null);
});
