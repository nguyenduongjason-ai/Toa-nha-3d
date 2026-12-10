// TÀI KHOẢN TÒA NHÀ (2026-11-20): mỗi người TỰ tạo tài khoản (tên đăng nhập + mật khẩu), không cần chủ hệ thống cấp.
// Mỗi tài khoản là MỘT Durable Object riêng tên "tk:<tên đăng nhập>": tên tự động không trùng, tải tự chia theo người,
// không có nút thắt chung (cùng cách với SoGhi).
// Giữ TỐI THIỂU: tên đăng nhập, tên hiển thị, mật khẩu đã băm (PBKDF2), mã khôi phục đã băm, bản lưu tiến độ
// (nhân vật, điểm kinh nghiệm, tầng đã đến, bài đã học). KHÔNG giữ email, số điện thoại, địa chỉ IP.
// Quên mật khẩu: dùng mã khôi phục (hiện MỘT lần lúc tạo tài khoản) hoặc nhờ chủ hệ thống đặt lại (/api/quan-tri/tai-khoan).
// Phiên: cookie "tk" ký HMAC. Đổi mật khẩu / "đăng xuất mọi máy" = tăng phiên-bản trong tài khoản, mọi cookie cũ hết dùng
// ở mọi nơi: thao tác tài khoản, sổ ghi học tập, Phòng kết nối, sổ người mời, bảng xếp hạng đều hỏi lại phiên-bản (phienTkSong / tenTk).
// Xóa tài khoản: xóa hẳn dữ liệu (sổ ghi, tin và lời quan tâm ở Phòng kết nối, bảng xếp hạng) và giữ dấu "đã xóa" để tên đăng nhập
// không bị người khác đăng ký lại rồi thừa hưởng sổ người mời cũ (soát bảo mật 2026-12-10).
// Xu/chợ vẫn ở hệ điểm (src/diem.js), đăng nhập riêng ở "ô xu". Tài khoản tòa nhà KHÔNG đụng tới xu.
import { ghiSai, conKhoa, CUA_SO_SAI_MS } from "./gioi-han.js";
import { kiemNguoiMoi, ghiKhiDangKy, danhDauXoa, tenDaXoaTrongCay } from "./cay-moi.js";   // sổ ai mời ai (chỉ ghi nhận, không xu)
import { xoaKhoiBang, doiTenTrenBang } from "./xep-hang.js";   // bảng xếp hạng tuần lớp tiếng Anh (không xu)

const enc = new TextEncoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
export const LAP = 100_000;                 // số vòng PBKDF2 (mức tối đa Workers cho phép, giống hệ điểm)
export const PHIEN_GIAY = 30 * 86400;       // đăng nhập giữ 30 ngày (người dùng điện thoại ngại gõ lại)
export const BAN_LUU_TOI_DA = 12000;        // số ký tự tối đa của bản lưu tiến độ
export const DK_MOI_GIO = 5;                // số tài khoản tối đa mỗi địa chỉ IP mỗi giờ
export const SAI_TK_TOI_DA = 100;           // mọi IP cộng lại: số lần sai mỗi tài khoản trong cửa sổ thì khóa (chống dò phân tán)
const MUOI_GIA = "00".repeat(16);           // băm giả khi tên chưa có, để thời gian trả lời không lộ tên nào đã có
const TEN_COOKIE = "tk";
const CHU = "ABCDEFGHJKMNPQRSTVWXYZ23456789"; // bỏ I, L, O, U, 0, 1 cho khỏi nhầm khi chép tay
const MAT_KHAU_YEU = new Set(["12345678", "123456789", "1234567890", "87654321", "password", "matkhau1", "matkhau123", "abcd1234", "qwerty123", "iloveyou", "11111111", "88888888", "00000000", "66666666", "12341234", "a1234567"]);

// ---------- hàm thuần túy (kiểm thử được) ----------

export function khoaKy(env) {
  const k = String(env.TK_KEY || env.PHIEN_KEY || "");
  return k.length >= 24 ? k : "";
}
export const tkBat = (env) => !!(env.TAI_KHOAN && khoaKy(env));

