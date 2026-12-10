// PHÒNG KẾT NỐI (2026-11-15): bảng tin trao đổi trong tòa nhà. Năm loại tin:
//   can   = "Tôi đang cần…"        co   = "Tôi có thể giúp / cung cấp…"      tang = "Tôi muốn tặng…"
//   doi   = "Tôi muốn đổi…"        tuyen = "Tìm người cùng làm / nhân sự…"
// Nguyên tắc: phòng CHỈ KẾT NỐI. Không giữ tiền, không bảo lãnh, không thanh toán (chợ có xu nằm riêng ở tầng chợ).
// Riêng tư: cách liên hệ (Zalo/số điện thoại) KHÔNG bao giờ hiện công khai. Người đăng chọn ai thì người đó mới thấy.
// Chống rác: phải đăng nhập mới đăng/đáp; hạn mức mỗi ngày; số điện thoại/nhiều đường link trong nội dung bị từ chối;
// 3 người báo cáo khác nhau thì tin tự ẩn chờ chủ hệ thống xem; tin tự hết hạn.
// MỘT Durable Object chung ("chung"): chỉ vài chục tin mỗi ngày nên không thành nút thắt (như DanhBa).
import { docPhienKq, coDanhTinh } from "./diem.js";
import { ngayVN, dungNhau } from "./su-kien.js";

export const LOAI = {
  can: { ten: "Cần", ngay: 30 },
  co: { ten: "Có thể giúp", ngay: 30 },
  tang: { ten: "Tặng", ngay: 14 },
  doi: { ten: "Đổi", ngay: 21 },
  tuyen: { ten: "Tìm người", ngay: 30 },
};
export const TIN_MO_TOI_DA = 3;        // mỗi người giữ tối đa chừng này tin đang mở
export const TIN_NGAY_TOI_DA = 5;      // mỗi người đăng tối đa chừng này tin mỗi ngày
export const QUAN_TAM_NGAY_TOI_DA = 20;
export const QUAN_TAM_MOI_TIN = 30;
export const NGUONG_AN = 3;            // đủ chừng này người KHÁC NHAU báo cáo thì tin tự ẩn
export const NGAY_GIU = 90;            // tin cũ hơn chừng này ngày bị xóa hẳn
const NGAY_MS = 86400e3;

const DANG_ID = /^[0-9]{14,24}$/;
// Danh sách cấm bắt đầu nhỏ, chủ hệ thống sửa ở đây. Chỉ chặn những thứ rõ ràng; còn lại dựa vào báo cáo.
const CAM = /(vay\s*n[oó]ng|t[ií]n\s*d[uụ]ng\s*[đd][eé]n|c[oơ]\s*b[aạ]c|c[aá]\s*[đd][oộ]|ma\s*t[uú]y|thu[oố]c\s*l[aắ]c|h[aà]ng\s*gi[aả]|vi[eệ]c\s*nh[eẹ]\s*l[uư][oơ]ng\s*cao|ki[eế]m\s*ti[eề]n\s*online\s*nh[aà]n\s*h[aạ])/i;
// số điện thoại Việt (0xxx / +84 / 84), không bắt nhầm số tiền kiểu 1.000.000.000
const SO_DT = /(?<![\d.,])(?:\+?84|0)[\s.\-]?\d{2,3}[\s.\-]?\d{3}[\s.\-]?\d{3,4}(?!\d)/;

function sach(s, toiDa, nhieuDong) {
  let x = String(s == null ? "" : s).normalize("NFC");
  x = x.replace(nhieuDong ? /[^\S\n]+/g : /\s+/g, " ").replace(/[\u0000-\u0008\u000b-\u001f\u007f​-‏‪-‮]/g, "");
  if (nhieuDong) x = x.replace(/ ?\n ?/g, "\n").replace(/\n{3,}/g, "\n\n");
  return x.trim().slice(0, toiDa);
}
const soLink = (s) => (s.match(/https?:\/\/|www\./gi) || []).length;

// Kiểm và chuẩn hóa MỘT tin mới. Trả { ok:true, tin } hoặc { ok:false, loi }.
export function kiemTin(d) {
  if (!d || typeof d !== "object") return { ok: false, loi: "du_lieu" };
  if (!Object.prototype.hasOwnProperty.call(LOAI, d.loai)) return { ok: false, loi: "loai" };
  const tin = {
    loai: d.loai,
    tieu_de: sach(d.tieu_de, 80),
    noi_dung: sach(d.noi_dung, 800, true),
    khu_vuc: sach(d.khu_vuc, 60),
    ten_hien: sach(d.ten_hien, 40),
    lien_he: sach(d.lien_he, 80),
  };
  if (tin.tieu_de.length < 5) return { ok: false, loi: "tieu_de" };
  if (tin.noi_dung.length < 10) return { ok: false, loi: "noi_dung" };
  if (tin.lien_he.length < 5) return { ok: false, loi: "lien_he" };
  const chung = tin.tieu_de + "\n" + tin.noi_dung + "\n" + tin.khu_vuc + "\n" + tin.ten_hien;
  if (SO_DT.test(chung)) return { ok: false, loi: "so_dien_thoai" };       // số điện thoại chỉ được ghi ở ô "cách liên hệ"
  if (soLink(chung) > 1) return { ok: false, loi: "lien_ket" };
  if (CAM.test(chung)) return { ok: false, loi: "noi_dung_cam" };
  return { ok: true, tin };
}

