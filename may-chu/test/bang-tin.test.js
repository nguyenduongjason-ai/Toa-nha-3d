import test from "node:test";
import assert from "node:assert/strict";
import { kiemTin, nhin, BangTin, xuLyBangTin, xuLyQuanTriBangTin, TIN_MO_TOI_DA, TIN_NGAY_TOI_DA, NGUONG_AN, QUAN_TAM_NGAY_TOI_DA } from "../src/bang-tin.js";
import { kyPhien } from "../src/diem.js";

const tin = (o = {}) => ({ loai: "can", tieu_de: "Cần người chỉnh video", noi_dung: "Cần một người chỉnh sửa giúp video 3 phút, làm trong một buổi tối.", khu_vuc: "TP.HCM", lien_he: "Zalo 0912 345 678", ...o });

test("kiemTin: nhận tin đúng khuôn, từ chối loại lạ, tiêu đề/nội dung/liên hệ quá ngắn", () => {
  assert.ok(kiemTin(tin()).ok);
  assert.equal(kiemTin(tin({ loai: "ban_hang" })).loi, "loai");
  assert.equal(kiemTin(tin({ tieu_de: "ab" })).loi, "tieu_de");
  assert.equal(kiemTin(tin({ noi_dung: "ngắn" })).loi, "noi_dung");
  assert.equal(kiemTin(tin({ lien_he: "" })).loi, "lien_he");
  assert.equal(kiemTin(null).loi, "du_lieu");
});

test("kiemTin: số điện thoại ở nội dung bị từ chối (chỉ ghi ở ô liên hệ), nhưng số tiền lớn thì không bị bắt nhầm", () => {
  assert.equal(kiemTin(tin({ noi_dung: "Gọi tôi theo số 0912345678 nhé, cần gấp." })).loi, "so_dien_thoai");
  assert.equal(kiemTin(tin({ noi_dung: "Liên hệ +84 912 345 678 để trao đổi thêm." })).loi, "so_dien_thoai");
  assert.ok(kiemTin(tin({ noi_dung: "Tặng bộ bàn ghế, giá gốc 1.000.000.000 đồng (đùa), mới 90%." })).ok);
  assert.ok(kiemTin(tin({ noi_dung: "Ngân sách khoảng 150.000.000 đồng cho cả dự án nhé." })).ok);
});

test("kiemTin: quá một đường link, nội dung cấm bị từ chối; làm sạch ký tự điều khiển, cắt độ dài", () => {
  assert.equal(kiemTin(tin({ noi_dung: "Xem http://a.vn và https://b.vn để biết thêm chi tiết nhé" })).loi, "lien_ket");
  assert.ok(kiemTin(tin({ noi_dung: "Xem thêm chi tiết ở https://a.vn nhé, cảm ơn nhiều." })).ok);
  assert.equal(kiemTin(tin({ noi_dung: "Cho vay nóng không cần thế chấp, giải ngân nhanh" })).loi, "noi_dung_cam");
  const k = kiemTin(tin({ tieu_de: "Cần\u0000 người​ chỉnh video", noi_dung: "x".repeat(2000) }));
  assert.equal(k.tin.tieu_de, "Cần người chỉnh video");
  assert.equal(k.tin.noi_dung.length, 800);
});

function kho() {
  const m = new Map();
  return {
    m,
    storage: {
      get: async (k) => structuredClone(m.get(k)),
      put: async (k, v) => { m.set(k, structuredClone(v)); },
      delete: async (k) => { m.delete(k); },
      list: async ({ prefix }) => new Map([...m].filter(([x]) => x.startsWith(prefix)).map(([x, v]) => [x, structuredClone(v)])),
    },
  };
}
const T0 = Date.UTC(2026, 10, 15, 1);
function doi(t = T0) { const k = kho(); const clock = { t }; return { o: new BangTin(k, {}, () => clock.t), k, clock }; }
const goi = async (o, body) => (await o.fetch(new Request("https://x/", { method: "POST", body: JSON.stringify(body) }))).json();

test("BangTin: đăng tin rồi người khác xem thấy, nhưng KHÔNG thấy cách liên hệ và không thấy mã thành viên", async () => {
  const { o } = doi();
  const r = await goi(o, { op: "dang", ma: "TV001", ...tin() });
  assert.ok(r.ok && r.id);
  const x = await goi(o, { op: "xem", ma: "TV002" });
  assert.equal(x.tin.length, 1);
  const t = x.tin[0];
  assert.equal(t.tieu_de, "Cần người chỉnh video");
  assert.equal(t.ten_hien, "Thành viên 001");
  assert.equal(t.lien_he, undefined);
  assert.equal(t.lien_he_chu, undefined);
  assert.ok(!JSON.stringify(x).includes("TV001"));
  const cong = await goi(o, { op: "xem" });            // chưa đăng nhập vẫn xem được
  assert.equal(cong.tin.length, 1);
});

