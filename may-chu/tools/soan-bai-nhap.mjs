// Soạn BẢN NHÁP bài học cho một tầng từ trang khái niệm trong wiki, bằng AI chạy trên máy (Ollama) — không tốn token Claude.
// Dùng: node tools/soan-bai-nhap.mjs [số-tầng] [từ-khóa]      (hoặc bấm đúp SoanBaiNhap.bat)
//   Ví dụ: node tools/soan-bai-nhap.mjs 5 "lang nghe"         (gõ không dấu cũng tìm được)
// Đổi model: đặt biến MODEL (mặc định gemma3:12b, viết tiếng Việt tự nhiên hơn Qwen).
// Kết quả: toa-nha-3d/noi-dung-nhap/tang-<số>/<tên-bài>.md . KHÔNG tự sửa public/bai-hoc.js: bài phải được người thật và Claude rà trước.
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { fileURLToPath } from "node:url";

const mayChu = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const WIKI = process.env.WIKI || "F:/TRITHUC_DUONG/wiki/concepts";
const OLLAMA = process.env.OLLAMA || "http://127.0.0.1:11434";
const MODEL = process.env.MODEL || "gemma3:12b";
const TANG = { 3: "Sức khỏe", 4: "Sắc đẹp", 5: "Mối quan hệ", 6: "Tài chính", 7: "Nội tâm" };
const SUC_KHOE = new Set(["3", "4"]);
const boDau = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const hoi = async (c) => (await rl.question(c)).trim();

// ---- 1. chọn tầng và trang wiki ----
let tang = process.argv[2], tuKhoa = process.argv.slice(3).join(" ");
console.log("\nSOẠN NHÁP BÀI HỌC (AI trên máy: " + MODEL + ")\n  Tầng: 3 Sức khỏe · 4 Sắc đẹp · 5 Mối quan hệ · 6 Tài chính · 7 Nội tâm");
while (!TANG[tang]) tang = await hoi("Soạn cho tầng số mấy (3-7)? ");
if (!fs.existsSync(WIKI)) { console.log("Không thấy thư mục wiki: " + WIKI); process.exit(1); }
const trang = fs.readdirSync(WIKI).filter((f) => f.endsWith(".md"));
let chon = [];
while (!chon.length) {
  if (!tuKhoa) tuKhoa = await hoi("Gõ từ khóa chủ đề (ví dụ: an uong, tien, lang nghe). Gõ không dấu cũng được: ");
  const k = boDau(tuKhoa).split(/\s+/).filter(Boolean);
  const khop = trang.filter((f) => { const t = boDau(f); return k.every((x) => t.includes(x)); });
  if (!khop.length) { console.log("  Không có trang wiki nào có tên chứa \"" + tuKhoa + "\". Thử từ khác, ngắn hơn."); tuKhoa = ""; continue; }
  const xem = khop.slice(0, 30);
  xem.forEach((f, i) => console.log("  " + String(i + 1).padStart(2) + ". " + f.replace(/\.md$/, "")));
  if (khop.length > 30) console.log("  ... còn " + (khop.length - 30) + " trang nữa, gõ từ khóa cụ thể hơn để thấy.");
  const tl = xem.length === 1 ? "1" : await hoi("Chọn số trang muốn soạn (nhiều trang thì cách nhau bằng dấu cách; Enter = tìm lại): ");
  chon = tl.split(/[\s,]+/).map((x) => xem[+x - 1]).filter(Boolean);
  if (!chon.length) tuKhoa = "";
}
rl.close();

// ---- 2. kiểm Ollama ----
try {
  const ds = (await (await fetch(OLLAMA + "/api/tags", { signal: AbortSignal.timeout(5000) })).json()).models.map((m) => m.name);
  if (!ds.includes(MODEL)) { console.log("\nMáy chưa có model " + MODEL + ". Đang có: " + ds.join(", ")); process.exit(1); }
} catch (e) { console.log("\nKhông nối được AI trên máy (Ollama). Hãy mở ứng dụng Ollama rồi chạy lại."); process.exit(1); }

// ---- 3. soạn từng bài ----
const KHUON = { type: "object", required: ["tieu_de", "doan", "bai_tap", "can_kiem"], properties: {
  tieu_de: { type: "string" }, doan: { type: "array", items: { type: "string" }, minItems: 4, maxItems: 4 },
  bai_tap: { type: "string" }, can_kiem: { type: "array", items: { type: "string" } } } };
const LUAT = [
  "Bạn soạn bài học ngắn bằng tiếng Việt cho người lớn tự học trong một tòa nhà học tập. Người đọc là người bình thường, không chuyên môn.",
  "CHỈ dùng thông tin có trong TÀI LIỆU bên dưới. Không thêm kiến thức, số liệu, tên chất, lời khuyên nào ngoài tài liệu. Thiếu thì viết ít lại.",
  "Viết đúng 4 đoạn, mỗi đoạn 2 đến 4 câu, lời thường, câu ngắn, xưng \"bạn\". Giữ nguyên các thuật ngữ và con số của tài liệu.",
  "bai_tap: một việc cụ thể làm được trong hôm nay, dưới 10 phút.",
  "tieu_de: dưới 60 ký tự.",
  "can_kiem: liệt kê những chỗ trong bài mà người có chuyên môn nên kiểm lại (số liệu, tên chất, lời khuyên có thể gây hại nếu sai). Không có thì để mảng rỗng.",
  "Không nêu liều thuốc, không khuyên bỏ thuốc, không hứa chữa khỏi bệnh, không hứa lợi nhuận, không mời gọi tuyển người bán hàng.",
  "Chỉ viết tiếng Việt. Trả về JSON đúng khuôn, không thêm chữ nào khác."
].join("\n");

