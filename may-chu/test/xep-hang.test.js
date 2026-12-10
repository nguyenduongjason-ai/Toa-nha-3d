// Bảng xếp hạng tuần: chạy đúng mã máy chủ (xuLyXepHang + BangXepHang + tài khoản thật) trên kho nhớ giả.
import test from "node:test";
import assert from "node:assert/strict";
import { BangXepHang, xuLyXepHang, tuanVN, ngayVN, tenCongKhai, GIAN_CACH_MS, TRAN_NGAY } from "../src/xep-hang.js";
import { TaiKhoan, xuLyTaiKhoan } from "../src/tai-khoan.js";

function kho() {
  const m = new Map();
  return { storage: {
    get: async (k) => structuredClone(m.get(k)),
    put: async (k, v) => { m.set(k, structuredClone(v)); },
    delete: async (k) => { for (const x of [].concat(k)) m.delete(x); },
    deleteAll: async () => m.clear(), setAlarm: async () => {}, getAlarm: async () => null,
    list: async ({ prefix = "", limit = Infinity } = {}) => new Map([...m.keys()].filter((k) => k.startsWith(prefix)).sort().slice(0, limit).map((k) => [k, structuredClone(m.get(k))])),
  }, m };
}
// 2026-12-10 09:00 giờ Việt Nam (thứ Năm, tuần 2026-W50).
let gio = Date.parse("2026-12-10T02:00:00Z");
const dongHo = () => gio;
function ns(tao) {
  const ds = new Map();
  return { idFromName: (n) => n, get: (n) => { if (!ds.has(n)) ds.set(n, tao()); const o = ds.get(n); return { fetch: (u, init) => o.fetch(new Request(u, init)) }; }, ds };
}
function moiTruong() {
  const env = { PHIEN_KEY: "p".repeat(32) };
  env.TAI_KHOAN = ns(() => new TaiKhoan(kho(), env));
  const k = kho();
  env.XEP_HANG = ns(() => new BangXepHang(k, env, dongHo));
  env.kho = k.m;
  return env;
}
function nguoi(env) {
  let cookie = "";
  const goi = async (api, duong, body) => {
    const url = new URL("https://toa.test/api/" + api + "/" + duong);
    const r = await (api === "tk" ? xuLyTaiKhoan : xuLyXepHang)(new Request(url, {
      method: body ? "POST" : "GET", headers: { Origin: "https://toa.test", Cookie: cookie }, body: body ? JSON.stringify(body) : undefined }), env, url);
    const sc = r.headers.get("set-cookie");
    if (sc) cookie = sc.split(";")[0];
    return { status: r.status, ...(await r.json()) };
  };
  return { goi, tao: (ten_dn, ten) => goi("tk", "dang-ky", { ten_dn, ten, mat_khau: "Hoc-Tieng-Anh-2026" }) };
}

test("ngày và tuần theo giờ Việt Nam", () => {
  assert.equal(ngayVN(Date.parse("2026-12-06T17:30:00Z")), "2026-12-07");   // 00:30 thứ Hai giờ VN
  assert.equal(tuanVN(Date.parse("2026-12-06T16:59:00Z")), "2026-W49");     // 23:59 Chủ nhật giờ VN
  assert.equal(tuanVN(Date.parse("2026-12-06T17:00:00Z")), "2026-W50");
});

test("chưa đăng nhập: xem được bảng, không cộng được điểm", async () => {
  const env = moiTruong(), khach = nguoi(env);
  const xem = await khach.goi("xep-hang", "tuan");
  assert.equal(xem.ok, true); assert.equal(xem.dang_nhap, false); assert.deepEqual(xem.top, []);
  assert.equal((await khach.goi("xep-hang", "cong", { dung: 10, tong: 10 })).status, 401);
});

