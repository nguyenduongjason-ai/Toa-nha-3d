import test from "node:test";
import assert from "node:assert/strict";
import { CayMoi, tuyenTren, tuyenDuoi, xuLyCayMoi, xuLyQuanTriCayMoi, kiemNguoiMoi, ghiKhiDangKy, danhDauXoa } from "../src/cay-moi.js";
import { kyPhienTk } from "../src/tai-khoan.js";

// Kho giả giống storage của Durable Object (get một/nhiều khóa, put, delete, list theo prefix).
function kho() {
  const m = new Map();
  const storage = {
    get: async (k) => (Array.isArray(k) ? new Map(k.filter((x) => m.has(x)).map((x) => [x, structuredClone(m.get(x))])) : structuredClone(m.get(k))),
    put: async (k, v) => { m.set(k, structuredClone(v)); },
    delete: async (k) => m.delete(k),
    list: async ({ prefix = "", limit = Infinity, startAfter = "", reverse = false } = {}) => {
      let ks = [...m.keys()].filter((k) => k.startsWith(prefix) && (!startAfter || k > startAfter)).sort();
      if (reverse) ks.reverse();
      return new Map(ks.slice(0, limit).map((k) => [k, structuredClone(m.get(k))]));
    },
  };
  return { m, storage };
}
const goi = async (o, body) => (await o.fetch(new Request("https://x/", { method: "POST", body: JSON.stringify(body) }))).json();
const moiDo = (t = 1000) => { const k = kho(); return { k, o: new CayMoi(k, {}, () => t) }; };

test("đăng ký: người gốc, người được mời, gọi lại không đổi, người mời phải có thật", async () => {
  const { o } = moiDo();
  assert.deepEqual(await goi(o, { op: "them", ten_dn: "duong", ten: "Dương" }), { ok: true, nguoi_moi: null });
  assert.equal((await goi(o, { op: "them", ten_dn: "anh", cha: "duong" })).nguoi_moi, "duong");
  const lai = await goi(o, { op: "them", ten_dn: "anh", cha: "khac" });
  assert.equal(lai.da_co, true); assert.equal(lai.nguoi_moi, "duong");   // không ghi đè người mời
  assert.equal((await goi(o, { op: "them", ten_dn: "binh", cha: "khong.co" })).loi, "cha_khong_co");
  assert.equal((await goi(o, { op: "them", ten_dn: "binh", cha: "binh" })).loi, "cha_khong_co");
  assert.equal((await goi(o, { op: "co", ten_dn: "anh" })).co, true);
  assert.equal((await goi(o, { op: "co", ten_dn: "binh" })).co, false);
});

test("không giới hạn số tầng: chuỗi 300 tầng, tuyến trên và số người từng tầng đúng", async () => {
  const { k, o } = moiDo();
  await goi(o, { op: "them", ten_dn: "t000" });
  for (let i = 1; i <= 300; i++) await goi(o, { op: "them", ten_dn: "t" + String(i).padStart(3, "0"), cha: "t" + String(i - 1).padStart(3, "0") });
  const tren = await tuyenTren(k.storage, "t300");
  assert.equal(tren.length, 300); assert.equal(tren[0], "t299"); assert.equal(tren.at(-1), "t000");
  const duoi = await tuyenDuoi(k.storage, "t000");
  assert.equal(duoi.tong, 300); assert.equal(duoi.tang.length, 300); assert.equal(duoi.con_nua, false);
});

