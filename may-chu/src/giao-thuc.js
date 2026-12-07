// Quy ước tin nhắn giữa trình duyệt và phòng. Tất cả dữ liệu từ máy khách đều là không đáng tin: làm sạch ở đây.
export const MAX_NGUOI = 50;      // người tối đa trong một phòng
export const MAX_PHONG = 500;     // số phòng tối đa cho mỗi tầng
export const NUA_CANH = 12;       // nửa cạnh phòng (khớp với giao diện)
export const SO_MAU = 5;
export const SO_NHANVAT = 17;
export const SO_TANG = 10;

export function lamSachTen(s) {
  const t = String(s ?? "").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 24);
  return t || "Khách";
}
// Mã nhận ra "cùng một trình duyệt" (do máy khách tự sinh, lưu trong trình duyệt). Không công bố cho người khác.
// Dùng để dọn kết nối cũ còn treo của chính mình, khỏi hiện thành "một người nữa" trong phòng.
export function lamSachCid(s) {
  const t = String(s ?? "");
  return /^[A-Za-z0-9_-]{8,40}$/.test(t) ? t : "";
}
export function lamSachMau(n) {
  const k = Math.trunc(Number(n));
  return Number.isInteger(k) && k >= 0 && k < SO_MAU ? k : 0;
}
export function lamSachTuoi(n) {
  const k = Math.trunc(Number(n));
  return Number.isInteger(k) && k >= 1 && k <= 120 ? k : 0;   // 0 = chưa khai
}
export function lamSachNv(n) {
  const k = Math.trunc(Number(n));
  return Number.isInteger(k) && k >= 0 && k < SO_NHANVAT ? k : 0;
}
// Bộ đồ tự chọn trong Tủ đồ: "dáng|tóc|bộ liền|áo|quần|giày" (tên file món đồ). Máy chủ chỉ giữ ký tự an toàn;
// trình duyệt tự kiểm tra từng món với danh mục, món lạ thì bỏ qua.
export function lamSachBo(s) {
  const t = String(s ?? "");
  return t.length <= 220 && /^[a-z0-9_.|-]*$/.test(t) && t.split("|").length <= 6 ? t : "";
}
// Mã giáo viên: so khớp không lộ độ dài khớp (không dừng sớm). Thiếu mã bí mật hoặc mã gửi lên thì luôn sai.
export function laMaGiaoVien(gui, that) {
  if (typeof gui !== "string" || typeof that !== "string" || !that || gui.length > 64) return false;
  let d = gui.length ^ that.length;
  for (let i = 0; i < that.length; i++) d |= (gui.charCodeAt(i % (gui.length || 1)) || 0) ^ that.charCodeAt(i);
  return d === 0;
}
export function lamSachChat(s) {
  return String(s ?? "").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 160);
}
export function kep(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0;
  return Math.max(-NUA_CANH, Math.min(NUA_CANH, n));
}
export function gocQuay(v) {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(-7, Math.min(7, n)) : 0;
}
// Đọc tầng/phòng từ đường dẫn; trả null nếu không hợp lệ.
export function docPhong(url) {
  const tang = Number(url.searchParams.get("floor"));
  const phong = Number(url.searchParams.get("shard") ?? 1);
  if (!Number.isInteger(tang) || tang < 1 || tang > SO_TANG) return null;
  if (!Number.isInteger(phong) || phong < 1 || phong > MAX_PHONG) return null;
  return { tang, phong, ten: "t" + tang + "-p" + phong };
}

// ---- Nói chuyện riêng giữa hai người (tin riêng + giọng nói WebRTC). Máy chủ chỉ chuyển tin, không nghe, không lưu. ----
export const MAX_SIG = 6000;      // ký tự tối đa của một tin "bắt tay" giọng nói (SDP dài vài nghìn ký tự)
export function lamSachId(s) {
  const t = String(s ?? "");
  return /^[0-9a-f]{8}$/.test(t) ? t : null;
}
const LOAI_SIG = new Set(["offer", "answer", "ice", "bye"]);
// Trả { to, d } hoặc null. d chỉ giữ các trường biết trước.
export function lamSachSig(m) {
  const to = lamSachId(m && m.to);
  const d = m && m.d;
  if (!to || !d || typeof d !== "object" || !LOAI_SIG.has(d.k)) return null;
  const out = { k: d.k };
  if (d.k === "offer" || d.k === "answer") {
    if (typeof d.sdp !== "string" || d.sdp.length > MAX_SIG) return null;
    out.sdp = d.sdp;
    if (d.k === "offer" && d.m === "bc") out.m = "bc";   // "bc" = nói một chiều với người đã chọn (người nghe không gửi tiếng lại)
  } else if (d.k === "ice") {
    const c = d.c;
    if (!c || typeof c !== "object" || typeof c.candidate !== "string" || c.candidate.length > 500) return null;
    out.c = { candidate: c.candidate, sdpMid: typeof c.sdpMid === "string" ? c.sdpMid.slice(0, 16) : null, sdpMLineIndex: Number.isInteger(c.sdpMLineIndex) ? c.sdpMLineIndex : 0 };
  } else if (d.k === "bye") {
    out.why = typeof d.why === "string" ? d.why.replace(/[^a-z_]/g, "").slice(0, 16) : "";
  }
  return { to, d: out };
}
export function lamSachDm(m) {
  const to = lamSachId(m && m.to);
  const text = lamSachChat(m && m.text);
  return to && text ? { to, text } : null;
}
