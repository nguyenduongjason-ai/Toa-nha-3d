// SỔ GHI CHUNG (2026-11-15): một khuôn sự kiện học tập cho MỌI lớp (tiếng Anh, Đức, Nga, Trung, phát âm, nội tâm, sức khỏe...).
// Mỗi người học có MỘT Durable Object riêng ("u:<mã thành viên>") nên tự chia tải theo người, không có nút thắt toàn cục.
// Hai thứ được giữ:
//   1. Nhật ký sự kiện (chỉ ghi thêm): vào lớp, rời lớp, hoàn thành bài, tương tác. Khóa e:<ngày>:<thời điểm>:<số thứ tự>.
//   2. Bản tóm tắt theo lớp (cộng dồn): số buổi, tổng giây, bài đã xong, lần cuối, giây theo ngày. Đây là thứ cá nhân hóa đọc.
// "Nhịp" (heartbeat đo thời lượng) chỉ cộng vào bản tóm tắt, KHÔNG lưu từng nhịp, để khối lượng không phình.
// Chỉ ghi cho người đã đăng nhập (cookie phiên của hệ điểm). Chưa đăng nhập thì máy chủ trả dang_nhap:false và trình duyệt thôi gửi.
// Dữ liệu chỉ là những gì phục vụ việc học: không vị trí, không IP, không nội dung chat/giọng nói.
import { docPhienKq, coDanhTinh } from "./diem.js";

export const PHIEN_BAN = 1;
export const LOP = ["anh", "duc", "nga", "trung", "phat-am", "noi-tam", "suc-khoe", "khac"];
export const LOAI = ["vao_lop", "nhip", "roi_lop", "hoan_thanh_bai", "tuong_tac"];
export const NHIP_TOI_DA_GIAY = 60;          // một nhịp cộng tối đa chừng này giây
export const GIAY_NGAY_TOI_DA = 16 * 3600;   // một người không thể học quá 16 giờ/ngày
export const SU_KIEN_NGAY_TOI_DA = 300;      // số sự kiện lưu nhật ký tối đa mỗi người mỗi ngày (nhịp không tính)
export const GOI_TOI_DA = 20;                // số sự kiện tối đa trong một lần gửi
export const NGAY_GIU = 90;                  // bản tóm tắt giữ giây theo ngày trong bao nhiêu ngày
const IDEM_NHO = 200;                        // nhớ chừng này mã chống trùng gần nhất

const DANG_BAI = /^[\p{L}\p{N}_.:-]{1,40}$/u;
const DANG_IDEM = /^[A-Za-z0-9_-]{6,40}$/;

// Ngày theo giờ Việt Nam (UTC+7), dạng YYYY-MM-DD.
export function ngayVN(ms) {
  return new Date(ms + 7 * 3600e3).toISOString().slice(0, 10);
}

// Kiểm và chuẩn hóa MỘT sự kiện từ trình duyệt. Trả null nếu sai khuôn. Không tin giờ của máy khách (chỉ giữ để tham khảo).
export function kiemSuKien(e) {
  if (!e || typeof e !== "object") return null;
  if (!LOAI.includes(e.loai) || !LOP.includes(e.lop)) return null;
  if (typeof e.idem !== "string" || !DANG_IDEM.test(e.idem)) return null;
  const r = { v: PHIEN_BAN, loai: e.loai, lop: e.lop, idem: e.idem, bai: "" };
  if (e.bai != null && e.bai !== "") {
    const b = String(e.bai);
    if (!DANG_BAI.test(b)) return null;
    r.bai = b;
  }
  if (e.loai === "hoan_thanh_bai" && !r.bai) return null;
  if (e.giay != null) {
    const g = Math.floor(Number(e.giay));
    if (!Number.isFinite(g) || g < 0) return null;
    r.giay = Math.min(g, NHIP_TOI_DA_GIAY);
  }
  if (e.diem != null) {
    const d = Math.round(Number(e.diem));
    if (!Number.isFinite(d) || d < 0 || d > 100) return null;
    r.diem = d;
  }
  return r;
}

export const tomTatMoi = () => ({ v: PHIEN_BAN, lop: {}, nhip_cuoi: 0, gan: 0, hom_nay: { ngay: "", giay: 0 } });
const lopMoi = () => ({ buoi: 0, giay: 0, tuong_tac: 0, gan: 0, bai_gan: "", bai: {}, ngay: {} });

