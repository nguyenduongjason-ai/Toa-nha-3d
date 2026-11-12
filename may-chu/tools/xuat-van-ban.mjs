// Lấy văn bản cần thu âm từ public/kdt-amway-cau-chuyen.js (các đoạn thuyết minh 7 trạm + lời hướng dẫn viên) và ghi ra tools/van-ban.json.
// Chạy: node tools/xuat-van-ban.mjs   (do TaoGiong.bat gọi, rồi tao-giong.py tạo file âm thanh)
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = fs.readFileSync(path.join(here, "..", "public", "kdt-amway-cau-chuyen.js"), "utf8");
const ctx = { KDT: {} }; vm.createContext(ctx); vm.runInContext(src, ctx);
const K = ctx.KDT;
// bài học từng tầng (kdt-amway-hoc.js dựng giao diện khi nạp, nên giả lập vài đối tượng của trình duyệt)
const stub = () => ({ style: {}, appendChild() {}, querySelector() { return null; }, querySelectorAll() { return []; } });
const ctx2 = { KDT: {}, document: { createElement: stub, head: stub(), body: stub() } }; vm.createContext(ctx2);
vm.runInContext(fs.readFileSync(path.join(here, "..", "public", "kdt-amway-hoc.js"), "utf8"), ctx2);
const LEARN = ctx2.KDT.AMWAY_LEARN || [];
// giới tính nhân vật theo số thứ tự trong public/avatar.js (m = nam, f = nữ)
const GT = ["m", "f", "m", "f", "f", "m", "m", "f"];
const items = [];
K.AMWAY_STORY.forEach((s) => s.noi.forEach((t, n) => items.push({ key: "story-" + s.id + "-" + n, text: K.docSo(t), gt: "story" })));
K.AMWAY_GUIDE_LINES.forEach((g) => items.push({ key: "guide-" + g.floor, text: K.docSo(g.loi), gt: GT[g.av] || "f" }));
LEARN.forEach((L) => L.m.forEach((m, i) => items.push({ key: "learn-" + L.n + "-" + i, text: K.docSo(m.t + ". " + m.p.join(" ")), gt: "story" })));
fs.writeFileSync(path.join(here, "van-ban.json"), JSON.stringify(items, null, 1), "utf8");
console.log("Đã xuất " + items.length + " đoạn văn bản ra tools/van-ban.json");
