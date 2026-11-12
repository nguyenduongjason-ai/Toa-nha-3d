import test from "node:test";
import assert from "node:assert/strict";
import { LopTiengAnh } from "../src/lop-tieng-anh.js";

function kho() {
  const m = new Map(); let alarm = null;
  return { m, storage: { get: async (k) => structuredClone(m.get(k)), put: async (k, v) => { m.set(k, structuredClone(v)); }, delete: async (k) => m.delete(k), setAlarm: async (t) => { alarm = t; }, getAlarm: async () => alarm } };
}
const goi = async (lop, d) => (await lop.fetch(new Request("https://be/", { method: "POST", body: JSON.stringify(d) }))).json();
const BE = [{ ten: "Bé Na", tuoi: 6, hinh: "🐰" }];

test("không có binding SAO_LUU: không đặt alarm, không lỗi", async () => {
  const k = kho(); const lop = new LopTiengAnh(k, {});
  const r = await goi(lop, { viec: "tao", gd: "nha_a", ten: "Nhà A", mk: "matkhau1", con: BE });
  assert.ok(r.ok);
  assert.equal(await k.storage.getAlarm(), null);
  await lop.alarm();   // không ném lỗi
});

test("có SAO_LUU: thay đổi đặt alarm 10 phút; alarm ghi hồ sơ + bé, không ghi phiên", async () => {
  const k = kho(); const ghi = [];
  const env = { SAO_LUU: { put: async (key, body, opt) => { ghi.push({ key, body: JSON.parse(body), opt }); } } };
  const t = Date.UTC(2026, 10, 10, 3, 0, 0);
  const lop = new LopTiengAnh(k, env, () => t);
  const r = await goi(lop, { viec: "tao", gd: "nha_a", ten: "Nhà A", mk: "matkhau1", con: BE });
  assert.equal(await k.storage.getAlarm(), t + 10 * 60e3);
  await lop.alarm();
  assert.equal(ghi.length, 1);
  assert.equal(ghi[0].key, "be/nha_a/2026-11-10.json");
  assert.equal(ghi[0].body.con[0].ten, "Bé Na");
  assert.ok(ghi[0].body.gd.bam);
  assert.equal(ghi[0].body.phien, undefined);
  assert.equal(JSON.stringify(ghi[0].body).includes(r.phien), false);
  // lưu tiến độ không đặt lại alarm khi đã có
  await goi(lop, { viec: "luu", gd: "nha_a", phien: r.phien, id: r.con[0].id, tienDo: { sao: 3 } });
  assert.equal(await k.storage.getAlarm(), t + 10 * 60e3);
});

test("ghi R2 lỗi thì ngoại lệ nổi lên (để Cloudflare chạy lại alarm)", async () => {
  const k = kho();
  const lop = new LopTiengAnh(k, { SAO_LUU: { put: async () => { throw new Error("r2 loi"); } } });
  await goi(lop, { viec: "tao", gd: "nha_a", ten: "A", mk: "matkhau1", con: BE });
  await assert.rejects(() => lop.alarm(), /r2 loi/);
});
