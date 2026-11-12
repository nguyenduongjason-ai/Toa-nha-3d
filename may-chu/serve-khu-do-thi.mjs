// Máy chủ nhỏ chỉ để XEM khu đô thị 3D trên điện thoại cùng Wi-Fi (không cần cài gì thêm, chỉ cần Node).
// Chạy: node serve-khu-do-thi.mjs [cổng]   (hoặc bấm XemKhuDoThi.bat). Dừng bằng Ctrl+C hoặc đóng cửa sổ.
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "public");
const port = Number(process.argv[2]) || 8090;
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".json": "application/json", ".ico": "image/x-icon" };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent((req.url || "/").split("?")[0]); if (p === "/") p = "/khu-do-thi.html";
  const file = path.normalize(path.join(root, p));
  if (!file.startsWith(root)) { res.writeHead(403); return res.end("403"); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { "content-type": "text/plain; charset=utf-8" }); return res.end("Không có tệp này"); }
    res.writeHead(200, { "content-type": types[path.extname(file).toLowerCase()] || "application/octet-stream", "cache-control": "no-cache" }); res.end(data);
  });
});
server.on("error", (e) => { console.error(e.code === "EADDRINUSE" ? "Cổng " + port + " đang bận. Thử: node serve-khu-do-thi.mjs 8091" : "Lỗi: " + e.message); process.exit(1); });
server.listen(port, "0.0.0.0", () => {
  const ips = []; for (const list of Object.values(os.networkInterfaces())) for (const n of list || []) if (n.family === "IPv4" && !n.internal) ips.push(n.address);
  console.log("Khu đô thị 3D đang chạy.\n");
  console.log("  Trên máy tính này:      http://localhost:" + port + "/khu-do-thi.html");
  ips.forEach((ip) => console.log("  Trên điện thoại (cùng Wi-Fi): http://" + ip + ":" + port + "/khu-do-thi.html"));
  console.log("\nLần đầu Windows có thể hỏi về tường lửa: chọn cho phép trên mạng riêng (Private).\nĐóng cửa sổ này để dừng.");
});
