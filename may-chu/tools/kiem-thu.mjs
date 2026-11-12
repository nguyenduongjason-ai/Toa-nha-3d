// Chạy bộ kiểm thử của Tòa nhà tri thức ngay trên máy, KHÔNG cần AI (không tốn token).
// Dùng: node tools/kiem-thu.mjs [nhanh|day-du]      (hoặc bấm đúp KiemThu.bat)
//   nhanh  : test đơn vị + máy chủ chạy thử + kết nối/chat + nhắn riêng        (khoảng 1 phút)
//   day-du : thêm các bài thử trong Chrome không cửa sổ (gọi giọng, màn chiếu, lớp tiếng Anh, micro, khu đô thị, sở thú, mức hình)
// Kết quả ngắn: toa-nha-3d/kiem-thu/KET-QUA.md   ·   Nhật ký đầy đủ: toa-nha-3d/kiem-thu/log/
// Máy chủ thử dùng cổng trống ngẫu nhiên và dữ liệu tạm riêng, không đụng bản đang mở ở 8787 hay bản trên web.
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const mayChu = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const thuMucKQ = path.join(mayChu, "..", "kiem-thu");
const dayDu = process.argv[2] === "day-du";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const boMau = (s) => s.replace(/\x1b\[[0-9;]*[A-Za-z]/g, "");
const congTrong = () => new Promise((res, rej) => { const s = net.createServer(); s.once("error", rej); s.listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => res(p)); }); });
const giet = (pid) => { try { spawnSync("taskkill", ["/PID", String(pid), "/T", "/F"], { stdio: "ignore" }); } catch (e) {} };

const ketQua = [];   // { ten, kq: "ĐẠT" | "LỖI" | "BỎ QUA", giay, ra, ghiChu }
let nhatKy = "";

function chay(ten, lenh, { env = {}, hanGiay = 600 } = {}) {
  return new Promise((xong) => {
    process.stdout.write("  " + ten + " ... ");
    const t0 = Date.now(); let ra = "", hetGio = false;
    const p = spawn(lenh, { cwd: mayChu, shell: true, env: { ...process.env, ...env } });
    p.stdout.on("data", (d) => (ra += d)); p.stderr.on("data", (d) => (ra += d));
    const hen = setTimeout(() => { hetGio = true; giet(p.pid); }, hanGiay * 1000);
    p.on("close", (ma) => {
      clearTimeout(hen); ra = boMau(ra);
      const giay = Math.round((Date.now() - t0) / 1000), dat = ma === 0 && !hetGio;
      const r = { ten, kq: dat ? "ĐẠT" : "LỖI", giay, ra, ghiChu: hetGio ? "quá " + hanGiay + " giây, đã dừng" : "" };
      ketQua.push(r); nhatKy += "\n\n===== " + ten + " (" + lenh + ") → " + r.kq + " =====\n" + ra;
      console.log(r.kq + " (" + giay + "s)"); xong(r);
    });
  });
}
const boQua = (ten, ghiChu) => { ketQua.push({ ten, kq: "BỎ QUA", giay: 0, ra: "", ghiChu }); console.log("  " + ten + " ... BỎ QUA (" + ghiChu + ")"); };

// ---- máy chủ chạy thử ----
let mayChuThu = null, thuMucTam = null;
async function batMayChu() {
  const cong = await congTrong(), congSoi = await congTrong();
  thuMucTam = fs.mkdtempSync(path.join(os.tmpdir(), "toa-nha-kiem-thu-"));
  process.stdout.write("  Bật máy chủ chạy thử (cổng " + cong + ") ... ");
  const t0 = Date.now(); let ra = "";
  const p = spawn('npx wrangler dev --local --port ' + cong + ' --inspector-port ' + congSoi + ' --persist-to "' + thuMucTam + '"', { cwd: mayChu, shell: true });
  p.stdout.on("data", (d) => (ra += d)); p.stderr.on("data", (d) => (ra += d));
  let song = true; p.on("close", () => (song = false));
  mayChuThu = p;
  let sanSang = false;
  for (let i = 0; i < 120 && song; i++) {
    try { const r = await fetch("http://127.0.0.1:" + cong + "/", { signal: AbortSignal.timeout(2000) }); if (r.status < 500) { sanSang = true; break; } } catch (e) {}
    await sleep(1000);
  }
  const giay = Math.round((Date.now() - t0) / 1000);
  ketQua.push({ ten: "Máy chủ chạy thử khởi động", kq: sanSang ? "ĐẠT" : "LỖI", giay, ra: sanSang ? "" : boMau(ra), ghiChu: "" });
  nhatKy += "\n\n===== Máy chủ chạy thử → " + (sanSang ? "ĐẠT" : "LỖI") + " =====\n" + boMau(ra);
  console.log((sanSang ? "ĐẠT" : "LỖI") + " (" + giay + "s)");
  return sanSang ? cong : 0;
}
function tatMayChu() {
  if (mayChuThu) { giet(mayChuThu.pid); mayChuThu = null; }
  if (thuMucTam) { try { fs.rmSync(thuMucTam, { recursive: true, force: true }); } catch (e) {} thuMucTam = null; }
}
process.on("SIGINT", () => { tatMayChu(); process.exit(130); });