test("BangTin: chưa đăng nhập thì không đăng/đáp được", async () => {
  const { o } = doi();
  assert.equal((await goi(o, { op: "dang", ...tin() })).loi, "can_dang_nhap");
  assert.equal((await goi(o, { op: "dang", ma: "tv hỏng", ...tin() })).loi, "can_dang_nhap");
});

test("BangTin: luồng đầy đủ — quan tâm, chủ thấy danh sách, chọn người thì người đó mới thấy cách liên hệ của chủ", async () => {
  const { o } = doi();
  const { id } = await goi(o, { op: "dang", ma: "TV001", ...tin() });
  assert.ok((await goi(o, { op: "quan_tam", ma: "TV002", id, loi_nhan: "Mình làm được, có kinh nghiệm", ten: "Lan", lien_he: "Zalo Lan" })).ok);
  assert.ok((await goi(o, { op: "quan_tam", ma: "TV003", id, loi_nhan: "Mình cũng làm được nhé" })).ok);
  assert.equal((await goi(o, { op: "quan_tam", ma: "TV002", id, loi_nhan: "Lại quan tâm lần nữa" })).loi, "da_quan_tam");
  assert.equal((await goi(o, { op: "quan_tam", ma: "TV001", id, loi_nhan: "Tự đáp tin của mình" })).loi, "tin_cua_ban");
  const chu = (await goi(o, { op: "xem", ma: "TV001", toi: true })).tin[0];
  assert.equal(chu.lien_he, "Zalo 0912 345 678");
  assert.equal(chu.quan_tam.length, 2);
  assert.ok(!JSON.stringify(chu).includes("TV002"));    // chủ không thấy mã thành viên của người đáp
  // trước khi chọn: không ai thấy liên hệ của chủ
  let a = (await goi(o, { op: "xem", ma: "TV002" })).tin[0];
  assert.equal(a.toi_quan_tam, true); assert.equal(a.lien_he_chu, undefined);
  assert.equal((await goi(o, { op: "chon", ma: "TV002", id, n: 0 })).loi, "khong_phai_chu");   // người đáp không tự chọn mình
  assert.ok((await goi(o, { op: "chon", ma: "TV001", id, n: 0 })).ok);
  a = (await goi(o, { op: "xem", ma: "TV002" })).tin[0];
  assert.equal(a.lien_he_chu, "Zalo 0912 345 678");
  const b = (await goi(o, { op: "xem", ma: "TV003" })).tin[0];   // người không được chọn vẫn không thấy
  assert.equal(b.lien_he_chu, undefined);
  const la = (await goi(o, { op: "xem", ma: "TV009" })).tin[0];   // người ngoài cũng không
  assert.equal(la.lien_he_chu, undefined);
});

test("BangTin: đánh dấu xong thì tin rời bảng công khai nhưng còn trong 'tin của tôi'; người được chọn hết thấy liên hệ", async () => {
  const { o } = doi();
  const { id } = await goi(o, { op: "dang", ma: "TV001", ...tin() });
  await goi(o, { op: "quan_tam", ma: "TV002", id, loi_nhan: "Mình làm được nhé" });
  await goi(o, { op: "chon", ma: "TV001", id, n: 0 });
  assert.equal((await goi(o, { op: "xong", ma: "TV002", id })).loi, "khong_phai_chu");
  assert.ok((await goi(o, { op: "xong", ma: "TV001", id })).ok);
  assert.equal((await goi(o, { op: "xem", ma: "TV003" })).tin.length, 0);
  const cuaToi = (await goi(o, { op: "xem", ma: "TV001", toi: true })).tin;
  assert.equal(cuaToi.length, 1); assert.equal(cuaToi[0].tt, "xong");
  assert.equal((await goi(o, { op: "xem", ma: "TV002" })).tin.length, 0);
  assert.equal((await goi(o, { op: "quan_tam", ma: "TV004", id, loi_nhan: "Còn không bạn ơi?" })).loi, "het_han");
});

