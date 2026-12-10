// SỔ "AI MỜI AI" (2026-11-20): ghi lại mọi tầng giới thiệu trong tòa nhà, không giới hạn số tầng.
//
// CHỈ GHI NHẬN, KHÔNG TRẢ THƯỞNG. Mô-đun này cố ý KHÔNG đụng tới xu/hệ điểm (src/diem.js) và không được nối vào đó:
// xu mua được hàng ở chợ tầng 8 và nhà bán đổi xu ra VND, nên chia xu theo tuyến trên/dưới sẽ thành trả thưởng
// đa cấp (cần giấy phép theo Nghị định 137/2026/NĐ-CP; làm không phép có thể bị xử lý theo Điều 217a Bộ luật Hình sự).
// Muốn dùng cây này để tính bất cứ quyền lợi gì có giá trị: hỏi luật sư trước.
//
// Lưu trong MỘT Durable Object tên "cay" (lớp CayMoi). Mỗi người một khóa:
//   "n:<tên đăng nhập>"            → { cha, ten, tao, nguon, nhan_luc?, xoa?, xoa_luc? }   (cha = người mời, null = gốc)
//   "c:<người mời>:<người được mời>" → 1                                                  (chỉ mục để liệt kê tuyến dưới)
//   "nk:<số thứ tự>"               → nhật ký mỗi lần thay đổi người mời (ai, từ ai, sang ai, lúc nào, lý do)
// Không lưu tầng sẵn: tầng tính lúc xem (đi ngược lên / đi xuống theo từng tầng), nên sửa người mời của một người
// thì cả nhánh dưới họ tự đúng tầng, không phải cập nhật hàng loạt.
// Khi một tài khoản bị xóa: giữ chỗ của họ trong cây (đánh dấu xoa, bỏ tên hiển thị) để chuỗi ai mời ai không bị đứt.
// Quy mô: một đối tượng chịu được vài chục nghìn người thoải mái; lên hàng triệu thì tách theo nhánh (xem docs/10).
import { chuanTenDn, chuanTen, phienTkSong, dungNhau } from "./tai-khoan.js";

export const DUYET_TOI_DA = 5000;     // số người tối đa đi qua khi đếm tuyến dưới trong một lần xem (quá thì báo "còn nữa")
export const CON_HIEN_TOI_DA = 500;   // số người được mời trực tiếp hiện ra trong một lần xem
export const TANG_QT_TOI_DA = 50;     // quản trị xem chi tiết tối đa 50 tầng một lần (đếm số người vẫn đi hết)
export const XUAT_MOI_LAN = 1000;     // số dòng mỗi trang khi xuất toàn bộ sổ
export const LY_DO_TOI_DA = 200;

const nKey = (t) => "n:" + t;
const cPrefix = (t) => "c:" + t + ":";

// Lấy nhiều khóa một lượt (Durable Object cho tối đa 128 khóa mỗi lần get).
async function layNhieu(st, keys) {
  const out = new Map();
  for (let i = 0; i < keys.length; i += 128) {
    const m = await st.get(keys.slice(i, i + 128));
    for (const [k, v] of m) out.set(k, v);
  }
  return out;
}

// Danh sách tên đăng nhập người được mời trực tiếp.
async function dsCon(st, t, gioiHan) {
  const m = await st.list(gioiHan ? { prefix: cPrefix(t), limit: gioiHan } : { prefix: cPrefix(t) });
  const p = cPrefix(t).length;
  return [...m.keys()].map((k) => k.slice(p));
}

// Tuyến trên: [người mời, người mời của người mời, ...] tới gốc. Có chặn vòng lặp phòng dữ liệu hỏng.
export async function tuyenTren(st, t, toiDa = 100000) {
  const ra = [], da = new Set([t]);
  let n = await st.get(nKey(t));
  while (n && n.cha && ra.length < toiDa) {
    if (da.has(n.cha)) break;
    da.add(n.cha);
    ra.push(n.cha);
    n = await st.get(nKey(n.cha));
  }
  return ra;
}