const trangThai = (p, now) => (p.tt === "mo" && p.han <= now ? "het_han" : p.tt);

// Cái nhìn của MỘT người xem về một tin. Chủ tin thấy thêm danh sách người quan tâm; người được chọn mới thấy cách liên hệ của chủ.
// Không bao giờ để lộ mã thành viên của ai.
export function nhin(p, ma, now) {
  const laChu = !!ma && p.ma === ma;
  const r = {
    id: p.id, loai: p.loai, tieu_de: p.tieu_de, noi_dung: p.noi_dung, khu_vuc: p.khu_vuc,
    ten_hien: p.ten_hien || "Thành viên", t: p.t, han: p.han, tt: trangThai(p, now),
    la_cua_toi: laChu, so_quan_tam: p.qt.length,
  };
  if (laChu) {
    r.lien_he = p.lien_he;
    r.quan_tam = p.qt.map((q, n) => ({ n, ten: q.ten, loi: q.loi, lien_he: q.lien_he, t: q.t, chon: !!q.chon }));
  } else {
    const toi = ma ? p.qt.find((q) => q.ma === ma) : null;
    r.toi_quan_tam = !!toi;
    if (toi && toi.chon && p.tt === "mo") r.lien_he_chu = p.lien_he;
  }
  return r;
}

function json(o) {
  return new Response(JSON.stringify(o), { headers: { "content-type": "application/json" } });
}
const loi = (l) => json({ ok: false, loi: l });

async function tatCa(st) {
  const m = await st.list({ prefix: "p:", limit: 2000 });
  return [...(m instanceof Map ? m.values() : [])];
}