async function goiAI(taiLieu, tenTrang) {
  const r = await fetch(OLLAMA + "/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({
    model: MODEL, stream: true, format: KHUON, options: { temperature: 0.3, num_ctx: 8192 },
    messages: [{ role: "system", content: LUAT }, { role: "user", content: "Tầng: " + TANG[tang] + "\nTên trang: " + tenTrang + "\n\nTÀI LIỆU:\n" + taiLieu }] }) });
  if (!r.ok) throw new Error("Ollama trả lỗi " + r.status + ": " + (await r.text()).slice(0, 200));
  let chu = "", dem = "", n = 0; const giai = new TextDecoder();
  for await (const khuc of r.body) {
    dem += giai.decode(khuc, { stream: true });
    let i; while ((i = dem.indexOf("\n")) >= 0) {
      const dong = dem.slice(0, i); dem = dem.slice(i + 1); if (!dong.trim()) continue;
      const o = JSON.parse(dong); if (o.error) throw new Error(o.error);
      if (o.message && o.message.content) { chu += o.message.content; if (++n % 20 === 0) process.stdout.write("."); }
    }
  }
  const b = JSON.parse(chu);
  if (!b.tieu_de || !Array.isArray(b.doan) || b.doan.length < 3 || !b.bai_tap) throw new Error("AI trả bài thiếu phần");
  return b;
}

const xong = [];
for (const f of chon) {
  const tenTrang = f.replace(/\.md$/, "");
  let tho = fs.readFileSync(path.join(WIKI, f), "utf8");
  let nguonGoc = [];
  const fm = tho.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (fm) { const s = fm[1].match(/^sources:\s*(.*)$/m); if (s) nguonGoc = [...s[1].matchAll(/\[\[([^\]|]+)/g)].map((m) => { const p = m[1].split(" - "); return (p.length > 1 ? p.slice(0, -1) : p).join(" - "); }); tho =tho.slice(fm[0].length); }
  const taiLieu = tho.replace(/\(\[\[[^\]]*\]\]\)/g, "").replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2").replace(/\[\[([^\]]+)\]\]/g, "$1").slice(0, 9000);
  process.stdout.write("\nĐang soạn từ trang \"" + tenTrang + "\" (lần đầu có thể mất 1-2 phút để nạp model) ");
  const t0 = Date.now(); let b;
  try { try { b = await goiAI(taiLieu, tenTrang); } catch (e) { process.stdout.write(" thử lại "); b = await goiAI(taiLieu, tenTrang); } }
  catch (e) { console.log("\n  KHÔNG soạn được: " + e.message); continue; }
  console.log(" xong (" + Math.round((Date.now() - t0) / 1000) + "s)");

  let nguon = "wiki: " + tenTrang + (nguonGoc.length ? " (" + nguonGoc.join("; ") + ")" : "") + ".";
  if (SUC_KHOE.has(String(tang))) nguon += " Thông tin giáo dục, không thay thế bác sĩ.";
  const canKiem = [...(b.can_kiem || [])];
  if (/Trần Văn Phúc/i.test(nguonGoc.join(" ") + tho)) canKiem.unshift("Nguồn có tóm tắt máy từ kênh bác sĩ Trần Văn Phúc (chưa kiểm chứng): chưa dùng làm bài chính thức.");
  if (tho.length > 9000) canKiem.push("Trang wiki dài, AI chỉ đọc 9000 ký tự đầu.");
  const js = "  " + tang + ": {\n    tieu_de: " + JSON.stringify(b.tieu_de) + ",\n    nguon: " + JSON.stringify(nguon) + ",\n    doan: [\n" + b.doan.map((x) => "      " + JSON.stringify(x)).join(",\n") + "\n    ],\n    bai_tap: " + JSON.stringify(b.bai_tap) + "\n  },";
  const ngay = new Date().toISOString().slice(0, 10);
  const md = "# " + b.tieu_de + "\n- Tầng: " + tang + " " + TANG[tang] + "\n- Nguồn: " + nguon + "\n- Trang wiki gốc: `" + path.join(WIKI, f) + "`\n- Trạng thái: BẢN NHÁP do AI trên máy (" + MODEL + ") soạn ngày " + ngay + ". Chưa ai rà. Chờ giảng viên duyệt.\n\n"
    + b.doan.map((x, i) => "## Đoạn " + (i + 1) + "\n" + x + "\n").join("\n") + "\n## Bài tập nhỏ\n" + b.bai_tap + "\n\n## Chỗ cần người thật kiểm\n" + (canKiem.length ? canKiem.map((x) => "- " + x).join("\n") : "- (AI không nêu; vẫn cần đọc đối chiếu với trang wiki gốc)") + "\n\n## Dạng dán vào BAI_HOC (public/bai-hoc.js)\n```js\n" + js + "\n```\n";
  const thuMuc = path.join(mayChu, "..", "noi-dung-nhap", "tang-" + tang);
  fs.mkdirSync(thuMuc, { recursive: true });
  const tep = path.join(thuMuc, boDau(tenTrang).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) + ".md");
  fs.writeFileSync(tep, md, "utf8"); xong.push(tep);
  console.log("  Tiêu đề: " + b.tieu_de + "\n  Lưu ở: " + tep);
}
console.log(xong.length ? "\nĐã soạn " + xong.length + " bản nháp. Đọc lại, sửa tay nếu muốn, rồi nhờ Claude: \"rà bài nháp tầng " + tang + " và đưa vào bai-hoc.js\"." : "\nChưa soạn được bài nào.");
process.exit(xong.length ? 0 : 1);
