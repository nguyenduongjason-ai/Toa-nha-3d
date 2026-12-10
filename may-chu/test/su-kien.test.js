import test from "node:test";
import assert from "node:assert/strict";
import { kiemSuKien, apDung, tomTatMoi, nhinTomTat, ngayVN, SoGhi, xuLySuKien, DanhBa, xuLyVang, chonNguoiVang, NHIP_TOI_DA_GIAY, GIAY_NGAY_TOI_DA, SU_KIEN_NGAY_TOI_DA } from "../src/su-kien.js";
import { kyPhien } from "../src/diem.js";

const ev = (o = {}) => ({ loai: "vao_lop", lop: "nga", idem: "abcdef" + Math.random().toString(36).slice(2, 10), ...o });

test("kiemSuKien: nhận đúng khuôn, từ chối loại/lớp lạ, bài sai ký tự, hoàn thành mà thiếu bài, điểm ngoài 0-100", () => {
  assert.ok(kiemSuKien(ev()));
  assert.equal(kiemSuKien(ev({ loai: "xoa_het" })), null);
  assert.equal(kiemSuKien(ev({ lop: "tieng-lao" })), null);
  assert.equal(kiemSuKien(ev({ idem: "ngan" })), null);
  assert.equal(kiemSuKien(ev({ bai: "<script>" })), null);
  assert.equal(kiemSuKien(ev({ loai: "hoan_thanh_bai" })), null);
  assert.ok(kiemSuKien(ev({ loai: "hoan_thanh_bai", bai: "bai-3", diem: 80 })));
  assert.equal(kiemSuKien(ev({ diem: 101 })), null);
  assert.equal(kiemSuKien(null), null);
  assert.equal(kiemSuKien(ev({ loai: "nhip", giay: 9999 })).giay, NHIP_TOI_DA_GIAY);   // bị cắt, không bị từ chối
});

test("ngayVN tính theo giờ Việt Nam: 18:00 UTC đã sang ngày hôm sau", () => {
  assert.equal(ngayVN(Date.UTC(2026, 10, 15, 16, 59)), "2026-11-15");
  assert.equal(ngayVN(Date.UTC(2026, 10, 15, 17, 0)), "2026-11-16");
});

test("apDung: vào lớp, hoàn thành bài (giữ điểm cao nhất, giữ lần đầu), tương tác", () => {
  const ts = tomTatMoi(); const t0 = Date.UTC(2026, 10, 15, 1);
  apDung(ts, kiemSuKien(ev({ bai: "b1" })), t0);
  apDung(ts, kiemSuKien(ev({ loai: "hoan_thanh_bai", bai: "b1", diem: 60 })), t0 + 1000);
  apDung(ts, kiemSuKien(ev({ loai: "hoan_thanh_bai", bai: "b1", diem: 90 })), t0 + 2000);
  apDung(ts, kiemSuKien(ev({ loai: "hoan_thanh_bai", bai: "b1", diem: 70 })), t0 + 3000);
  apDung(ts, kiemSuKien(ev({ loai: "tuong_tac" })), t0 + 4000);
  const L = ts.lop.nga;
  assert.equal(L.buoi, 1); assert.equal(L.tuong_tac, 1);
  assert.deepEqual(L.bai.b1, { t: t0 + 1000, diem: 90 });
});

test("apDung: nhịp đầu cộng đủ, nhịp dồn dập chỉ cộng theo thời gian thật, trần 16 giờ/ngày", () => {
  const ts = tomTatMoi(); let t = Date.UTC(2026, 10, 15, 1);
  const nhip = (g, now) => apDung(ts, kiemSuKien(ev({ loai: "nhip", giay: g })), now);
  assert.equal(nhip(60, t).tinh, 60);
  assert.equal(nhip(60, t + 1000).tinh, 3);          // chỉ 1 giây đã trôi (+2 dung sai) dù khai 60
  assert.equal(nhip(60, t + 1000 + 60000).tinh, 60); // đủ 60 giây thì cộng đủ
  // đến sát trần ngày
  ts.hom_nay.giay = GIAY_NGAY_TOI_DA - 10;
  assert.equal(nhip(60, t + 200000).tinh, 10);
  assert.equal(nhip(60, t + 400000).tinh, 0);
});