test("BangTin: tin tự hết hạn theo loại (tặng 14 ngày, cần 30 ngày)", async () => {
  const { o, clock } = doi();
  await goi(o, { op: "dang", ma: "TV001", ...tin({ loai: "tang", tieu_de: "Tặng bộ bàn ghế", noi_dung: "Tặng bộ bàn ghế gỗ còn tốt, tự đến lấy." }) });
  await goi(o, { op: "dang", ma: "TV001", ...tin() });
  clock.t += 15 * 86400e3;
  const ds = (await goi(o, { op: "xem" })).tin;
  assert.deepEqual(ds.map((t) => t.loai), ["can"]);
  clock.t += 20 * 86400e3;
  assert.equal((await goi(o, { op: "xem" })).tin.length, 0);
});

test("BangTin: hạn mức — tối đa 3 tin mở, 5 tin/ngày; đáp tối đa 20/ngày; tin cũ hơn 90 ngày bị dọn", async () => {
  const { o, k, clock } = doi();
  for (let i = 0; i < TIN_MO_TOI_DA; i++) assert.ok((await goi(o, { op: "dang", ma: "TV001", ...tin({ tieu_de: "Tin số " + i + " cần giúp" }) })).ok);
  assert.equal((await goi(o, { op: "dang", ma: "TV001", ...tin() })).loi, "du_tin_mo");
  // người khác: đăng rồi đóng liên tục để chạm trần 5/ngày
  for (let i = 0; i < TIN_NGAY_TOI_DA; i++) {
    const r = await goi(o, { op: "dang", ma: "TV002", ...tin({ tieu_de: "Tin ngày số " + i }) });
    assert.ok(r.ok);
    await goi(o, { op: "xong", ma: "TV002", id: r.id });
  }
  assert.equal((await goi(o, { op: "dang", ma: "TV002", ...tin() })).loi, "het_luot_ngay");
  // đáp tối đa 20/ngày
  const ids = [];
  for (let i = 0; i < QUAN_TAM_NGAY_TOI_DA + 1; i++) {
    const ma = "TC" + String(i).padStart(3, "0");
    for (let j = 0; j < 1; j++) {
      const r = await goi(o, { op: "dang", ma, ...tin({ tieu_de: "Tin của " + ma }) });
      ids.push(r.id);
    }
  }
  let dapDuoc = 0, bi = 0;
  for (const id of ids) { const r = await goi(o, { op: "quan_tam", ma: "NGUOI9", id, loi_nhan: "Mình quan tâm nhé" }); r.ok ? dapDuoc++ : (bi += r.loi === "het_luot_ngay" ? 1 : 0); }
  assert.equal(dapDuoc, QUAN_TAM_NGAY_TOI_DA); assert.ok(bi >= 1);
  // dọn tin quá cũ: sau 91 ngày một lần đăng mới xóa tin cũ
  const truoc = [...k.m.keys()].filter((x) => x.startsWith("p:")).length;
  clock.t += 91 * 86400e3;
  await goi(o, { op: "dang", ma: "TV777", ...tin() });
  const sau = [...k.m.keys()].filter((x) => x.startsWith("p:")).length;
  assert.ok(sau < truoc);
});

test("BangTin: 3 người khác nhau báo cáo thì tin tự ẩn; cùng một người báo nhiều lần chỉ tính một; chủ không tự báo", async () => {
  const { o } = doi();
  const { id } = await goi(o, { op: "dang", ma: "TV001", ...tin() });
  assert.equal((await goi(o, { op: "bao_cao", ma: "TV001", id, ly_do: "tự báo" })).loi, "tin_cua_ban");
  for (let i = 0; i < 5; i++) await goi(o, { op: "bao_cao", ma: "TV002", id, ly_do: "spam" });
  assert.equal((await goi(o, { op: "xem" })).tin.length, 1);   // mới 1 người báo
  await goi(o, { op: "bao_cao", ma: "TV003", id, ly_do: "lừa đảo" });
  assert.equal((await goi(o, { op: "xem" })).tin.length, 1);
  await goi(o, { op: "bao_cao", ma: "TV004", id, ly_do: "lừa đảo" });
  assert.equal(NGUONG_AN, 3);
  assert.equal((await goi(o, { op: "xem" })).tin.length, 0);   // đã ẩn khỏi bảng công khai
  assert.equal((await goi(o, { op: "xem", ma: "TV001", toi: true })).tin[0].tt, "an");   // chủ vẫn thấy, kèm trạng thái ẩn
  const qt = await goi(o, { op: "quan_tri_xem" });
  assert.equal(qt.tin.length, 1); assert.deepEqual(qt.tin[0].bao_cao, ["spam", "lừa đảo", "lừa đảo"]);
  assert.ok((await goi(o, { op: "quan_tri_dat", id, viec: "hien" })).ok);
  assert.equal((await goi(o, { op: "xem" })).tin.length, 1);   // khôi phục, xóa báo cáo
  assert.ok((await goi(o, { op: "quan_tri_dat", id, viec: "go" })).ok);
  assert.equal((await goi(o, { op: "xem" })).tin.length, 0);
  assert.equal((await goi(o, { op: "xem", ma: "TV001", toi: true })).tin.length, 0);   // gỡ hẳn thì chủ cũng không thấy
});