// Chuẩn hóa tên đăng nhập: bỏ dấu tiếng Việt, chữ thường. "Dương.Nguyễn" → "duong.nguyen". Trả "" nếu sai khuôn.
export function chuanTenDn(x) {
  const s = String(x ?? "").trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
  return /^[a-z0-9][a-z0-9._]{1,18}[a-z0-9]$/.test(s) && !/[._]{2}/.test(s) ? s : "";
}

// Tên hiển thị: 1–24 ký tự, bỏ ký tự điều khiển và khoảng trắng thừa.
export function chuanTen(x) {
  return String(x ?? "").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 24);
}

// Trả "" nếu mật khẩu dùng được, ngược lại là câu báo lỗi tiếng Việt.
export function loiMatKhau(mk, tenDn = "") {
  mk = String(mk ?? "");
  if (mk.length < 8) return "Mật khẩu cần ít nhất 8 ký tự.";
  if (mk.length > 128) return "Mật khẩu quá dài (tối đa 128 ký tự).";
  if (/^(.)\1+$/.test(mk) || MAT_KHAU_YEU.has(mk.toLowerCase())) return "Mật khẩu này quá dễ đoán, hãy chọn cái khác.";
  if (tenDn && mk.toLowerCase().includes(tenDn)) return "Mật khẩu không được chứa tên đăng nhập.";
  return "";
}

// Chuỗi ngẫu nhiên từ bảng CHU (loại bỏ byte lệch để mọi chữ đều đều khả năng).
export function taoMa(n) {
  let s = "";
  while (s.length < n) {
    const b = crypto.getRandomValues(new Uint8Array(n * 2));
    for (const x of b) if (x < 240 && s.length < n) s += CHU[x % 30];
  }
  return s;
}
// Mã khôi phục người dùng gõ lại: bỏ gạch ngang, khoảng trắng; chữ hoa.
export const chuanMaKp = (x) => String(x ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 32);
export const hienMaKp = (m) => m.match(/.{1,4}/g).join("-");

export async function bam(mk, muoiHex, lap = LAP) {
  const muoi = new Uint8Array(muoiHex.match(/../g).map((h) => parseInt(h, 16)));
  const k = await crypto.subtle.importKey("raw", enc.encode(String(mk)), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: muoi, iterations: lap }, k, 256));
}
const muoiMoi = () => hex(crypto.getRandomValues(new Uint8Array(16)));

export function dungNhau(a, b) {
  a = String(a); b = String(b);
  let d = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return d === 0;
}