// ---- chạy ----
console.log("\nKIỂM THỬ TÒA NHÀ TRI THỨC — bản " + (dayDu ? "ĐẦY ĐỦ (có thể mất 10 đến 20 phút)" : "NHANH") + "\n");
const batDau = new Date();
try {
  const dv = await chay("Test đơn vị (npm test)", "npm test", { hanGiay: 180 });
  const m = dv.ra.match(/^\D*pass (\d+)/m), f = dv.ra.match(/^\D*fail (\d+)/m);
  if (m) dv.ghiChu = m[1] + " bài đạt" + (f && +f[1] ? ", " + f[1] + " bài lỗi" : "");

  const cong = await batMayChu();
  if (cong) {
    await chay("Kết nối, chat, phòng 50 người (smoke)", "node test/smoke.mjs " + cong, { hanGiay: 240 });
    await chay("Nhắn riêng giữa 2 người", "node test/rieng-e2e.mjs " + cong, { hanGiay: 120 });
    if (dayDu) {
      await chay("Gọi giọng nói 1-1 (Chrome, micro giả)", "node test/giong-e2e.mjs " + cong);
      await chay("Màn chiếu Hội trường", "node test/man-chieu-e2e.mjs " + cong);
      await chay("Lớp tiếng Anh cho bé", "node test/tieng-anh-e2e.mjs", { env: { PORT: String(cong) }, hanGiay: 900 });
    }
  } else {
    for (const t of ["Kết nối, chat, phòng 50 người (smoke)", "Nhắn riêng giữa 2 người"]) boQua(t, "máy chủ chạy thử không lên");
  }
  tatMayChu();
  if (dayDu) {
    await chay("Nói chuyện với cố vấn bằng micro (giả)", "node test/mic-e2e.mjs");
    await chay("Khu đô thị 3D", "node test/khu-do-thi-e2e.mjs", { hanGiay: 900 });
    await chay("Sở thú của bé", "node test/so-thu-e2e.mjs", { hanGiay: 900 });
    await chay("Mức hình theo máy", "node test/muc-hinh-e2e.mjs");
  }
} finally { tatMayChu(); }

// ---- ghi kết quả ----
const p2 = (n) => String(n).padStart(2, "0");
const ngay = batDau.getFullYear() + "-" + p2(batDau.getMonth() + 1) + "-" + p2(batDau.getDate()), gio = p2(batDau.getHours()) + ":" + p2(batDau.getMinutes());
const loi = ketQua.filter((r) => r.kq === "LỖI");
const dongLoi = (ra) => {
  const ds = ra.split(/\r?\n/).filter((d) => d.trim());
  const nghi = ds.filter((d) => /✖|not ok|LỖI|THẤT BẠI|KHÔNG ĐẠT|SAI|FAIL|Error|AssertionError|expected|actual/i.test(d)).slice(0, 25);
  const cuoi = ds.slice(-15);
  return [...new Set([...nghi, "...", ...cuoi])].join("\n");
};
let md = "# Kết quả kiểm thử Tòa nhà tri thức — " + ngay + " " + gio + " (bản " + (dayDu ? "đầy đủ" : "nhanh") + ")\n\n";
md += loi.length ? "**KẾT LUẬN: CÓ " + loi.length + " BƯỚC LỖI.** Đưa file này cho Claude để sửa.\n\n" : "**KẾT LUẬN: ĐẠT HẾT.** Không cần đưa cho Claude.\n\n";
md += "| Bước | Kết quả | Thời gian | Ghi chú |\n|---|---|---|---|\n";
for (const r of ketQua) md += "| " + r.ten + " | " + r.kq + " | " + (r.kq === "BỎ QUA" ? "" : r.giay + " giây") + " | " + (r.ghiChu || "") + " |\n";
if (loi.length) { md += "\n## Chi tiết lỗi\n"; for (const r of loi) md += "\n### " + r.ten + "\n```\n" + dongLoi(r.ra) + "\n```\n"; }
md += "\n## Lần này KHÔNG kiểm\n";
if (!dayDu) md += "- Các bài thử trong Chrome (gọi giọng, màn chiếu, lớp tiếng Anh, micro, khu đô thị, sở thú, mức hình): chạy `KiemThu.bat` rồi chọn 2.\n";
md += "- Chợ và xu (cần bật hệ điểm chạy thử riêng).\n- Điện thoại thật, micro thật, âm thanh nghe có rõ không, tốc độ trên máy có card đồ họa: phải tự bấm thử.\n- Bản đang chạy trên web: lần kiểm này chỉ kiểm mã trên máy.\n";
const tenLog = ngay + "-" + gio.replace(":", "") + ".log";
md += "\nNhật ký đầy đủ: `kiem-thu/log/" + tenLog + "`\n";
fs.mkdirSync(path.join(thuMucKQ, "log"), { recursive: true });
fs.writeFileSync(path.join(thuMucKQ, "KET-QUA.md"), md, "utf8");
fs.writeFileSync(path.join(thuMucKQ, "log", tenLog), nhatKy, "utf8");

console.log("\n" + (loi.length ? "CÓ " + loi.length + " BƯỚC LỖI: " + loi.map((r) => r.ten).join("; ") : "ĐẠT HẾT."));
console.log("Kết quả: " + path.join(thuMucKQ, "KET-QUA.md"));
process.exit(loi.length ? 1 : 0);