test("xem phần của mình: người mời, người mời trực tiếp, số người theo tầng", async () => {
  const { o } = moiDo();
  await goi(o, { op: "them", ten_dn: "duong", ten: "Dương" });
  await goi(o, { op: "them", ten_dn: "anh", ten: "An", cha: "duong" });
  await goi(o, { op: "them", ten_dn: "binh", cha: "duong" });
  await goi(o, { op: "them", ten_dn: "chi", cha: "anh" });
  await goi(o, { op: "them", ten_dn: "dung", cha: "chi" });
  const r = await goi(o, { op: "xem", ten_dn: "duong" });
  assert.equal(r.nguoi_moi, null);
  assert.deepEqual(r.moi_truc_tiep.map((x) => x.ten_dn).sort(), ["anh", "binh"]);
  assert.deepEqual(r.tang, [{ cap: 1, so: 2 }, { cap: 2, so: 1 }, { cap: 3, so: 1 }]);
  assert.equal(r.tong, 4);
  const a = await goi(o, { op: "xem", ten_dn: "anh" });
  assert.deepEqual(a.nguoi_moi, { ten_dn: "duong", ten: "Dương" });
  assert.equal(a.duoc_khai, false);
  const chua = await goi(o, { op: "xem", ten_dn: "nguoi.moi" });   // tài khoản cũ chưa có trong sổ
  assert.equal(chua.co, false); assert.equal(chua.duoc_khai, true);
});

test("tự khai người mời: chỉ một lần, chặn vòng (không chọn được người do mình mời)", async () => {
  const { k, o } = moiDo();
  await goi(o, { op: "them", ten_dn: "duong" });
  await goi(o, { op: "them", ten_dn: "anh" });             // đăng ký không có người mời
  await goi(o, { op: "them", ten_dn: "chi", cha: "anh" });
  assert.equal((await goi(o, { op: "nhan", ten_dn: "anh", cha: "chi" })).loi, "vong");   // chi do an mời
  assert.equal((await goi(o, { op: "nhan", ten_dn: "anh", cha: "anh" })).loi, "vong");
  assert.equal((await goi(o, { op: "nhan", ten_dn: "anh", cha: "khong.co" })).loi, "cha_khong_co");
  assert.equal((await goi(o, { op: "nhan", ten_dn: "anh", cha: "duong" })).ok, true);
  assert.equal((await goi(o, { op: "nhan", ten_dn: "anh", cha: "chi" })).loi, "da_co");
  assert.deepEqual(await tuyenTren(k.storage, "chi"), ["anh", "duong"]);
  // tài khoản cũ chưa có trong sổ cũng tự khai được
  assert.equal((await goi(o, { op: "nhan", ten_dn: "tai.khoan.cu", cha: "chi" })).ok, true);
  assert.deepEqual(await tuyenTren(k.storage, "tai.khoan.cu"), ["chi", "anh", "duong"]);
  const nk = await goi(o, { op: "qt_nhat_ky" });
  assert.equal(nk.ds.length, 2); assert.equal(nk.ds[0].ten_dn, "tai.khoan.cu");
});

test("xóa tài khoản: giữ chỗ trong cây, bỏ tên, chuỗi không đứt; người đã xóa không mời thêm được", async () => {
  const { k, o } = moiDo();
  await goi(o, { op: "them", ten_dn: "duong" });
  await goi(o, { op: "them", ten_dn: "anh", ten: "An", cha: "duong" });
  await goi(o, { op: "them", ten_dn: "chi", cha: "anh" });
  await goi(o, { op: "xoa", ten_dn: "anh" });
  assert.deepEqual(await tuyenTren(k.storage, "chi"), ["anh", "duong"]);
  assert.equal((await goi(o, { op: "xem", ten_dn: "chi" })).nguoi_moi.ten, "");
  assert.equal((await goi(o, { op: "them", ten_dn: "moi", cha: "anh" })).loi, "cha_khong_co");
  const d = await goi(o, { op: "xem", ten_dn: "duong" });
  assert.equal(d.moi_truc_tiep[0].xoa, true); assert.equal(d.tong, 2);
});