test("máy chủ tự tính điểm, chặn lượt quá nhanh, trần mỗi ngày, hiện tên hiển thị", async () => {
  gio = Date.parse("2026-12-10T02:00:00Z");
  const env = moiTruong(), lan = nguoi(env), minh = nguoi(env);
  assert.equal((await lan.tao("lan.nguyen", "Chị Lan")).ok, true);
  assert.equal((await minh.tao("minh99", "minh99")).ok, true);           // tên hiển thị trùng tên đăng nhập
  let r = await lan.goi("xep-hang", "cong", { dung: 12, tong: 12, xp: 99999 });
  assert.equal(r.cong, 17); assert.equal(r.xp, 17);                      // không tin điểm trình duyệt khai
  r = await lan.goi("xep-hang", "cong", { dung: 5, tong: 5 });
  assert.equal(r.status, 429); assert.equal(r.ma, "nhanh");
  gio += GIAN_CACH_MS;
  r = await lan.goi("xep-hang", "cong", { dung: 60, tong: 60 });
  assert.equal(r.cong, 25);                                              // tối đa 20 câu + 5 mỗi lượt
  for (const sai of [{ dung: 5, tong: 3 }, { dung: -1, tong: 3 }, { dung: 1.5, tong: 3 }, { dung: 0, tong: 0 }, { dung: "9", tong: 10 }]) {
    gio += GIAN_CACH_MS;
    assert.equal((await lan.goi("xep-hang", "cong", sai)).status, 400, JSON.stringify(sai));
  }
  for (let i = 0; i < 30; i++) { gio += GIAN_CACH_MS; r = await lan.goi("xep-hang", "cong", { dung: 20, tong: 20 }); }
  assert.equal(r.xp, TRAN_NGAY); assert.equal(r.tran, true);
  gio += GIAN_CACH_MS;
  await minh.goi("xep-hang", "cong", { dung: 3, tong: 10 });
  const xem = await minh.goi("xep-hang", "tuan");
  assert.deepEqual(xem.top.map((x) => [x.hang, x.ten, x.xp, x.la_toi]), [[1, "Chị Lan", TRAN_NGAY, false], [2, xem.top[1].ten, 8, true]]);
  assert.equal(xem.top[1].ten, "Học viên ẩn danh");                     // không lộ tên đăng nhập
  assert.ok(!JSON.stringify(xem).includes("lan.nguyen") && !JSON.stringify(xem).includes("minh99"));
  assert.deepEqual(xem.toi, { hang: 2, xp: 8 });
  gio = Date.parse("2026-12-10T17:30:00Z");                             // sang ngày mới giờ VN: trần mở lại
  assert.equal((await lan.goi("xep-hang", "cong", { dung: 10, tong: 10 })).cong, 15);
});

test("sang tuần mới bảng về 0, tuần cũ tự dọn; xóa tài khoản thì rời bảng", async () => {
  gio = Date.parse("2026-11-20T02:00:00Z");                             // tuần 2026-W47
  const env = moiTruong(), lan = nguoi(env);
  await lan.tao("lan.nguyen", "Chị Lan");
  await lan.goi("xep-hang", "cong", { dung: 10, tong: 10 });
  gio = Date.parse("2026-12-10T02:00:00Z");
  assert.deepEqual((await lan.goi("xep-hang", "tuan")).top, []);
  await lan.goi("xep-hang", "cong", { dung: 10, tong: 10 });
  assert.ok(![...env.kho.keys()].some((k) => k.startsWith("w:2026-W47:")), "tuần cũ đã dọn");
  assert.equal((await lan.goi("xep-hang", "tuan")).toi.xp, 15);
  assert.equal((await lan.goi("tk", "xoa", { mat_khau: "Hoc-Tieng-Anh-2026" })).ok, true);
  assert.deepEqual([...env.kho.keys()].filter((k) => !k.startsWith("x:")), []);   // chỉ còn dấu đã xóa
});

test("chặn trang lạ gửi thay", async () => {
  const env = moiTruong();
  const url = new URL("https://toa.test/api/xep-hang/cong");
  const r = await xuLyXepHang(new Request(url, { method: "POST", headers: { Origin: "https://la.test" }, body: "{}" }), env, url);
  assert.equal(r.status, 403);
});

