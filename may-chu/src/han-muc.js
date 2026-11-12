// Hạn mức dùng AI: tránh bị tốn tiền ngoài ý muốn vì trang đang mở cho ai có link.
// Một Durable Object duy nhất (tên "chung") đếm: tổng số câu AI trong ngày và số câu của từng địa chỉ IP trong giờ.
// Ngày/giờ tính theo giờ Việt Nam (UTC+7). Hết hạn mức thì cố vấn tự quay về bản kịch bản miễn phí.
import { baoLark } from "./lark.js";
export class HanMuc {
  constructor(ctx, env, now) {
    this.ctx = ctx;
    this.env = env;
    this.now = now || Date.now;
  }

  async fetch(request) {
    let d;
    try { d = await request.json(); } catch { return json({ ok: false, loi: "du_lieu" }); }
    const ip = String(d.ip || "?").slice(0, 64);
    const maNgay = Math.max(0, Number(d.ngay) || 0), maGio = Math.max(0, Number(d.gio) || 0);
    const t = new Date(this.now() + 7 * 3600 * 1000).toISOString();   // "2026-11-06T13:45:..."
    const kNgay = t.slice(0, 10), kGio = t.slice(0, 13);
    const st = this.ctx.storage;
    let ngay = (await st.get("ngay")) || { k: "", n: 0 };
    if (ngay.k !== kNgay) ngay = { k: kNgay, n: 0 };
    let gio = (await st.get("gio")) || { k: "", m: {} };
    if (gio.k !== kGio) gio = { k: kGio, m: {} };
    if (ngay.n >= maNgay) {
      if (ngay.baoLark !== true && this.env && this.env.LARK_WEBHOOK_URL) {   // báo Lark đúng 1 lần mỗi ngày
        ngay.baoLark = true;
        await st.put("ngay", ngay);
        this.ctx.waitUntil(baoLark(this.env, `⚠️ Cố vấn AI đã hết hạn mức ${maNgay} câu hôm nay (${kNgay}). Cố vấn tự quay về bản kịch bản.`));
      }
      return json({ ok: false, loi: "het_ngay" });
    }
    if ((gio.m[ip] || 0) >= maGio) return json({ ok: false, loi: "het_gio" });
    ngay.n++;
    gio.m[ip] = (gio.m[ip] || 0) + 1;
    await st.put("ngay", ngay);
    await st.put("gio", gio);
    return json({ ok: true, conNgay: maNgay - ngay.n });
  }
}

function json(o) {
  return new Response(JSON.stringify(o), { headers: { "content-type": "application/json" } });
}
