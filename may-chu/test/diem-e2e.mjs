// Thử xuyên suốt: hệ điểm (cổng HE) + tòa nhà (cổng TN). Chạy: node test/diem-e2e.mjs 8300 8790
// Hệ điểm phải chạy với SERVICE_KEY và ADMIN_TOKEN=admin-token-test; tòa nhà với DIEM_URL, DIEM_KEY, PHIEN_KEY, DIEM_BAI=3:1.
const HE = `http://127.0.0.1:${process.argv[2] || 8300}`, TN = `http://127.0.0.1:${process.argv[3] || 8790}`;
let ok = 0, bad = 0;
const t = (ten, c, ex = "") => { c ? ok++ : bad++; console.log((c ? "ĐẠT " : "HỎNG ") + ten + (c ? "" : " " + ex)); };
const post = async (base, p, b, cookie = "") => {
  const r = await fetch(base + p, { method: "POST", headers: { "content-type": "application/json", Cookie: cookie }, body: JSON.stringify(b) });
  return { s: r.status, j: await r.json().catch(() => ({})), c: (r.headers.get("set-cookie") || "").split(";")[0] };
};
const get = async (base, p, cookie = "") => { const r = await fetch(base + p, { headers: { Cookie: cookie } }); return { s: r.status, j: await r.json().catch(() => ({})) }; };

// --- dựng dữ liệu bên hệ điểm ---
t("setup admin", (await post(HE, "/api/setup", { code: "admin-token-test", password: "matkhau-admin-1" })).s === 200);
const ad = (await post(HE, "/api/login", { password: "matkhau-admin-1" })).c;
const mem = await post(HE, "/api/member", { name: "An", role: "ctv" }, ad);
const code = mem.j.code; t("tạo thành viên " + code, !!code);
const tmp = (await post(HE, "/api/act/member_password", { code }, ad)).j.password;
t("mật khẩu tạm", !!tmp);
await post(HE, "/api/act/course_add", { title: "Tòa nhà" }, ad);
await post(HE, "/api/act/lesson_add", { course_id: 1, title: "Tầng 3", points: 30 }, ad);

