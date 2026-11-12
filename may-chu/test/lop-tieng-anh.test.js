import test from "node:test";
import assert from "node:assert/strict";
import { LopTiengAnh, gopTienDo, lamSachBe, tenGdHopLe } from "../src/lop-tieng-anh.js";

function khoGia() {
  const m = new Map();
  return { storage: { get: async (k) => structuredClone(m.get(k)), put: async (k, v) => { m.set(k, structuredClone(v)); }, delete: async (k) => m.delete(k) } };
}
async function goi(lop, d) {
  const r = await lop.fetch(new Request("https://be/", { method: "POST", body: JSON.stringify(d) }));
  return { s: r.status, j: await r.json() };
}
const HAI_BE = [{ ten: "Bé Na", tuoi: 6, hinh: "🐰" }, { ten: "Bé Bin", tuoi: 3, hinh: "🐶" }];

test("tên đăng nhập gia đình", () => {
  assert.ok(tenGdHopLe("nha_duong"));
  assert.ok(!tenGdHopLe("ab"));
  assert.ok(!tenGdHopLe("Nha Duong"));
});

test("làm sạch hồ sơ bé: bỏ ký tự lạ, tuổi ngoài khoảng bị loại, phút mặc định theo tuổi", () => {
  const b = lamSachBe({ ten: "<b>Na</b>", tuoi: 3, hinh: "x" });
  assert.equal(b.ten, "bNa/b");
  assert.equal(b.hinh, "🐱");
  assert.equal(b.phutNgay, 15);
  assert.equal(lamSachBe({ ten: "A", tuoi: 40 }), null);
  const c = lamSachBe({ ten: "Na", tuoi: 6, goi: "Na<script>", sn: "15/8", thich: { cv: "cat", mau: "<x>", mon: "ice-cream", la: "y" } });
  assert.equal(c.goi, "Nascript");
  assert.equal(c.sn, "15/8");
  assert.deepEqual(c.thich, { cv: "cat", mon: "ice-cream" });
  assert.equal(lamSachBe({ ten: "Na", tuoi: 6, sn: "32/1" }).sn, "");
  assert.equal(lamSachBe({ ten: "Thư", tuoi: 6, goi: "Thư" }).goi, "Thư");
  assert.equal(lamSachBe({ ten: "  ", tuoi: 5 }), null);
});

test("gộp tiến độ lấy số lớn hơn, bỏ khóa lạ, giới hạn giá trị", () => {
  const cu = { sao: 10, tu: { cat: 2 }, bai: { "mau-sac": 3 }, phut: { "2026-11-01": 5 }, dan: ["a"] };
  const r = gopTienDo(cu, { sao: 4, tu: { cat: 1, dog: 9, "<x>": 2 }, bai: { "mau-sac": 1 }, phut: { "2026-11-01": 9, xx: 3 }, dan: ["b", 5] });
  assert.equal(r.sao, 10);
  assert.deepEqual(r.tu, { cat: 2, dog: 5 });
  assert.deepEqual(r.bai, { "mau-sac": 3 });
  assert.deepEqual(r.phut, { "2026-11-01": 9 });
  assert.deepEqual(r.dan, ["a", "b"]);
  assert.deepEqual(r.gan, {});
});

test("nhớ lần học gần nhất của từng bài (để mở bài tiếp theo), lấy lần mới hơn", () => {
  const a = gopTienDo({ gan: { "gs1-u1": 100, "gs1-u2": 300 } }, { gan: { "gs1-u2": 200, "gs1-u3": 400, "<x>": 5, "gs1-u4": "abc" } });
  assert.deepEqual(a.gan, { "gs1-u1": 100, "gs1-u2": 300, "gs1-u3": 400 });
});

