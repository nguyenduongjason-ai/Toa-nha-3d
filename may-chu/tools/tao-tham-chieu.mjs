// Tạo docs/04-tham-chieu-ham/*.md từ mã nguồn: liệt kê hàm/lớp/hằng cấp cao nhất của từng file kèm dòng chú thích ngay phía trên.
// Chạy: node tools/tao-tham-chieu.mjs   (trong thư mục may-chu). Chỉ đọc mã, chỉ ghi vào docs/04-tham-chieu-ham.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const goc = join(dirname(fileURLToPath(import.meta.url)), "..");
const ra = join(goc, "..", "docs", "04-tham-chieu-ham");
mkdirSync(ra, { recursive: true });

// Khớp khai báo cấp cao nhất (không thụt lề).
const MAU = [
  [/^(export\s+)?(default\s+)?(async\s+)?function\s*\*?\s*([A-Za-z0-9_$]+)\s*\(([^)]*)\)/, (m) => ({ loai: "hàm", ten: m[4], chuKy: `${m[3] ? "async " : ""}${m[4]}(${m[5].trim()})`, xuat: !!m[1] })],
  [/^(export\s+)?class\s+([A-Za-z0-9_$]+)(\s+extends\s+[A-Za-z0-9_$.]+)?/, (m) => ({ loai: "lớp", ten: m[2], chuKy: `class ${m[2]}${m[3] || ""}`, xuat: !!m[1] })],
  [/^(export\s+)?const\s+([A-Za-z0-9_$]+)\s*=\s*(async\s*)?\(([^)]*)\)\s*=>/, (m) => ({ loai: "hàm", ten: m[2], chuKy: `${m[3] ? "async " : ""}${m[2]}(${m[4].trim()})`, xuat: !!m[1] })],
  [/^export\s+const\s+([A-Za-z0-9_$]+)\s*=/, (m) => ({ loai: "hằng", ten: m[1], chuKy: m[1], xuat: true })],
];

function quet(file) {
  const dong = readFileSync(file, "utf8").split(/\r?\n/);
  const muc = [];
  const dauTep = [];
  for (const d of dong) { if (d.startsWith("//")) dauTep.push(d.replace(/^\/\/\s?/, "")); else if (d.trim()) break; }
  for (let i = 0; i < dong.length; i++) {
    for (const [re, f] of MAU) {
      const m = dong[i].match(re);
      if (!m) continue;
      const r = f(m);
      let ct = "";
      const phu = dong[i].match(/\/\/\s*(.+)$/);        // chú thích cuối dòng
      if (i > 0 && dong[i - 1].trim().startsWith("//")) {   // chú thích ngay phía trên
        let j = i - 1; const t = [];
        while (j >= 0 && dong[j].trim().startsWith("//")) { t.unshift(dong[j].trim().replace(/^\/\/\s?/, "")); j--; }
        ct = t.join(" ");
      } else if (phu) ct = phu[1];
      muc.push({ ...r, dong: i + 1, ct });
      break;
    }
  }
  return { dauTep: dauTep.join(" "), muc };
}

function viet(ten, tieuDe, thu, ghiChu) {
  const tep = readdirSync(thu).filter((f) => f.endsWith(".js") && !f.endsWith(".min.js") && !/bundle|loader/.test(f)).sort();
  let md = `# ${tieuDe}\n\n> **Tệp này được tạo tự động** bởi \`may-chu/tools/tao-tham-chieu.mjs\`. Đừng sửa tay; sửa chú thích trong mã rồi chạy lại.\n${ghiChu}\n\n`;
  let tong = 0;
  for (const f of tep) {
    const { dauTep, muc } = quet(join(thu, f));
    md += `## ${f}\n${dauTep ? dauTep + "\n" : "_(chưa có chú thích đầu tệp)_\n"}\n`;
    if (!muc.length) { md += "_Không có khai báo cấp cao nhất nhận diện được (tệp có thể là IIFE/tập lệnh toàn cục)._\n\n"; continue; }
    md += "| Tên | Loại | Chữ ký | Dòng | Mô tả |\n|---|---|---|---|---|\n";
    for (const x of muc) { md += `| \`${x.ten}\`${x.xuat ? " ⬆" : ""} | ${x.loai} | \`${x.chuKy.replace(/\|/g, "\\|")}\` | ${x.dong} | ${x.ct ? x.ct.replace(/\|/g, "\\|") : "_chưa có_"} |\n`; tong++; }
    md += "\n";
  }
  writeFileSync(join(ra, ten), md);
  const khong = md.split("\n").filter((l) => l.includes("_chưa có_ |")).length;
  console.log(`${ten}: ${tep.length} tệp, ${tong} mục, ${khong} mục chưa có mô tả`);
}

viet("may-chu.md", "Tham chiếu hàm: máy chủ (src/)", join(goc, "src"), "⬆ = được xuất (export).");
viet("khach.md", "Tham chiếu hàm: phía trình duyệt (public/)", join(goc, "public"), "Phía khách chưa có hệ module nên nhiều tệp là tập lệnh toàn cục; mục thiếu ở đây phản ánh đúng nợ kỹ thuật (xem tài liệu 09 mục 11).");