// Tuyến dưới, đi từng tầng. Trả số người mỗi tầng; nếu chiTiet > 0 thì kèm danh sách người tới tầng đó.
export async function tuyenDuoi(st, t, { toiDa = DUYET_TOI_DA, chiTiet = 0 } = {}) {
  const tang = [], nguoi = [];
  let lop = [t], cap = 0, tong = 0, cat = false;
  const da = new Set([t]);
  while (lop.length && !cat) {
    cap++;
    const sau = [];
    for (const cha of lop) {
      for (const con of await dsCon(st, cha)) {
        if (da.has(con)) continue;
        da.add(con);
        sau.push(con);
        if (cap <= chiTiet) nguoi.push({ ten_dn: con, cha, cap });
        if (++tong >= toiDa) { cat = true; break; }
      }
      if (cat) break;
    }
    if (sau.length) tang.push({ cap, so: sau.length });
    lop = sau;
  }
  if (nguoi.length) {
    const m = await layNhieu(st, nguoi.map((x) => nKey(x.ten_dn)));
    for (const x of nguoi) { const n = m.get(nKey(x.ten_dn)) || {}; x.ten = n.xoa ? "" : n.ten || ""; x.tao = n.tao || 0; if (n.xoa) x.xoa = true; }
  }
  return { tang, tong, con_nua: cat, ...(chiTiet ? { chi_tiet: nguoi } : {}) };
}

// ---------- Durable Object ----------
// Lớp thường (không extends DurableObject) để kiểm thử bằng kho giả, cùng cách với TaiKhoan/SoGhi.
// Chỉ worker gọi vào; worker đã chuẩn hóa tên đăng nhập trước khi gửi.
export class CayMoi {
  constructor(ctx, env, now) { this.ctx = ctx; this.env = env; this.now = now || Date.now; }

