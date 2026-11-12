// Lớp tiếng Anh cho bé: tài khoản GIA ĐÌNH (bố mẹ đặt tên đăng nhập + mật khẩu), trong đó mỗi bé một hồ sơ riêng.
// Mỗi gia đình là một Durable Object riêng (tên "gd:<tên đăng nhập>"), lưu:
//   - mật khẩu bố mẹ (băm PBKDF2, không lưu mật khẩu gốc)
//   - các phiên đăng nhập (chỉ lưu bản băm SHA-256 của mã phiên, hạn 180 ngày, tối đa 10 máy)
//   - danh sách bé: tên gọi, tuổi, hình đại diện, phút học tối đa mỗi ngày, tiến độ học
// Chỉ thu thập tối thiểu: tên gọi ở nhà + tuổi. Không có email, số điện thoại, ảnh.
import { docAzure, GIONG } from "./giong-azure.js";
const enc = new TextEncoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const VONG_LAP = 100000;              // giới hạn tối đa của Cloudflare Workers cho PBKDF2
const HAN_PHIEN = 180 * 86400 * 1000;
const SAI_TOI_DA = 8, KHOA_MS = 15 * 60 * 1000;
export const HINH = ["🐱", "🐶", "🐰", "🐻", "🐼", "🦁", "🐯", "🐸", "🐵", "🦊", "🐨", "🐷"];

