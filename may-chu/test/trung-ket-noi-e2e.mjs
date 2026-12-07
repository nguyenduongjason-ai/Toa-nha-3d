// Thử thật: cùng một trình duyệt (cùng mã cid) mở kết nối mới thì bản cũ bị dọn, không hiện thành hai người. Dùng: node test/trung-ket-noi-e2e.mjs [cổng]
const CONG = process.argv[2] || "8787";
const URL = "ws://127.0.0.1:" + CONG + "/ws?floor=1&shard=" + (100 + Math.floor(Math.random()*300));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function khach(ten, cid) {
  const k = { ten, msgs: [], closed: null };
  k.ws = new WebSocket(URL);
  k.open = new Promise((r) => (k.ws.onopen = r));
  k.ws.onmessage = (e) => k.msgs.push(JSON.parse(e.data));
  k.ws.onclose = (e) => (k.closed = e.code);
  k.hello = async () => { await k.open; k.ws.send(JSON.stringify({ t: "hello", name: ten, color: 1, av: 1, cid })); await sleep(400); };
  k.has = (t) => k.msgs.filter((m) => m.t === t);
  return k;
}
const ok = (c, s) => { console.log((c ? "PASS " : "FAIL ") + s); if (!c) process.exitCode = 1; };
const A1 = khach("An", "cid-aaaaaaaa1"), B = khach("Bình", "cid-bbbbbbbb2");
await A1.hello(); await B.hello();
ok(B.has("welcome")[0].players.length === 1, "B thấy An (1 người khác)");
const A2 = khach("An", "cid-aaaaaaaa1");   // cùng trình duyệt, kết nối mới
await A2.hello(); await sleep(400);
ok(A1.has("dup").length === 1 && A1.closed === 4001, "kết nối cũ của An nhận 'dup' và bị đóng (mã 4001)");
ok(A2.has("welcome")[0].players.length === 1 && A2.has("welcome")[0].players[0].name === "Bình", "An mới chỉ thấy Bình, KHÔNG thấy chính mình");
ok(B.has("leave").length === 1 && B.has("join").length === 1, "Bình thấy bản cũ của An rời đi và bản mới vào (không thành 2 người An)");
const A3 = khach("An phone", "cid-cccccccc3");   // thiết bị khác của cùng người: vẫn là người khác
await A3.hello();
ok(A3.has("welcome")[0].players.length === 2, "thiết bị khác (mã khác) vẫn thấy cả 2 người");
for (const k of [A1, A2, A3, B]) try { k.ws.close(); } catch {}

