// Thông tin máy chủ trung chuyển (STUN/TURN) cho giọng nói một đối một.
// STUN công cộng miễn phí của Cloudflare luôn có. TURN riêng (coturn trên máy Xeon) chỉ thêm vào khi đã đặt TURN_HOST + TURN_SECRET.
// Tài khoản TURN là tạm thời (hết hạn sau 1 giờ) theo kiểu "use-auth-secret" của coturn: không lưu mật khẩu cố định ở trình duyệt.
export async function taoIce(env, now = Date.now()) {
  const iceServers = [{ urls: "stun:stun.cloudflare.com:3478" }];
  if (env && env.TURN_HOST && env.TURN_SECRET) {
    const het = Math.floor(now / 1000) + 3600;
    const user = het + ":khach";
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.TURN_SECRET), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
    const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(user));
    const cred = btoa(String.fromCharCode(...new Uint8Array(sig)));
    iceServers.push({ urls: [`turn:${env.TURN_HOST}:3478?transport=udp`, `turn:${env.TURN_HOST}:3478?transport=tcp`, ...(env.TURN_TLS ? [`turns:${env.TURN_HOST}:5349?transport=tcp`] : [])], username: user, credential: cred });
  }
  // TURN của Cloudflare Realtime (miễn phí 1.000 GB/tháng): xin tài khoản tạm 1 giờ; lỗi thì vẫn còn STUN.
  if (env && env.CF_TURN_KEY_ID && env.CF_TURN_API_TOKEN) {
    try {
      const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${encodeURIComponent(env.CF_TURN_KEY_ID)}/credentials/generate-ice-servers`, {
        method: "POST",
        headers: { authorization: "Bearer " + env.CF_TURN_API_TOKEN, "content-type": "application/json" },
        body: JSON.stringify({ ttl: 3600 }),
      });
      if (r.ok) {
        const j = await r.json();
        const them = Array.isArray(j.iceServers) ? j.iceServers : j.iceServers ? [j.iceServers] : [];
        for (const s of them) if (s && s.username && s.credential) iceServers.push({ urls: (Array.isArray(s.urls) ? s.urls : [s.urls]).filter((u) => !/^stun:/.test(u)), username: s.username, credential: s.credential });
      }
    } catch (e) { /* còn STUN */ }
  }
  return { iceServers };
}