test("quản trị: xem tuyến trên/dưới, sửa người mời (cả nhánh đi theo), chặn vòng, ghi nhật ký, xuất sổ", async () => {
  const { k, o } = moiDo();
  for (const [t, c] of [["duong"], ["hoa"], ["anh", "duong"], ["chi", "anh"], ["dung", "chi"]]) await goi(o, { op: "them", ten_dn: t, cha: c });
  let r = await goi(o, { op: "qt_xem", ten_dn: "chi", sau: 5 });
  assert.equal(r.cap, 2); assert.deepEqual(r.tuyen_tren.map((x) => x.ten_dn), ["anh", "duong"]);
  assert.deepEqual(r.chi_tiet.map((x) => [x.ten_dn, x.cap]), [["dung", 1]]);
  assert.equal((await goi(o, { op: "qt_sua", ten_dn: "anh", cha: "dung" })).loi, "vong");
  assert.equal((await goi(o, { op: "qt_sua", ten_dn: "anh", cha: "hoa", ly_do: "nhập nhầm" })).ok, true);
  assert.deepEqual(await tuyenTren(k.storage, "dung"), ["chi", "anh", "hoa"]);    // cả nhánh dưới an đi theo
  assert.equal((await goi(o, { op: "xem", ten_dn: "duong" })).tong, 0);
  assert.equal((await goi(o, { op: "qt_sua", ten_dn: "anh", cha: null })).ok, true);  // thành người gốc
  assert.deepEqual(await tuyenTren(k.storage, "anh"), []);
  const nk = await goi(o, { op: "qt_nhat_ky" });
  assert.equal(nk.ds[1].ly_do, "nhập nhầm"); assert.equal(nk.ds[1].tu, "duong"); assert.equal(nk.ds[1].sang, "hoa");
  const x = await goi(o, { op: "qt_xuat" });
  assert.equal(x.tong, 5); assert.equal(x.dong.length, 5); assert.equal(x.tiep, null);
  assert.equal(x.dong.find((d) => d.ten_dn === "chi").nguoi_moi, "anh");
});

test("đếm tuyến dưới có trần: quá giới hạn thì báo còn nữa thay vì chạy mãi", async () => {
  const { k, o } = moiDo();
  await goi(o, { op: "them", ten_dn: "goc" });
  for (let i = 0; i < 30; i++) await goi(o, { op: "them", ten_dn: "n" + i, cha: "goc" });
  const d = await tuyenDuoi(k.storage, "goc", { toiDa: 10 });
  assert.equal(d.tong, 10); assert.equal(d.con_nua, true);
});

test("không có chữ xu/điểm nào trong mô-đun: cây chỉ ghi nhận, không trả thưởng", async () => {
  const { readFile } = await import("node:fs/promises");
  const src = await readFile(new URL("../src/cay-moi.js", import.meta.url), "utf8");
  const ma = src.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
  // "xu" đứng riêng (không tính "xuất"); chuỗi tiếng Việt có dấu nên không dùng \b được.
  assert.ok(!/HE_DIEM|diem\.js|(^|[^a-z])xu([^a-zÀ-ỹ]|$)|mint|thuong/i.test(ma));
});

// ---------- qua worker (môi trường giả với DO thật trong bộ nhớ) ----------
function moiTruong() {
  const k = kho();
  const o = new CayMoi(k, {});
  // Tài khoản giả: chỉ phiên của mã TK-ABCDEFGHJK, phiên-bản 1 là còn hiệu lực (xuLyCayMoi hỏi lại tài khoản).
  const TAI_KHOAN = { idFromName: (n) => n, get: () => ({ fetch: async (u, init) => {
    const d = JSON.parse(init.body);
    return new Response(JSON.stringify(d.id === "TK-ABCDEFGHJK" && d.ver === 1 ? { ok: true, ten: "x" } : { ok: false, loi: "phien" }));
  } }) };
  const env = { TK_KEY: "k".repeat(32), QUAN_TRI_KEY: "q".repeat(20), TAI_KHOAN, CAY_MOI: { idFromName: () => "cay", get: () => ({ fetch: (u, init) => o.fetch(new Request(u, init)) }) } };
  return { env, o };
}
const cookie = async (env, ten_dn) => "tk=" + (await kyPhienTk(env, { id: "TK-ABCDEFGHJK", ten_dn, ver: 1 }));

