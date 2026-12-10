// BẢNG XẾP HẠNG TUẦN của lớp Tiếng Anh người lớn (2026-12-10).
//
// KHÔNG NỐI XU: điểm ở đây chỉ để xếp hạng cho vui, không đổi ra xu hay bất cứ thứ gì có giá trị (chủ dự án chốt 2026-12-10).
// Chỉ người đã đăng nhập tài khoản tòa nhà mới lên bảng. Bảng hiện TÊN HIỂN THỊ (tên gọi trong tòa nhà), không hiện tên đăng nhập.
//
// Điểm do MÁY CHỦ tính, không tin số điểm trình duyệt khai: mỗi lượt làm bài xong, trình duyệt gửi {dung, tong};
// máy chủ cộng min(dung, tong, 20) + 5, và chặn:
//   - hai lượt cách nhau dưới GIAN_CACH_MS (một lượt thật mất cả phút),
//   - quá TRAN_NGAY điểm một ngày (giờ Việt Nam).
// Tuần tính theo giờ Việt Nam, bắt đầu thứ Hai 00:00.
//
// GIỚI HẠN ĐÃ BIẾT: câu hỏi và đáp án nằm sẵn trong trình duyệt, nên máy chủ không tự chấm được; người cố ý gian lận
// vẫn khai được số câu đúng. Trần mỗi lượt, khoảng cách 30 giây và trần ngày giới hạn mức lợi tối đa (400 điểm/ngày).
//
// Lưu trong MỘT Durable Object tên "anh-nl" (lớp BangXepHang):
//   "w:<tuần>:<mã tài khoản>" → { ten, xp, ngay, xp_ngay, cuoi }   (chỉ giữ tuần này và tuần trước, tuần cũ tự xóa dần)
//   "c:<mã tài khoản>"        → lúc ghi lượt gần nhất (dùng chung qua các tuần)
//   "x:<mã tài khoản>"        → dấu tài khoản đã xóa: từ chối mọi lượt đến muộn
import { docPhienTk, tenTk, tkBat } from "./tai-khoan.js";

export const GIAN_CACH_MS = 30_000;
export const TRAN_NGAY = 400;
export const DIEM_LUOT_TOI_DA = 20;   // số câu đúng tối đa được tính trong một lượt
export const THUONG_XONG = 5;
export const TOP = 20;
const GIO_VN = 7 * 3600_000;
const NGAY_MS = 86400_000;

const hai = (n) => String(n).padStart(2, "0");
// Ngày "YYYY-MM-DD" và tuần ISO "YYYY-Www" theo giờ Việt Nam.
export function ngayVN(now) {
  return new Date(now + GIO_VN).toISOString().slice(0, 10);
}
export function tuanVN(now) {
  const d = new Date(Date.parse(ngayVN(now) + "T00:00:00Z"));
  const thu = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - thu);
  const dauNam = Date.UTC(d.getUTCFullYear(), 0, 1);
  return d.getUTCFullYear() + "-W" + hai(Math.ceil(((d - dauNam) / NGAY_MS + 1) / 7));
}
const khoa = (tuan, id) => "w:" + tuan + ":" + id;
const boDau = (s) => String(s ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]/g, "");
// Tên hiện trên bảng: tên hiển thị, trừ khi nó chứa tên đăng nhập hoặc trông như mã tài khoản thì thành "Học viên ẩn danh".
export function tenCongKhai(ten, tenDn) {
  const t = String(ten ?? "").trim().slice(0, 40), dn = boDau(tenDn);
  if (!t || (dn && boDau(t).includes(dn)) || /tk-?[a-z0-9]{6,}/i.test(t)) return "Học viên ẩn danh";
  return t;
}
const soNguyen = (x, max) => Number.isInteger(x) && x >= 0 && x <= max;

export class BangXepHang {
  constructor(state, env, gio = () => Date.now()) { this.st = state.storage; this.gio = gio; }