  async fetch(request) {
    let d;
    try { d = await request.json(); } catch { return tl({ ok: false, loi: "du_lieu" }); }
    const st = this.ctx.storage, now = this.now();
    const t = chuanTenDn(d.ten_dn);
    if (!t && d.op !== "qt_xuat" && d.op !== "qt_nhat_ky") return tl({ ok: false, loi: "du_lieu" });
    const lay = (x) => st.get(nKey(x));
    const conSong = async (x) => { const n = x && (await lay(x)); return n && !n.xoa ? n : null; };
    const ghiNhatKy = async (o) => {
      const so = ((await st.get("nk_so")) || 0) + 1;
      await st.put("nk_so", so);
      await st.put("nk:" + String(so).padStart(10, "0"), { ...o, luc: now });
    };
    // Đặt người mời mới cho t (đã kiểm hợp lệ). Bỏ chỉ mục cũ, thêm chỉ mục mới.
    const doiCha = async (n, chaMoi) => {
      if (n.cha) await st.delete(cPrefix(n.cha) + t);
      n.cha = chaMoi || null;
      if (n.cha) await st.put(cPrefix(n.cha) + t, 1);
      await st.put(nKey(t), n);
    };
    // Lỗi nếu đặt cha cho t thì thành vòng (cha là chính t hoặc nằm dưới t).
    const thanhVong = async (cha) => cha === t || (await tuyenTren(st, cha)).includes(t);

    if (d.op === "co") return tl({ ok: true, co: !!(await conSong(t)) });

    if (d.op === "them") {   // lúc đăng ký: ghi một lần, gọi lại không đổi gì
      const cu = await lay(t);
      if (cu) return tl({ ok: true, da_co: true, nguoi_moi: cu.cha || null });
      const cha = d.cha ? chuanTenDn(d.cha) : null;
      if (d.cha && (!cha || cha === t || !(await conSong(cha)))) return tl({ ok: false, loi: "cha_khong_co" });
      const n = { cha: null, ten: chuanTen(d.ten) || t, tao: now, nguon: "dang_ky" };
      await doiCha(n, cha);
      await st.put("dem", ((await st.get("dem")) || 0) + 1);
      return tl({ ok: true, nguoi_moi: n.cha });
    }

    if (d.op === "nhan") {   // người dùng tự khai người mời — CHỈ MỘT LẦN, khi chưa có ai
      const cha = chuanTenDn(d.cha);
      let n = await lay(t);
      if (n && n.xoa) return tl({ ok: false, loi: "du_lieu" });
      if (n && n.cha) return tl({ ok: false, loi: "da_co", nguoi_moi: n.cha });
      if (!cha || !(await conSong(cha))) return tl({ ok: false, loi: "cha_khong_co" });
      if (await thanhVong(cha)) return tl({ ok: false, loi: "vong" });
      if (!n) { n = { cha: null, ten: chuanTen(d.ten) || t, tao: now, nguon: "tu_khai" }; await st.put("dem", ((await st.get("dem")) || 0) + 1); }
      n.nhan_luc = now;
      await doiCha(n, cha);
      await ghiNhatKy({ loai: "tu_khai", ten_dn: t, tu: null, sang: cha });
      return tl({ ok: true, nguoi_moi: cha });
    }

    if (d.op === "xem") {    // người dùng xem phần của mình
      const n = await lay(t);
      if (!n) return tl({ ok: true, co: false, nguoi_moi: null, duoc_khai: true, moi_truc_tiep: [], tang: [], tong: 0, con_nua: false });
      let nguoiMoi = null;
      if (n.cha) { const c = await lay(n.cha); nguoiMoi = { ten_dn: n.cha, ten: c && !c.xoa ? c.ten : "" }; }
      const ds = await dsCon(st, t, CON_HIEN_TOI_DA);
      const m = await layNhieu(st, ds.map(nKey));
      const moi = ds.map((x) => { const c = m.get(nKey(x)) || {}; return c.xoa ? { ten_dn: x, ten: "", xoa: true } : { ten_dn: x, ten: c.ten || "", tao: c.tao || 0 }; });
      const duoi = await tuyenDuoi(st, t);
      return tl({ ok: true, co: true, nguoi_moi: nguoiMoi, duoc_khai: !n.cha, moi_truc_tiep: moi, ...duoi });
    }

    if (d.op === "doi_ten") {  // tên hiển thị đổi ở tài khoản thì cập nhật bản sao ở đây (không bắt buộc)
      const n = await lay(t);
      if (n && !n.xoa) { n.ten = chuanTen(d.ten) || n.ten; await st.put(nKey(t), n); }
      return tl({ ok: true });
    }

    if (d.op === "xoa_chua") return tl({ ok: true, xoa: !!(await lay(t))?.xoa });
    if (d.op === "xoa") {    // tài khoản bị xóa: giữ chỗ trong cây, bỏ tên
      const n = await lay(t);
      if (n && !n.xoa) { n.xoa = true; n.ten = ""; n.xoa_luc = now; await st.put(nKey(t), n); }
      return tl({ ok: true });
    }

    // ----- các thao tác của chủ hệ thống (worker đã kiểm khóa quản trị) -----
    if (d.op === "qt_xem") {
      const n = await lay(t);
      if (!n) return tl({ ok: false, loi: "khong_co" });
      const tren = await tuyenTren(st, t);
      const m = await layNhieu(st, tren.map(nKey));
      const sau = Math.max(1, Math.min(TANG_QT_TOI_DA, Number(d.sau) || 3));
      const duoi = await tuyenDuoi(st, t, { toiDa: Math.min(Number(d.toi_da) || 50000, 200000), chiTiet: sau });
      return tl({
        ok: true,
        nguoi: { ten_dn: t, ten: n.ten, cha: n.cha || null, tao: n.tao, nguon: n.nguon, ...(n.xoa ? { xoa: true } : {}) },
        cap: tren.length,   // 0 = người gốc (không ai mời)
        tuyen_tren: tren.map((x) => { const c = m.get(nKey(x)) || {}; return { ten_dn: x, ten: c.xoa ? "" : c.ten || "" }; }),
        sau, ...duoi,
      });
    }
    if (d.op === "qt_sua") {
      const n = await lay(t);
      if (!n) return tl({ ok: false, loi: "khong_co" });
      const cha = d.cha ? chuanTenDn(d.cha) : null;
      if (d.cha && (!cha || !(await lay(cha)))) return tl({ ok: false, loi: "cha_khong_co" });
      if (cha && (await thanhVong(cha))) return tl({ ok: false, loi: "vong" });
      const tu = n.cha || null;
      if (tu === cha) return tl({ ok: true, khong_doi: true });
      await doiCha(n, cha);
      await ghiNhatKy({ loai: "quan_tri", ten_dn: t, tu, sang: cha, ly_do: String(d.ly_do || "").slice(0, LY_DO_TOI_DA) });
      return tl({ ok: true, nguoi_moi: cha });
    }
    if (d.op === "qt_xuat") {  // xuất cả sổ theo trang (để sao lưu / mở bằng Excel)
      const opt = { prefix: "n:", limit: XUAT_MOI_LAN };
      if (d.sau_khoa) opt.startAfter = nKey(chuanTenDn(d.sau_khoa) || "");
      const m = await st.list(opt);
      const dong = [...m].map(([k, n]) => ({ ten_dn: k.slice(2), nguoi_moi: n.cha || "", ten: n.xoa ? "" : n.ten || "", tao: n.tao || 0, nguon: n.nguon || "", xoa: !!n.xoa }));
      return tl({ ok: true, tong: (await st.get("dem")) || 0, dong, tiep: dong.length === XUAT_MOI_LAN ? dong[dong.length - 1].ten_dn : null });
    }
    if (d.op === "qt_nhat_ky") {
      const m = await st.list({ prefix: "nk:", reverse: true, limit: 200 });
      return tl({ ok: true, ds: [...m.values()] });
    }
    return tl({ ok: false, loi: "viec" });
  }
}

