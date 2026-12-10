// Tài khoản tòa nhà: chạy đúng mã máy chủ (xuLyTaiKhoan + lớp TaiKhoan + GioiHan) trên kho nhớ giả.
import test from "node:test";
import assert from "node:assert/strict";
import { TaiKhoan, xuLyTaiKhoan, xuLyQuanTriTaiKhoan, chuanTenDn, loiMatKhau, kiemBanLuu, kyPhienTk, docPhienTk, chuanMaKp } from "../src/tai-khoan.js";
import { GioiHan } from "../src/gioi-han.js";
import { docPhien, coDanhTinh } from "../src/diem.js";

function khoGia() {
  const m = new Map(); let alarm = null;
  return { storage: { get: async (k) => structuredClone(m.get(k)), put: async (k, v) => { m.set(k, structuredClone(v)); }, delete: async (k) => { m.delete(k); }, deleteAll: async () => m.clear(), setAlarm: async (t) => { alarm = t; }, getAlarm: async () => alarm } };
}
function ns(Lop, env, now) {
  const ds = new Map();
  return { idFromName: (n) => n, get: (n) => { if (!ds.has(n)) ds.set(n, new Lop(khoGia(), env, now)); const o = ds.get(n); return { fetch: (u, init) => o.fetch(new Request(u, init)) }; } };
}
function moiTruong(extra = {}) {
  const env = { PHIEN_KEY: "p".repeat(32), QUAN_TRI_KEY: "q".repeat(20), ...extra };
  env.TAI_KHOAN = ns(TaiKhoan, env);
  env.GIOI = ns(GioiHan, env);
  return env;
}
// Trình duyệt giả: giữ cookie "tk" giữa các lần gọi.
function trinhDuyet(env, ip = "1.2.3.4") {
  let cookie = "";
  const goi = async (duong, body, cach = body ? "POST" : "GET") => {
    const url = new URL("https://toa.test/api/tk/" + duong);
    const h = { Origin: "https://toa.test", "CF-Connecting-IP": ip, Cookie: cookie };
    const r = await xuLyTaiKhoan(new Request(url, { method: cach, headers: h, body: body ? JSON.stringify(body) : undefined }), env, url);
    const sc = r.headers.get("set-cookie");
    if (sc) { const v = sc.split(";")[0]; cookie = v === "tk=" ? "" : v; }
    return { status: r.status, ...(await r.json()) };
  };
  return { goi, cookie: () => cookie };
}

test("chuẩn hóa tên đăng nhập và kiểm mật khẩu", () => {
  assert.equal(chuanTenDn("  Dương.Nguyễn "), "duong.nguyen");
  assert.equal(chuanTenDn("ab"), "");
  assert.equal(chuanTenDn("co khoang"), "");
  assert.equal(chuanTenDn("a..b"), "");
  assert.equal(chuanTenDn(".abc"), "");
  assert.equal(chuanTenDn("a".repeat(21)), "");
  assert.ok(loiMatKhau("1234567"));
  assert.ok(loiMatKhau("12345678"));
  assert.ok(loiMatKhau("aaaaaaaaaa"));
  assert.ok(loiMatKhau("lan.anh2026", "lan.anh"));
  assert.equal(loiMatKhau("Hoa sen nở 2026"), "");
  assert.equal(chuanMaKp("abcd-efgh jkmn"), "ABCDEFGHJKMN");
});

test("bản lưu: bỏ mã thầy cô, chặn mảng và bản quá lớn", () => {
  assert.deepEqual(kiemBanLuu({ xp: 5, maGv: "bi-mat" }), { xp: 5 });
  assert.equal(kiemBanLuu([1, 2]), null);
  assert.equal(kiemBanLuu("x"), null);
  assert.equal(kiemBanLuu({ x: "a".repeat(13000) }), null);
});

test("cookie: đọc lại được; sửa tên/phiên-bản/hạn hoặc đổi khóa thì hỏng; không lẫn với cookie hệ điểm", async () => {
  const env = { PHIEN_KEY: "p".repeat(32) };
  const now = 1_800_000_000_000;
  const c = await kyPhienTk(env, { id: "TK-ABCDEFGHJK", ten_dn: "lan.anh", ver: 3 }, now);
  assert.deepEqual(await docPhienTk(env, "a=1; tk=" + c, now), { id: "TK-ABCDEFGHJK", ten_dn: "lan.anh", ver: 3 });
  const p = c.split("~");
  for (const [i, v] of [[1, "lan.anj"], [2, "4"], [3, String(Number(p[3]) + 9)]]) {
    const s = [...p]; s[i] = v;
    assert.equal(await docPhienTk(env, "tk=" + s.join("~"), now), null);
  }
  assert.equal(await docPhienTk(env, "tk=" + c, now + 31 * 86400e3), null);
  assert.equal(await docPhienTk({ PHIEN_KEY: "z".repeat(32) }, "tk=" + c, now), null);
  assert.equal(await docPhien(env, "diem=" + c, now), null);   // dán cookie tk vào chỗ cookie hệ điểm: không nhận
  assert.equal(await docPhien(env, "tk=" + c, now), null);   // chữ ký đúng nhưng không hỏi được tài khoản (không có thật): không nhận
});