// Cộng một sự kiện đã kiểm vào bản tóm tắt (hàm thuần túy, kiểm thử được). Trả { ts, tinhGiay }.
export function apDung(ts, e, now) {
  const L = (ts.lop[e.lop] = ts.lop[e.lop] || lopMoi());
  const ngay = ngayVN(now);
  ts.gan = now;
  L.gan = now;
  if (e.bai) L.bai_gan = e.bai;
  let tinh = 0;
  if (e.loai === "vao_lop") L.buoi++;
  else if (e.loai === "tuong_tac") L.tuong_tac++;
  else if (e.loai === "hoan_thanh_bai") {
    const cu = L.bai[e.bai];
    L.bai[e.bai] = { t: cu ? cu.t : now, diem: Math.max(cu && cu.diem != null ? cu.diem : -1, e.diem != null ? e.diem : -1) };
    if (L.bai[e.bai].diem < 0) delete L.bai[e.bai].diem;
  } else if (e.loai === "nhip") {
    // Chống khai khống thời lượng: không cộng nhiều hơn thời gian thật đã trôi qua kể từ nhịp trước (nhiều thẻ trình duyệt dùng chung một đồng hồ).
    const troi = ts.nhip_cuoi ? Math.floor((now - ts.nhip_cuoi) / 1000) + 2 : NHIP_TOI_DA_GIAY;
    let g = Math.max(0, Math.min(e.giay || 0, NHIP_TOI_DA_GIAY, troi));
    if (ts.hom_nay.ngay !== ngay) ts.hom_nay = { ngay, giay: 0 };
    g = Math.max(0, Math.min(g, GIAY_NGAY_TOI_DA - ts.hom_nay.giay));
    ts.hom_nay.giay += g;
    ts.nhip_cuoi = now;
    L.giay += g;
    L.ngay[ngay] = (L.ngay[ngay] || 0) + g;
    tinh = g;
    const han = Object.keys(L.ngay).sort();
    while (han.length > NGAY_GIU) delete L.ngay[han.shift()];
  }
  return { ts, tinh };
}

// Cái nhìn cho người học và cho lớp cá nhân hóa: mỗi lớp còn bao lâu kể từ lần học cuối, bài gần nhất, và lớp nên học tiếp.
export function nhinTomTat(ts, now) {
  const ra = { v: PHIEN_BAN, gan: ts.gan || 0, lop: {}, hoc_tiep: null };
  let moiNhat = null;
  for (const [ten, L] of Object.entries(ts.lop || {})) {
    ra.lop[ten] = {
      buoi: L.buoi, giay: L.giay, tuong_tac: L.tuong_tac, gan: L.gan, bai_gan: L.bai_gan,
      so_bai_xong: Object.keys(L.bai).length,
      vang_ngay: L.gan ? Math.floor((now - L.gan) / 86400e3) : null,
      giay_7_ngay: Object.entries(L.ngay).filter(([d]) => d >= ngayVN(now - 6 * 86400e3)).reduce((s, [, g]) => s + g, 0),
    };
    if (L.gan && (!moiNhat || L.gan > moiNhat.gan)) moiNhat = { lop: ten, bai: L.bai_gan, gan: L.gan };
  }
  ra.hoc_tiep = moiNhat ? { lop: moiNhat.lop, bai: moiNhat.bai } : null;
  return ra;
}

