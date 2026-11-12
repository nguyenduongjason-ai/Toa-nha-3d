// Thử thật qua WebSocket: nhắn riêng và chuyển tin bắt tay giọng nói giữa 2 người, người thứ 3 không thấy gì. Dùng: node test/rieng-e2e.mjs [cổng]
const port = process.argv[2] || "8787";
const base = "ws://localhost:" + port + "/ws?floor=4&shard=77";
let fails = 0;
const ok = (c, m) => { console.log((c ? "OK   " : "LỖI ") + m); if (!c) fails++; };
const until = async (f, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (f()) return true; } catch {} await new Promise((r) => setTimeout(r, 40)); } return false; };
function khach(name) {
  const ws = new WebSocket(base), k = { ws, msgs: [] };
  ws.onmessage = (e) => k.msgs.push(JSON.parse(e.data));
  k.open = new Promise((r) => (ws.onopen = r));
  k.send = (o) => ws.send(JSON.stringify(o));
  k.has = (t) => k.msgs.find((m) => m.t === t);
  k.vao = async () => { await k.open; k.send({ t: "hello", name, color: 1, av: 1 }); await until(() => k.has("welcome")); k.id = k.has("welcome").id; };
  return k;
}
const a = khach("An"), b = khach("Bình"), c = khach("Cường");
await a.vao(); await b.vao(); await c.vao();
const sdp = "v=0\r\n" + "a=x\r\n".repeat(400);   // ~2 KB, dài hơn giới hạn tin thường 400
a.send({ t: "sig", to: b.id, d: { k: "offer", sdp } });
ok(await until(() => b.msgs.find((m) => m.t === "sig" && m.d.k === "offer" && m.d.sdp === sdp)), "Bình nhận được lời mời gọi dài ~2KB");
ok(b.msgs.find((m) => m.t === "sig").from === a.id && b.msgs.find((m) => m.t === "sig").name === "An", "tin ghi đúng người gọi (do máy chủ gắn, không tin máy khách)");
b.send({ t: "sig", to: a.id, d: { k: "answer", sdp: "v=0" } });
ok(await until(() => a.msgs.find((m) => m.t === "sig" && m.d.k === "answer")), "An nhận được trả lời");
a.send({ t: "dm", to: b.id, text: "<b>chào</b> riêng" });
ok(await until(() => b.has("dm")) && b.has("dm").text === "bchào/b riêng", "Bình nhận tin riêng đã làm sạch");
await new Promise((r) => setTimeout(r, 400));
ok(!c.has("dm") && !c.has("sig"), "Cường không thấy tin riêng hay tin gọi của người khác");
a.send({ t: "sig", to: "deadbeef", d: { k: "offer", sdp: "v=0" } });
ok(await until(() => a.msgs.find((m) => m.t === "sig" && m.d.k === "bye" && m.d.why === "vang")), "gọi người không còn trong phòng thì báo vắng");
a.send({ t: "sig", to: b.id, d: { k: "hack", x: 1 } });
a.send({ t: "sig", to: b.id, d: { k: "offer", sdp: "x".repeat(7000) } });
await new Promise((r) => setTimeout(r, 400));
ok(b.msgs.filter((m) => m.t === "sig").length === 1, "tin loại lạ / quá dài bị bỏ");
const r = await fetch("http://localhost:" + port + "/api/turn").then((x) => x.json());
ok(r.iceServers && r.iceServers[0].urls.startsWith("stun:"), "/api/turn trả máy chủ STUN");
for (const k of [a, b, c]) k.ws.close();
console.log(fails ? "CÓ " + fails + " LỖI" : "TẤT CẢ ĐẠT");
process.exit(fails ? 1 : 0);