test("tên công khai không chứa tên đăng nhập hay mã tài khoản", () => {
  assert.equal(tenCongKhai("Chị Lan", "lan.nguyen"), "Chị Lan");
  assert.equal(tenCongKhai("Học viên lan.nguyen", "lan.nguyen"), "Học viên ẩn danh");
  assert.equal(tenCongKhai("Lan Nguyễn", "lan.nguyen"), "Học viên ẩn danh");   // bỏ dấu, bỏ dấu chấm vẫn trùng
  assert.equal(tenCongKhai("TK-AB12CD34EF", "lan"), "Học viên ẩn danh");
  assert.equal(tenCongKhai("", "lan"), "Học viên ẩn danh");
});

test("khoảng 30 giây giữ nguyên qua nửa đêm Chủ nhật", async () => {
  gio = Date.parse("2026-12-13T16:59:55Z");                             // 23:59:55 Chủ nhật giờ VN
  const env = moiTruong(), lan = nguoi(env);
  await lan.tao("lan.nguyen", "Chị Lan");
  assert.equal((await lan.goi("xep-hang", "cong", { dung: 5, tong: 5 })).ok, true);
  gio += 10_000;                                                         // 00:00:05 thứ Hai
  assert.equal((await lan.goi("xep-hang", "cong", { dung: 5, tong: 5 })).ma, "nhanh");
});

test("máy chủ tài khoản bận thì không ghi điểm; phiên đã thu hồi xem bảng như khách", async () => {
  gio = Date.parse("2026-12-10T02:00:00Z");
  const env = moiTruong(), lan = nguoi(env);
  await lan.tao("lan.nguyen", "Chị Lan");
  await lan.goi("xep-hang", "cong", { dung: 5, tong: 5 });
  const that = env.TAI_KHOAN;
  env.TAI_KHOAN = { idFromName: (n) => n, get: () => ({ fetch: async () => { throw new Error("bận"); } }) };
  gio += GIAN_CACH_MS;
  assert.equal((await lan.goi("xep-hang", "cong", { dung: 5, tong: 5 })).status, 503);
  env.TAI_KHOAN = that;
  assert.equal((await lan.goi("xep-hang", "tuan")).toi.xp, 10);
  const mayKhac = nguoi(env);
  await mayKhac.goi("tk", "dang-nhap", { ten_dn: "lan.nguyen", mat_khau: "Hoc-Tieng-Anh-2026" });
  assert.equal((await mayKhac.goi("xep-hang", "tuan")).dang_nhap, true);
  await lan.goi("tk", "dang-xuat", { het: true });                       // đăng xuất mọi máy: cookie của máy khác vẫn còn chữ ký
  const xem = await mayKhac.goi("xep-hang", "tuan");
  assert.equal(xem.dang_nhap, false); assert.equal(xem.toi, null);
  gio += GIAN_CACH_MS;
  assert.equal((await mayKhac.goi("xep-hang", "cong", { dung: 5, tong: 5 })).status, 401);
});

test("đổi tên hiển thị thì bảng đổi theo; lượt đến sau khi xóa tài khoản bị từ chối", async () => {
  gio = Date.parse("2026-12-10T02:00:00Z");
  const env = moiTruong(), lan = nguoi(env);
  await lan.tao("lan.nguyen", "Chị Lan");
  await lan.goi("xep-hang", "cong", { dung: 5, tong: 5 });
  assert.equal((await lan.goi("tk", "luu", { ten: "Lan Anh" })).ok, true);
  assert.equal((await lan.goi("xep-hang", "tuan")).top[0].ten, "Lan Anh");
  const id = [...env.kho.keys()].find((k) => k.startsWith("c:")).slice(2);
  await env.XEP_HANG.get("anh-nl").fetch("https://x/", { method: "POST", body: JSON.stringify({ op: "xoa", id }) });
  gio += GIAN_CACH_MS;
  const muon = await env.XEP_HANG.get("anh-nl").fetch("https://x/", { method: "POST", body: JSON.stringify({ op: "cong", id, ten: "x", dung: 1, tong: 1 }) });
  assert.equal((await muon.json()).loi, "xoa");
  assert.deepEqual([...env.kho.keys()], ["x:" + id]);
});
