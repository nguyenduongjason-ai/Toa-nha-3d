# Dựng TỦ ĐỒ cho trang web: mỗi dáng người một file thân (có động tác), mỗi món đồ một file nhỏ ướm sẵn cho dáng đó.
# Chạy: blender.exe -b --python tu_do.py -- tu_do_cau_hinh.json [--chi nam,nu]
#   (KHÔNG dùng --factory-startup: cần tiện ích MPFB). Dùng lại hàm của nguoi_viet.py (tạo người, chỉnh tư thế, chuyển động tác).
# Kết quả trong <ra>/<dang>/: than.glb, <mon>.glb (+ .glb.js bản nhúng) và <ra>/tu-do.js (danh mục cho trang web).
# Thân người được tách theo vùng (vung_*) để giấu phần da nằm dưới món đồ (ví dụ giày giấu bàn chân).
import bpy, sys, os, json, re, base64
from mathutils import Matrix

_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "nguoi_viet.py"), encoding="utf8").read()
NV = {"__name__": "nguoi_viet_lib", "__file__": __file__}
exec(compile(_src, "nguoi_viet.py", "exec"), NV)
log = NV["log"]

# vùng thân theo xương có trọng số lớn nhất
VUNG = [("ban_chan", r"^(foot|ball)_"), ("cang_chan", r"^calf_"), ("dui", r"^thigh_"), ("hong", r"^pelvis$"),
        ("bung", r"^spine_01$"), ("nguc", r"^(spine_02|spine_03|clavicle_.)$"), ("canh_tay", r"^upperarm_"),
        ("cang_tay", r"^lowerarm_")]
CO_DINH = "giu"    # đầu, cổ, bàn tay: không bao giờ giấu


def vung_cua(ten_xuong):
    for v, mau in VUNG:
        if re.search(mau, ten_xuong):
            return v
    return CO_DINH


def ghi(path, data, khoa):
    open(path, "wb").write(data)
    with open(path + ".js", "w", encoding="utf8") as f:
        f.write('(window.NV_GLB_NHUNG=window.NV_GLB_NHUNG||{})["%s"]="%s";\n' % (khoa, base64.b64encode(data).decode()))


def xuat_chon(path, objs, dong_tac):
    if dong_tac:
        NV["morph_tu_thuoc_tinh"](objs)       # thân: biểu cảm thành morph
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", use_selection=True, export_animations=dong_tac,
                              export_animation_mode="NLA_TRACKS", export_force_sampling=True,
                              export_image_format="WEBP", export_image_quality=85, export_yup=True,
                              export_apply=False, export_morph=dong_tac, export_morph_normal=False,
                              export_morph_animation=False, export_skins=True)
    return open(path, "rb").read()