function tl(o) {
  return new Response(JSON.stringify(o), { headers: { "content-type": "application/json" } });
}

// ---------- hàm cho worker / tai-khoan.js gọi ----------
export const cayBat = (env) => !!env.CAY_MOI;
async function goiCay(env, body) {
  try { return await (await env.CAY_MOI.get(env.CAY_MOI.idFromName("cay")).fetch("https://cay/", { method: "POST", body: JSON.stringify(body) })).json(); }
  catch { return { ok: false, loi: "may_chu" }; }
}

// Lúc đăng ký. Trả "" nếu được, ngược lại câu báo lỗi. Chưa bật sổ thì bỏ qua (không chặn đăng ký).
export async function kiemNguoiMoi(env, nguoiMoi, tenDn) {
  if (!cayBat(env) || !nguoiMoi) return "";
  const cha = chuanTenDn(nguoiMoi);
  if (!cha || cha === tenDn) return "Tên người mời không đúng.";
  const r = await goiCay(env, { op: "co", ten_dn: cha });
  if (!r.ok) return "";   // sổ đang lỗi: vẫn cho đăng ký, người dùng tự khai lại sau
  return r.co ? "" : "Không tìm thấy người mời có tên đăng nhập này.";
}
export async function ghiKhiDangKy(env, tenDn, ten, nguoiMoi) {
  if (!cayBat(env)) return { ok: true };
  return goiCay(env, { op: "them", ten_dn: tenDn, ten, cha: nguoiMoi ? chuanTenDn(nguoiMoi) : null });
}
export async function danhDauXoa(env, tenDn) {
  if (!cayBat(env)) return true;
  return !!(await goiCay(env, { op: "xoa", ten_dn: tenDn })).ok;
}
// Tên này từng thuộc một tài khoản đã xóa (nút trong sổ còn dấu xoa)? Sổ lỗi thì coi như không (không chặn đăng ký).
export async function tenDaXoaTrongCay(env, tenDn) {
  if (!cayBat(env)) return false;
  const r = await goiCay(env, { op: "xoa_chua", ten_dn: tenDn });
  return !!(r.ok && r.xoa);
}

const TIEU_DE = { "content-type": "application/json", "cache-control": "no-store" };
const tra = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: TIEU_DE });
const CHU_LOI = {
  cha_khong_co: "Không tìm thấy người mời có tên đăng nhập này.",
  da_co: "Bạn đã có người mời rồi. Muốn sửa, hãy nhờ chủ hệ thống.",
  vong: "Không thể chọn người này (người đó do bạn mời, trực tiếp hoặc qua nhiều tầng).",
  khong_co: "Không có người này trong sổ.",
  may_chu: "Sổ đang bận, hãy thử lại sau.",
};
const loi = (r) => tra({ ok: false, loi: CHU_LOI[r.loi] || "Có lỗi, hãy thử lại sau.", ma: r.loi }, r.loi === "may_chu" ? 503 : r.loi === "khong_co" ? 404 : 400);

