import test from "node:test";
import assert from "node:assert/strict";
import { lamSachSig, lamSachDm, lamSachId } from "../src/giao-thuc.js";
import { taoIce } from "../src/turn.js";

test("id phải là 8 ký tự hex", () => {
  assert.equal(lamSachId("abcd1234"), "abcd1234");
  assert.equal(lamSachId("ABCD1234"), null);
  assert.equal(lamSachId("../x"), null);
});
test("sig: chỉ nhận loại biết trước, bỏ trường lạ", () => {
  const ok = lamSachSig({ to: "abcd1234", d: { k: "offer", sdp: "v=0", evil: "x" } });
  assert.deepEqual(ok, { to: "abcd1234", d: { k: "offer", sdp: "v=0" } });
  assert.equal(lamSachSig({ to: "abcd1234", d: { k: "hack" } }), null);
  assert.equal(lamSachSig({ to: "zz", d: { k: "bye" } }), null);
  assert.equal(lamSachSig({ to: "abcd1234", d: { k: "offer", sdp: "x".repeat(7000) } }), null);
  assert.equal(lamSachSig({ to: "abcd1234", d: { k: "ice", c: { candidate: "candidate:1" } } }).d.c.sdpMLineIndex, 0);
});
test("tin riêng: cắt 160 ký tự, bỏ <>", () => {
  assert.equal(lamSachDm({ to: "abcd1234", text: "<b>chào</b>" }).text, "bchào/b");
  assert.equal(lamSachDm({ to: "abcd1234", text: "   " }), null);
});
test("ICE: có STUN; chỉ có TURN khi đã đặt khóa; tài khoản hết hạn sau 1 giờ", async () => {
  assert.equal((await taoIce({})).iceServers.length, 1);
  const r = await taoIce({ TURN_HOST: "turn.x.com", TURN_SECRET: "s" }, 1_000_000_000_000);
  assert.equal(r.iceServers.length, 2);
  assert.equal(r.iceServers[1].username, "1000003600:khach");
  assert.ok(r.iceServers[1].credential.length > 10);
});

import { duongDanHopLe } from "../src/video.js";
test("đường dẫn video: chỉ chữ/số/gạch, đuôi biết trước, không ..", () => {
  assert.equal(duongDanHopLe("khoa1/bai-1.mp4"), true);
  assert.equal(duongDanHopLe("../etc/passwd"), false);
  assert.equal(duongDanHopLe("a/../b.mp4"), false);
  assert.equal(duongDanHopLe("/abs.mp4"), false);
  assert.equal(duongDanHopLe("a.exe"), false);
  assert.equal(duongDanHopLe(""), false);
});

test("sig: giữ cờ nói một chiều chỉ khi là offer", () => {
  assert.equal(lamSachSig({ to: "abcd1234", d: { k: "offer", sdp: "v=0", m: "bc" } }).d.m, "bc");
  assert.equal(lamSachSig({ to: "abcd1234", d: { k: "offer", sdp: "v=0", m: "xx" } }).d.m, undefined);
  assert.equal(lamSachSig({ to: "abcd1234", d: { k: "answer", sdp: "v=0", m: "bc" } }).d.m, undefined);
});