const GIONG_MOI_NGAY = 150;          // tối đa số câu thu mới mỗi ngày cho một gia đình (câu đã thu thì lấy lại, không tính)
const GIONG_TOI_DA = 400;            // số câu giọng lưu tối đa mỗi gia đình
export const tenNha = (t) => String(t || "").replace(/^bé\s+/i, "").trim();
const lamSachTen = (t) => String(t || "").normalize("NFC").replace(/[^\p{L} '-]/gu, "").trim().slice(0, 20);

export function tenGdHopLe(s) { return typeof s === "string" && /^[a-z0-9_]{3,24}$/.test(s); }

async function bam(mk, muoi) {
  const k = await crypto.subtle.importKey("raw", enc.encode(mk), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(muoi), iterations: VONG_LAP }, k, 256));
}
async function sha(s) { return hex(await crypto.subtle.digest("SHA-256", enc.encode(s))); }
function ngauNhien(n) { const a = new Uint8Array(n); crypto.getRandomValues(a); return hex(a); }
function giongNhau(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

// ---- làm sạch dữ liệu từ trình duyệt ----
export function lamSachBe(b, cu) {
  if (!b || typeof b !== "object") return null;
  const ten = String(b.ten || "").replace(/[<>"'`]/g, "").trim().slice(0, 20);
  if (!ten) return null;
  const tuoi = Math.round(Number(b.tuoi));
  if (!(tuoi >= 2 && tuoi <= 12)) return null;
  const hinh = HINH.includes(b.hinh) ? b.hinh : HINH[0];
  let phut = Math.round(Number(b.phutNgay));
  if (!(phut >= 5 && phut <= 120)) phut = tuoi <= 4 ? 15 : 25;
  const id = cu && cu.id ? cu.id : (typeof b.id === "string" && /^[a-f0-9]{8}$/.test(b.id) ? b.id : ngauNhien(4));
  // thông tin để cô chào bé (đều không bắt buộc): tên cô gọi bằng tiếng Anh, sinh nhật (chỉ ngày/tháng, không năm),
  // con vật / màu / món bé thích (khóa từ trong bai.json)
  const goi = lamSachTen(b.goi);
  const sn = /^(0?[1-9]|[12]\d|3[01])\/(0?[1-9]|1[0-2])$/.test(String(b.sn || "")) ? String(b.sn) : "";
  const thich = {};
  for (const k of ["cv", "mau", "mon"]) { const v = b.thich && b.thich[k]; if (typeof v === "string" && /^[a-z-]{1,20}$/.test(v)) thich[k] = v; }
  return { id, ten, tuoi, hinh, phutNgay: phut, goi, sn, thich, tienDo: (cu && cu.tienDo) || tienDoRong() };
}
export function tienDoRong() { return { sao: 0, tu: {}, bai: {}, phut: {}, dan: [], gan: {} }; }

const KHOA = /^[a-z0-9:_-]{1,40}$/;
function soNguyen(v, min, max) { const n = Math.floor(Number(v)); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : null; }
function bangSo(o, max, gioiHanKhoa, mau) {
  const r = {};
  if (!o || typeof o !== "object") return r;
  let dem = 0;
  for (const k of Object.keys(o)) {
    if (dem >= gioiHanKhoa) break;
    if (!(mau || KHOA).test(k)) continue;
    const n = soNguyen(o[k], 0, max);
    if (n !== null) { r[k] = n; dem++; }
  }
  return r;
}
// Gộp tiến độ: lấy số LỚN HƠN cho từng mục, để học trên 2 máy (điện thoại + máy tính) không mất phần nào.
export function gopTienDo(cu, moi) {
  cu = cu || tienDoRong();
  const m = {
    sao: soNguyen(moi && moi.sao, 0, 1e6) || 0,
    tu: bangSo(moi && moi.tu, 5, 600),
    bai: bangSo(moi && moi.bai, 3, 200),
    phut: bangSo(moi && moi.phut, 1440, 400, /^\d{4}-\d{2}-\d{2}$/),
    dan: Array.isArray(moi && moi.dan) ? moi.dan.filter((x) => typeof x === "string" && KHOA.test(x)).slice(0, 200) : [],
    gan: bangSo(moi && moi.gan, 1e11, 200),       // bài -> giây (tính từ 1970) lần học gần nhất, để mở đúng "bài tiếp theo"
  };
  const max = (a, b) => { const r = { ...a }; for (const k in b) r[k] = Math.max(r[k] || 0, b[k]); return r; };
  const phut = max(cu.phut || {}, m.phut);
  const ngay = Object.keys(phut).sort().slice(-120);       // chỉ giữ 120 ngày gần nhất
  return {
    sao: Math.max(cu.sao || 0, m.sao),
    tu: max(cu.tu || {}, m.tu),
    bai: max(cu.bai || {}, m.bai),
    phut: Object.fromEntries(ngay.map((d) => [d, phut[d]])),
    dan: [...new Set([...(cu.dan || []), ...m.dan])].slice(0, 200),
    gan: max(cu.gan || {}, m.gan),
  };
}

export class LopTiengAnh {
  constructor(ctx, env, now) { this.ctx = ctx; this.env = env; this.now = now || Date.now; }

  async fetch(request) {
    let d;
    try { d = await request.json(); } catch { return tl({ ok: false, loi: "du_lieu" }, 400); }
    const st = this.ctx.storage;
    const gd = await st.get("gd");
    const vl = d.viec;

    if (vl === "tao") {
      if (gd) return tl({ ok: false, loi: "da_co" }, 409);
      if (typeof d.mk !== "string" || d.mk.length < 6 || d.mk.length > 64) return tl({ ok: false, loi: "mat_khau" }, 400);
      const ds = (Array.isArray(d.con) ? d.con : []).slice(0, 6).map((b) => lamSachBe(b)).filter(Boolean);
      if (!ds.length) return tl({ ok: false, loi: "chua_co_be" }, 400);
      const muoi = ngauNhien(16);
      await st.put("gd", { ten: String(d.ten || "").slice(0, 24), muoi, bam: await bam(d.mk, muoi), tao: this.now() });
      await st.put("con", ds);
      await this.henSaoLuu(d.gd);
      return tl({ ok: true, phien: await this.moPhien(), con: ds });
    }
    if (!gd) return tl({ ok: false, loi: "khong_co" }, 404);

    if (vl === "vao") {
      const sai = (await st.get("sai")) || { n: 0, t: 0 };
      if (sai.n >= SAI_TOI_DA && this.now() - sai.t < KHOA_MS) return tl({ ok: false, loi: "tam_khoa" }, 429);
      if (typeof d.mk !== "string" || !giongNhau(await bam(d.mk.slice(0, 64), gd.muoi), gd.bam)) {
        const n = this.now() - sai.t > KHOA_MS ? 1 : sai.n + 1;
        await st.put("sai", { n, t: this.now() });
        return tl({ ok: false, loi: "sai" }, 401);
      }
      await st.delete("sai");
      return tl({ ok: true, phien: await this.moPhien(), con: (await st.get("con")) || [] });
    }

    // các việc còn lại cần phiên hợp lệ
    if (!(await this.kiemPhien(d.phien))) return tl({ ok: false, loi: "phien" }, 401);
    let con = (await st.get("con")) || [];

    if (vl === "xem") return tl({ ok: true, con });
    if (vl === "luu") {
      const i = con.findIndex((b) => b.id === d.id);
      if (i < 0) return tl({ ok: false, loi: "khong_co_be" }, 404);
      con[i].tienDo = gopTienDo(con[i].tienDo, d.tienDo);
      await st.put("con", con);
      await this.henSaoLuu(d.gd);
      return tl({ ok: true, tienDo: con[i].tienDo });
    }
    if (vl === "sua") {      // bố mẹ sửa danh sách bé (thêm, đổi tên/tuổi/hình/phút, bỏ bé)
      const moi = (Array.isArray(d.con) ? d.con : []).slice(0, 6)
        .map((b) => lamSachBe(b, con.find((c) => b && c.id === b.id) ? { ...con.find((c) => c.id === b.id), id: b.id } : null))
        .filter(Boolean);
      if (!moi.length) return tl({ ok: false, loi: "chua_co_be" }, 400);
      await st.put("con", moi);
      await this.henSaoLuu(d.gd);
      return tl({ ok: true, con: moi });
    }
    if (vl === "giong" || vl === "giong-thu") return this.giong(d, con);
    if (vl === "ra") {
      const h = await sha(String(d.phien));
      await st.put("phien", ((await st.get("phien")) || []).filter((p) => p.h !== h));
      return tl({ ok: true });
    }
    return tl({ ok: false, loi: "viec" }, 400);
  }

  // Câu cô nói có tên bé (mẫu câu do worker gửi kèm, không lấy từ trình duyệt). Thu bằng Azure một lần rồi lưu lại.
  async giong(d, con) {
    const mau = d.mau;
    if (!mau || typeof mau.t !== "string" || !GIONG[mau.l]) return tl({ ok: false, loi: "khoa" }, 400);
    let ten;
    if (d.viec === "giong-thu") ten = lamSachTen(d.ten);          // bố mẹ bấm "Nghe cô gọi" trước khi lưu
    else {
      const be = con.find((b) => b.id === d.id);
      if (!be) return tl({ ok: false, loi: "khong_co_be" }, 404);
      ten = mau.l === "en" ? (be.goi || tenNha(be.ten)) : tenNha(be.ten);
    }
    if (!ten) return tl({ ok: false, loi: "ten" }, 400);
    const [voice, rate] = GIONG[mau.l], text = mau.t.replace(/\{ten\}/g, ten);
    const st = this.ctx.storage, k = "am:" + (await sha(voice + "|" + rate + "|" + text)).slice(0, 24);
    const da = await st.get(k);
    const am = (b) => new Response(b, { headers: { "content-type": "audio/mpeg", "cache-control": "private, max-age=86400" } });
    if (da) return am(da);
    if (!this.env || !this.env.AZURE_SPEECH_KEY) return tl({ ok: false, loi: "chua_bat" }, 501);
    const hom = new Date(this.now() + 7 * 3600e3).toISOString().slice(0, 10);
    let dem = (await st.get("giongDem")) || { ngay: "", n: 0 };
    if (dem.ngay !== hom) dem = { ngay: hom, n: 0 };
    if (dem.n >= GIONG_MOI_NGAY) return tl({ ok: false, loi: "het_luot" }, 429);
    dem.n++; await st.put("giongDem", dem);
    let b;
    try { b = await docAzure(this.env, text, voice, rate, this.fetchFn); } catch { return tl({ ok: false, loi: "azure" }, 502); }
    const ds = (await st.get("giongDs")) || [];
    ds.push(k);
    while (ds.length > GIONG_TOI_DA) await st.delete(ds.shift());
    await st.put(k, b); await st.put("giongDs", ds);
    return am(b);
  }

  // Sao lưu ra R2 (binding SAO_LUU). Chưa có binding thì không làm gì. Gom thay đổi trong 10 phút thành một lần ghi.
  // Chỉ sao lưu hồ sơ gia đình ("gd", gồm băm mật khẩu) và danh sách bé kèm tiến độ ("con"); bỏ phiên và âm thanh đệm.
  async henSaoLuu(ten) {
    if (!this.env || !this.env.SAO_LUU) return;
    const st = this.ctx.storage;
    if (ten && !(await st.get("tenGd"))) await st.put("tenGd", String(ten));
    if ((await st.getAlarm()) == null) await st.setAlarm(this.now() + 10 * 60e3);
  }
  async alarm() {
    if (!this.env || !this.env.SAO_LUU) return;
    const st = this.ctx.storage;
    const gd = await st.get("gd");
    if (!gd) return;
    const ten = (await st.get("tenGd")) || "khong-ten";
    const hom = new Date(this.now() + 7 * 3600e3).toISOString().slice(0, 10);
    const noiDung = JSON.stringify({ ten, luc: new Date(this.now()).toISOString(), gd, con: (await st.get("con")) || [] });
    // Lỗi ghi thì để ngoại lệ nổi lên: Cloudflare tự chạy lại alarm.
    await this.env.SAO_LUU.put(`be/${ten}/${hom}.json`, noiDung, { httpMetadata: { contentType: "application/json" } });
  }

  async moPhien() {
    const ma = ngauNhien(24);
    const ds = ((await this.ctx.storage.get("phien")) || []).filter((p) => p.het > this.now()).slice(-9);
    ds.push({ h: await sha(ma), het: this.now() + HAN_PHIEN });
    await this.ctx.storage.put("phien", ds);
    return ma;
  }
  async kiemPhien(ma) {
    if (typeof ma !== "string" || !/^[a-f0-9]{48}$/.test(ma)) return false;
    const h = await sha(ma);
    return ((await this.ctx.storage.get("phien")) || []).some((p) => p.het > this.now() && giongNhau(p.h, h));
  }
}

function tl(o, s = 200) {
  return new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
}

// Gọi từ worker.js cho đường /api/be
export async function xuLyBe(request, env, url) {
  const h = { "content-type": "application/json", "cache-control": "no-store" };
  if (request.method !== "POST") return new Response('{"ok":false,"loi":"phuong_thuc"}', { status: 405, headers: h });
  const origin = request.headers.get("Origin");
  if (origin) { let host = ""; try { host = new URL(origin).host; } catch { /* để trống */ } if (host !== url.host) return new Response('{"ok":false,"loi":"nguon"}', { status: 403, headers: h }); }
  const raw = await request.text();
  if (raw.length > 60000) return new Response('{"ok":false,"loi":"qua_dai"}', { status: 413, headers: h });
  let d;
  try { d = JSON.parse(raw); } catch { return new Response('{"ok":false,"loi":"du_lieu"}', { status: 400, headers: h }); }
  const gd = String((d && d.gd) || "").toLowerCase().trim();
  if (!tenGdHopLe(gd)) return new Response('{"ok":false,"loi":"ten_gd"}', { status: 400, headers: h });
  delete d.mau;
  if (d.viec === "giong" || d.viec === "giong-thu") {
    const mau = await mauCau(env, url, d.khoa);
    if (!mau) return new Response('{"ok":false,"loi":"khoa"}', { status: 400, headers: h });
    d.mau = mau;
  }
  return env.BE.get(env.BE.idFromName("gd:" + gd)).fetch("https://be/", { method: "POST", body: JSON.stringify({ ...d, gd }) });
}

let _coTen = null;
async function mauCau(env, url, khoa) {
  if (khoa === "ten") return { l: "en", t: "{ten}!" };
  if (typeof khoa !== "string" || !/^[a-z0-9-]{1,30}$/.test(khoa)) return null;
  if (!_coTen) {
    try { _coTen = (await (await env.ASSETS.fetch(new Request(new URL("/tieng-anh/bai.json", url)))).json()).coTen || {}; }
    catch { return null; }
  }
  const m = _coTen[khoa];
  return m && typeof m.t === "string" ? { l: m.l, t: m.t } : null;
}
