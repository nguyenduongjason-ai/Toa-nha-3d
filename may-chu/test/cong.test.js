import test from "node:test";
import assert from "node:assert/strict";
import { vaoCong, soMa, nguonHopLe } from "../src/cong.js";
import { GioiHan } from "../src/gioi-han.js";

// Bộ giới hạn giả dùng lại lớp GioiHan thật (mỗi tên IP một kho riêng).
function giaGioiHan() {
  const dos = new Map();
  return {
    idFromName: (n) => n,
    get: (n) => {
      if (!dos.has(n)) {
        const m = new Map();
        dos.set(n, new GioiHan({ storage: { get: async (k) => structuredClone(m.get(k)), put: async (k, v) => { m.set(k, structuredClone(v)); }, setAlarm: async () => {}, deleteAll: async () => m.clear() } }));
      }
      const o = dos.get(n);
      return { fetch: (u, init) => o.fetch(new Request(u, init)) };   // như stub thật: nhận (url, init), lớp nhận Request
    },
  };
}
const yc = (qs = "", ip, extra = {}) => ({ request: new Request("https://toa.example/api/ma" + qs, { headers: { ...(ip ? { "CF-Connecting-IP": ip } : {}), ...extra } }), url: new URL("https://toa.example/api/ma" + qs) });
const cong = (env, qs, ip, extra, opts) => { const { request, url } = yc(qs, ip, extra); return vaoCong(request, env, url, opts); };

test("thiếu cả MA_MOI lẫn CHO_MO thì từ chối 503 (không mở toang)", async () => {
  const r = await cong({}, "", "1.1.1.1");
  assert.deepEqual(r, { status: 503, loi: "chua_cau_hinh" });
});

test("CHO_MO=1 không có mã: cho vào; Origin lạ vẫn bị chặn", async () => {
  assert.equal(await cong({ CHO_MO: "1" }, "", "1.1.1.1"), null);
  const r = await cong({ CHO_MO: "1" }, "", "1.1.1.1", { Origin: "https://xau.example" });
  assert.equal(r.loi, "nguon");
  assert.equal(await cong({ CHO_MO: "1" }, "", "1.1.1.1", { Origin: "https://toa.example" }), null);
});

test("có MA_MOI: sai mã 401, đúng mã qua; 10 lần sai thì khóa kể cả khi sau đó gõ đúng", async () => {
  const env = { MA_MOI: "bi-mat-123", GIOI: giaGioiHan() };
  assert.equal((await cong(env, "?code=sai", "2.2.2.2")).status, 401);
  assert.equal(await cong(env, "?code=bi-mat-123", "2.2.2.2"), null);
  for (let i = 0; i < 12; i++) await cong(env, "?code=sai" + i, "3.3.3.3");
  const r = await cong(env, "?code=bi-mat-123", "3.3.3.3");
  assert.deepEqual(r, { status: 429, loi: "khoa" });
  assert.equal(await cong(env, "?code=bi-mat-123", "4.4.4.4"), null);   // IP khác không bị ảnh hưởng
});

test("có MA_MOI nhưng không hỏi được bộ đếm: từ chối (an toàn)", async () => {
  const r = await cong({ MA_MOI: "x" }, "?code=x", "5.5.5.5");
  assert.equal(r.status, 503);
});

test("giới hạn mở kết nối phòng theo IP; không biết IP thì bỏ qua", async () => {
  const env = { CHO_MO: "1", GIOI: giaGioiHan() };
  let tu = null;
  for (let i = 0; i < 70; i++) { const r = await cong(env, "", "6.6.6.6", {}, { ws: true }); if (r && !tu) tu = i; }
  assert.equal(tu, 60);
  assert.equal(await cong(env, "", "", {}, { ws: true }), null);
  assert.equal(await cong({ CHO_MO: "1" }, "", "7.7.7.7", {}, { ws: true }), null);   // bộ đếm hỏng thì cho qua
});

test("soMa và nguonHopLe", () => {
  assert.ok(soMa("abc", "abc"));
  assert.ok(!soMa("abc", "abd"));
  assert.ok(!soMa("abc", ""));
  assert.ok(!soMa("abc", null));
  const u = new URL("https://a.example/x");
  assert.ok(nguonHopLe(new Request(u), u));
  assert.ok(!nguonHopLe(new Request(u, { headers: { Origin: "khong-phai-url" } }), u));
});