test("worker: đăng ký kèm người mời, xem /toi, tự khai, chặn trang lạ, quản trị cần khóa", async () => {
  const { env } = moiTruong();
  assert.equal(await kiemNguoiMoi(env, "duong", "anh"), "Không tìm thấy người mời có tên đăng nhập này.");
  await ghiKhiDangKy(env, "duong", "Dương", null);
  assert.equal(await kiemNguoiMoi(env, "Dương", "anh"), "");      // gõ có dấu vẫn ra đúng tên đăng nhập
  assert.equal(await kiemNguoiMoi(env, "anh", "anh"), "Tên người mời không đúng.");
  await ghiKhiDangKy(env, "anh", "An", "duong");
  await ghiKhiDangKy(env, "binh", "Bình", null);

  const u = (p) => new URL("https://toa.nha" + p);
  let res = await xuLyCayMoi(new Request(u("/api/cay-moi/toi")), env, u("/api/cay-moi/toi"));
  assert.equal(res.status, 401);
  res = await xuLyCayMoi(new Request(u("/api/cay-moi/toi"), { headers: { Cookie: await cookie(env, "duong") } }), env, u("/api/cay-moi/toi"));
  const toi = await res.json();
  assert.equal(toi.ten_dn, "duong"); assert.equal(toi.tong, 1);
  // Cookie của tài khoản cũ (mã khác, ví dụ tài khoản đã xóa) không đọc được sổ.
  const cu = "tk=" + (await kyPhienTk(env, { id: "TK-ZZZZZZZZZZ", ten_dn: "duong", ver: 1 }));
  res = await xuLyCayMoi(new Request(u("/api/cay-moi/toi"), { headers: { Cookie: cu } }), env, u("/api/cay-moi/toi"));
  assert.equal(res.status, 401);

  const nhan = (origin) => new Request(u("/api/cay-moi/nhan"), { method: "POST", headers: { Cookie: "", Origin: origin }, body: JSON.stringify({ nguoi_moi: "anh" }) });
  const rq = nhan("https://la.com"); rq.headers.set("Cookie", await cookie(env, "binh"));
  assert.equal((await xuLyCayMoi(rq, env, u("/api/cay-moi/nhan"))).status, 403);
  const rq2 = nhan("https://toa.nha"); rq2.headers.set("Cookie", await cookie(env, "binh"));
  assert.equal((await (await xuLyCayMoi(rq2, env, u("/api/cay-moi/nhan"))).json()).nguoi_moi, "anh");

  const qt = (p, khoa, init = {}) => xuLyQuanTriCayMoi(new Request(u(p), { ...init, headers: { "X-Quan-Tri": khoa, ...(init.headers || {}) } }), env, u(p));
  assert.equal((await qt("/api/quan-tri/nguoi-moi?ten_dn=binh", "sai")).status, 401);
  const xem = await (await qt("/api/quan-tri/nguoi-moi?ten_dn=binh", env.QUAN_TRI_KEY)).json();
  assert.deepEqual(xem.tuyen_tren.map((x) => x.ten_dn), ["anh", "duong"]);
  const sua = await qt("/api/quan-tri/nguoi-moi", env.QUAN_TRI_KEY, { method: "POST", body: JSON.stringify({ ten_dn: "binh", nguoi_moi: "duong", ly_do: "thử" }) });
  assert.equal((await sua.json()).nguoi_moi, "duong");
  await danhDauXoa(env, "binh");
  const xuat = await (await qt("/api/quan-tri/nguoi-moi?xuat=1", env.QUAN_TRI_KEY)).json();
  assert.equal(xuat.dong.find((d) => d.ten_dn === "binh").xoa, true);
});

test("worker: chưa gắn sổ thì /api/cay-moi trả 501 và đăng ký không bị chặn", async () => {
  const env = { TK_KEY: "k".repeat(32) };
  const url = new URL("https://toa.nha/api/cay-moi/toi");
  assert.equal((await xuLyCayMoi(new Request(url), env, url)).status, 501);
  assert.equal(await kiemNguoiMoi(env, "ai.do", "anh"), "");
  assert.deepEqual(await ghiKhiDangKy(env, "anh", "An", "ai.do"), { ok: true });
});