def mot_dang(d, cfg):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mon_ds = []
    for loai in ("toc", "bo", "ao", "quan", "giay"):
        for m in d.get(loai, []):
            mon_ds.append((loai, m))
    nguoi = dict(d["nguoi"])
    nguoi["toc"] = None
    nguoi["do"] = []
    b, tgt = NV["tao_nguoi"](nguoi)
    # thêm mọi món đồ (mỗi món được MPFB ướm riêng vào thân)
    vat = {}
    for loai, m in mon_ds:
        sub = "hair" if loai == "toc" else "clothes"
        p = NV["tim_tai_san"](sub, m)
        if not p:
            continue
        truoc = set(bpy.data.objects)
        NV["HumanService"].add_mhclo_asset(p, b, asset_type=sub, subdiv_levels=0, material_type="GAMEENGINE")
        moi = [o for o in set(bpy.data.objects) - truoc if o.type == "MESH"]
        if moi:
            vat[m] = (loai, moi[0])
    # bỏ các lớp "Delete.*" MPFB gắn vào thân (giữ nhóm điểm để tính vùng cần giấu)
    for md in list(b.modifiers):
        if md.type == "MASK" and md.name.startswith("Delete."):
            b.modifiers.remove(md)
    NV["ghi_bieu_cam"](b)
    src = NV["nap_ual"](cfg["dong_tac"])
    NV["dat_tu_the_nhu_nguon"](tgt, src)
    dt = NV["chuyen_dong_tac"](tgt, src)
    bpy.data.objects.remove(src, do_unlink=True)
    NV["sua_vat_lieu"](d.get("mau_toc", [0.07, 0.055, 0.05]), d["nguoi"].get("mau_da"))
    # ảnh: da/mắt 1024, còn lại 512
    for im in bpy.data.images:
        toi_da = 1024 if re.search(r"skin|diffuse3|_eye|eye_|female_diffuse|male_diffuse", im.name, re.I) else 512
        if im.size[0] > toi_da or im.size[1] > toi_da:
            k = toi_da / max(im.size[0], im.size[1])
            im.scale(max(1, int(im.size[0] * k)), max(1, int(im.size[1] * k)))
    # tính vùng cho từng điểm của thân
    xuong = {vg.index: vg.name for vg in b.vertex_groups if vg.name in tgt.data.bones}
    xoa = {vg.index: vg.name[len("Delete."):] for vg in b.vertex_groups if vg.name.startswith("Delete.")}
    vung_diem = {}
    dem = {}
    an_dem = {}
    for v in b.data.vertices:
        best, w = None, 0
        for g in v.groups:
            if g.group in xuong and g.weight > w:
                best, w = xuong[g.group], g.weight
        vv = vung_cua(best) if best else CO_DINH
        vung_diem[v.index] = vv
        dem[vv] = dem.get(vv, 0) + 1
        for g in v.groups:
            if g.group in xoa and g.weight > 0.5:
                k = (xoa[g.group], vv)
                an_dem[k] = an_dem.get(k, 0) + 1
    an = {}
    for (m, vv), n in an_dem.items():
        if vv != CO_DINH and n >= 0.4 * dem.get(vv, 1):
            an.setdefault(m, []).append(vv)
    # tách thân thành từng vùng
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = b
    b.select_set(True)
    for ten_vung in [v for v, _ in VUNG]:
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="DESELECT")
        bpy.ops.object.mode_set(mode="OBJECT")
        co = False
        for v in b.data.vertices:
            v.select = vung_diem.get(v.index) == ten_vung
            co = co or v.select
        if not co:
            continue
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_mode(type="VERT")
        bpy.ops.mesh.separate(type="SELECTED")
        bpy.ops.object.mode_set(mode="OBJECT")
        tach = [o for o in bpy.context.selected_objects if o != b]
        for o in tach:
            o.name = "vung_" + ten_vung
            o.select_set(False)
        # điểm sau khi tách đổi số thứ tự: tính lại vùng cho phần còn lại
        vung_diem = {}
        for v in b.data.vertices:
            best, w = None, 0
            for g in v.groups:
                if g.group in xuong and g.weight > w:
                    best, w = xuong[g.group], g.weight
            vung_diem[v.index] = vung_cua(best) if best else CO_DINH
    b.name = "vung_giu"
    # xuất
    ra = os.path.join(cfg["ra"], d["id"])
    os.makedirs(ra, exist_ok=True)
    vat_obj = {o for _, o in vat.values()}
    than = [tgt] + [o for o in bpy.data.objects if o.type == "MESH" and o.find_armature() == tgt and o not in vat_obj]
    data = xuat_chon(os.path.join(ra, "than.glb"), than, True)
    ghi(os.path.join(ra, "than.glb"), data, d["id"] + "/than")
    tong = len(data)
    muc = {}
    for m, (loai, o) in vat.items():
        data = xuat_chon(os.path.join(ra, m + ".glb"), [tgt, o], False)
        ghi(os.path.join(ra, m + ".glb"), data, d["id"] + "/" + m)
        tong += len(data)
        muc.setdefault(loai, []).append(m)
    log("XONG", d["id"], "thân + %d món, %d KB" % (len(vat), tong // 1024), "giấu:", an)
    return {"muc": muc, "an": {m: an.get(m, []) for m in vat}, "dong_tac": dt}


def main():
    argv = sys.argv[sys.argv.index("--") + 1:]
    cfg_path = argv[0]
    cfg = json.load(open(cfg_path, encoding="utf8"))
    chi = argv[argv.index("--chi") + 1].split(",") if "--chi" in argv else None
    os.makedirs(cfg["ra"], exist_ok=True)
    kq_path = os.path.join(cfg["ra"], "_ket-qua.json")
    kq = json.load(open(kq_path, encoding="utf8")) if os.path.exists(kq_path) else {}
    for d in cfg["dang"]:
        if chi and d["id"] not in chi:
            continue
        kq[d["id"]] = mot_dang(d, cfg)
        json.dump(kq, open(kq_path, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    # danh mục cho trang web
    ten = cfg.get("ten_mon", {})
    out = {"dang": {}, "ten": ten}
    for d in cfg["dang"]:
        if d["id"] not in kq:
            continue
        out["dang"][d["id"]] = {"ten": d["ten"], "gt": d["gt"], "be": d.get("be", 1), "muc": kq[d["id"]]["muc"], "an": kq[d["id"]]["an"]}
    with open(os.path.join(cfg["ra"], "tu-do.js"), "w", encoding="utf8") as f:
        f.write("// TẠO TỰ ĐỘNG bởi blender/tu_do.py, đừng sửa tay. Danh mục tủ đồ: dáng người -> món đồ theo loại; an = vùng thân cần giấu.\n")
        f.write("window.TU_DO = " + json.dumps(out, ensure_ascii=False, indent=1) + ";\n")
    log("ĐÃ GHI tu-do.js")


if __name__ == "__main__":
    main()