// --- cầu nối ---
t("không khóa dịch vụ → 401", (await post(HE, "/api/svc/me", { code })).s === 401);
t("tòa nhà: chưa đăng nhập", (await get(TN, "/api/diem/me")).j.dang_nhap === false);
t("còn mật khẩu tạm → bị từ chối", (await post(TN, "/api/diem/login", { code, password: tmp })).s === 403);
const hm = (await post(HE, "/api/m/login", { code, password: tmp })).c;
t("đổi mật khẩu ở cổng thành viên", (await post(HE, "/api/m/password", { old: tmp, new: "matkhau-moi-2" }, hm)).s === 200);
t("sai mật khẩu → 401", (await post(TN, "/api/diem/login", { code, password: "sai" })).s === 401);
t("lạ origin → 403", (await fetch(TN + "/api/diem/login", { method: "POST", headers: { "content-type": "application/json", Origin: "http://evil.example" }, body: "{}" })).status === 403);
const lg = await post(TN, "/api/diem/login", { code: code.toLowerCase(), password: "matkhau-moi-2" });
t("đăng nhập tòa nhà", lg.s === 200 && lg.c.startsWith("diem="), JSON.stringify(lg));
const me = await get(TN, "/api/diem/me", lg.c);
t("xem số dư 0", me.j.dang_nhap && me.j.balance === 0 && me.j.bai["3"] === 1, JSON.stringify(me.j));
t("cookie giả → coi như chưa đăng nhập", (await get(TN, "/api/diem/me", "diem=CTV001.9999999999.abc")).j.dang_nhap === false);
t("tầng chưa nối → 404", (await post(TN, "/api/diem/complete", { tang: 6 }, lg.c)).s === 404);
t("chưa đăng nhập không gửi được", (await post(TN, "/api/diem/complete", { tang: 3 })).s === 401);
t("gửi hoàn thành tầng 3", (await post(TN, "/api/diem/complete", { tang: 3 }, lg.c)).j.ok === true);
t("gửi lần hai bị từ chối", (await post(TN, "/api/diem/complete", { tang: 3 }, lg.c)).j.ok === false);
t("chưa duyệt thì chưa có xu", (await get(TN, "/api/diem/me", lg.c)).j.balance === 0);
t("admin duyệt", (await post(HE, "/api/act/completion_decide", { id: 1, approve: true }, ad)).s === 200);
const me2 = await get(TN, "/api/diem/me", lg.c);
t("có 30 xu và lịch sử", me2.j.balance === 30 && me2.j.history.length === 1, JSON.stringify(me2.j));
t("không lộ trường thừa", !("escrows" in me2.j));
// --- chợ ---
const sm = (await post(HE, "/api/member", { name: "Cô Lan", role: "seller" }, ad)).j.code;
const stmp = (await post(HE, "/api/act/member_password", { code: sm }, ad)).j.password;
const sc = (await post(HE, "/api/m/login", { code: sm, password: stmp })).c;
await post(HE, "/api/m/password", { old: stmp, new: "matkhau-ban-3" }, sc);
t("người bán nhận địa chỉ", (await post(HE, "/api/m/khu/claim", { unit: "Đường Hồ Xanh|1" }, sc)).s === 200);
t("người bán mở gian", (await post(HE, "/api/m/khu/stall", { slot: "G05", shop: "Rau cô Lan", products: "rau" }, sc)).s === 200);
const pid = (await post(HE, "/api/m/khu/product", { name: "Rau muống", price: 20 }, sc)).j.id;
t("thêm sản phẩm", !!pid);
t("chưa đăng nhập không xem chợ", (await get(TN, "/api/diem/khu")).s === 401);
const khu = await get(TN, "/api/diem/khu", lg.c);
t("xem chợ qua tòa nhà", khu.j.ok && khu.j.du_lieu.stalls[0].items[0].id === pid && khu.j.du_lieu.balance === 30, JSON.stringify(khu.j));
t("mua quá số dư bị từ chối", (await post(TN, "/api/diem/buy", { slot: "G05", product_id: pid, qty: 20 }, lg.c)).j.ok === false);
const mua = await post(TN, "/api/diem/buy", { slot: "G05", product_id: pid, qty: 1 }, lg.c);
t("mua 1 rau (20 xu)", mua.j.ok && mua.j.du_lieu.total === 20, JSON.stringify(mua.j));
t("xu bị giữ: còn 10", (await get(TN, "/api/diem/me", lg.c)).j.balance === 10);
const dons = await get(TN, "/api/diem/orders", lg.c);
t("đơn đang giữ", dons.j.du_lieu[0].state === "held" && dons.j.du_lieu[0].buyer === code);
t("xác nhận nhận hàng", (await post(TN, "/api/diem/confirm", { id: mua.j.du_lieu.order }, lg.c)).j.ok === true);
t("xác nhận lần hai bị từ chối", (await post(TN, "/api/diem/confirm", { id: mua.j.du_lieu.order }, lg.c)).j.ok === false);
t("người bán nhận 20 xu", (await get(HE, "/api/m/me", sc)).j.balance === 20);
// --- vé ủy quyền và mã thành viên dài (cần SERVICE_KEY, PHIEN_KEY, TICKET_KEY trong môi trường) ---
const SK = process.env.SERVICE_KEY, PK = process.env.PHIEN_KEY;
if (SK) {
  const svc = async (p, b) => {
    const r = await fetch(HE + p, { method: "POST", headers: { "content-type": "application/json", "X-Service-Key": SK }, body: JSON.stringify(b) });
    return { s: r.status, j: await r.json().catch(() => ({})) };
  };
  const k = { code, slot: "G05", product_id: pid, qty: 1 };
  t("khóa dịch vụ một mình không mua được (thiếu vé)", (await svc("/api/svc/buy", k)).s === 401);
  t("vé giả không mua được", (await svc("/api/svc/buy", { ...k, ticket: "9999999999-" + "a".repeat(64) })).s === 401);
  t("khóa dịch vụ một mình không xem đơn", (await svc("/api/svc/orders", { code })).s === 401);
  t("khóa dịch vụ một mình không xác nhận đơn", (await svc("/api/svc/confirm", { code, id: 1 })).s === 401);
  t("xem số dư vẫn chạy chỉ với khóa", (await svc("/api/svc/me", { code })).s === 200);
  const dn = await svc("/api/svc/login", { code, password: "matkhau-moi-2", ip: "5.5.5.5" });
  t("đăng nhập qua cầu nối cấp vé", dn.s === 200 && /^\d+-[0-9a-f]{64}$/.test(dn.j.ticket || ""), JSON.stringify(dn));
  const veCuaToi = dn.j.ticket;
  t("vé của mã khác không dùng được", (await svc("/api/svc/orders", { code: sm, ticket: veCuaToi })).s === 401);
  t("vé đúng xem được đơn", (await svc("/api/svc/orders", { code, ticket: veCuaToi })).s === 200);
  t("mã thành viên dài bị từ chối ngay ở cầu nối", (await svc("/api/svc/me", { code: "A".repeat(90000) })).s === 400);
}
t("mã dài ở cổng thành viên: 401, không làm sập", (await post(HE, "/api/m/login", { code: "A".repeat(90000), password: "x" })).s === 401);
t("mật khẩu quá dài: 401", (await post(HE, "/api/m/login", { code, password: "x".repeat(5000) })).s === 401);
t("hệ điểm vẫn sống sau đó", (await get(HE, "/api/health")).s === 200);
if (PK) {
  const { kyPhien } = await import("../src/diem.js");
  const cu = "diem=" + (await kyPhien({ PHIEN_KEY: PK }, code));   // cookie kiểu cũ, không có vé
  t("cookie cũ vẫn xem được số dư", (await get(TN, "/api/diem/me", cu)).j.dang_nhap === true);
  const r = await post(TN, "/api/diem/buy", { slot: "G05", product_id: pid, qty: 1 }, cu);
  t("cookie cũ không có vé: mua bị từ chối và bỏ phiên", r.s === 401 && r.c === "diem=", JSON.stringify(r));
}
await post(TN, "/api/diem/logout", {}, lg.c);
console.log(`\n${ok} đạt, ${bad} hỏng`);
process.exit(bad ? 1 : 0);
