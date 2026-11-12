// Chụp ảnh các tầng của Tòa nhà tri thức để TỰ XEM bằng mắt, không cần AI (không tốn token).
// Dùng: node tools/chup-tang.mjs 3 4 5        (hoặc bấm đúp ChupTang.bat rồi gõ số tầng)
//   số 1-10 : tầng của tòa nhà          khu : khu đô thị 3D          be : lớp tiếng Anh cho bé
//   thêm chữ  dep  để chụp có bóng đổ (đẹp hơn nhưng chậm hơn nhiều)      dt : khổ điện thoại
// Ảnh lưu ở toa-nha-3d/tu-lieu/chup/<ngày>/ . Chụp bản TRÊN MÁY (mã đang sửa), không phải bản trên web.
// Vẽ bằng phần mềm (không dùng card đồ họa) nên chậm và hơi kém đẹp so với mở thật trên trình duyệt.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { fileURLToPath } from "node:url";

const mayChu = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const TEN = { 1: "sanh", 2: "hoi-truong", 3: "suc-khoe", 4: "sac-dep", 5: "quan-he", 6: "tai-chinh", 7: "noi-tam", 8: "cho", 9: "bao-tang", 10: "san-thuong" };

// Hộp "Chào mừng" che mất cảnh: tự điền (Nam, 30 tuổi) rồi bấm "Vào tòa nhà" ngay trước khi chụp. Chỉ ghi vào hồ sơ Chrome tạm.
const DONG_HOP_CHAO = "(()=>{const b=document.querySelector('#chaoNhom button');if(!b)return 0;b.click();document.getElementById('chaoTen').value='Khach';document.getElementById('chaoTuoi').value='30';document.getElementById('chaoVao').click();return new Promise(r=>setTimeout(()=>r(1),1500))})()";

let chu = process.argv.slice(2);
if (!chu.length) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log("\nCHỤP ẢNH TÒA NHÀ\n  1 Sảnh · 2 Hội trường · 3 Sức khỏe · 4 Sắc đẹp · 5 Quan hệ · 6 Tài chính · 7 Nội tâm · 8 Chợ · 9 Bảo tàng · 10 Sân thượng");
  console.log("  khu = khu đô thị · be = lớp tiếng Anh · thêm dep = có bóng đổ (chậm) · thêm dt = khổ điện thoại");
  const tl = await rl.question("\nGõ các tầng muốn chụp, cách nhau bằng dấu cách (ví dụ: 3 4 5). Enter = cả 10 tầng: ");
  rl.close(); chu = tl.trim().split(/[\s,]+/).filter(Boolean);
}
chu = chu.map((c) => c.toLowerCase());
const dep = chu.includes("dep"), dt = chu.includes("dt");
let viec = chu.filter((c) => c !== "dep" && c !== "dt");
if (!viec.length) viec = Object.keys(TEN);
const sai = viec.filter((c) => !(TEN[c] || c === "khu" || c === "be"));
if (sai.length) { console.log("Không hiểu: " + sai.join(", ") + " (chỉ nhận số 1-10, khu, be, dep, dt)"); process.exit(1); }

const d = new Date(), p2 = (n) => String(n).padStart(2, "0");
const thuMuc = path.join(mayChu, "..", "tu-lieu", "chup", d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()));
fs.mkdirSync(thuMuc, { recursive: true });
const gio = p2(d.getHours()) + p2(d.getMinutes());
const kho = dt ? ["390", "844"] : ["1280", "720"];
const q = dep ? "" : "&q=low", cho = dep ? "45" : "15";

console.log("\nSẽ chụp " + viec.length + " ảnh" + (dep ? " (có bóng đổ, mỗi ảnh có thể mất vài phút)" : "") + ". Vui lòng đợi...\n");
let hong = 0;
for (const c of viec) {
  let lenh, env = { ...process.env }, ten;
  if (c === "khu") { ten = "khu-do-thi"; lenh = ["test/chup-khu-do-thi.mjs", "view=1" + q]; }
  else if (c === "be") { ten = "lop-tieng-anh"; env.TRANG = "tieng-anh.html"; lenh = ["test/chup-trang.mjs", "x=1"]; }
  else { ten = "tang-" + p2(+c) + "-" + TEN[c]; env.TRANG = "index.html"; env.EVAL = DONG_HOP_CHAO; lenh = ["test/chup-trang.mjs", "floor=" + c + q]; }
  const anh = path.join(thuMuc, ten + (dt ? "-dien-thoai" : "") + (dep ? "-dep" : "") + "-" + gio + ".png");
  process.stdout.write("  " + ten + " ... ");
  const t0 = Date.now();
  const r = spawnSync("node", [...lenh, anh, cho, ...kho], { cwd: mayChu, env, encoding: "utf8", timeout: 600000 });
  const ra = (r.stdout || "") + (r.stderr || ""), giay = Math.round((Date.now() - t0) / 1000);
  const co = fs.existsSync(anh) && fs.statSync(anh).size > 8000;   // ảnh đen/trắng trơn nén lại rất nhỏ
  if (!co) { hong++; console.log("HỎNG (" + giay + "s)" + (fs.existsSync(anh) ? " ảnh gần như trống" : " không ra ảnh")); }
  else console.log("xong (" + giay + "s)");
  const m = ra.match(/LỖI TRONG TRANG:\n([\s\S]*)/);
  if (m) console.log("      Trang báo lỗi: " + m[1].trim().split("\n").slice(0, 3).join(" | "));
}
console.log("\nẢnh nằm ở: " + thuMuc + (hong ? "\n" + hong + " ảnh hỏng: thử chạy lại, hoặc đưa dòng báo lỗi ở trên cho Claude." : ""));
if (!process.env.KHONG_MO) spawnSync("explorer", [thuMuc]);