// GET  /api/cay-moi/toi        → người mời của tôi, người tôi mời trực tiếp, số người từng tầng bên dưới
// POST /api/cay-moi/nhan {nguoi_moi} → tự khai người mời (một lần, khi chưa có)
export async function xuLyCayMoi(request, env, url) {
  if (!cayBat(env)) return tra({ ok: false, loi: "chua_bat" }, 501);
  const { phien, ban } = await phienTkSong(env, request.headers.get("Cookie"));   // hỏi lại phiên-bản và mã tài khoản
  if (ban) return loi({ loi: "may_chu" });
  if (!phien) return tra({ ok: false, loi: "Hãy đăng nhập trước.", ma: "phien" }, 401);
  const duong = url.pathname.slice("/api/cay-moi/".length);
  if (duong === "toi" && request.method === "GET") {
    const r = await goiCay(env, { op: "xem", ten_dn: phien.ten_dn });
    return r.ok ? tra({ ...r, ten_dn: phien.ten_dn }) : loi(r);
  }
  if (duong === "nhan" && request.method === "POST") {
    const origin = request.headers.get("Origin");
    let host = "";
    try { host = origin ? new URL(origin).host : url.host; } catch { /* để trống */ }
    if (host !== url.host) return tra({ ok: false, loi: "nguon" }, 403);
    let b;
    try { b = JSON.parse((await request.text()).slice(0, 2000) || "{}"); } catch { return tra({ ok: false, loi: "Dữ liệu sai." }, 400); }
    const cha = chuanTenDn(b && b.nguoi_moi);
    if (!cha) return loi({ loi: "cha_khong_co" });
    const r = await goiCay(env, { op: "nhan", ten_dn: phien.ten_dn, cha });
    return r.ok ? tra(r) : loi(r);
  }
  return tra({ ok: false }, 404);
}

// /api/quan-tri/nguoi-moi — CHỈ chủ hệ thống (tiêu đề X-Quan-Tri trùng QUAN_TRI_KEY ≥16 ký tự).
//   GET ?ten_dn=x&sau=3     → tuyến trên đầy đủ + tuyến dưới chi tiết tới 'sau' tầng + số người mọi tầng
//   GET ?xuat=1&sau_khoa=x  → xuất cả sổ theo trang 1000 dòng
//   GET ?nhat_ky=1          → 200 lần sửa người mời gần nhất
//   POST {ten_dn, nguoi_moi (bỏ trống = thành người gốc), ly_do} → sửa người mời, có ghi nhật ký
export async function xuLyQuanTriCayMoi(request, env, url) {
  if (!cayBat(env) || !env.QUAN_TRI_KEY || env.QUAN_TRI_KEY.length < 16) return tra({ ok: false, loi: "chua_bat" }, 501);
  if (!dungNhau(request.headers.get("X-Quan-Tri") || "", env.QUAN_TRI_KEY)) return tra({ ok: false, loi: "khong_duoc_phep" }, 401);
  const q = url.searchParams;
  if (request.method === "GET") {
    let r;
    if (q.get("xuat")) r = await goiCay(env, { op: "qt_xuat", sau_khoa: q.get("sau_khoa") || "" });
    else if (q.get("nhat_ky")) r = await goiCay(env, { op: "qt_nhat_ky" });
    else {
      const t = chuanTenDn(q.get("ten_dn"));
      if (!t) return tra({ ok: false, loi: "Thiếu tên đăng nhập." }, 400);
      r = await goiCay(env, { op: "qt_xem", ten_dn: t, sau: q.get("sau") });
    }
    return r.ok ? tra(r) : loi(r);
  }
  if (request.method !== "POST") return tra({ ok: false }, 405);
  let b;
  try { b = await request.json(); } catch { return tra({ ok: false, loi: "Dữ liệu sai." }, 400); }
  const t = chuanTenDn(b && b.ten_dn);
  if (!t) return tra({ ok: false, loi: "Thiếu tên đăng nhập." }, 400);
  const r = await goiCay(env, { op: "qt_sua", ten_dn: t, cha: b.nguoi_moi ? String(b.nguoi_moi) : null, ly_do: b.ly_do });
  return r.ok ? tra(r) : loi(r);
}
