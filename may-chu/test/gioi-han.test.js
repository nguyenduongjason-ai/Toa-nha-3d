import test from "node:test";
import assert from "node:assert/strict";
import { ghiSai, conKhoa, ghiKetNoi, GioiHan, SAI_TOI_DA, KHOA_MS, CUA_SO_SAI_MS, WS_TOI_DA, CUA_SO_WS_MS } from "../src/gioi-han.js";

test("sai đủ SAI_TOI_DA lần trong cửa sổ thì bị khóa, hết KHOA_MS thì mở", () => {
  let s = null; const t0 = 1_000_000;
  for (let i = 0; i < SAI_TOI_DA - 1; i++) { s = ghiSai(s, t0 + i); assert.equal(conKhoa(s, t0 + i), 0); }
  s = ghiSai(s, t0 + 100);
  assert.ok(conKhoa(s, t0 + 100) > 0);
  assert.equal(conKhoa(s, t0 + 100 + KHOA_MS), 0);
});

test("lần sai cách nhau quá cửa sổ thì không cộng dồn", () => {
  let s = null; let t = 5_000_000;
  for (let i = 0; i < SAI_TOI_DA * 2; i++) { s = ghiSai(s, t); t += CUA_SO_SAI_MS + 1; }
  assert.equal(conKhoa(s, t), 0);
});

test("đếm kết nối: tới WS_TOI_DA còn ok, vượt thì không, sang cửa sổ mới thì đếm lại", () => {
  let w = null; const t0 = 9_000_000; let kq;
  for (let i = 0; i < WS_TOI_DA; i++) { kq = ghiKetNoi(w, t0); w = kq.w; assert.ok(kq.ok); }
  kq = ghiKetNoi(w, t0); assert.ok(!kq.ok);
  kq = ghiKetNoi(kq.w, t0 + CUA_SO_WS_MS + 1); assert.ok(kq.ok);
});

function kho() {
  const m = new Map(); let alarm = null;
  return { m, storage: { get: async (k) => structuredClone(m.get(k)), put: async (k, v) => { m.set(k, structuredClone(v)); }, setAlarm: async (t) => { alarm = t; }, getAlarm: async () => alarm, deleteAll: async () => m.clear() } };
}
const goi = async (o, op) => (await o.fetch(new Request("https://x/", { method: "POST", body: JSON.stringify({ op }) }))).json();

test("lớp GioiHan: sai nhiều lần thì khóa, thao tác ws cũng bị từ chối khi đang khóa; alarm dọn sạch", async () => {
  const k = kho(); let t = 1_000_000;
  const o = new GioiHan(k, {}, () => t);
  assert.equal((await goi(o, "khoa")).ok, true);
  for (let i = 0; i < SAI_TOI_DA; i++) await goi(o, "sai");
  const r = await goi(o, "khoa");
  assert.equal(r.ok, false); assert.ok(r.khoa > 0);
  assert.equal((await goi(o, "ws")).ok, false);
  t += KHOA_MS + 1;
  assert.equal((await goi(o, "khoa")).ok, true);
  await o.alarm();
  assert.equal(k.m.size, 0);
  assert.equal((await goi(o, "xyz")).ok, false);
});