test("tạo gia đình, đăng nhập, lưu tiến độ của từng bé, sai mật khẩu bị khóa tạm", async () => {
  let t = 1_000_000;
  const lop = new LopTiengAnh(khoGia(), {}, () => t);
  assert.equal((await goi(lop, { viec: "vao", mk: "x" })).s, 404);
  assert.equal((await goi(lop, { viec: "tao", mk: "123", con: HAI_BE })).j.loi, "mat_khau");
  const tao = await goi(lop, { viec: "tao", mk: "matkhau1", con: HAI_BE });
  assert.equal(tao.s, 200);
  assert.equal(tao.j.con.length, 2);
  assert.equal((await goi(lop, { viec: "tao", mk: "matkhau1", con: HAI_BE })).s, 409);
  const phien = tao.j.phien;
  assert.equal((await goi(lop, { viec: "xem", phien: "0".repeat(48) })).s, 401);
  const xem = await goi(lop, { viec: "xem", phien });
  const [na, bin] = xem.j.con;
  assert.equal(na.ten, "Bé Na");
  assert.equal(bin.phutNgay, 15);
  const luu = await goi(lop, { viec: "luu", phien, id: bin.id, tienDo: { sao: 3, tu: { cat: 1 } } });
  assert.equal(luu.j.tienDo.sao, 3);
  const sau = (await goi(lop, { viec: "xem", phien })).j.con;
  assert.equal(sau[0].tienDo.sao, 0, "bé kia không bị ảnh hưởng");
  assert.equal(sau[1].tienDo.tu.cat, 1);
  // sửa danh sách giữ tiến độ
  const sua = await goi(lop, { viec: "sua", phien, con: [{ ...na, ten: "Na" }, bin] });
  assert.equal(sua.j.con[0].ten, "Na");
  assert.equal(sua.j.con[1].tienDo.sao, 3);
  // sai mật khẩu 8 lần thì khóa 15 phút, kể cả nhập đúng
  for (let i = 0; i < 8; i++) assert.equal((await goi(lop, { viec: "vao", mk: "sai" + i })).s, 401);
  assert.equal((await goi(lop, { viec: "vao", mk: "matkhau1" })).s, 429);
  t += 16 * 60 * 1000;
  const vao = await goi(lop, { viec: "vao", mk: "matkhau1" });
  assert.equal(vao.s, 200);
  // đăng xuất làm phiên mất hiệu lực
  await goi(lop, { viec: "ra", phien: vao.j.phien });
  assert.equal((await goi(lop, { viec: "xem", phien: vao.j.phien })).s, 401);
  assert.equal((await goi(lop, { viec: "xem", phien })).s, 200);
});

test("giọng có tên bé: chưa có khóa thì 501; có khóa thì thu một lần, lần sau lấy lại; tên lấy từ hồ sơ bé", async () => {
  const goiAzure = [];
  const env = {};
  const lop = new LopTiengAnh(khoGia(), env, () => 5_000_000);
  lop.fetchFn = async (u, o) => { goiAzure.push(o.body); return new Response(new Uint8Array(900)); };
  const tao = await goi(lop, { viec: "tao", mk: "matkhau1", con: [{ ten: "Bé Na", tuoi: 6, goi: "Nana" }] });
  const { phien } = tao.j, id = tao.j.con[0].id;
  const mauEn = { l: "en", t: "Great job, {ten}!" }, mauVi = { l: "vi", t: "{ten} ơi, con chọn bài nhé." };
  assert.equal((await goi(lop, { viec: "giong", phien, id, mau: mauEn })).s, 501);
  env.AZURE_SPEECH_KEY = "k";
  const r1 = await lop.fetch(new Request("https://be/", { method: "POST", body: JSON.stringify({ viec: "giong", phien, id, mau: mauEn }) }));
  assert.equal(r1.headers.get("content-type"), "audio/mpeg");
  assert.equal((await r1.arrayBuffer()).byteLength, 900);
  assert.match(goiAzure[0], /Great job, Nana!/);                  // câu tiếng Anh dùng tên cô gọi
  assert.match(goiAzure[0], /en-US-JennyNeural/);
  await lop.fetch(new Request("https://be/", { method: "POST", body: JSON.stringify({ viec: "giong", phien, id, mau: mauEn }) }));
  assert.equal(goiAzure.length, 1, "lần hai lấy bản đã lưu");
  await lop.fetch(new Request("https://be/", { method: "POST", body: JSON.stringify({ viec: "giong", phien, id, mau: mauVi }) }));
  assert.match(goiAzure[1], /Na ơi, con chọn bài nhé\./);         // câu tiếng Việt dùng tên ở nhà, bỏ chữ "Bé"
  assert.match(goiAzure[1], /vi-VN-HoaiMyNeural/);
  // nghe thử tên trước khi lưu, có lọc ký tự lạ
  await lop.fetch(new Request("https://be/", { method: "POST", body: JSON.stringify({ viec: "giong-thu", phien, ten: "Bin<x>", mau: mauEn }) }));
  assert.match(goiAzure[2], /Great job, Binx!/);
  // phiên sai thì không thu
  assert.equal((await goi(lop, { viec: "giong", phien: "1".repeat(48), id, mau: mauEn })).s, 401);
});