async function hmac(env, s) {
  const k = await crypto.subtle.importKey("raw", enc.encode(khoaKy(env)), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", k, enc.encode("tk|" + s)));   // "tk|" tách hẳn với chữ ký của cookie hệ điểm
}

// Cookie: id~tên-đăng-nhập~phiên-bản~hạn~chữ-ký (dấu ~ vì tên đăng nhập có thể chứa dấu chấm).
export async function kyPhienTk(env, { id, ten_dn, ver }, now = Date.now()) {
  const goc = `${id}~${ten_dn}~${ver}~${Math.floor(now / 1000) + PHIEN_GIAY}`;
  return `${goc}~${await hmac(env, goc)}`;
}

export async function docPhienTk(env, cookieHeader, now = Date.now()) {
  if (!khoaKy(env)) return null;
  let gtri = null;
  for (const p of String(cookieHeader || "").split(";")) {
    const k = p.indexOf("=");
    if (k > 0 && p.slice(0, k).trim() === TEN_COOKIE) gtri = p.slice(k + 1).trim();
  }
  if (!gtri || gtri.length > 300) return null;
  const phan = gtri.split("~");
  if (phan.length !== 5) return null;
  const [id, ten_dn, ver, han, sig] = phan;
  if (!/^TK-[A-Z0-9]{10}$/.test(id) || chuanTenDn(ten_dn) !== ten_dn || !/^\d{1,9}$/.test(ver) || !/^\d{1,12}$/.test(han)) return null;
  if (Number(han) < Math.floor(now / 1000)) return null;
  return dungNhau(sig, await hmac(env, phan.slice(0, 4).join("~"))) ? { id, ten_dn, ver: Number(ver) } : null;
}

export const cookieTk = (gtri, tuoi, https) =>
  `${TEN_COOKIE}=${gtri}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${tuoi}${https ? "; Secure" : ""}`;

// Bản lưu tiến độ do trình duyệt gửi: phải là đối tượng JSON, không quá BAN_LUU_TOI_DA ký tự.
// Bỏ "maGv" (mã thầy cô là bí mật, chỉ để trên máy của thầy cô). Trả null nếu không hợp lệ.
export function kiemBanLuu(o) {
  if (!o || typeof o !== "object" || Array.isArray(o)) return null;
  const c = { ...o };
  delete c.maGv;
  let s;
  try { s = JSON.stringify(c); } catch { return null; }
  return s.length <= BAN_LUU_TOI_DA ? JSON.parse(s) : null;
}

// ---------- Durable Object: một tài khoản ----------
// Lớp thường (không extends DurableObject) để kiểm thử bằng kho giả, cùng cách với SoGhi/BangTin.
// Chỉ worker gọi vào (không lộ ra ngoài); worker đã kiểm khuôn dữ liệu trước khi gửi.
export class TaiKhoan {
  constructor(ctx, env, now) { this.ctx = ctx; this.env = env; this.now = now || Date.now; }

  async fetch(request) {
    let d;
    try { d = await request.json(); } catch { return tl({ ok: false, loi: "du_lieu" }); }
    const st = this.ctx.storage, now = this.now();
    const tk = await st.get("tk");
    const hopLe = () => tk && tk.id === d.id && tk.ver === d.ver;
    const xemDuoc = () => ({ ok: true, id: tk.id, ten_dn: tk.ten_dn, ten: tk.ten, ver: tk.ver, can_doi: !!tk.can_doi, tao: tk.tao, ban_luu: tk.ban_luu || null, ban_luu_sua: tk.ban_luu_sua || 0 });
    // Kiểm mật khẩu có khóa chống dò, dùng chung hàm với gioi-han.js:
    //   theo cặp (tài khoản, IP): 10 lần sai trong 10 phút → khóa 15 phút cho riêng IP đó, nên người lạ không khóa được chủ thật;
    //   theo tài khoản (mọi IP cộng lại): 100 lần sai → khóa 15 phút (dò từ rất nhiều IP).
    // IP chỉ giữ dạng băm ngắn (d.ipk), tự bỏ khi hết hạn.
    const ipk = typeof d.ipk === "string" && /^[0-9a-f]{16}$/.test(d.ipk) ? d.ipk : "-";
    const docSai = async () => {
      const theoIp = (await st.get("sai_ip")) || {};
      for (const [k, s] of Object.entries(theoIp)) if (!conKhoa(s, now) && now - s.t > CUA_SO_SAI_MS) delete theoIp[k];
      return { theoIp, khoa: Math.max(conKhoa(theoIp[ipk], now), conKhoa(await st.get("sai"), now)) };
    };
    const thuMk = async (mk, truong = "bam", muoi = "muoi") => {
      if ((await docSai()).khoa > 0) return { ok: false, loi: "khoa", con: (await docSai()).khoa };
      const dung = !!(tk && tk[truong] && dungNhau(await bam(mk, tk[muoi], tk.lap || LAP), tk[truong]));
      // Lúc băm (vài chục mili giây) yêu cầu khác có thể đã ghi bộ đếm: đọc lại bản mới nhất rồi mới sửa, không ghi đè.
      const { theoIp, khoa } = await docSai();
      if (khoa > 0) return { ok: false, loi: "khoa", con: khoa };
      if (dung) {
        delete theoIp[ipk];
        await st.put("sai_ip", theoIp);
        return { ok: true };
      }
      theoIp[ipk] = ghiSai(theoIp[ipk], now);
      const chung = ghiSai(await st.get("sai"), now, SAI_TK_TOI_DA);
      await st.put("sai_ip", theoIp);
      await st.put("sai", chung);
      const con = Math.max(conKhoa(theoIp[ipk], now), conKhoa(chung, now));
      return con > 0 ? { ok: false, loi: "khoa", con } : { ok: false, loi: "sai" };
    };
    const datMk = async (mk) => { tk.muoi = muoiMoi(); tk.lap = LAP; tk.bam = await bam(mk, tk.muoi); };
    const datKp = async () => { const m = taoMa(12); tk.kp_muoi = muoiMoi(); tk.kp_bam = await bam(m, tk.kp_muoi); return m; };

    if (d.op === "tao") {
      if (tk || (await st.get("da_xoa"))) return tl({ ok: false, loi: "da_co" });   // tên của tài khoản đã xóa không cấp lại
      const tkm = { v: 1, id: "TK-" + taoMa(10), ten_dn: d.ten_dn, ten: d.ten, ver: 1, tao: now, sua: now, can_doi: false, ban_luu: d.ban_luu || null, ban_luu_sua: d.ban_luu ? now : 0 };
      tkm.muoi = muoiMoi(); tkm.lap = LAP; tkm.bam = await bam(d.mk, tkm.muoi);
      const m = taoMa(12); tkm.kp_muoi = muoiMoi(); tkm.kp_bam = await bam(m, tkm.kp_muoi);
      await st.put("tk", tkm);
      return tl({ ok: true, id: tkm.id, ten_dn: tkm.ten_dn, ten: tkm.ten, ver: tkm.ver, ban_luu: tkm.ban_luu, ban_luu_sua: tkm.ban_luu_sua, ma_kp: hienMaKp(m) });
    }
    if (d.op === "vao") {
      if (!tk) { await bam(d.mk, MUOI_GIA); return tl({ ok: false, loi: "sai" }); }   // tên chưa có: không ghi gì, khỏi đẻ đối tượng rác
      const r = await thuMk(d.mk);
      if (!r.ok) return tl(r);
      return tl(xemDuoc());
    }
    if (d.op === "khoi_phuc") {
      if (!tk) { await bam(String(d.ma_kp), MUOI_GIA); return tl({ ok: false, loi: "sai" }); }
      const r = await thuMk(chuanMaKp(d.ma_kp), "kp_bam", "kp_muoi");
      if (!r.ok) return tl(r);
      await datMk(d.mk);
      const m = await datKp();
      tk.ver++; tk.can_doi = false; tk.sua = now;
      await st.put("tk", tk);
      return tl({ ...xemDuoc(), ma_kp: hienMaKp(m) });
    }
    if (d.op === "dat_lai") {   // chủ hệ thống đặt lại: cấp mật khẩu tạm, buộc đổi ở lần vào sau
      if (!tk) return tl({ ok: false, loi: "khong_co" });
      const tam = taoMa(10).toLowerCase();
      await datMk(tam);
      tk.ver++; tk.can_doi = true; tk.sua = now;
      await st.put("tk", tk);
      await st.delete("sai");
      await st.delete("sai_ip");
      return tl({ ok: true, ten_dn: tk.ten_dn, mk_tam: tam });
    }
    // Các thao tác dưới đây cần phiên hợp lệ (đúng id và phiên-bản).
    if (!hopLe()) return tl({ ok: false, loi: "phien" });
    if (d.op === "xem") return tl(xemDuoc());
    if (d.op === "kiem") return tl({ ok: true, ten: tk.ten, can_doi: !!tk.can_doi });   // xác minh gọn cho các sổ khác
    // Đang dùng mật khẩu tạm của chủ hệ thống: phải đổi mật khẩu trước khi làm việc khác.
    if (tk.can_doi && d.op !== "doi_mk" && d.op !== "ra_het") return tl({ ok: false, loi: "can_doi" });
    if (d.op === "luu") {
      if (d.ban_luu !== undefined) { tk.ban_luu = d.ban_luu; tk.ban_luu_sua = now; }
      if (d.ten) tk.ten = d.ten;
      tk.sua = now;
      await st.put("tk", tk);
      return tl({ ok: true, ban_luu_sua: tk.ban_luu_sua });
    }
    if (d.op === "doi_mk") {
      const r = await thuMk(d.cu);
      if (!r.ok) return tl(r);
      await datMk(d.mk);
      tk.ver++; tk.can_doi = false; tk.sua = now;
      await st.put("tk", tk);
      return tl(xemDuoc());
    }
    if (d.op === "ma_kp_moi") {   // tạo mã khôi phục mới (mã cũ hết dùng), cần mật khẩu
      const r = await thuMk(d.mk);
      if (!r.ok) return tl(r);
      const m = await datKp();
      await st.put("tk", tk);
      return tl({ ok: true, ma_kp: hienMaKp(m) });
    }
    if (d.op === "ra_het") {
      tk.ver++; tk.sua = now;
      await st.put("tk", tk);
      return tl({ ok: true });
    }
    if (d.op === "xoa") {
      const r = await thuMk(d.mk);
      if (!r.ok) return tl(r);
      if (d.thu) return tl({ ok: true });   // chỉ kiểm mật khẩu: worker dọn dữ liệu ở các sổ khác xong mới xóa thật
      await st.deleteAll();
      await st.put("da_xoa", now);
      return tl({ ok: true });
    }
    return tl({ ok: false, loi: "viec" });
  }
}

function tl(o) {
  return new Response(JSON.stringify(o), { headers: { "content-type": "application/json" } });
}

// ---------- định tuyến /api/tk/* ----------
const TIEU_DE = { "content-type": "application/json", "cache-control": "no-store" };
const tra = (o, s = 200, extra = {}) => new Response(JSON.stringify(o), { status: s, headers: { ...TIEU_DE, ...extra } });
const CHU_LOI = {
  sai: "Tên đăng nhập hoặc mật khẩu không đúng.",
  khoa: "Thử sai nhiều lần quá. Hãy đợi 15 phút rồi thử lại.",
  da_co: "Tên đăng nhập này đã có người dùng. Hãy chọn tên khác.",
  phien: "Phiên đăng nhập đã hết. Hãy đăng nhập lại.",
};
const SO_LOI = { sai: 401, khoa: 429, da_co: 409, phien: 401 };

async function hoiGioi(env, ip, op) {
  if (!ip || !env.GIOI) return { ok: true };
  try { return await (await env.GIOI.get(env.GIOI.idFromName("ip:" + ip)).fetch("https://gioi-han/", { method: "POST", body: JSON.stringify({ op }) })).json(); }
  catch { return { ok: true }; }   // bộ đếm IP hỏng: vẫn còn khóa theo từng tài khoản
}

const tkDo = (env, tenDn) => env.TAI_KHOAN.get(env.TAI_KHOAN.idFromName("tk:" + tenDn));
async function goiTk(env, tenDn, body) {
  try { return await (await tkDo(env, tenDn).fetch("https://tk/", { method: "POST", body: JSON.stringify(body) })).json(); }
  catch { return { ok: false, loi: "may_chu" }; }
}
// Xác minh phiên còn hiệu lực và lấy tên hiển thị: {ok, ten} | {ok:false, ban:true nếu máy chủ bận}.
// Phiên đang dùng mật khẩu tạm (can_doi) cũng KHÔNG hợp lệ ở các sổ khác cho tới khi đổi mật khẩu.
export async function tenTk(env, phien) {
  const r = await goiTk(env, phien.ten_dn, { op: "kiem", id: phien.id, ver: phien.ver });
  if (r.ok && !r.can_doi) return { ok: true, ten: r.ten || "" };
  return { ok: false, ban: r.loi === "may_chu", can_doi: !!r.can_doi };
}
// Đọc cookie VÀ hỏi tài khoản phiên còn hiệu lực không (đổi mật khẩu, đăng xuất mọi máy, xóa tài khoản thì hết).
// Máy chủ tài khoản bận cũng coi như chưa đăng nhập (an toàn hơn là tin cookie cũ).
// Trả { phien } (null nếu không hợp lệ) và ban = true nếu máy chủ tài khoản bận (nơi gọi trả 503 để trình duyệt thử lại).
export async function phienTkSong(env, cookieHeader) {
  const p = await docPhienTk(env, cookieHeader);
  if (!p) return { phien: null, ban: false };
  const r = await tenTk(env, p);
  return { phien: r.ok ? p : null, ban: !!r.ban };
}
const bamIp = async (ip) => ip ? hex(await crypto.subtle.digest("SHA-256", enc.encode("tk-ip|" + ip))).slice(0, 16) : "";

// Xóa dữ liệu của tài khoản ở các sổ khác (gọi TRƯỚC khi xóa tài khoản). Trả true khi mọi sổ đều xác nhận.
// Mỗi sổ đặt dấu chặn theo mã tài khoản, nên lượt ghi đến muộn không tạo lại dữ liệu; gọi lại nhiều lần vẫn an toàn.
async function xoaDuLieuKhac(env, tenDn, id) {
  const goi = async (ten, ns, tenDo, body) => {
    if (!ns) return true;
    try {
      const r = await (await ns.get(ns.idFromName(tenDo)).fetch("https://x/", { method: "POST", body: JSON.stringify(body) })).json();
      if (!r.ok) console.error("xoa tai khoan: " + ten + " tra loi", r.loi);
      return !!r.ok;
    } catch (e) { console.error("xoa tai khoan: " + ten + " loi", String(e)); return false; }
  };
  const kq = [
    await goi("so ghi", env.SU_KIEN, "u:" + id, { op: "xoa" }),
    await goi("danh ba", env.DANH_BA, "chung", { op: "xoa", code: id }),
    await goi("bang tin", env.BANG_TIN, "chung", { op: "xoa_nguoi", ma: id }),
    await danhDauXoa(env, tenDn),
    await xoaKhoiBang(env, id),
  ];
  return kq.every(Boolean);
}

export async function xuLyTaiKhoan(request, env, url) {
  if (!tkBat(env)) return tra({ ok: false, loi: "chua_bat" }, 501);
  const duong = url.pathname.slice("/api/tk/".length);
  const post = request.method === "POST";
  if (post) {   // chặn trang lạ gửi thay (cùng cách với /api/diem)
    const origin = request.headers.get("Origin");
    let host = "";
    try { host = origin ? new URL(origin).host : url.host; } catch { /* để trống */ }
    if (host !== url.host) return tra({ ok: false, loi: "nguon" }, 403);
  } else if (request.method !== "GET") return tra({ ok: false }, 405);
  const https = url.protocol === "https:";
  const ip = request.headers.get("CF-Connecting-IP") || "";
  const ipk = await bamIp(ip);
  const phien = await docPhienTk(env, request.headers.get("Cookie"));
  const xoaCookie = { "set-cookie": cookieTk("", 0, https) };
  const datCookie = async (r) => ({ "set-cookie": cookieTk(await kyPhienTk(env, r), PHIEN_GIAY, https) });
  const loi = (r, extra = {}) => tra({ ok: false, loi: CHU_LOI[r.loi] || "Có lỗi, hãy thử lại sau.", ma: r.loi }, SO_LOI[r.loi] || (r.loi === "may_chu" ? 503 : 400), r.loi === "phien" ? xoaCookie : extra);
  const congKhai = (r) => ({ id: r.id, ten_dn: r.ten_dn, ten: r.ten, can_doi: !!r.can_doi, ban_luu: r.ban_luu || null, ban_luu_sua: r.ban_luu_sua || 0 });

  if (duong === "toi" && !post) {
    if (!phien) return tra({ ok: true, dang_nhap: false });
    const r = await goiTk(env, phien.ten_dn, { op: "xem", id: phien.id, ver: phien.ver });
    if (r.loi === "may_chu") return loi(r);
    if (!r.ok) return tra({ ok: true, dang_nhap: false }, 200, xoaCookie);   // tài khoản đã xóa / đổi mật khẩu ở máy khác
    return tra({ ok: true, dang_nhap: true, ...congKhai(r) });
  }
  if (!post) return tra({ ok: false }, 404);
  const raw = await request.text();
  if (raw.length > BAN_LUU_TOI_DA + 2000) return tra({ ok: false, loi: "Dữ liệu quá lớn." }, 413);
  let b;
  try { b = JSON.parse(raw || "{}"); } catch { return tra({ ok: false, loi: "Dữ liệu sai." }, 400); }
  if (!b || typeof b !== "object") return tra({ ok: false, loi: "Dữ liệu sai." }, 400);

  if (duong === "dang-ky") {
    const tenDn = chuanTenDn(b.ten_dn);
    if (!tenDn) return tra({ ok: false, loi: "Tên đăng nhập dài 3 đến 20 ký tự, chỉ gồm chữ không dấu, số, dấu chấm hoặc gạch dưới (ví dụ: duong.nguyen)." }, 400);
    const ten = chuanTen(b.ten) || tenDn;
    const lm = loiMatKhau(b.mat_khau, tenDn);
    if (lm) return tra({ ok: false, loi: lm }, 400);
    const banLuu = b.ban_luu === undefined ? null : kiemBanLuu(b.ban_luu);
    if (b.ban_luu !== undefined && !banLuu) return tra({ ok: false, loi: "Dữ liệu tiến độ không hợp lệ." }, 400);
    // Người mời (tùy chọn): tên đăng nhập của người đã mời, ví dụ lấy từ đường link ?moi=... — chỉ GHI NHẬN, xem src/cay-moi.js.
    // Đếm lượt tạo theo IP TRƯỚC khi tra người mời, để không ai dùng ô người mời dò tên đăng nhập miễn phí.
    if (!(await hoiGioi(env, ip, "dk")).ok) return tra({ ok: false, loi: "Máy này vừa tạo nhiều tài khoản. Hãy đợi khoảng một giờ." }, 429);
    const nguoiMoi = b.nguoi_moi ? String(b.nguoi_moi).slice(0, 40) : "";
    const lnm = await kiemNguoiMoi(env, nguoiMoi, tenDn);
    if (lnm) return tra({ ok: false, loi: lnm }, 400);
    if (await tenDaXoaTrongCay(env, tenDn)) return loi({ loi: "da_co" });   // tên của tài khoản đã xóa trước bản có dấu da_xoa
    const r = await goiTk(env, tenDn, { op: "tao", ten_dn: tenDn, ten, mk: String(b.mat_khau), ban_luu: banLuu });
    if (!r.ok) return loi(r);
    await ghiKhiDangKy(env, tenDn, ten, nguoiMoi);   // sổ lỗi cũng không chặn đăng ký; người dùng tự khai lại được
    return tra({ ok: true, ...congKhai(r), ma_kp: r.ma_kp }, 200, await datCookie(r));
  }
  if (duong === "dang-nhap" || duong === "khoi-phuc") {
    const tenDn = chuanTenDn(b.ten_dn);
    if ((await hoiGioi(env, ip, "dn_khoa")).khoa > 0) return loi({ loi: "khoa" });
    let r;
    if (!tenDn) r = { ok: false, loi: "sai" };
    else if (duong === "dang-nhap") r = await goiTk(env, tenDn, { op: "vao", ipk, mk: String(b.mat_khau ?? "").slice(0, 200) });
    else {
      const lm = loiMatKhau(b.mat_khau, tenDn);
      if (lm) return tra({ ok: false, loi: lm }, 400);
      r = await goiTk(env, tenDn, { op: "khoi_phuc", ipk, ma_kp: b.ma_kp, mk: String(b.mat_khau) });
    }
    if (!r.ok) {
      if (r.loi === "sai") await hoiGioi(env, ip, "dn_sai");
      return loi(duong === "khoi-phuc" && r.loi === "sai" ? { loi: "sai_kp" } : r);
    }
    return tra({ ok: true, ...congKhai(r), ...(r.ma_kp ? { ma_kp: r.ma_kp } : {}) }, 200, await datCookie(r));
  }
  if (duong === "dang-xuat") {
    if (b.het && phien) await goiTk(env, phien.ten_dn, { op: "ra_het", id: phien.id, ver: phien.ver });
    return tra({ ok: true }, 200, xoaCookie);
  }
  // Các đường dưới cần đã đăng nhập.
  if (!phien) return loi({ loi: "phien" });
  const ai = { id: phien.id, ver: phien.ver, ipk };
  if (duong === "luu") {
    const body = { op: "luu", ...ai };
    if (b.ban_luu !== undefined) {
      body.ban_luu = kiemBanLuu(b.ban_luu);
      if (!body.ban_luu) return tra({ ok: false, loi: "Dữ liệu tiến độ không hợp lệ hoặc quá lớn." }, 400);
    }
    if (b.ten !== undefined) body.ten = chuanTen(b.ten) || undefined;
    const r = await goiTk(env, phien.ten_dn, body);
    if (r.ok && body.ten) await doiTenTrenBang(env, phien.id, body.ten, phien.ten_dn);
    return r.ok ? tra(r) : loi(r);
  }
  if (duong === "doi-mat-khau") {
    const lm = loiMatKhau(b.mat_khau_moi, phien.ten_dn);
    if (lm) return tra({ ok: false, loi: lm }, 400);
    const r = await goiTk(env, phien.ten_dn, { op: "doi_mk", ...ai, cu: String(b.mat_khau ?? "").slice(0, 200), mk: String(b.mat_khau_moi) });
    if (!r.ok) return loi(r.loi === "sai" ? { loi: "sai_cu" } : r);
    return tra({ ok: true, ...congKhai(r) }, 200, await datCookie(r));
  }
  if (duong === "ma-khoi-phuc") {
    const r = await goiTk(env, phien.ten_dn, { op: "ma_kp_moi", ...ai, mk: String(b.mat_khau ?? "").slice(0, 200) });
    return r.ok ? tra(r) : loi(r.loi === "sai" ? { loi: "sai_cu" } : r);
  }
  if (duong === "xoa") {
    // 1) kiểm mật khẩu, 2) dọn các sổ khác (sổ ai mời ai: giữ chỗ, bỏ tên; bảng xếp hạng, sổ ghi, Phòng kết nối: bỏ hẳn),
    // 3) chỉ khi dọn xong hết mới xóa tài khoản — sổ nào lỗi thì tài khoản còn nguyên để người dùng bấm xóa lại.
    const mk = String(b.mat_khau ?? "").slice(0, 200);
    const thu = await goiTk(env, phien.ten_dn, { op: "xoa", thu: true, ...ai, mk });
    if (!thu.ok) return loi(thu.loi === "sai" ? { loi: "sai_cu" } : thu);
    if (!(await xoaDuLieuKhac(env, phien.ten_dn, phien.id))) return tra({ ok: false, loi: "Chưa xóa xong dữ liệu ở mọi nơi. Hãy thử lại sau ít phút.", ma: "may_chu" }, 503);
    const r = await goiTk(env, phien.ten_dn, { op: "xoa", ...ai, mk });
    return r.ok ? tra({ ok: true }, 200, xoaCookie) : loi(r.loi === "sai" ? { loi: "sai_cu" } : r);
  }
  return tra({ ok: false }, 404);
}
CHU_LOI.sai_kp = "Tên đăng nhập hoặc mã khôi phục không đúng.";
CHU_LOI.can_doi = "Bạn đang dùng mật khẩu tạm. Hãy đổi mật khẩu trước.";
SO_LOI.can_doi = 403;
CHU_LOI.sai_cu = "Mật khẩu hiện tại không đúng.";
SO_LOI.sai_kp = 401; SO_LOI.sai_cu = 401;

// POST /api/quan-tri/tai-khoan {op:"dat_lai", ten_dn} — CHỈ chủ hệ thống (tiêu đề X-Quan-Tri trùng QUAN_TRI_KEY ≥16 ký tự).
// Trả mật khẩu tạm để chủ hệ thống nhắn cho người dùng; người dùng phải đổi ngay ở lần đăng nhập sau.
export async function xuLyQuanTriTaiKhoan(request, env) {
  if (!tkBat(env) || !env.QUAN_TRI_KEY || env.QUAN_TRI_KEY.length < 16) return tra({ ok: false, loi: "chua_bat" }, 501);
  if (request.method !== "POST") return tra({ ok: false }, 405);
  if (!dungNhau(request.headers.get("X-Quan-Tri") || "", env.QUAN_TRI_KEY)) return tra({ ok: false, loi: "khong_duoc_phep" }, 401);
  let b;
  try { b = await request.json(); } catch { return tra({ ok: false, loi: "du_lieu" }, 400); }
  const tenDn = chuanTenDn(b && b.ten_dn);
  if (!tenDn || b.op !== "dat_lai") return tra({ ok: false, loi: "du_lieu" }, 400);
  const r = await goiTk(env, tenDn, { op: "dat_lai" });
  return tra(r, r.ok ? 200 : r.loi === "khong_co" ? 404 : 503);
}
