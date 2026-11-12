// Đọc chữ thành giọng nói bằng Azure AI Speech (dịch vụ chính thức của Microsoft, có giấy phép dùng).
// Cùng giọng với file mp3 đã thu sẵn: en-US-JennyNeural (tiếng Anh), vi-VN-HoaiMyNeural (tiếng Việt).
// Cần bí mật AZURE_SPEECH_KEY (DatKhoaGiong.bat) và biến AZURE_SPEECH_REGION (wrangler.jsonc, mặc định southeastasia).
// Gói miễn phí F0: 0,5 triệu ký tự/tháng cho giọng thần kinh; mỗi bé cần khoảng 1.800 ký tự và chỉ thu một lần (có lưu lại).
export const GIONG = { en: ["en-US-JennyNeural", "-10%"], vi: ["vi-VN-HoaiMyNeural", "-3%"] };

const xml = (s) => String(s).replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c]));

export function taoSsml(text, voice, rate) {
  const lang = voice.slice(0, 5);
  return `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='${lang}'><voice name='${voice}'><prosody rate='${rate}'>${xml(text)}</prosody></voice></speak>`;
}

export async function docAzure(env, text, voice, rate, fetchFn = fetch) {
  const region = /^[a-z0-9]{3,30}$/.test(env.AZURE_SPEECH_REGION || "") ? env.AZURE_SPEECH_REGION : "southeastasia";
  const r = await fetchFn(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": env.AZURE_SPEECH_KEY,
      "Content-Type": "application/ssml+xml",
      "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
      "User-Agent": "toa-nha-tri-thuc",
    },
    body: taoSsml(text, voice, rate),
  });
  if (!r.ok) throw new Error("azure " + r.status);
  const b = new Uint8Array(await r.arrayBuffer());
  if (b.length < 500) throw new Error("azure ngan");
  return b;
}
