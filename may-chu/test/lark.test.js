import test from "node:test";
import assert from "node:assert/strict";
import { baoLark } from "../src/lark.js";

test("không có webhook thì không gọi gì", async () => {
  let n = 0;
  assert.equal(await baoLark({}, "x", async () => { n++; }), false);
  assert.equal(n, 0);
});
test("gửi đúng định dạng và ký khi có secret", async () => {
  let got;
  const ok = await baoLark({ LARK_WEBHOOK_URL: "https://x/h", LARK_WEBHOOK_SECRET: "s" }, "xin chào", async (u, o) => { got = { u, b: JSON.parse(o.body) }; return { json: async () => ({ code: 0 }) }; });
  assert.equal(ok, true);
  assert.equal(got.b.msg_type, "text");
  assert.equal(got.b.content.text, "xin chào");
  assert.ok(got.b.sign && got.b.timestamp);
});
test("Lark lỗi hoặc mạng đứt thì trả false, không ném lỗi", async () => {
  assert.equal(await baoLark({ LARK_WEBHOOK_URL: "u" }, "x", async () => ({ json: async () => ({ code: 19001 }) })), false);
  assert.equal(await baoLark({ LARK_WEBHOOK_URL: "u" }, "x", async () => { throw new Error("net"); }), false);
});
