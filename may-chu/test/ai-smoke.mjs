// Kiểm tra đường /api/hoi của máy chủ đang chạy (không gọi được Claude thật nếu dùng khóa giả).
// Chạy máy chủ với khóa GIẢ và hạn mức nhỏ, rồi chạy file này:
//   npx wrangler dev --local --port 8787 --var ANTHROPIC_API_KEY:sk-ant-khong-phai-khoa-that --var AI_MOI_GIO:2
//   node test/ai-smoke.mjs 8787
// Khóa giả sẽ bị Anthropic từ chối (401) -> máy chủ phải trả loi "khoa" mà không lộ gì. Chưa đặt khóa thì phải trả 501 "chua_bat".
import assert from "node:assert/strict";
const port = process.argv[2] || "8787", base = "http://127.0.0.1:" + port;
const goi = (body, o = {}) => fetch(base + (o.duong || "/api/hoi"), { method: o.method || "POST", headers: { "content-type": "application/json", ...(o.headers || {}) }, body: o.method === "GET" ? undefined : (typeof body === "string" ? body : JSON.stringify(body)) });
const tot = { tang: 3, text: "ăn uống thế nào cho lành mạnh", ls: [] };
let r, j;

r = await goi(tot, { method: "GET" }); assert.equal(r.status, 405); console.log("GET bị từ chối 405");
r = await goi(tot, { headers: { Origin: "https://trang-la.example" } }); assert.equal(r.status, 403); console.log("Nguồn lạ bị chặn 403");
r = await goi("x".repeat(5000)); const co = r.status;
if (co === 501) {
  j = await r.json(); assert.equal(j.loi, "chua_bat");
  console.log("Chưa đặt khóa: trả 501 chua_bat (trình duyệt sẽ dùng kịch bản). Muốn thử tiếp, chạy lại máy chủ với khóa giả.");
  process.exit(0);
}
assert.equal(co, 413); console.log("Dữ liệu quá lớn bị chặn 413");
r = await goi("không phải json"); assert.equal(r.status, 400); console.log("Dữ liệu hỏng bị chặn 400");
r = await goi({ tang: 99, text: "a" }); assert.equal(r.status, 400); console.log("Tầng sai bị chặn 400");
r = await goi({ tang: 3, text: "" }); assert.equal(r.status, 400); console.log("Câu rỗng bị chặn 400");

// hai lần hợp lệ: đi tới Anthropic, khóa giả bị từ chối
for (let i = 1; i <= 2; i++) {
  r = await goi(tot); j = await r.json();
  assert.equal(r.status, 502, "lần " + i); assert.equal(j.ok, false); assert.equal(j.loi, "khoa");
  assert.ok(!JSON.stringify(j).includes("sk-ant"), "không được lộ khóa");
  console.log("Lần " + i + ": khóa giả bị Anthropic từ chối, máy chủ trả loi=khoa (đúng)");
}
// lần thứ ba cùng IP trong giờ: hết hạn mức
r = await goi(tot); j = await r.json();
assert.equal(r.status, 429); assert.equal(j.loi, "het_gio");
console.log("Lần 3: hết hạn mức giờ, trả 429 het_gio (đúng)");
console.log("\nTẤT CẢ ĐẠT");
