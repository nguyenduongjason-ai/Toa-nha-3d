// Báo tin vào nhóm Lark bằng Custom Bot (webhook). Chưa đặt LARK_WEBHOOK_URL thì không làm gì.
// Không bao giờ để lỗi Lark làm hỏng phòng hay cố vấn: mọi lỗi đều nuốt và trả false.
async function ky(secret, timestamp) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(`${timestamp}\n${secret}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new Uint8Array());
  return btoa(String.fromCharCode(...new Uint8Array(sig)));
}

export async function baoLark(env, text, fetchFn = fetch) {
  if (!env || !env.LARK_WEBHOOK_URL) return false;
  try {
    const body = { msg_type: "text", content: { text: String(text).slice(0, 500) } };
    if (env.LARK_WEBHOOK_SECRET) {
      body.timestamp = String(Math.floor(Date.now() / 1000));
      body.sign = await ky(env.LARK_WEBHOOK_SECRET, body.timestamp);
    }
    const res = await fetchFn(env.LARK_WEBHOOK_URL, { method: "POST", headers: { "content-type": "application/json; charset=utf-8" }, body: JSON.stringify(body) });
    const j = await res.json().catch(() => ({}));
    return (j.code ?? j.StatusCode ?? 0) === 0;
  } catch { return false; }
}
