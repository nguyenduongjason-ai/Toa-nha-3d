// Cầu nối tới hệ điểm nội bộ (he-diem-noi-bo, tài khoản Cloudflare khác nên gọi qua mạng bằng khóa dịch vụ).
// Tòa nhà KHÔNG lưu mật khẩu hay số dư: chỉ giữ một cookie ký (mã thành viên + hạn) sau khi hệ điểm xác nhận mật khẩu.
// Phạm vi hiện tại: đăng nhập, xem số dư, gửi hoàn thành bài học (admin duyệt ở hệ điểm mới được cộng xu).
import { phienTkSong, tkBat } from "./tai-khoan.js";
const enc = new TextEncoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const PHIEN_GIAY = 7 * 86400;
const TEN_COOKIE = "diem";

async function hmac(env, s) {
  const k = await crypto.subtle.importKey("raw", enc.encode(env.PHIEN_KEY), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", k, enc.encode(s)));
}

function dungNhau(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export function batChua(env) {
  return !!(env.DIEM_URL && env.DIEM_KEY && env.PHIEN_KEY && env.PHIEN_KEY.length >= 24);
}

// Cookie phiên: mã.hạn[.vé].chữ-ký. "Vé ủy quyền" do hệ điểm cấp khi đăng nhập; tòa nhà chỉ giữ và chuyển tiếp,
// không đọc được ý nghĩa và không tự làm ra được (xem token-cloudflare/src/ve.js). Cookie cũ không có vé vẫn
// dùng được để xem, nhưng mua hàng sẽ yêu cầu đăng nhập lại.
const DANG_VE = /^\d{1,12}-[0-9a-f]{64}$/;

export async function kyPhien(env, code, now = Date.now(), ve = null) {
  const han = Math.floor(now / 1000) + PHIEN_GIAY;
  const goc = ve ? `${code}.${han}.${ve}` : `${code}.${han}`;
  return `${goc}.${await hmac(env, goc)}`;
}

// Trả { code, ve } nếu cookie hợp lệ, ngược lại null.
export async function docPhienDay(env, cookieHeader, now = Date.now()) {
  let gtri = null;
  for (const p of String(cookieHeader || "").split(";")) {
    const k = p.indexOf("=");
    if (k > 0 && p.slice(0, k).trim() === TEN_COOKIE) gtri = p.slice(k + 1).trim();
  }
  if (!gtri || !env.PHIEN_KEY) return null;
  const phan = gtri.split(".");
  if (phan.length !== 3 && phan.length !== 4) return null;
  const sig = phan.pop();
  const [code, han, ve = ""] = phan;
  if (!code || !han || !sig || !/^[A-Z0-9_-]{1,32}$/.test(code)) return null;
  if (ve && !DANG_VE.test(ve)) return null;
  if (Number(han) < Math.floor(now / 1000)) return null;
  return dungNhau(sig, await hmac(env, phan.join("."))) ? { code, ve } : null;
}

// Danh tính người dùng cho sổ ghi học tập, Phòng kết nối...: ưu tiên TÀI KHOẢN TÒA NHÀ (cookie "tk", mã dạng TK-XXXXXXXXXX),
// không có thì dùng mã thành viên hệ điểm (cookie "diem"). Hai loại mã không trùng nhau vì mã tòa nhà luôn bắt đầu bằng "TK-".
// Tài khoản tòa nhà: hỏi lại phiên-bản, nên đổi mật khẩu / đăng xuất mọi máy / xóa tài khoản là cookie cũ hết dùng ở đây.
export async function docPhien(env, cookieHeader, now = Date.now()) {
  return (await docPhienKq(env, cookieHeader, now)).code;
}
// Như docPhien nhưng báo thêm ban = true khi máy chủ tài khoản bận (nơi gọi trả 503 để trình duyệt thử lại, không coi là khách).
export async function docPhienKq(env, cookieHeader, now = Date.now()) {
  const t = await phienTkSong(env, cookieHeader);
  if (t.phien) return { code: t.phien.id, ban: false };
  const p = await docPhienDay(env, cookieHeader, now);
  return { code: p ? p.code : null, ban: !p && t.ban };
}

// Có ít nhất một cách nhận ra người dùng (tài khoản tòa nhà hoặc hệ điểm) thì các tính năng cần đăng nhập mới bật.
export const coDanhTinh = (env) => batChua(env) || tkBat(env);

export const cookieDiem = (gtri, tuoi, https) =>
  `${TEN_COOKIE}=${gtri}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${tuoi}${https ? "; Secure" : ""}`;
export const PHIEN = PHIEN_GIAY;

// Gọi hệ điểm. Lỗi nghiệp vụ (sai mật khẩu, đã gửi rồi...) trả lại nguyên văn tiếng Việt của hệ điểm.
export async function goiHeDiem(env, duong, body) {
  const url = env.DIEM_URL.replace(/\/$/, "") + "/api/svc/" + duong;
  const init = () => ({ method: "POST", headers: { "Content-Type": "application/json", "X-Service-Key": env.DIEM_KEY }, body: JSON.stringify(body) });
  let r = null;
  // Cùng tài khoản Cloudflare: gọi thẳng qua Service Binding HE_DIEM (Cloudflare không cho Worker gọi Worker cùng tài khoản qua workers.dev).
  // Không có binding (chạy thử trên máy) thì gọi qua mạng theo DIEM_URL.
  if (env.HE_DIEM) { try { r = await env.HE_DIEM.fetch(url, init()); } catch { r = null; } }
  if (!r) {
    try { r = await fetch(url, init()); } catch { return { ok: false, status: 502, loi: "Không nối được hệ điểm" }; }
  }
  let j = {};
  try { j = await r.json(); } catch { /* để trống */ }
  if (r.ok) return { ok: true, du_lieu: j };
  // Lỗi cấu hình khóa (hệ điểm đánh dấu cau_hinh) là lỗi của chủ hệ thống, không đưa chi tiết cho người dùng.
  if (j.cau_hinh) return { ok: false, status: 502, loi: "Hệ điểm chưa sẵn sàng" };
  return { ok: false, status: r.status, loi: j.error || "Lỗi hệ điểm", het_ve: !!j.het_ve };
}

// DIEM_BAI = "3:1,6:2,7:3" (tầng:mã bài học bên hệ điểm).
export function bangBai(env) {
  const m = {};
  for (const p of String(env.DIEM_BAI || "").split(",")) {
    const [t, id] = p.split(":").map((x) => parseInt(x, 10));
    if (t > 0 && id > 0) m[t] = id;
  }
  return m;
}

function guiJson(o, s = 200, extra = {}) {
  return new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store", ...extra } });
}

export async function xuLyDiem(request, env, url) {
  const j = guiJson;
  const duong = url.pathname.slice("/api/diem/".length);
  if (!batChua(env)) return j({ ok: false, loi: "chua_bat" }, 501);
  const post = request.method === "POST";
  if (post) {
    const origin = request.headers.get("Origin");
    let host = "";
    try { host = origin ? new URL(origin).host : url.host; } catch { /* để trống */ }
    if (host !== url.host) return j({ ok: false, loi: "nguon" }, 403);
  } else if (request.method !== "GET") return j({ ok: false }, 405);
  const https = url.protocol === "https:";
  const phien = await docPhienDay(env, request.headers.get("Cookie"));
  const code = phien ? phien.code : null;
  const ve = phien ? phien.ve : "";
  // Vé hết hạn hoặc không có: bỏ phiên để giao diện quay về màn đăng nhập thay vì báo lỗi mơ hồ.
  const traLoi = (r) => (r.ok ? null : j({ ok: false, loi: r.loi }, r.het_ve ? 401 : r.status, r.het_ve ? { "set-cookie": cookieDiem("", 0, https) } : {}));

  if (duong === "me" && !post) {
    if (!code) return j({ ok: true, dang_nhap: false });
    const r = await goiHeDiem(env, "me", { code });
    // 400/403: thành viên bị khóa hoặc phải đổi mật khẩu → bỏ phiên ở tòa nhà. Lỗi khác (mạng) thì giữ phiên.
    const bo = r.status === 400 || r.status === 403;
    if (!r.ok) return j({ ok: false, loi: r.loi }, bo ? 403 : 502, bo ? { "set-cookie": cookieDiem("", 0, https) } : {});
    return j({ ok: true, dang_nhap: true, ...r.du_lieu, bai: bangBai(env) });
  }
  // Chợ: tòa nhà chỉ chuyển tiếp. Quy tắc (số dư, escrow, hạn mức ngày) do hệ điểm quyết định.
  if (duong === "khu" || duong === "orders") {
    if (!code) return j({ ok: false, loi: "Chưa đăng nhập hệ điểm" }, 401);
    const r = await goiHeDiem(env, duong, duong === "orders" ? { code, ticket: ve } : { code });
    return traLoi(r) || j({ ok: true, du_lieu: r.du_lieu });
  }
  if (!post) return j({ ok: false }, 404);
  const raw = await request.text();
  if (raw.length > 2000) return j({ ok: false, loi: "qua_dai" }, 413);
  let b;
  try { b = JSON.parse(raw || "{}"); } catch { return j({ ok: false, loi: "du_lieu" }, 400); }

  if (duong === "login") {
    const ip = request.headers.get("CF-Connecting-IP") || "?";
    const ma = String(b.code ?? "").trim().toUpperCase();
    const r = await goiHeDiem(env, "login", { code: ma, password: String(b.password ?? ""), ip });
    if (!r.ok) return j({ ok: false, loi: r.loi }, r.status);
    if (r.du_lieu.must_change) return j({ ok: false, loi: "Hãy đổi mật khẩu tạm tại cổng thành viên của hệ điểm trước" }, 403);
    const ticket = typeof r.du_lieu.ticket === "string" ? r.du_lieu.ticket : null;
    return j({ ok: true, ten: r.du_lieu.name }, 200, { "set-cookie": cookieDiem(await kyPhien(env, r.du_lieu.code, Date.now(), ticket), PHIEN, https) });
  }
  if (duong === "buy" || duong === "confirm") {
    if (!code) return j({ ok: false, loi: "Chưa đăng nhập hệ điểm" }, 401);
    const goi = duong === "buy"
      ? { code, ticket: ve, slot: String(b.slot ?? "").slice(0, 8), product_id: Number(b.product_id), qty: Number(b.qty ?? 1) }
      : { code, ticket: ve, id: Number(b.id) };
    const r = await goiHeDiem(env, duong, goi);
    return traLoi(r) || j({ ok: true, du_lieu: r.du_lieu });
  }
  if (duong === "logout") return j({ ok: true }, 200, { "set-cookie": cookieDiem("", 0, https) });
  if (duong === "complete") {
    if (!code) return j({ ok: false, loi: "Chưa đăng nhập hệ điểm" }, 401);
    const id = bangBai(env)[parseInt(b.tang, 10)];
    if (!id) return j({ ok: false, loi: "Bài này chưa được nối với hệ điểm" }, 404);
    const r = await goiHeDiem(env, "complete", { code, lesson_id: id });
    return r.ok ? j({ ok: true }) : j({ ok: false, loi: r.loi }, r.status);
  }
  return j({ ok: false }, 404);
}