// Một người học = một đối tượng. Lớp thường (không extends DurableObject) như HanMuc/GioiHan để kiểm thử bằng kho giả.
// POST {op:"ghi", ds:[sự kiện...]} → { ok, nhan, trung, tu_choi }.  POST {op:"xem"} → { ok, tom_tat }.
export class SoGhi {
  constructor(ctx, env, now) { this.ctx = ctx; this.env = env; this.now = now || Date.now; }
  async fetch(request) {
    let d;
    try { d = await request.json(); } catch { return json({ ok: false, loi: "du_lieu" }); }
    const st = this.ctx.storage, now = this.now();
    if (d.op === "xem") return json({ ok: true, tom_tat: nhinTomTat((await st.get("tom_tat")) || tomTatMoi(), now) });
    if (d.op === "xoa") { await st.deleteAll(); await st.put("da_xoa", now); return json({ ok: true }); }   // tài khoản bị xóa: dấu chặn lượt ghi đến muộn
    if (await st.get("da_xoa")) return json({ ok: false, loi: "xoa" });
    if (d.op !== "ghi" || !Array.isArray(d.ds)) return json({ ok: false, loi: "viec" });
    let ts = (await st.get("tom_tat")) || tomTatMoi();
    let idem = (await st.get("idem")) || [];
    const ngay = ngayVN(now);
    let dem = (await st.get("dem")) || { ngay, n: 0, seq: 0 };
    if (dem.ngay !== ngay) dem = { ngay, n: 0, seq: 0 };
    let nhan = 0, trung = 0, tuChoi = 0;
    for (const tho of d.ds.slice(0, GOI_TOI_DA)) {
      const e = kiemSuKien(tho);
      if (!e) { tuChoi++; continue; }
      if (idem.includes(e.idem)) { trung++; continue; }
      if (e.loai !== "nhip") {
        if (dem.n >= SU_KIEN_NGAY_TOI_DA) { tuChoi++; continue; }
        dem.n++; dem.seq++;
        await st.put(`e:${ngay}:${String(now).padStart(14, "0")}:${String(dem.seq).padStart(4, "0")}`, { ...e, t: now });
      }
      apDung(ts, e, now);
      idem.push(e.idem);
      nhan++;
    }
    if (idem.length > IDEM_NHO) idem = idem.slice(-IDEM_NHO);
    await st.put("tom_tat", ts);
    await st.put("idem", idem);
    await st.put("dem", dem);
    return json({ ok: true, nhan, trung, tu_choi: tuChoi });
  }
}

function json(o) {
  return new Response(JSON.stringify(o), { headers: { "content-type": "application/json" } });
}

const TIEU_DE = { "content-type": "application/json", "cache-control": "no-store" };
const tra = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: TIEU_DE });

// Cửa HTTP: POST /api/su-kien {ds:[...]} để ghi; GET /api/su-kien để người học xem bản tóm tắt của CHÍNH MÌNH.
export async function xuLySuKien(request, env, url) {
  if (!coDanhTinh(env) || !env.SU_KIEN) return tra({ ok: false, loi: "chua_bat" }, 501);
  const post = request.method === "POST";
  if (!post && request.method !== "GET") return tra({ ok: false }, 405);
  if (post) {   // chặn gửi chéo trang (cùng cách với /api/diem)
    const origin = request.headers.get("Origin");
    let host = "";
    try { host = origin ? new URL(origin).host : url.host; } catch { /* để trống */ }
    if (host !== url.host) return tra({ ok: false, loi: "nguon" }, 403);
  }
  const { code, ban } = await docPhienKq(env, request.headers.get("Cookie"));   // đã hỏi lại phiên-bản tài khoản
  if (ban) return tra({ ok: false, loi: "may_chu" }, 503);   // máy chủ tài khoản bận: trình duyệt cứ gửi tiếp lần sau
  if (!code) return tra({ ok: true, dang_nhap: false });   // 200 chứ không 401: trình duyệt chỉ cần biết để thôi gửi
  const doi = env.SU_KIEN.get(env.SU_KIEN.idFromName("u:" + code));
  let body = { op: "xem" };
  if (post) {
    const raw = await request.text();
    if (raw.length > 6000) return tra({ ok: false, loi: "qua_dai" }, 413);
    let b;
    try { b = JSON.parse(raw || "{}"); } catch { return tra({ ok: false, loi: "du_lieu" }, 400); }
    if (!b || !Array.isArray(b.ds)) return tra({ ok: false, loi: "du_lieu" }, 400);
    body = { op: "ghi", ds: b.ds };
  }
  let r;
  try { r = await (await doi.fetch("https://so/", { method: "POST", body: JSON.stringify(body) })).json(); } catch { return tra({ ok: false, loi: "so_ghi" }, 503); }
  // Đánh dấu "lần học gần nhất" vào danh bạ chung (chỉ khi vào lớp / hoàn thành bài, KHÔNG phải mỗi nhịp). Lỗi danh bạ không làm hỏng việc ghi.
  if (post && r.ok && r.nhan > 0 && env.DANH_BA) {
    const dau = body.ds.slice(0, GOI_TOI_DA).map(kiemSuKien).find((e) => e && (e.loai === "vao_lop" || e.loai === "hoan_thanh_bai"));
    if (dau) {
      try { await env.DANH_BA.get(env.DANH_BA.idFromName("chung")).fetch("https://db/", { method: "POST", body: JSON.stringify({ op: "dau", code, lop: dau.lop, bai: dau.bai }) }); } catch { /* bỏ qua */ }
    }
  }
  return tra({ ...r, dang_nhap: true }, r.ok ? 200 : 400);
}

