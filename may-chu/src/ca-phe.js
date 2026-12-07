// Quán cà phê trong khu đô thị: mỗi bàn là một phòng gọi nhóm (tiếng + hình) trên máy chủ LiveKit ở máy Xeon
// (cùng máy chủ với trang họp toanha3d.duckdns.org/hop/). Worker chỉ làm hai việc:
//   POST /api/ca-phe/vao  {ban, ten}  -> vé (JWT) để vào đúng phòng "ca-phe-ban-N", hạn 3 giờ, KHÔNG có quyền quản trị.
//   GET  /api/ca-phe/ban              -> ai đang ngồi ở bàn nào (tên hiển thị), để vẽ người ngồi + "Bàn 3: An, Bình".
// Âm thanh/hình đi thẳng giữa trình duyệt và LiveKit; Worker không nghe, không lưu.
// Cần 3 bí mật: LK_URL (wss://.../lk), LK_KEY, LK_SECRET (cùng cặp khóa với app phòng họp). Thiếu thì trả "chua_bat" (501).
import { vaoCong } from "./cong.js";

export const SO_BAN = 8;
export const HAN_VE_GIAY = 3 * 3600;
const TIEU_DE = { "content-type": "application/json", "cache-control": "no-store" };
const j = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: TIEU_DE });

export const tenPhong = (ban) => "ca-phe-ban-" + ban;

// Số bàn hợp lệ: số nguyên 1..SO_BAN (nhận cả chuỗi "3"), ngược lại null.
export function docBan(v) {
  const n = typeof v === "number" ? v : /^\d{1,2}$/.test(String(v || "")) ? parseInt(v, 10) : NaN;
  return Number.isInteger(n) && n >= 1 && n <= SO_BAN ? n : null;
}

// Tên hiển thị: bỏ ký tự điều khiển và dấu < > (tránh chèn HTML ở máy người khác), gộp khoảng trắng, tối đa 24 ký tự.
export function docTen(v) {
  const s = String(v || "").replace(/[\u0000-\u001f\u007f<>"'`]/g, "").replace(/\s+/g, " ").trim();
  return Array.from(s).slice(0, 24).join("") || "Khách";
}

const b64u = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64uChu = (s) => b64u(new TextEncoder().encode(s));

// Vé LiveKit = JWT HS256 ký bằng LK_SECRET.
export async function kyVe(key, secret, claims, nowS = Math.floor(Date.now() / 1000), han = HAN_VE_GIAY) {
  const head = b64uChu(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = b64uChu(JSON.stringify({ iss: key, nbf: nowS - 10, exp: nowS + han, ...claims }));
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(head + "." + body)));
  return head + "." + body + "." + b64u(sig);
}

// Vé cho người ngồi bàn: chỉ vào đúng một phòng, được nói/bật hình/nhắn, không quản trị, không ghi hình.
export function quyenNgoiBan(ban) {
  return { roomJoin: true, room: tenPhong(ban), canPublish: true, canSubscribe: true, canPublishData: true };
}

const daBat = (env) => !!(env && env.LK_URL && env.LK_KEY && env.LK_SECRET);
const apiGoc = (env) => String(env.LK_API || env.LK_URL).replace(/^wss:/, "https:").replace(/^ws:/, "http:").replace(/\/+$/, "");

async function goiLK(env, ham, quyen, duLieu) {
  const ve = await kyVe(env.LK_KEY, env.LK_SECRET, { sub: "toa-nha-ca-phe", video: quyen }, undefined, 60);
  const r = await fetch(apiGoc(env) + "/twirp/livekit.RoomService/" + ham, {
    method: "POST", headers: { authorization: "Bearer " + ve, "content-type": "application/json" }, body: JSON.stringify(duLieu),
  });
  if (!r.ok) throw new Error("lk " + r.status);
  return r.json();
}

// Ai đang ngồi bàn nào. Giữ kết quả 4 giây (mỗi bản Worker) để nhiều người cùng hỏi không dồn sang LiveKit.
let nho = { t: 0, v: null };
export async function aiDangNgoi(env, now = Date.now()) {
  if (nho.v && now - nho.t < 4000) return nho.v;
  const names = Array.from({ length: SO_BAN }, (_, i) => tenPhong(i + 1));
  const rooms = (await goiLK(env, "ListRooms", { roomList: true }, { names })).rooms || [];
  const ban = {};
  await Promise.all(rooms.filter((r) => r.num_participants > 0 || r.numParticipants > 0).map(async (r) => {
    const so = docBan(String(r.name).replace("ca-phe-ban-", ""));
    if (!so) return;
    const ps = (await goiLK(env, "ListParticipants", { roomAdmin: true, room: r.name }, { room: r.name })).participants || [];
    ban[so] = ps.map((p) => ({ id: String(p.identity || "").slice(0, 40), ten: docTen(p.name), hinh: (p.tracks || []).some((t) => t.type === "VIDEO" || t.type === 1) }));
  }));
  nho = { t: now, v: ban };
  return ban;
}
export function xoaNho() { nho = { t: 0, v: null }; }

function maNgauNhien() {
  const a = new Uint8Array(6); crypto.getRandomValues(a);
  return Array.from(a, (x) => x.toString(16).padStart(2, "0")).join("");
}

export async function xuLyCaPhe(request, env, url) {
  const duong = url.pathname.slice("/api/ca-phe/".length);
  if (duong === "vao") {
    if (request.method !== "POST") return j({ ok: false, loi: "phuong_thuc" }, 405);
    const c = await vaoCong(request, env, url, { ws: true });      // dùng chung giới hạn mở kết nối theo IP
    if (c) return j({ ok: false, loi: c.loi }, c.status);
    if (!daBat(env)) return j({ ok: false, loi: "chua_bat" }, 501);
    const raw = await request.text();
    if (raw.length > 500) return j({ ok: false, loi: "qua_dai" }, 413);
    let d; try { d = JSON.parse(raw); } catch { return j({ ok: false, loi: "du_lieu" }, 400); }
    const ban = docBan(d && d.ban);
    if (!ban) return j({ ok: false, loi: "ban" }, 400);
    const ten = docTen(d.ten), id = "cp-" + maNgauNhien();
    const token = await kyVe(env.LK_KEY, env.LK_SECRET, { sub: id, name: ten, video: quyenNgoiBan(ban) });
    xoaNho();
    return j({ ok: true, url: env.LK_URL, token, phong: tenPhong(ban), ban, id, ten });
  }
  if (duong === "ban") {
    if (request.method !== "GET") return j({ ok: false, loi: "phuong_thuc" }, 405);
    const c = await vaoCong(request, env, url);
    if (c) return j({ ok: false, loi: c.loi }, c.status);
    if (!daBat(env)) return j({ ok: false, loi: "chua_bat", ban: {} }, 501);
    try { return j({ ok: true, ban: await aiDangNgoi(env) }); }
    catch { return j({ ok: false, loi: "lk", ban: {} }, 502); }
  }
  return j({ ok: false, loi: "khong_co" }, 404);
}