  async fetch(req) {
    let d;
    try { d = await req.json(); } catch { return tl({ ok: false, loi: "du_lieu" }); }
    const now = this.gio(), tuan = tuanVN(now), st = this.st;
    if (d.op === "cong") {
      if (typeof d.id !== "string" || !d.id || !soNguyen(d.dung, 100) || !soNguyen(d.tong, 100) || d.tong < 1 || d.dung > d.tong) return tl({ ok: false, loi: "du_lieu" });
      if (await st.get("x:" + d.id)) return tl({ ok: false, loi: "xoa" });
      const k = khoa(tuan, d.id), ngay = ngayVN(now);
      const cu = (await st.get(k)) || { xp: 0, ngay, xp_ngay: 0, cuoi: 0 };
      if (cu.ngay !== ngay) { cu.ngay = ngay; cu.xp_ngay = 0; }
      if (now - ((await st.get("c:" + d.id)) || 0) < GIAN_CACH_MS) return tl({ ok: false, loi: "nhanh", xp: cu.xp });
      const xp = Math.min(Math.min(d.dung, DIEM_LUOT_TOI_DA) + THUONG_XONG, TRAN_NGAY - cu.xp_ngay);
      cu.cuoi = now;
      cu.ten = String(d.ten || "Học viên ẩn danh").slice(0, 40);
      if (xp > 0) { cu.xp += xp; cu.xp_ngay += xp; }
      await st.put(k, cu);
      await st.put("c:" + d.id, now);
      await this.donTuanCu(now);
      return tl({ ok: true, cong: Math.max(xp, 0), xp: cu.xp, tran: xp <= 0 });
    }
    if (d.op === "xem") {
      const ds = [...(await st.list({ prefix: "w:" + tuan + ":" })).entries()]
        .map(([k, v]) => ({ id: k.slice(tuan.length + 3), ten: v.ten, xp: v.xp, cuoi: v.cuoi }))
        .filter((x) => x.xp > 0)
        .sort((a, b) => b.xp - a.xp || a.cuoi - b.cuoi);   // bằng điểm thì ai đạt trước xếp trên
      const viTri = d.id ? ds.findIndex((x) => x.id === d.id) : -1;
      return tl({
        ok: true, tuan, so_nguoi: ds.length,
        top: ds.slice(0, TOP).map((x, i) => ({ hang: i + 1, ten: x.ten, xp: x.xp, la_toi: x.id === d.id })),
        toi: viTri >= 0 ? { hang: viTri + 1, xp: ds[viTri].xp } : null,
      });
    }
    if (d.op === "ten") {   // đổi tên hiển thị: sửa luôn trên bảng tuần này và tuần trước
      if (typeof d.id !== "string" || !d.id || !d.ten) return tl({ ok: false, loi: "du_lieu" });
      for (const k of [khoa(tuan, d.id), khoa(tuanVN(now - 7 * NGAY_MS), d.id)]) {
        const v = await st.get(k);
        if (v) { v.ten = String(d.ten).slice(0, 40); await st.put(k, v); }
      }
      return tl({ ok: true });
    }
    if (d.op === "xoa") {   // tài khoản bị xóa: đặt dấu chặn lượt đến muộn, bỏ mọi mục của người này
      if (typeof d.id !== "string" || !d.id) return tl({ ok: false, loi: "du_lieu" });
      await st.put("x:" + d.id, now);
      const cua = [...(await st.list({ prefix: "w:" })).keys()].filter((k) => k.endsWith(":" + d.id));
      await st.delete([...cua, "c:" + d.id]);
      return tl({ ok: true });
    }
    return tl({ ok: false, loi: "viec" });
  }

  // Xóa dần các tuần trước tuần trước (mỗi lần tối đa 128 khóa để không chậm).
  async donTuanCu(now) {
    const tuan = tuanVN(now), truoc = tuanVN(now - 7 * NGAY_MS);   // cùng một mốc giờ với lượt vừa ghi
    const m = await this.st.list({ prefix: "w:", limit: 128 });
    const cu = [...m.keys()].filter((k) => { const t = k.slice(2, 10); return t !== tuan && t !== truoc; });
    if (cu.length) await this.st.delete(cu);
  }
}