// ---------- Danh bạ người học + danh sách người vắng ----------
// MỘT đối tượng chung, chỉ ghi khi người học vào lớp/hoàn thành bài (vài lần mỗi người mỗi ngày), nên không phải nút thắt ở quy mô vài nghìn người.
// Giữ tối thiểu: mã thành viên, lần học gần nhất, lần gần nhất theo từng lớp. Không giữ giờ giấc chi tiết hay nội dung.
export const NGAY_VANG_MAC_DINH = 5;
export function chonNguoiVang(ds, now, ngay = NGAY_VANG_MAC_DINH) {
  const han = now - ngay * 86400e3;
  return ds.filter((m) => m.gan < han)
    .map((m) => ({ code: m.code, vang_ngay: Math.floor((now - m.gan) / 86400e3), gan: m.gan, lop_cuoi: m.lop_cuoi, bai_cuoi: m.bai_cuoi, lop: m.lop }))
    .sort((a, b) => b.vang_ngay - a.vang_ngay);
}

export class DanhBa {
  constructor(ctx, env, now) { this.ctx = ctx; this.env = env; this.now = now || Date.now; }
  async fetch(request) {
    let d;
    try { d = await request.json(); } catch { return json({ ok: false, loi: "du_lieu" }); }
    const st = this.ctx.storage, now = this.now();
    if (d.op === "dau") {
      if (!/^[A-Z0-9_-]{1,32}$/.test(String(d.code)) || !LOP.includes(d.lop)) return json({ ok: false, loi: "du_lieu" });
      if (await st.get("x:" + d.code)) return json({ ok: false, loi: "xoa" });
      const k = "m:" + d.code;
      const m = (await st.get(k)) || { code: d.code, lop: {} };
      m.gan = now; m.lop_cuoi = d.lop; m.bai_cuoi = typeof d.bai === "string" ? d.bai.slice(0, 40) : "";
      m.lop[d.lop] = now;
      await st.put(k, m);
      return json({ ok: true });
    }
    if (d.op === "xoa") {   // tài khoản bị xóa
      if (!/^[A-Z0-9_-]{1,32}$/.test(String(d.code))) return json({ ok: false, loi: "du_lieu" });
      await st.delete("m:" + d.code);
      await st.put("x:" + d.code, now);   // dấu chặn lượt "dau" đến muộn
      return json({ ok: true });
    }
    if (d.op === "vang") {
      const tat = await st.list({ prefix: "m:", limit: 5000 });
      const ds = [...(tat instanceof Map ? tat.values() : [])];
      const ngay = Math.max(1, Math.min(365, parseInt(d.ngay, 10) || NGAY_VANG_MAC_DINH));
      return json({ ok: true, ngay, tong: ds.length, vang: chonNguoiVang(ds, now, ngay).slice(0, 500) });
    }
    return json({ ok: false, loi: "viec" });
  }
}

export function dungNhau(a, b) {
  if (a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}

// GET /api/quan-tri/vang?ngay=5 — CHỈ chủ hệ thống: cần tiêu đề X-Quan-Tri trùng secret QUAN_TRI_KEY (≥16 ký tự).
// Chưa đặt secret thì đóng hẳn (501), không bao giờ mở mặc định.
export async function xuLyVang(request, env, url) {
  if (!env.QUAN_TRI_KEY || env.QUAN_TRI_KEY.length < 16 || !env.DANH_BA) return tra({ ok: false, loi: "chua_bat" }, 501);
  if (request.method !== "GET") return tra({ ok: false }, 405);
  const khoa = request.headers.get("X-Quan-Tri") || "";
  if (!dungNhau(khoa, env.QUAN_TRI_KEY)) return tra({ ok: false, loi: "khong_duoc_phep" }, 401);
  let r;
  try { r = await (await env.DANH_BA.get(env.DANH_BA.idFromName("chung")).fetch("https://db/", { method: "POST", body: JSON.stringify({ op: "vang", ngay: url.searchParams.get("ngay") }) })).json(); } catch { return tra({ ok: false, loi: "danh_ba" }, 503); }
  return tra(r, r.ok ? 200 : 400);
}