test("chưa cấu hình thì tắt hẳn", async () => {
  const url = new URL("https://toa.test/api/tk/toi");
  const r = await xuLyTaiKhoan(new Request(url), { PHIEN_KEY: "p".repeat(32) }, url);
  assert.equal(r.status, 501);
  assert.equal(coDanhTinh({ PHIEN_KEY: "p".repeat(32) }), false);
  assert.equal(coDanhTinh(moiTruong()), true);
});

test("luồng đầy đủ: tạo → xem → lưu → đăng xuất → đăng nhập → đổi mật khẩu → máy cũ bị đẩy ra", async () => {
  const env = moiTruong();
  const A = trinhDuyet(env);
  assert.deepEqual((await A.goi("toi")).dang_nhap, false);
  const tao = await A.goi("dang-ky", { ten_dn: "Lan.Anh", ten: "Lan Anh", mat_khau: "hoa sen 2026", ban_luu: { xp: 12, maGv: "x" } });
  assert.equal(tao.ok, true, JSON.stringify(tao));
  assert.equal(tao.ten_dn, "lan.anh");
  assert.match(tao.id, /^TK-[A-Z0-9]{10}$/);
  assert.match(tao.ma_kp, /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
  assert.deepEqual(tao.ban_luu, { xp: 12 });
  const toi = await A.goi("toi");
  assert.equal(toi.dang_nhap, true);
  assert.equal(toi.ten, "Lan Anh");
  assert.equal(toi.ma_kp, undefined, "mã khôi phục chỉ hiện một lần");
  assert.equal((await A.goi("luu", { ban_luu: { xp: 40, lessons: { 3: 1 } }, ten: "Chị Lan" })).ok, true);
  assert.deepEqual((await A.goi("toi")).ban_luu, { xp: 40, lessons: { 3: 1 } });
  // tên trùng (khác hoa thường/dấu) bị từ chối
  const B = trinhDuyet(env, "5.6.7.8");
  assert.equal((await B.goi("dang-ky", { ten_dn: "lan.ANH", mat_khau: "mat khau khac 1" })).status, 409);
  // đăng nhập ở máy B
  assert.equal((await B.goi("dang-nhap", { ten_dn: "lan.anh", mat_khau: "sai roi nhe" })).status, 401);
  const vao = await B.goi("dang-nhap", { ten_dn: "LAN.ANH", mat_khau: "hoa sen 2026" });
  assert.equal(vao.ok, true);
  assert.equal(vao.ten, "Chị Lan");
  assert.equal(await docPhien(env, B.cookie()), tao.id, "sổ ghi/Phòng kết nối nhận ra cùng một người");
  // đổi mật khẩu ở B → A bị đẩy ra ở các thao tác tài khoản
  assert.equal((await B.goi("doi-mat-khau", { mat_khau: "sai", mat_khau_moi: "moi hoan toan 9" })).status, 401);
  assert.equal((await B.goi("doi-mat-khau", { mat_khau: "hoa sen 2026", mat_khau_moi: "moi hoan toan 9" })).ok, true);
  assert.equal((await B.goi("toi")).dang_nhap, true, "máy vừa đổi vẫn giữ đăng nhập");
  assert.equal((await A.goi("toi")).dang_nhap, false);
  assert.equal(A.cookie(), "");
  assert.equal((await A.goi("dang-nhap", { ten_dn: "lan.anh", mat_khau: "hoa sen 2026" })).status, 401);
  assert.equal((await A.goi("dang-nhap", { ten_dn: "lan.anh", mat_khau: "moi hoan toan 9" })).ok, true);
  // đăng xuất mọi máy
  assert.equal((await A.goi("dang-xuat", { het: true })).ok, true);
  assert.equal((await B.goi("toi")).dang_nhap, false);
});

test("quên mật khẩu bằng mã khôi phục; mã dùng một lần", async () => {
  const env = moiTruong();
  const A = trinhDuyet(env);
  const tao = await A.goi("dang-ky", { ten_dn: "ba.noi", mat_khau: "chau ngoan 123" });
  const B = trinhDuyet(env, "9.9.9.9");
  assert.equal((await B.goi("khoi-phuc", { ten_dn: "ba.noi", ma_kp: "AAAA-BBBB-CCCC", mat_khau: "mat khau moi 1" })).status, 401);
  const kp = await B.goi("khoi-phuc", { ten_dn: "ba.noi", ma_kp: tao.ma_kp.toLowerCase().replace(/-/g, " "), mat_khau: "mat khau moi 1" });
  assert.equal(kp.ok, true, JSON.stringify(kp));
  assert.notEqual(kp.ma_kp, tao.ma_kp, "cấp mã khôi phục mới");
  assert.equal((await B.goi("khoi-phuc", { ten_dn: "ba.noi", ma_kp: tao.ma_kp, mat_khau: "lan nua nhe 2" })).status, 401, "mã cũ hết dùng");
  assert.equal((await A.goi("toi")).dang_nhap, false, "máy cũ bị đẩy ra");
});

test("khóa sau 10 lần sai: mật khẩu đúng cũng phải đợi", async () => {
  const env = moiTruong();
  const A = trinhDuyet(env);
  await A.goi("dang-ky", { ten_dn: "anh.ba", mat_khau: "dung roi day 1" });
  const X = trinhDuyet(env, "6.6.6.6");
  let cuoi;
  for (let i = 0; i < 10; i++) cuoi = await X.goi("dang-nhap", { ten_dn: "anh.ba", mat_khau: "thu so " + i });
  assert.equal(cuoi.status, 429);
  assert.equal((await X.goi("dang-nhap", { ten_dn: "anh.ba", mat_khau: "dung roi day 1" })).status, 429, "IP dò sai phải đợi");
  // Chủ thật ở IP khác vẫn vào được: người lạ không khóa được tài khoản của người khác.
  const Y = trinhDuyet(env, "7.7.7.7");
  assert.equal((await Y.goi("dang-nhap", { ten_dn: "anh.ba", mat_khau: "dung roi day 1" })).ok, true);
});

test("dò phân tán từ nhiều IP: 100 lần sai thì khóa cả tài khoản", async () => {
  const env = moiTruong();
  await trinhDuyet(env).goi("dang-ky", { ten_dn: "chi.tu", mat_khau: "dung roi day 2" });
  let cuoi;
  for (let i = 0; i < 100; i++) cuoi = await trinhDuyet(env, "10.0." + Math.floor(i / 9) + "." + i).goi("dang-nhap", { ten_dn: "chi.tu", mat_khau: "sai " + i });
  assert.equal(cuoi.status, 429);
  assert.equal((await trinhDuyet(env, "9.9.9.9").goi("dang-nhap", { ten_dn: "chi.tu", mat_khau: "dung roi day 2" })).status, 429);
});

test("mỗi IP tạo tối đa 5 tài khoản mỗi giờ", async () => {
  const env = moiTruong();
  const A = trinhDuyet(env, "8.8.8.8");
  for (let i = 0; i < 5; i++) assert.equal((await A.goi("dang-ky", { ten_dn: "nguoi" + i, mat_khau: "mat khau dai 1" })).ok, true);
  assert.equal((await A.goi("dang-ky", { ten_dn: "nguoi9", mat_khau: "mat khau dai 1" })).status, 429);
});

test("trang lạ không gửi thay được; dữ liệu xấu bị chặn", async () => {
  const env = moiTruong();
  const url = new URL("https://toa.test/api/tk/dang-ky");
  const r = await xuLyTaiKhoan(new Request(url, { method: "POST", headers: { Origin: "https://ke-gian.test" }, body: "{}" }), env, url);
  assert.equal(r.status, 403);
  const A = trinhDuyet(env);
  assert.equal((await A.goi("dang-ky", { ten_dn: "x", mat_khau: "mat khau dai 1" })).status, 400);
  assert.equal((await A.goi("dang-ky", { ten_dn: "hop.le", mat_khau: "ngan" })).status, 400);
  assert.equal((await A.goi("luu", { ban_luu: { xp: 1 } })).status, 401, "chưa đăng nhập thì không lưu được");
  await A.goi("dang-ky", { ten_dn: "hop.le", mat_khau: "mat khau dai 1" });
  assert.equal((await A.goi("luu", { ban_luu: [1] })).status, 400);
});

test("chủ hệ thống đặt lại mật khẩu; người dùng xóa được tài khoản", async () => {
  const env = moiTruong();
  const A = trinhDuyet(env);
  await A.goi("dang-ky", { ten_dn: "chu.tu", mat_khau: "quen mat roi 1" });
  const url = new URL("https://toa.test/api/quan-tri/tai-khoan");
  const goiQt = (khoa) => xuLyQuanTriTaiKhoan(new Request(url, { method: "POST", headers: { "X-Quan-Tri": khoa }, body: JSON.stringify({ op: "dat_lai", ten_dn: "chu.tu" }) }), env);
  assert.equal((await goiQt("sai-khoa-day-du-dai")).status, 401);
  const r = await (await goiQt("q".repeat(20))).json();
  assert.equal(r.ok, true);
  const vao = await A.goi("dang-nhap", { ten_dn: "chu.tu", mat_khau: r.mk_tam });
  assert.equal(vao.ok, true);
  assert.equal(vao.can_doi, true, "buộc đổi mật khẩu tạm");
  assert.equal((await A.goi("luu", { ban_luu: { xp: 1 } })).status, 403, "mật khẩu tạm: máy chủ chặn mọi việc trừ đổi mật khẩu");
  assert.equal((await A.goi("xoa", { mat_khau: r.mk_tam })).status, 403);
  assert.equal((await A.goi("doi-mat-khau", { mat_khau: r.mk_tam, mat_khau_moi: "mat khau moi 22" })).ok, true);
  assert.equal((await A.goi("xoa", { mat_khau: "sai" })).status, 401);
  assert.equal((await A.goi("xoa", { mat_khau: "mat khau moi 22" })).ok, true);
  assert.equal((await A.goi("toi")).dang_nhap, false);
  assert.equal((await A.goi("dang-ky", { ten_dn: "chu.tu", mat_khau: "lam lai tu dau 1" })).status, 409, "tên của tài khoản đã xóa không cấp lại");
});

test("đổi mật khẩu / đăng xuất mọi máy: cookie cũ hết dùng ở sổ ghi và Phòng kết nối; xóa tài khoản xóa dữ liệu ở các sổ khác", async () => {
  const goiDen = [];
  const ghi = (ten) => ({ idFromName: (n) => n, get: (n) => ({ fetch: async (u, init) => { goiDen.push([ten, n, JSON.parse(init.body)]); return new Response('{"ok":true}'); } }) });
  const env = moiTruong({ SU_KIEN: ghi("so"), DANH_BA: ghi("danh_ba"), BANG_TIN: ghi("bang_tin") });
  const A = trinhDuyet(env);
  const dk = await A.goi("dang-ky", { ten_dn: "lan.hoa", mat_khau: "mat khau dai 77" });
  const cu = A.cookie();
  assert.equal(await docPhien(env, cu), dk.id);
  assert.ok((await A.goi("doi-mat-khau", { mat_khau: "mat khau dai 77", mat_khau_moi: "mat khau dai 88" })).ok);
  assert.equal(await docPhien(env, cu), null, "máy cũ (cookie trước khi đổi mật khẩu) bị đẩy ra");
  assert.equal(await docPhien(env, A.cookie()), dk.id);
  assert.ok((await A.goi("xoa", { mat_khau: "mat khau dai 88" })).ok);
  assert.deepEqual(goiDen.map(([t, n, b]) => [t, n, b.op]), [["so", "u:" + dk.id, "xoa"], ["danh_ba", "chung", "xoa"], ["bang_tin", "chung", "xoa_nguoi"]]);
  assert.equal(goiDen[1][2].code, dk.id);
  assert.equal(goiDen[2][2].ma, dk.id);
});

test("xóa tài khoản: sổ nào lỗi thì chưa xóa (bấm lại được); mật khẩu tạm không dùng được ở sổ khác", async () => {
  let hong = true;
  const so = { idFromName: (n) => n, get: () => ({ fetch: async () => new Response(JSON.stringify(hong ? { ok: false, loi: "ban" } : { ok: true })) }) };
  const env = moiTruong({ SU_KIEN: so });
  const A = trinhDuyet(env);
  const dk = await A.goi("dang-ky", { ten_dn: "minh.tu", mat_khau: "mat khau dai 55" });
  const r1 = await A.goi("xoa", { mat_khau: "mat khau dai 55" });
  assert.equal(r1.status, 503);
  assert.equal((await A.goi("toi")).dang_nhap, true, "tài khoản còn nguyên");
  hong = false;
  assert.equal((await A.goi("xoa", { mat_khau: "mat khau dai 55" })).ok, true);
  assert.equal((await A.goi("toi")).dang_nhap, false);

  const B = trinhDuyet(env);
  await B.goi("dang-ky", { ten_dn: "tam.thoi", mat_khau: "mat khau dai 66" });
  const url = new URL("https://toa.test/api/quan-tri/tai-khoan");
  const tam = await (await xuLyQuanTriTaiKhoan(new Request(url, { method: "POST", headers: { "X-Quan-Tri": "q".repeat(20) }, body: JSON.stringify({ op: "dat_lai", ten_dn: "tam.thoi" }) }), env)).json();
  const vao = await B.goi("dang-nhap", { ten_dn: "tam.thoi", mat_khau: tam.mk_tam });
  assert.equal(await docPhien(env, B.cookie()), null, "mật khẩu tạm: sổ ghi, Phòng kết nối chưa nhận");
  await B.goi("doi-mat-khau", { mat_khau: tam.mk_tam, mat_khau_moi: "mat khau dai 67" });
  assert.equal(await docPhien(env, B.cookie()), vao.id);
  assert.ok(dk.id);
});