test("BangTin: tìm theo loại và từ khóa; mới nhất lên đầu", async () => {
  const { o, clock } = doi();
  await goi(o, { op: "dang", ma: "TV001", ...tin({ tieu_de: "Cần thợ sửa máy lạnh", noi_dung: "Máy lạnh phòng khách bị chảy nước, cần thợ.", khu_vuc: "Quận 7" }) });
  clock.t += 1000;
  await goi(o, { op: "dang", ma: "TV002", ...tin({ loai: "tang", tieu_de: "Tặng sách thiếu nhi", noi_dung: "Tặng một thùng sách thiếu nhi còn mới, ai cần nhận." }) });
  assert.deepEqual((await goi(o, { op: "xem" })).tin.map((t) => t.loai), ["tang", "can"]);
  assert.equal((await goi(o, { op: "xem", loai: "can" })).tin.length, 1);
  assert.equal((await goi(o, { op: "xem", q: "quận 7" })).tin.length, 1);
  assert.equal((await goi(o, { op: "xem", q: "không có từ này" })).tin.length, 0);
});

test("nhin: người được chọn nhưng tin đã xong thì không còn thấy liên hệ", () => {
  const p = { id: "1", ma: "A", loai: "can", tieu_de: "t", noi_dung: "n", khu_vuc: "", ten_hien: "x", lien_he: "Zalo", t: 1, han: 9e15, tt: "xong", bc: [], qt: [{ ma: "B", ten: "b", loi: "l", lien_he: "", t: 1, chon: true }] };
  assert.equal(nhin(p, "B", 5).lien_he_chu, undefined);
});

// ---- Cửa HTTP ----
const ENV0 = { DIEM_URL: "https://d", DIEM_KEY: "k", PHIEN_KEY: "x".repeat(32) };
function envVoiBang() {
  const { o } = doi();
  return { ...ENV0, QUAN_TRI_KEY: "k".repeat(20), BANG_TIN: { idFromName: (n) => n, get: () => ({ fetch: (u, init) => o.fetch(new Request(u, init)) }) } };
}
async function yc(env, { method = "POST", body, cookie, origin, query = "" } = {}) {
  const h = { "content-type": "application/json" };
  if (cookie) h.cookie = cookie;
  if (origin) h.origin = origin;
  const url = new URL("https://tn.example/api/bang-tin" + query);
  return xuLyBangTin(new Request(url, { method, headers: h, body: body == null ? undefined : JSON.stringify(body) }), env, url);
}

test("cửa HTTP: chưa cấu hình → 501; GET công khai cho người chưa đăng nhập; POST chưa đăng nhập → 401; sai nguồn → 403", async () => {
  assert.equal((await yc({ ...ENV0 }, { method: "GET" })).status, 501);
  const env = envVoiBang();
  const g = await yc(env, { method: "GET" });
  assert.equal(g.status, 200);
  assert.equal((await g.json()).dang_nhap, false);
  assert.equal((await yc(env, { body: { op: "dang", ...tin() }, origin: "https://tn.example" })).status, 401);
  const ck = "diem=" + (await kyPhien(env, "TV001"));
  assert.equal((await yc(env, { body: { op: "dang", ...tin() }, cookie: ck, origin: "https://ke-xau.example" })).status, 403);
});