test("nhinTomTat: số ngày vắng, bài gần nhất, lớp nên học tiếp là lớp học gần nhất", () => {
  const ts = tomTatMoi(); const t0 = Date.UTC(2026, 10, 1, 1);
  apDung(ts, kiemSuKien(ev({ lop: "anh", bai: "u1" })), t0);
  apDung(ts, kiemSuKien(ev({ lop: "nga", bai: "b4" })), t0 + 5 * 86400e3);
  const n = nhinTomTat(ts, t0 + 9 * 86400e3);
  assert.equal(n.lop.anh.vang_ngay, 9);
  assert.equal(n.lop.nga.vang_ngay, 4);
  assert.deepEqual(n.hoc_tiep, { lop: "nga", bai: "b4" });
});

function kho() {
  const m = new Map();
  return { m, storage: { get: async (k) => structuredClone(m.get(k)), put: async (k, v) => { m.set(k, structuredClone(v)); } } };
}
const goi = async (o, body) => (await o.fetch(new Request("https://x/", { method: "POST", body: JSON.stringify(body) }))).json();

test("lớp SoGhi: ghi, chống trùng theo idem, nhịp không vào nhật ký, xem được tóm tắt", async () => {
  const k = kho(); const t = Date.UTC(2026, 10, 15, 1);
  const o = new SoGhi(k, {}, () => t);
  const a = ev({ bai: "b1" });
  let r = await goi(o, { op: "ghi", ds: [a, ev({ loai: "nhip", giay: 30 }), { loai: "bậy" }] });
  assert.deepEqual([r.nhan, r.trung, r.tu_choi], [2, 0, 1]);
  r = await goi(o, { op: "ghi", ds: [a] });            // gửi lại cùng idem (mạng chập chờn)
  assert.deepEqual([r.nhan, r.trung], [0, 1]);
  const khoaNhatKy = [...k.m.keys()].filter((x) => x.startsWith("e:"));
  assert.equal(khoaNhatKy.length, 1);                  // chỉ vao_lop, không có nhịp
  const x = await goi(o, { op: "xem" });
  assert.equal(x.tom_tat.lop.nga.buoi, 1);
  assert.equal(x.tom_tat.lop.nga.giay, 30);
  assert.equal(x.tom_tat.hoc_tiep.bai, "b1");
});

test("lớp SoGhi: chạm trần số sự kiện mỗi ngày thì từ chối thêm, sang ngày mới đếm lại; gói quá 20 chỉ nhận 20", async () => {
  const k = kho(); let t = Date.UTC(2026, 10, 15, 1);
  const o = new SoGhi(k, {}, () => t);
  let tong = 0;
  for (let i = 0; i < Math.ceil(SU_KIEN_NGAY_TOI_DA / 20) + 1; i++) {
    const r = await goi(o, { op: "ghi", ds: Array.from({ length: 25 }, () => ev({ loai: "tuong_tac" })) });
    tong += r.nhan;
  }
  assert.equal(tong, SU_KIEN_NGAY_TOI_DA);
  t += 86400e3;
  assert.equal((await goi(o, { op: "ghi", ds: [ev()] })).nhan, 1);
});

// ---- Cửa HTTP ----
const ENV0 = { DIEM_URL: "https://d", DIEM_KEY: "k", PHIEN_KEY: "x".repeat(32) };
function envVoiSo() {
  const k = kho(); const o = new SoGhi(k, {}, () => Date.UTC(2026, 10, 15, 1));
  return { ...ENV0, SU_KIEN: { idFromName: (n) => n, get: () => ({ fetch: (u, init) => o.fetch(new Request(u, init)) }) } };
}
async function yc(env, { method = "POST", body, cookie, origin } = {}) {
  const h = { "content-type": "application/json" };
  if (cookie) h.cookie = cookie;
  if (origin) h.origin = origin;
  const url = new URL("https://tn.example/api/su-kien");
  return xuLySuKien(new Request(url, { method, headers: h, body: body == null ? undefined : JSON.stringify(body) }), env, url);
}

