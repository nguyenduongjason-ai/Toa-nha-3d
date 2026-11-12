// Giới hạn theo từng địa chỉ IP: chặn dò mã mời và chặn mở quá nhiều kết nối phòng.
// Mỗi IP là MỘT Durable Object riêng (tên "ip:<ip>") nên tự chia tải theo IP, không có điểm nghẽn toàn cục (khác HanMuc).
// Các hàm tính thuần túy (không đụng storage) để kiểm thử được; lớp GioiHan chỉ đọc/ghi.
export const SAI_TOI_DA = 10;            // số lần sai mã mời trong cửa sổ thì bị khóa
export const CUA_SO_SAI_MS = 10 * 60e3;  // cửa sổ đếm lần sai
export const KHOA_MS = 15 * 60e3;        // thời gian khóa
export const WS_TOI_DA = 60;             // số lần mở kết nối phòng tối đa mỗi cửa sổ
export const CUA_SO_WS_MS = 60e3;

// Còn bị khóa bao nhiêu mili giây (0 = không khóa).
export function conKhoa(s, now) {
  return s && s.khoaDen > now ? s.khoaDen - now : 0;
}

// Ghi thêm một lần sai; trả trạng thái mới. Đủ SAI_TOI_DA lần trong cửa sổ thì khóa.
export function ghiSai(s, now) {
  const r = { n: 0, t: 0, khoaDen: 0, ...(s || {}) };
  if (now - r.t > CUA_SO_SAI_MS) r.n = 0;
  r.n++;
  r.t = now;
  if (r.n >= SAI_TOI_DA) { r.khoaDen = now + KHOA_MS; r.n = 0; }
  return r;
}

// Đếm một lần mở kết nối; ok=false nếu vượt giới hạn trong cửa sổ.
export function ghiKetNoi(w, now) {
  const r = { n: 0, t: 0, ...(w || {}) };
  if (now - r.t > CUA_SO_WS_MS) { r.n = 0; r.t = now; }
  r.n++;
  return { w: r, ok: r.n <= WS_TOI_DA };
}

// Thao tác (POST JSON {op}): "khoa" xem đang khóa không; "sai" ghi một lần sai mã; "ws" đếm một kết nối phòng.
// Trả { ok, khoa } (khoa = mili giây còn bị khóa). Dữ liệu tự xóa sau khi hết hạn khóa/cửa sổ (alarm).
// Lớp thường (không extends DurableObject) như HanMuc, để kiểm thử bằng kho giả mà không cần cloudflare:workers.
export class GioiHan {
  constructor(ctx, env, now) { this.ctx = ctx; this.env = env; this.now = now || Date.now; }
  async fetch(request) {
    let d;
    try { d = await request.json(); } catch { return json({ ok: false, loi: "du_lieu" }); }
    const st = this.ctx.storage, now = this.now();   // now là hàm (Date.now) để test đặt giờ giả
    if (d.op === "khoa") {
      const k = conKhoa(await st.get("sai"), now);
      return json({ ok: k === 0, khoa: k });
    }
    if (d.op === "sai") {
      const s = ghiSai(await st.get("sai"), now);
      await st.put("sai", s);
      await st.setAlarm(now + KHOA_MS + CUA_SO_SAI_MS);
      return json({ ok: true, khoa: conKhoa(s, now) });
    }
    if (d.op === "ws") {
      const k = conKhoa(await st.get("sai"), now);
      if (k > 0) return json({ ok: false, khoa: k });
      const { w, ok } = ghiKetNoi(await st.get("ws"), now);
      await st.put("ws", w);
      await st.setAlarm(now + KHOA_MS + CUA_SO_SAI_MS);
      return json({ ok, khoa: 0 });
    }
    return json({ ok: false, loi: "viec" });
  }
  async alarm() { await this.ctx.storage.deleteAll(); }
}

function json(o) {
  return new Response(JSON.stringify(o), { headers: { "content-type": "application/json" } });
}
