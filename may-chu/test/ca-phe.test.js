import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { docBan, docTen, kyVe, quyenNgoiBan, xuLyCaPhe, xoaNho, SO_BAN } from "../src/ca-phe.js";

const ENV = { CHO_MO: "1", LK_URL: "wss://lk.example/lk", LK_KEY: "khoa-thu", LK_SECRET: "bi-mat-thu-dai-hon-32-ky-tu-xxxxxxxx" };
const goi = (path, init = {}, env = ENV) => { const url = new URL("https://toa.example" + path); return xuLyCaPhe(new Request(url, init), env, url); };
const giaiJwt = (t) => t.split(".").slice(0, 2).map((p) => JSON.parse(Buffer.from(p, "base64url").toString()));

test("số bàn: chỉ 1..SO_BAN", () => {
  assert.equal(docBan(1), 1); assert.equal(docBan("8"), 8); assert.equal(docBan(SO_BAN), SO_BAN);
  for (const v of [0, 9, -1, 1.5, "1a", "", null, undefined, "01x", {}]) assert.equal(docBan(v), null, String(v));
});

test("tên: bỏ ký tự HTML/điều khiển, tối đa 24 ký tự, rỗng thành Khách", () => {
  assert.equal(docTen("  Nguyễn   Văn  An "), "Nguyễn Văn An");
  assert.equal(docTen("<b>An</b>"), "bAn/b");
  assert.equal(docTen("\u0000\u0007"), "Khách");
  assert.equal(Array.from(docTen("Ă".repeat(40))).length, 24);
});

test("vé JWT ký đúng HS256 và chỉ có quyền vào một phòng", async () => {
  const t = await kyVe("K", "S", { sub: "u1", name: "An", video: quyenNgoiBan(3) }, 1000, 60);
  const [h, b] = giaiJwt(t), parts = t.split(".");
  assert.deepEqual(h, { alg: "HS256", typ: "JWT" });
  assert.equal(b.iss, "K"); assert.equal(b.sub, "u1"); assert.equal(b.exp, 1060); assert.equal(b.nbf, 990);
  assert.deepEqual(b.video, { roomJoin: true, room: "ca-phe-ban-3", canPublish: true, canSubscribe: true, canPublishData: true });
  assert.equal(b.video.roomAdmin, undefined); assert.equal(b.video.roomRecord, undefined);
  const sig = createHmac("sha256", "S").update(parts[0] + "." + parts[1]).digest("base64url");
  assert.equal(parts[2], sig);
});

test("POST /api/ca-phe/vao trả vé đúng bàn, tên đã làm sạch", async () => {
  const r = await goi("/api/ca-phe/vao", { method: "POST", body: JSON.stringify({ ban: 5, ten: "<An>" }) });
  assert.equal(r.status, 200); const d = await r.json();
  assert.equal(d.ok, true); assert.equal(d.phong, "ca-phe-ban-5"); assert.equal(d.url, ENV.LK_URL); assert.equal(d.ten, "An");
  const [, b] = giaiJwt(d.token); assert.equal(b.video.room, "ca-phe-ban-5"); assert.equal(b.name, "An"); assert.match(b.sub, /^cp-[0-9a-f]{12}$/);
});

test("vào bàn: sai bàn 400, sai phương thức 405, nguồn lạ 403, chưa có khóa 501", async () => {
  assert.equal((await goi("/api/ca-phe/vao", { method: "POST", body: JSON.stringify({ ban: 99 }) })).status, 400);
  assert.equal((await goi("/api/ca-phe/vao", { method: "POST", body: "khong-phai-json" })).status, 400);
  assert.equal((await goi("/api/ca-phe/vao")).status, 405);
  assert.equal((await goi("/api/ca-phe/vao", { method: "POST", headers: { Origin: "https://la.example" }, body: JSON.stringify({ ban: 1 }) })).status, 403);
  assert.equal((await goi("/api/ca-phe/vao", { method: "POST", body: JSON.stringify({ ban: 1 }) }, { CHO_MO: "1" })).status, 501);
  assert.equal((await goi("/api/ca-phe/vao", { method: "POST", body: "x".repeat(600) })).status, 413);
});

test("GET /api/ca-phe/ban gom người theo bàn từ LiveKit (giả)", async () => {
  xoaNho();
  const goc = globalThis.fetch, hoi = [];
  globalThis.fetch = async (u, init) => {
    hoi.push([String(u), JSON.parse(init.body)]);
    assert.match(init.headers.authorization, /^Bearer /);
    if (String(u).endsWith("/ListRooms")) return new Response(JSON.stringify({ rooms: [{ name: "ca-phe-ban-2", num_participants: 2 }, { name: "ca-phe-ban-4", num_participants: 0 }] }));
    return new Response(JSON.stringify({ participants: [{ identity: "cp-1", name: "An", tracks: [{ type: "AUDIO" }] }, { identity: "cp-2", name: "<Bình>", tracks: [{ type: "VIDEO" }] }] }));
  };
  try {
    const d = await (await goi("/api/ca-phe/ban")).json();
    assert.equal(d.ok, true);
    assert.deepEqual(d.ban, { 2: [{ id: "cp-1", ten: "An", hinh: false }, { id: "cp-2", ten: "Bình", hinh: true }] });
    assert.equal(hoi[0][0], "https://lk.example/lk/twirp/livekit.RoomService/ListRooms");
    assert.equal(hoi[0][1].names.length, SO_BAN);
    assert.equal(hoi.length, 2, "bàn trống không hỏi danh sách người");
    await goi("/api/ca-phe/ban"); assert.equal(hoi.length, 2, "trong 4 giây dùng lại kết quả");
  } finally { globalThis.fetch = goc; xoaNho(); }
});

test("GET /api/ca-phe/ban: LiveKit lỗi thì 502, không vỡ trang", async () => {
  xoaNho(); const goc = globalThis.fetch; globalThis.fetch = async () => new Response("x", { status: 500 });
  try { const r = await goi("/api/ca-phe/ban"); assert.equal(r.status, 502); assert.deepEqual((await r.json()).ban, {}); }
  finally { globalThis.fetch = goc; xoaNho(); }
});
