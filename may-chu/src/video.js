// Link video có chữ ký, trỏ tới máy Xeon của user (nginx kiểm tra chữ ký bằng secure_link). Link sống 6 giờ.
// Chưa đặt VIDEO_HOST + VIDEO_SECRET thì /api/video báo "chua_bat".
export const HAN_LINK_GIAY = 6 * 3600;
export function duongDanHopLe(f) {
  const s = String(f ?? "");
  return s.length <= 200 && /^[A-Za-z0-9_\-]+(\/[A-Za-z0-9_\-]+)*\.(mp4|webm|m3u8|ts|m4s|vtt|jpg|png)$/.test(s) && !s.includes("..");
}
export async function md5b64url(text) {
  const h = await crypto.subtle.digest("MD5", new TextEncoder().encode(text));   // Cloudflare Workers hỗ trợ MD5 cho việc ký link
  return btoa(String.fromCharCode(...new Uint8Array(h))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
// nginx: secure_link_md5 "$secure_link_expires$uri SECRET";  $uri = "/v/" + f
export async function kyLink(env, f, now = Date.now()) {
  const het = Math.floor(now / 1000) + HAN_LINK_GIAY;
  const uri = "/v/" + f;
  const md5 = await md5b64url(`${het}${uri} ${env.VIDEO_SECRET}`);
  return `https://${env.VIDEO_HOST}${uri}?md5=${md5}&expires=${het}`;
}
