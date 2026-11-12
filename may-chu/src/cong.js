// "Cổng": kiểm tra chung trước khi vào các đường /api/* và /ws (mã mời, nguồn gọi, giới hạn theo IP, cấu hình bắt buộc).
// Trước đây đoạn này lặp ở từng route trong worker.js; gom lại để sửa một nơi.
//
// Quy tắc cấu hình (fail-closed): máy chủ chỉ cho vào KHÔNG cần mã khi có MA_MOI (thì kiểm mã) hoặc CHO_MO="1"
// (người vận hành chủ động mở, đặt trong wrangler.jsonc). Thiếu cả hai = lỗi cấu hình, từ chối thay vì mở toang.

// So sánh không lộ độ dài khớp.
export function soMa(dung, ma) {
  const a = new TextEncoder().encode(String(ma || "").slice(0, 64).padEnd(64, "\0"));
  const b = new TextEncoder().encode(String(dung).slice(0, 64).padEnd(64, "\0"));
  let d = String(ma || "").length ^ String(dung).length;
  for (let i = 0; i < 64; i++) d |= a[i] ^ b[i];
  return d === 0;
}

// Header Origin (nếu có) phải cùng host. Không có Origin (công cụ ngoài trình duyệt) thì KHÔNG coi là vi phạm:
// đây chỉ chặn trang web lạ, không phải xác thực (xem docs/07-bao-mat.md).
export function nguonHopLe(request, url) {
  const origin = request.headers.get("Origin");
  if (!origin) return true;
  try { return new URL(origin).host === url.host; } catch { return false; }
}

async function hoiGioiHan(env, ip, op) {
  if (!env.GIOI) throw new Error("khong_co_gioi_han");
  const r = await env.GIOI.get(env.GIOI.idFromName("ip:" + ip)).fetch("https://gioi-han/", { method: "POST", body: JSON.stringify({ op }) });
  return r.json();
}

// Trả null nếu cho qua; ngược lại { status, loi } với loi là một trong:
//   "chua_cau_hinh" (503), "nguon" (403), "khoa" (429, dò mã quá nhiều), "ma" (401), "ws_nhieu" (429)
// opts.ws: đếm thêm một lần mở kết nối phòng cho IP này.
export async function vaoCong(request, env, url, opts = {}) {
  const maMoi = String(env.MA_MOI || "");
  if (!maMoi && env.CHO_MO !== "1") return { status: 503, loi: "chua_cau_hinh" };
  if (!nguonHopLe(request, url)) return { status: 403, loi: "nguon" };
  // Không biết IP (chạy thử trên máy) thì bỏ qua giới hạn: nếu gom chung một nhóm "?" sẽ chặn nhầm cả bộ kiểm thử.
  const ip = request.headers.get("CF-Connecting-IP") || "";

  if (maMoi) {
    const ma = url.searchParams.get("code");
    if (ip) {
      // Kiểm tra khóa TRƯỚC khi so mã: đang bị khóa thì mã đúng cũng không vào được, nếu không khóa sẽ vô nghĩa.
      // Không hỏi được bộ đếm thì từ chối (an toàn hơn là mở).
      try { if ((await hoiGioiHan(env, ip, "khoa")).khoa > 0) return { status: 429, loi: "khoa" }; }
      catch { return { status: 503, loi: "khoa" }; }
    }
    if (!soMa(maMoi, ma)) {
      if (ip) { try { await hoiGioiHan(env, ip, "sai"); } catch { /* đã từ chối rồi */ } }
      return { status: 401, loi: "ma" };
    }
  }

  if (opts.ws && ip) {
    // Giới hạn tốc độ mở kết nối. Bộ đếm hỏng thì vẫn cho vào (ưu tiên phòng còn dùng được).
    try { if (!(await hoiGioiHan(env, ip, "ws")).ok) return { status: 429, loi: "ws_nhieu" }; } catch { /* cho qua */ }
  }
  return null;
}