test("cửa HTTP: mã thành viên luôn lấy từ cookie, không tin 'ma' trình duyệt gửi; op lạ bị chặn; lỗi nghiệp vụ → 400", async () => {
  const env = envVoiBang();
  const ck1 = "diem=" + (await kyPhien(env, "TV001"));
  const ck2 = "diem=" + (await kyPhien(env, "TV002"));
  const r = await yc(env, { body: { op: "dang", ma: "TV999", ...tin() }, cookie: ck1, origin: "https://tn.example" });
  assert.equal(r.status, 200);
  const { id } = await r.json();
  // TV002 giả mạo ma = TV001 để "chọn" và xem tin của chủ: không được
  const chon = await yc(env, { body: { op: "chon", ma: "TV001", id, n: 0 }, cookie: ck2, origin: "https://tn.example" });
  assert.equal(chon.status, 400);
  const xem = await (await yc(env, { method: "GET", cookie: ck2, query: "?toi=1" })).json();
  assert.equal(xem.tin.length, 0);
  assert.equal((await yc(env, { body: { op: "quan_tri_xem" }, cookie: ck1, origin: "https://tn.example" })).status, 400);   // không gọi được op quản trị qua cửa người dùng
  assert.equal((await yc(env, { body: { op: "dang", tieu_de: "x" }, cookie: ck1, origin: "https://tn.example" })).status, 400);
  assert.equal((await yc(env, { body: { op: "xong", id: "99999999999999999" }, cookie: ck1, origin: "https://tn.example" })).status, 404);
});

test("cửa quản trị: không khóa → 501; sai khóa → 401; đúng khóa xem được tin bị báo cáo và gỡ được", async () => {
  const env = envVoiBang();
  const u = new URL("https://tn.example/api/quan-tri/bang-tin");
  const goiQt = (e, khoa, method = "GET", body) => xuLyQuanTriBangTin(new Request(u, { method, headers: khoa ? { "X-Quan-Tri": khoa } : {}, body: body ? JSON.stringify(body) : undefined }), e, u);
  assert.equal((await goiQt({ ...env, QUAN_TRI_KEY: undefined }, "k".repeat(20))).status, 501);
  assert.equal((await goiQt(env, "sai")).status, 401);
  assert.equal((await goiQt(env, "")).status, 401);
  const ck1 = "diem=" + (await kyPhien(env, "TV001"));
  const { id } = await (await yc(env, { body: { op: "dang", ...tin() }, cookie: ck1, origin: "https://tn.example" })).json();
  for (const ma of ["TV002", "TV003", "TV004"]) await yc(env, { body: { op: "bao_cao", id, ly_do: "spam" }, cookie: "diem=" + (await kyPhien(env, ma)), origin: "https://tn.example" });
  const ds = await (await goiQt(env, "k".repeat(20))).json();
  assert.equal(ds.tin.length, 1); assert.equal(ds.tin[0].tt, "an");
  assert.equal((await goiQt(env, "k".repeat(20), "POST", { id, viec: "go" })).status, 200);
});

test("BangTin: xóa tài khoản thì bỏ tin của người đó và xóa lời nhắn, cách liên hệ người đó để lại ở tin khác", async () => {
  const { o } = doi();
  const cua = (await goi(o, { op: "dang", ma: "TK-AAAAAAAAAA", ...tin() })).id;
  const khac = (await goi(o, { op: "dang", ma: "TV009", ...tin({ tieu_de: "Cần người dạy đàn" }) })).id;
  assert.ok((await goi(o, { op: "quan_tam", ma: "TK-AAAAAAAAAA", id: khac, loi_nhan: "Mình dạy được nhé", ten: "An", lien_he: "Zalo An 0909" })).ok);
  assert.ok((await goi(o, { op: "xoa_nguoi", ma: "TK-AAAAAAAAAA" })).ok);
  const x = await goi(o, { op: "xem", ma: "TV009", toi: true });
  assert.equal(x.tin.length, 1);
  assert.equal(x.tin[0].id, khac);
  assert.ok(!JSON.stringify(x).includes("Zalo An"));
  assert.equal(x.tin[0].quan_tam[0].ten, "Thành viên đã rời");
  assert.equal((await goi(o, { op: "xem" })).tin.some((t) => t.id === cua), false);
});

test("BangTin: sau khi xóa tài khoản, lượt đăng / quan tâm đến muộn bị chặn", async () => {
  const { o } = doi();
  const khac = (await goi(o, { op: "dang", ma: "TV009", ...tin() })).id;
  assert.ok((await goi(o, { op: "xoa_nguoi", ma: "TK-BBBBBBBBBB" })).ok);
  assert.equal((await goi(o, { op: "dang", ma: "TK-BBBBBBBBBB", ...tin() })).loi, "can_dang_nhap");
  assert.equal((await goi(o, { op: "quan_tam", ma: "TK-BBBBBBBBBB", id: khac, loi_nhan: "Mình làm được nhé" })).loi, "can_dang_nhap");
});