test("cửa HTTP: chưa cấu hình → 501; chưa đăng nhập → 200 dang_nhap:false; sai nguồn → 403", async () => {
  assert.equal((await yc({ ...ENV0 }, { body: { ds: [] } })).status, 501);
  const env = envVoiSo();
  const r = await yc(env, { body: { ds: [ev()] } });
  assert.equal(r.status, 200);
  assert.equal((await r.json()).dang_nhap, false);
  const ck = "diem=" + (await kyPhien(env, "TV001"));
  assert.equal((await yc(env, { body: { ds: [ev()] }, cookie: ck, origin: "https://ke-xau.example" })).status, 403);
});

test("cửa HTTP: đã đăng nhập thì ghi vào đúng sổ của người đó và GET xem lại được; dữ liệu sai khuôn → 400", async () => {
  const env = envVoiSo();
  const ck = "diem=" + (await kyPhien(env, "TV001"));
  const r = await yc(env, { body: { ds: [ev({ lop: "duc", bai: "l1" })] }, cookie: ck, origin: "https://tn.example" });
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.nhan, 1); assert.equal(j.dang_nhap, true);
  const g = await (await yc(env, { method: "GET", cookie: ck })).json();
  assert.equal(g.tom_tat.lop.duc.buoi, 1);
  assert.equal((await yc(env, { body: { khong: "co ds" }, cookie: ck })).status, 400);
});

// ---- Danh bạ + người vắng ----
function khoList() {
  const k = kho();
  k.storage.list = async ({ prefix }) => new Map([...k.m].filter(([x]) => x.startsWith(prefix)).map(([x, v]) => [x, structuredClone(v)]));
  return k;
}
const NGAY = 86400e3;

test("chonNguoiVang: chỉ lấy người vắng quá N ngày, xếp vắng lâu nhất lên đầu", () => {
  const now = Date.UTC(2026, 10, 15, 3);
  const ds = [{ code: "A", gan: now - 2 * NGAY }, { code: "B", gan: now - 9 * NGAY }, { code: "C", gan: now - 6 * NGAY, lop_cuoi: "nga", bai_cuoi: "bai-3" }, { code: "D", gan: now - 5 * NGAY + 1000 }];
  const v = chonNguoiVang(ds, now, 5);
  assert.deepEqual(v.map((x) => x.code), ["B", "C"]);
  assert.equal(v[0].vang_ngay, 9);
  assert.equal(v[1].lop_cuoi, "nga");
});

test("lớp DanhBa: ghi dấu từng người, hỏi vắng quá 5 ngày; mã/lớp sai bị từ chối", async () => {
  const k = khoList(); let t = Date.UTC(2026, 10, 1, 3);
  const o = new DanhBa(k, {}, () => t);
  assert.equal((await goi(o, { op: "dau", code: "TV001", lop: "nga", bai: "bai-2" })).ok, true);
  assert.equal((await goi(o, { op: "dau", code: "tv<x>", lop: "nga" })).ok, false);
  assert.equal((await goi(o, { op: "dau", code: "TV002", lop: "la" })).ok, false);
  t += 3 * NGAY; await goi(o, { op: "dau", code: "TV002", lop: "anh" });
  t += 4 * NGAY;   // TV001 vắng 7 ngày, TV002 vắng 4 ngày
  const r = await goi(o, { op: "vang", ngay: 5 });
  assert.equal(r.tong, 2);
  assert.deepEqual(r.vang.map((x) => x.code), ["TV001"]);
  assert.equal(r.vang[0].bai_cuoi, "bai-2");
});