function tl(o) {
  return new Response(JSON.stringify(o), { headers: { "content-type": "application/json" } });
}

// ---------- hàm cho worker / tai-khoan.js gọi ----------
export const xepHangBat = (env) => !!env.XEP_HANG && tkBat(env);
async function goiBang(env, body) {
  try { return await (await env.XEP_HANG.get(env.XEP_HANG.idFromName("anh-nl")).fetch("https://xep-hang/", { method: "POST", body: JSON.stringify(body) })).json(); }
  catch { return { ok: false, loi: "may_chu" }; }
}
export async function xoaKhoiBang(env, id) {
  if (!xepHangBat(env) || !id) return true;
  const r = await goiBang(env, { op: "xoa", id });
  if (!r.ok) console.error("xoa tai khoan: bang xep hang loi", r.loi);
  return !!r.ok;
}
export async function doiTenTrenBang(env, id, ten, tenDn) {
  if (xepHangBat(env) && id) await goiBang(env, { op: "ten", id, ten: tenCongKhai(ten, tenDn) });
}

const TIEU_DE = { "content-type": "application/json", "cache-control": "no-store" };
const tra = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: TIEU_DE });

// GET  /api/xep-hang/tuan → 20 người điểm cao nhất tuần này (+ hạng của tôi nếu đã đăng nhập)
// POST /api/xep-hang/cong {dung, tong} → cộng điểm một lượt làm bài (cần đăng nhập)
export async function xuLyXepHang(request, env, url) {
  if (!xepHangBat(env)) return tra({ ok: false, loi: "chua_bat" }, 501);
  const duong = url.pathname.slice("/api/xep-hang/".length);
  const phien = await docPhienTk(env, request.headers.get("Cookie"));
  if (duong === "tuan" && request.method === "GET") {
    // Cookie cũ của phiên đã thu hồi (đổi mật khẩu, đăng xuất mọi máy) thì coi như khách.
    const that = phien && (await tenTk(env, phien)).ok ? phien : null;
    const r = await goiBang(env, { op: "xem", id: that?.id || "" });
    return r.ok ? tra({ ...r, dang_nhap: !!that }) : tra({ ok: false, loi: "Bảng xếp hạng đang bận." }, 503);
  }
  if (duong === "cong" && request.method === "POST") {
    const origin = request.headers.get("Origin");
    let host = "";
    try { host = origin ? new URL(origin).host : url.host; } catch { /* để trống */ }
    if (host !== url.host) return tra({ ok: false, loi: "nguon" }, 403);
    if (!phien) return tra({ ok: false, loi: "Hãy đăng nhập để lên bảng xếp hạng.", ma: "phien" }, 401);
    let b;
    try { b = JSON.parse((await request.text()).slice(0, 500) || "{}"); } catch { return tra({ ok: false, loi: "Dữ liệu sai." }, 400); }
    const tk = await tenTk(env, phien);
    if (tk.ban) return tra({ ok: false, loi: "Máy chủ đang bận, hãy thử lại sau." }, 503);   // chưa xác minh được phiên thì không ghi
    if (!tk.ok) return tra({ ok: false, loi: "Phiên đăng nhập đã hết. Hãy đăng nhập lại.", ma: "phien" }, 401);
    const r = await goiBang(env, { op: "cong", id: phien.id, ten: tenCongKhai(tk.ten, phien.ten_dn), dung: b?.dung, tong: b?.tong });
    if (r.ok) return tra(r);
    if (r.loi === "xoa") return tra({ ok: false, loi: "Tài khoản đã xóa.", ma: "phien" }, 401);
    if (r.loi === "nhanh") return tra({ ok: false, loi: "Lượt này quá nhanh nên chưa được tính.", ma: "nhanh", xp: r.xp }, 429);
    if (r.loi === "du_lieu") return tra({ ok: false, loi: "Dữ liệu sai." }, 400);
    return tra({ ok: false, loi: "Bảng xếp hạng đang bận." }, 503);
  }
  return tra({ ok: false }, 404);
}
