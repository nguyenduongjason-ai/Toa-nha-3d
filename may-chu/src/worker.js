// Cửa vào duy nhất của máy chủ: chỉ định tuyến. Kiểm tra mã mời/nguồn/giới hạn nằm ở cong.js.
import { docPhong } from "./giao-thuc.js";
import { duongDanHopLe, kyLink } from "./video.js";
import { taoIce } from "./turn.js";
import { docYeuCau, hoiAI } from "./co-van-ai.js";
import { xuLyDiem } from "./diem.js";
import { vaoCong } from "./cong.js";
export { Phong } from "./phong.js";
export { HanMuc } from "./han-muc.js";
export { GioiHan } from "./gioi-han.js";
export { LopTiengAnh } from "./lop-tieng-anh.js";
import { xuLyBe } from "./lop-tieng-anh.js";

const TIEU_DE = { "content-type": "application/json", "cache-control": "no-store" };
const j = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: TIEU_DE });
// Lỗi từ cổng → phản hồi JSON { ok:false, loi }.
const loiCong = (c) => j({ ok: false, loi: c.loi }, c.status);

// Cố vấn AI. Thứ tự kiểm tra: phương thức, cổng (mã mời, nguồn, giới hạn), đã bật chưa, kích thước, dữ liệu, hạn mức, rồi mới gọi Claude.
// "Đã bật chưa" nằm TRƯỚC hạn mức để lúc chưa có khóa thì không đếm gì.
async function xuLyHoi(request, env, url) {
  if (request.method !== "POST") return j({ ok: false, loi: "phuong_thuc" }, 405);
  const c = await vaoCong(request, env, url);
  if (c) return loiCong(c);
  if (!env.ANTHROPIC_API_KEY) return j({ ok: false, loi: "chua_bat" }, 501);
  const raw = await request.text();
  if (raw.length > 4000) return j({ ok: false, loi: "qua_dai" }, 413);
  let body;
  try { body = JSON.parse(raw); } catch { return j({ ok: false, loi: "du_lieu" }, 400); }
  const yc = docYeuCau(body);
  if (!yc) return j({ ok: false, loi: "du_lieu" }, 400);
  const so = (v, mac) => { const n = parseInt(v, 10); return Number.isFinite(n) && n >= 0 ? n : mac; };
  const ip = request.headers.get("CF-Connecting-IP") || "?";
  const han = env.HAN.get(env.HAN.idFromName("chung"));
  let r;
  try {
    r = await (await han.fetch("https://han/", { method: "POST", body: JSON.stringify({ ip, ngay: so(env.AI_MOI_NGAY, 300), gio: so(env.AI_MOI_GIO, 20) }) })).json();
  } catch { return j({ ok: false, loi: "han" }, 503); }   // không đếm được thì không gọi AI (tránh tốn tiền không kiểm soát)
  if (!r.ok) return j({ ok: false, loi: r.loi }, 429);
  const kq = await hoiAI({ env, ...yc });
  return j(kq, kq.ok ? 200 : 502);
}

async function xuLyTurn(request, env, url) {
  const c = await vaoCong(request, env, url);
  if (c) return new Response("{}", { status: c.status, headers: TIEU_DE });
  return new Response(JSON.stringify(await taoIce(env)), { headers: TIEU_DE });
}

async function xuLyVideo(request, env, url) {
  const c = await vaoCong(request, env, url);
  if (c) return loiCong(c);
  if (!env.VIDEO_HOST || !env.VIDEO_SECRET) return j({ ok: false, loi: "chua_bat" }, 501);
  const f = url.searchParams.get("f");
  if (!duongDanHopLe(f)) return j({ ok: false, loi: "duong_dan" }, 400);
  return j({ ok: true, url: await kyLink(env, f) }, 200);
}

async function xuLyMa(request, env, url) {
  const c = await vaoCong(request, env, url);
  if (c) return loiCong(c);
  return j({ ok: true, can: !!env.MA_MOI }, 200);
}

async function xuLyWs(request, env, url) {
  const c = await vaoCong(request, env, url, { ws: true });
  if (c) {
    const chu = { ma: "Cần mã mời", nguon: "Nguồn không hợp lệ", khoa: "Thử sai quá nhiều, đợi một lúc", ws_nhieu: "Mở kết nối quá nhanh, đợi một lúc", chua_cau_hinh: "Máy chủ chưa được cấu hình" };
    return new Response(chu[c.loi] || "Từ chối", { status: c.status });
  }
  if (request.headers.get("Upgrade") !== "websocket") return new Response("Cần WebSocket", { status: 426 });
  const p = docPhong(url);
  if (!p) return new Response("Tầng hoặc phòng không hợp lệ", { status: 400 });
  return env.PHONG.get(env.PHONG.idFromName(p.ten)).fetch(request);
}

// Bảng tuyến: đường dẫn → bộ xử lý. Thêm đường mới = thêm một dòng (xem docs/05-mo-rong-plugin.md).
const TUYEN = {
  "/api/hoi": xuLyHoi,
  "/api/be": xuLyBe,            // lớp tiếng Anh cho bé
  "/api/turn": xuLyTurn,
  "/api/video": xuLyVideo,
  "/api/ma": xuLyMa,
  "/ws": xuLyWs,
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const xl = TUYEN[url.pathname];
    if (xl) return xl(request, env, url);
    if (url.pathname.startsWith("/api/diem/")) return xuLyDiem(request, env, url);
    return env.ASSETS.fetch(request);
  },
};