test("cửa quản trị: chưa đặt khóa → 501 (đóng hẳn); sai khóa → 401; đúng khóa → danh sách", async () => {
  const k = khoList(); const o = new DanhBa(k, {}, () => Date.UTC(2026, 10, 15));
  const db = { idFromName: (n) => n, get: () => ({ fetch: (u, init) => o.fetch(new Request(u, init)) }) };
  const KHOA = "khoa-quan-tri-dai-du-16";
  const hoi = (env, khoa) => { const url = new URL("https://tn.example/api/quan-tri/vang?ngay=5"); return xuLyVang(new Request(url, { headers: khoa ? { "x-quan-tri": khoa } : {} }), env, url); };
  assert.equal((await hoi({ DANH_BA: db }, KHOA)).status, 501);
  assert.equal((await hoi({ DANH_BA: db, QUAN_TRI_KEY: "ngan" }, "ngan")).status, 501);   // khóa ngắn bị coi như chưa đặt
  assert.equal((await hoi({ DANH_BA: db, QUAN_TRI_KEY: KHOA }, "sai-khoa-sai-khoa-sai")).status, 401);
  assert.equal((await hoi({ DANH_BA: db, QUAN_TRI_KEY: KHOA }, null)).status, 401);
  const r = await hoi({ DANH_BA: db, QUAN_TRI_KEY: KHOA }, KHOA);
  assert.equal(r.status, 200);
  assert.equal((await r.json()).ok, true);
});

test("ghi sự kiện vào lớp → danh bạ được đánh dấu; chỉ gửi nhịp thì không đụng danh bạ", async () => {
  const ks = kho(), kd = khoList(); const now = () => Date.UTC(2026, 10, 15, 1);
  const so = new SoGhi(ks, {}, now), db = new DanhBa(kd, {}, now);
  const env = { ...ENV0,
    SU_KIEN: { idFromName: (n) => n, get: () => ({ fetch: (u, i) => so.fetch(new Request(u, i)) }) },
    DANH_BA: { idFromName: (n) => n, get: () => ({ fetch: (u, i) => db.fetch(new Request(u, i)) }) } };
  const ck = "diem=" + (await kyPhien(env, "TV009"));
  await yc(env, { body: { ds: [ev({ loai: "nhip", giay: 20 })] }, cookie: ck });
  assert.equal(kd.m.size, 0);
  await yc(env, { body: { ds: [ev({ lop: "duc", bai: "l2" })] }, cookie: ck });
  const m = kd.m.get("m:TV009");
  assert.equal(m.lop_cuoi, "duc"); assert.equal(m.bai_cuoi, "l2");
});

test("xóa tài khoản: sổ ghi và danh bạ xóa dữ liệu, lượt ghi đến muộn bị chặn", async () => {
  const k = kho(); k.storage.deleteAll = async () => k.m.clear(); k.storage.delete = async (x) => k.m.delete(x);
  const t = Date.UTC(2026, 10, 15, 1);
  const o = new SoGhi(k, {}, () => t);
  assert.equal((await goi(o, { op: "ghi", ds: [ev({ bai: "b1" })] })).nhan, 1);
  assert.ok((await goi(o, { op: "xoa" })).ok);
  assert.equal([...k.m.keys()].filter((x) => x !== "da_xoa").length, 0);
  assert.equal((await goi(o, { op: "ghi", ds: [ev({ bai: "b2" })] })).loi, "xoa");
  const k2 = kho(); k2.storage.delete = async (x) => k2.m.delete(x);
  const db = new DanhBa(k2, {}, () => t);
  assert.ok((await goi(db, { op: "dau", code: "TK-CCCCCCCCCC", lop: "nga" })).ok);
  assert.ok((await goi(db, { op: "xoa", code: "TK-CCCCCCCCCC" })).ok);
  assert.equal(k2.m.has("m:TK-CCCCCCCCCC"), false);
  assert.equal((await goi(db, { op: "dau", code: "TK-CCCCCCCCCC", lop: "nga" })).loi, "xoa");
});
