// Gom mọi bài nháp trong toa-nha-3d/noi-dung-nhap/tang-*/ thành MỘT trang HTML dễ đọc: noi-dung-nhap/xem-bai-nhap.html
// Dùng: node tools/xem-bai-nhap.mjs [mo]     (thêm chữ "mo" để mở trang bằng trình duyệt)
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const goc = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "noi-dung-nhap");
const TANG = { 3: "Sức khỏe", 4: "Sắc đẹp", 5: "Mối quan hệ", 6: "Tài chính", 7: "Nội tâm" };
const e = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const bai = [];
for (const tm of fs.existsSync(goc) ? fs.readdirSync(goc).filter((x) => /^tang-\d+$/.test(x)).sort((a, b) => +a.slice(5) - +b.slice(5)) : []) {
  for (const f of fs.readdirSync(path.join(goc, tm)).filter((x) => x.endsWith(".md")).sort()) {
    const t = fs.readFileSync(path.join(goc, tm, f), "utf8").replace(/\r/g, "");
    const muc = {}; let ten = "dau";
    for (const d of t.split("\n")) { const m = d.match(/^##\s+(.*)$/); if (m) { ten = m[1].trim(); muc[ten] = []; } else (muc[ten] = muc[ten] || []).push(d); }
    const dau = muc.dau || [], lay = (k) => { const d = dau.find((x) => x.startsWith("- " + k + ":")); return d ? d.slice(k.length + 4).trim() : ""; };
    bai.push({ tang: +tm.slice(5), tep: tm + "/" + f, tieuDe: (dau.find((x) => x.startsWith("# ")) || "# " + f).slice(2),
      nguon: lay("Nguồn"), trangThai: lay("Trạng thái"),
      doan: Object.keys(muc).filter((k) => /^Đoạn/.test(k)).map((k) => muc[k].join(" ").trim()),
      baiTap: (muc["Bài tập nhỏ"] || []).join(" ").trim(),
      canKiem: (muc["Chỗ cần người thật kiểm"] || []).filter((x) => x.startsWith("- ")).map((x) => x.slice(2)) });
  }
}

const cacTang = [...new Set(bai.map((b) => b.tang))];
let than = "";
for (const n of cacTang) {
  than += '<h2 id="t' + n + '">Tầng ' + n + " · " + e(TANG[n] || "") + "</h2>\n";
  for (const b of bai.filter((x) => x.tang === n)) {
    const i = bai.indexOf(b) + 1;
    than += '<article id="b' + i + '"><h3>' + i + ". " + e(b.tieuDe) + "</h3>\n"
      + b.doan.map((d) => "<p>" + e(d) + "</p>").join("\n")
      + '\n<div class="bt"><b>Bài tập nhỏ:</b> ' + e(b.baiTap) + "</div>\n"
      + '<div class="kiem"><b>Chỗ cần người thật kiểm:</b>' + (b.canKiem.length ? "<ul>" + b.canKiem.map((x) => "<li>" + e(x) + "</li>").join("") + "</ul>" : " (chưa nêu)") + "</div>\n"
      + '<p class="nho"><b>Nguồn:</b> ' + e(b.nguon) + "<br><b>Trạng thái:</b> " + e(b.trangThai) + "<br><b>Tệp:</b> noi-dung-nhap/" + e(b.tep) + "</p></article>\n";
  }
}
const mucLuc = cacTang.map((n) => '<li><a href="#t' + n + '">Tầng ' + n + " · " + e(TANG[n] || "") + "</a><ul>" + bai.filter((x) => x.tang === n).map((b) => '<li><a href="#b' + (bai.indexOf(b) + 1) + '">' + e(b.tieuDe) + "</a></li>").join("") + "</ul></li>").join("");
const d = new Date(), p2 = (x) => String(x).padStart(2, "0");
const html = `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Bài nháp các tầng</title>
<style>
body{font-family:"Times New Roman",Times,serif;font-size:20px;line-height:1.6;color:#2a2118;background:#f6f0e4;margin:0}
main{max-width:820px;margin:0 auto;padding:24px 16px 80px}
h1{font-size:34px;margin:8px 0 4px}
h2{font-size:27px;margin:44px 0 10px;padding-bottom:6px;border-bottom:3px solid #c9a24a;color:#6b4a12}
h3{font-size:23px;margin:0 0 10px}
article{background:#fffdf8;border:1px solid #e2d5b8;border-radius:10px;padding:18px 22px;margin:16px 0}
p{margin:0 0 12px}
.bt{background:#eef5e6;border-left:5px solid #6a9a3a;padding:10px 14px;margin:14px 0;border-radius:4px}
.kiem{background:#fdf0e0;border-left:5px solid #d0832a;padding:10px 14px;margin:14px 0;border-radius:4px}
.kiem ul{margin:6px 0 0;padding-left:24px}
.nho{font-size:16px;color:#6d6252;margin:12px 0 0;overflow-wrap:anywhere}
.luu{background:#fff4d6;border:1px solid #e0c060;border-radius:8px;padding:12px 16px}
nav ul{margin:4px 0;padding-left:24px} nav a{color:#7a4f10}
@media print{body{background:#fff}article{break-inside:avoid}}
</style></head><body><main>
<h1>Bài nháp cho các tầng học</h1>
<p class="nho">Tòa nhà tri thức 3D · ${bai.length} bài · cập nhật ${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}</p>
<p class="luu">Đây là <b>bản nháp do AI trên máy soạn từ wiki</b>, chưa ai rà và chưa đưa vào tòa nhà. Bài sức khỏe là thông tin giáo dục, không thay thế bác sĩ. Mọi bài cần giảng viên duyệt trước khi dùng thật.</p>
<nav><b>Mục lục</b><ul>${mucLuc}</ul></nav>
${than}</main></body></html>
`;
const ra = path.join(goc, "xem-bai-nhap.html");
fs.writeFileSync(ra, html, "utf8");
console.log("Đã gom " + bai.length + " bài vào: " + ra);
if (process.argv[2] === "mo") spawnSync("cmd", ["/c", "start", "", ra]);
