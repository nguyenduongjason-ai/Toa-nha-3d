// Kiểm tra thật qua WebSocket với máy chủ đang chạy (npm run dev). Dùng: node test/smoke.mjs [cổng]
const port = process.argv[2] || "8787";
const MA = process.env.MA || "";   // mã mời nếu máy chủ đang đòi
const HOST = process.env.HOST || "";   // ví dụ toa-nha-tri-thuc.xxx.workers.dev để thử bản đã deploy
const base = HOST ? "wss://" + HOST + "/ws" : "ws://localhost:" + port + "/ws";
const httpBase = HOST ? "https://" + HOST : "http://localhost:" + port;
const Q = MA ? "&code=" + encodeURIComponent(MA) : "";
let fails = 0;
const ok = (c, msg) => { console.log((c ? "OK   " : "LỖI ") + msg); if (!c) fails++; };
// đợi tới khi điều kiện đúng (mạng thật chậm và thất thường nên không dùng thời gian cố định)
const until = async (f, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (f()) return true; } catch { /* chưa có */ } await new Promise((r) => setTimeout(r, 50)); } return false; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms * (process.env.HOST ? 6 : 1)));  // mạng thật chậm hơn máy mình

function khach(floor, shard, name, origin) {
  const ws = new WebSocket(base + "?floor=" + floor + "&shard=" + shard + Q, origin ? { headers: { Origin: origin } } : undefined);
  const k = { ws, msgs: [], closed: false };
  ws.onmessage = (e) => k.msgs.push(JSON.parse(e.data));
  ws.onclose = () => { k.closed = true; };
  k.open = new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error("không mở được")); });
  k.send = (o) => ws.send(JSON.stringify(o));
  k.has = (t) => k.msgs.find((m) => m.t === t);
  k.hello = async () => { await k.open; k.send({ t: "hello", name, color: 2, av: name === "Bình" ? 6 : 99 }); };
  return k;
}

const a = khach(3, 91, "An <b>");
const b = khach(3, 91, "Bình");
await a.hello(); await until(() => a.has("welcome"));
await b.hello(); await until(() => b.has("welcome") && a.has("join"));
ok(a.has("welcome") && a.has("welcome").players.length === 0, "An vào phòng trống");
ok(b.has("welcome") && b.has("welcome").players.length === 1 && b.has("welcome").players[0].name === "An b", "Bình thấy An, tên đã làm sạch");
ok(a.has("join") && a.has("join").name === "Bình" && a.has("join").av === 6, "An nhận thông báo Bình vào, kèm mẫu nhân vật");
ok(b.has("welcome").players[0].av === 0, "Mẫu nhân vật sai (99) bị đưa về 0");

b.send({ t: "m", x: 5, z: -3, r: 1 }); await until(() => a.msgs.some((m) => m.t === "s"));
const s = a.msgs.filter((m) => m.t === "s").pop();
const idB = b.has("welcome").id;
ok(s && s.p.some((p) => p[0] === idB && p[1] === 5 && p[2] === -3), "An nhận vị trí của Bình (gom theo nhịp)");

b.send({ t: "m", x: 9999, z: "abc", r: 1 }); await until(() => { const l = a.msgs.filter((m) => m.t === "s").pop(); const q = l && l.p.find((p) => p[0] === idB); return q && q[1] === 12; });
const s2 = a.msgs.filter((m) => m.t === "s").pop();
ok(s2.p.find((p) => p[0] === idB)[1] === 12 && s2.p.find((p) => p[0] === idB)[2] === 0, "Vị trí bậy bị kẹp vào trong phòng");

a.send({ t: "chat", text: "<xin chào>" }); a.send({ t: "chat", text: "tin thứ hai ngay" }); await until(() => b.msgs.some((m) => m.t === "chat")); await wait(300);
const chats = b.msgs.filter((m) => m.t === "chat");
ok(chats.length === 1 && chats[0].text === "xin chào" && chats[0].name === "An b", "Chat đến nơi, đã làm sạch, tin thứ hai trong 1 giây bị chặn");

// phòng khác không thấy nhau
const c = khach(3, 92, "Cúc"); await c.hello(); await until(() => c.has("welcome"));
ok(c.has("welcome").players.length === 0 && !a.msgs.some((m) => m.t === "join" && m.name === "Cúc"), "Phòng khác tách biệt");

// rời phòng
b.ws.close(); await until(() => a.msgs.some((m) => m.t === "leave"));
ok(a.msgs.some((m) => m.t === "leave" && m.id === idB), "An nhận thông báo Bình rời");

// tin rác không làm sập
a.ws.send("không phải json"); a.ws.send("x".repeat(1000)); a.send({ t: "lạ" }); await wait(200);
ok(!a.closed, "Tin rác bị bỏ qua, kết nối còn sống");

// tầng/phòng sai
import http from "node:http";
import https from "node:https";
const nang = (path, origin) => new Promise((res, rej) => {
  const h = { Upgrade: "websocket", Connection: "Upgrade", "Sec-WebSocket-Key": "dGhlIHNhbXBsZSBub25jZQ==", "Sec-WebSocket-Version": "13" };
  if (origin) h.Origin = origin;
  const r = (HOST ? https : http).request(HOST ? { host: HOST, port: 443, path, headers: h } : { host: "localhost", port, path, headers: h }, (resp) => { res(resp.statusCode); resp.resume(); });
  r.on("upgrade", (resp, sock) => { sock.destroy(); res(resp.statusCode); });
  r.on("error", rej); r.end();
});
const bad = await nang("/ws?floor=99" + Q);
ok(bad === 400, "Tầng không hợp lệ trả 400 (nhận " + bad + ")");
const evil = await nang("/ws?floor=3" + Q, "https://trang-la.example");
ok(evil === 403, "Nguồn lạ bị chặn 403 (nhận " + evil + ")");

// cổng mã mời (chỉ kiểm khi chạy với MA=...)
if (MA) {
  ok((await nang("/ws?floor=3")) === 401, "Không có mã thì bị từ chối 401");
  ok((await nang("/ws?floor=3&code=sai")) === 401, "Mã sai bị từ chối 401");
  const r1 = await fetch(httpBase + "/api/ma?code=sai"); const r2 = await fetch(httpBase + "/api/ma?code=" + encodeURIComponent(MA));
  ok(r1.status === 401 && r2.status === 200, "/api/ma phân biệt mã đúng sai");
}

// phòng đầy: 50 người vào, người thứ 51 nhận "full"
const dong = [];
for (let i = 0; i < 50; i++) { const k = khach(4, 93, "K" + i); dong.push(k); }
await Promise.all(dong.map((k) => k.hello())); await until(() => dong.every((k) => k.has("welcome")), 30000);
const th51 = khach(4, 93, "Thứ51"); await th51.hello(); await until(() => th51.has("full"));
ok(dong.every((k) => k.has("welcome")), "50 người đầu vào được phòng");
ok(th51.has("full"), "Người thứ 51 nhận thông báo phòng đầy");

[a, c, ...dong, th51].forEach((k) => { try { k.ws.close(); } catch { /* bỏ */ } });
await wait(200);
console.log(fails ? "\n" + fails + " LỖI" : "\nTất cả đều đạt");
process.exit(fails ? 1 : 0);