// Lớp thường (không extends DurableObject) để kiểm thử bằng kho giả, cùng cách với SoGhi/DanhBa.
// POST {op, ma, ...}: xem | dang | quan_tam | chon | xong | bao_cao | quan_tri_xem | quan_tri_dat
export class BangTin {
  constructor(ctx, env, now) { this.ctx = ctx; this.env = env; this.now = now || Date.now; }
  async fetch(request) {
    let d;
    try { d = await request.json(); } catch { return loi("du_lieu"); }
    const st = this.ctx.storage, now = this.now();
    const ma = typeof d.ma === "string" && /^[A-Z0-9_-]{1,32}$/.test(d.ma) ? d.ma : null;
    const id = typeof d.id === "string" && DANG_ID.test(d.id) ? d.id : null;
    const lay = async () => (id ? await st.get("p:" + id) : null);

    if (d.op === "xem") {
      let ds = await tatCa(st);
      if (d.toi) {
        if (!ma) return json({ ok: true, tin: [] });
        ds = ds.filter((p) => p.ma === ma && p.tt !== "go");
      } else {
        ds = ds.filter((p) => p.tt === "mo" && p.han > now);
      }
      if (typeof d.loai === "string" && LOAI[d.loai]) ds = ds.filter((p) => p.loai === d.loai);
      const q = sach(d.q, 60).toLowerCase();
      if (q) ds = ds.filter((p) => (p.tieu_de + " " + p.noi_dung + " " + p.khu_vuc).toLowerCase().includes(q));
      ds.sort((a, b) => b.t - a.t);
      return json({ ok: true, tin: ds.slice(0, 100).map((p) => nhin(p, ma, now)) });
    }

    if (d.op === "xoa_nguoi") {   // tài khoản bị xóa: bỏ tin của người đó, xóa lời nhắn và cách liên hệ người đó để lại ở tin khác
      if (!ma) return loi("du_lieu");
      await st.put("x:" + ma, now);   // dấu chặn lượt đăng / quan tâm đến muộn
      const moi = [];   // quét HẾT tin theo trang (tatCa chỉ lấy 2.000)
      for (let sau = ""; ;) {
        const m = await st.list({ prefix: "p:", limit: 1000, ...(sau ? { startAfter: sau } : {}) });
        const ks = [...(m instanceof Map ? m.keys() : [])];
        for (const k of ks) moi.push(m.get(k));
        if (ks.length < 1000) break;
        sau = ks[ks.length - 1];
      }
      for (const p of moi) {
        if (p.ma === ma) { await st.delete("p:" + p.id); continue; }
        let doi = false;
        for (const q of p.qt) if (q.ma === ma) { Object.assign(q, { ma: "-", ten: "Thành viên đã rời", loi: "", lien_he: "", chon: false }); doi = true; }
        for (const b of p.bc) if (b.ma === ma) { b.ma = "-"; doi = true; }
        if (doi) await st.put("p:" + p.id, p);
      }
      await st.delete("dem:" + ma);
      return json({ ok: true });
    }
    if (d.op === "quan_tri_xem") {
      const ds = (await tatCa(st)).filter((p) => p.tt === "an" || p.tt === "go" || p.bc.length > 0).sort((a, b) => b.t - a.t);
      return json({ ok: true, tin: ds.slice(0, 200).map((p) => ({ id: p.id, loai: p.loai, tieu_de: p.tieu_de, noi_dung: p.noi_dung, lien_he: p.lien_he, tt: p.tt, bao_cao: p.bc.map((b) => b.ly), t: p.t })) });
    }
    if (d.op === "quan_tri_dat") {
      const p = await lay();
      if (!p) return loi("khong_co");
      if (d.viec === "go") p.tt = "go";
      else if (d.viec === "hien") { p.tt = "mo"; p.bc = []; }
      else return loi("viec");
      await st.put("p:" + p.id, p);
      return json({ ok: true, tt: p.tt });
    }

    // từ đây trở xuống đều cần đã đăng nhập (và tài khoản chưa bị xóa)
    if (!ma || (await st.get("x:" + ma))) return loi("can_dang_nhap");
    const ngay = ngayVN(now);
    const dem = async () => {
      const x = (await st.get("dem:" + ma)) || { ngay, tin: 0, qt: 0 };
      return x.ngay === ngay ? x : { ngay, tin: 0, qt: 0 };
    };

    if (d.op === "dang") {
      const k = kiemTin(d);
      if (!k.ok) return loi(k.loi);
      const x = await dem();
      if (x.tin >= TIN_NGAY_TOI_DA) return loi("het_luot_ngay");
      const ds = await tatCa(st);
      if (ds.filter((p) => p.ma === ma && p.tt === "mo" && p.han > now).length >= TIN_MO_TOI_DA) return loi("du_tin_mo");
      for (const cu of ds.filter((p) => p.t < now - NGAY_GIU * NGAY_MS).slice(0, 50)) await st.delete("p:" + cu.id);   // dọn dần tin quá cũ
      let seq = ((await st.get("seq")) || 0) + 1;
      await st.put("seq", seq);
      const idMoi = String(now).padStart(14, "0") + String(seq).padStart(4, "0");
      const p = { id: idMoi, ma, ...k.tin, ten_hien: k.tin.ten_hien || "Thành viên " + ma.slice(-3), t: now, han: now + LOAI[k.tin.loai].ngay * NGAY_MS, tt: "mo", bc: [], qt: [] };
      await st.put("p:" + idMoi, p);
      x.tin++;
      await st.put("dem:" + ma, x);
      return json({ ok: true, id: idMoi });
    }

    const p = await lay();
    if (!p || p.tt === "go") return loi("khong_co");

    if (d.op === "quan_tam") {
      if (p.tt !== "mo" || p.han <= now) return loi("het_han");
      if (p.ma === ma) return loi("tin_cua_ban");
      if (p.qt.some((q) => q.ma === ma)) return loi("da_quan_tam");
      if (p.qt.length >= QUAN_TAM_MOI_TIN) return loi("dong_nguoi");
      const msg = sach(d.loi_nhan, 300, true);
      if (msg.length < 5) return loi("loi_nhan");
      const x = await dem();
      if (x.qt >= QUAN_TAM_NGAY_TOI_DA) return loi("het_luot_ngay");
      p.qt.push({ ma, ten: sach(d.ten, 40) || "Thành viên " + ma.slice(-3), loi: msg, lien_he: sach(d.lien_he, 80), t: now, chon: false });
      x.qt++;
      await st.put("p:" + p.id, p);
      await st.put("dem:" + ma, x);
      return json({ ok: true });
    }
    if (d.op === "chon") {          // chủ tin cho người này xem cách liên hệ của mình
      if (p.ma !== ma) return loi("khong_phai_chu");
      const q = p.qt[Number(d.n)];
      if (!q) return loi("khong_co");
      q.chon = true;
      await st.put("p:" + p.id, p);
      return json({ ok: true });
    }
    if (d.op === "xong") {
      if (p.ma !== ma) return loi("khong_phai_chu");
      if (p.tt === "mo") p.tt = "xong";
      await st.put("p:" + p.id, p);
      return json({ ok: true });
    }
    if (d.op === "bao_cao") {
      if (p.ma === ma) return loi("tin_cua_ban");
      if (p.tt !== "mo") return json({ ok: true });
      if (!p.bc.some((b) => b.ma === ma)) p.bc.push({ ma, ly: sach(d.ly_do, 100) });
      if (p.bc.length >= NGUONG_AN) p.tt = "an";
      await st.put("p:" + p.id, p);
      return json({ ok: true });
    }
    return loi("viec");
  }
}

const TIEU_DE = { "content-type": "application/json", "cache-control": "no-store" };
const tra = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: TIEU_DE });
const VIEC_NGUOI_DUNG = ["dang", "quan_tam", "chon", "xong", "bao_cao"];
const CODE_LOI = { can_dang_nhap: 401, khong_co: 404 };

// GET /api/bang-tin?loai=&q=&toi=1 : xem (ai cũng xem được tin công khai; không lộ cách liên hệ).
// POST /api/bang-tin {op,...}   : đăng/đáp/chọn/xong/báo cáo, cần đăng nhập (cookie phiên của hệ điểm).
export async function xuLyBangTin(request, env, url) {
  if (!coDanhTinh(env) || !env.BANG_TIN) return tra({ ok: false, loi: "chua_bat" }, 501);
  const post = request.method === "POST";
  if (!post && request.method !== "GET") return tra({ ok: false }, 405);
  const doi = env.BANG_TIN.get(env.BANG_TIN.idFromName("chung"));
  const { code, ban } = await docPhienKq(env, request.headers.get("Cookie"));
  if (ban && post) return tra({ ok: false, loi: "may_chu" }, 503);   // máy chủ tài khoản bận: chưa xác minh được người gửi
  let body;
  if (!post) {
    body = { op: "xem", ma: code, loai: url.searchParams.get("loai"), q: url.searchParams.get("q"), toi: url.searchParams.get("toi") === "1" };
  } else {
    const origin = request.headers.get("Origin");
    let host = "";
    try { host = origin ? new URL(origin).host : url.host; } catch { /* để trống */ }
    if (host !== url.host) return tra({ ok: false, loi: "nguon" }, 403);
    if (!code) return tra({ ok: false, loi: "can_dang_nhap" }, 401);
    const raw = await request.text();
    if (raw.length > 4000) return tra({ ok: false, loi: "qua_dai" }, 413);
    let b;
    try { b = JSON.parse(raw || "{}"); } catch { return tra({ ok: false, loi: "du_lieu" }, 400); }
    if (!b || typeof b !== "object" || !VIEC_NGUOI_DUNG.includes(b.op)) return tra({ ok: false, loi: "viec" }, 400);
    body = { ...b, ma: code };   // ma luôn lấy từ cookie, không bao giờ tin từ trình duyệt
  }
  let r;
  try { r = await (await doi.fetch("https://bt/", { method: "POST", body: JSON.stringify(body) })).json(); } catch { return tra({ ok: false, loi: "bang_tin" }, 503); }
  if (!post) r.dang_nhap = !!code;
  return tra(r, r.ok ? 200 : CODE_LOI[r.loi] || 400);
}

// GET /api/quan-tri/bang-tin  (tin bị báo cáo/ẩn)   POST {id, viec:"go"|"hien"}   — CHỈ chủ hệ thống: tiêu đề X-Quan-Tri = secret QUAN_TRI_KEY (≥16 ký tự).
export async function xuLyQuanTriBangTin(request, env, url) {
  if (!env.QUAN_TRI_KEY || env.QUAN_TRI_KEY.length < 16 || !env.BANG_TIN) return tra({ ok: false, loi: "chua_bat" }, 501);
  if (request.method !== "GET" && request.method !== "POST") return tra({ ok: false }, 405);
  if (!dungNhau(request.headers.get("X-Quan-Tri") || "", env.QUAN_TRI_KEY)) return tra({ ok: false, loi: "khong_duoc_phep" }, 401);
  let body = { op: "quan_tri_xem" };
  if (request.method === "POST") {
    let b;
    try { b = JSON.parse((await request.text()) || "{}"); } catch { return tra({ ok: false, loi: "du_lieu" }, 400); }
    body = { op: "quan_tri_dat", id: b && b.id, viec: b && b.viec };
  }
  let r;
  try { r = await (await env.BANG_TIN.get(env.BANG_TIN.idFromName("chung")).fetch("https://bt/", { method: "POST", body: JSON.stringify(body) })).json(); } catch { return tra({ ok: false, loi: "bang_tin" }, 503); }
  return tra(r, r.ok ? 200 : CODE_LOI[r.loi] || 400);
}
