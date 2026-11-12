# Tạo người Việt bằng MakeHuman (MPFB2, CC0) + động tác Quaternius UAL (CC0), xuất .glb cho trang web.
# Chạy: blender.exe -b --python nguoi_viet.py -- <cau-hinh.json> [--xem anh.png]
#   (KHÔNG dùng --factory-startup: cần tiện ích MPFB đã cài trong Blender)
# cau-hinh.json:
# { "ra": "<thư mục public/nhan-vat>", "dong_tac": "<UAL1_Standard.glb>", "anh_toi_da": 1024,
#   "nguoi": [ { "ten": "vn-nam-vest", "gioi": 1.0, "tuoi": 0.5, "can": 0.5, "co": 0.5, "cao": 0.45,
#                "da": "young_asian_male", "toc": "short02", "long_may": "eyebrow001", "mi": "eyelashes01",
#                "mat": "brown", "do": ["male_elegantsuit01", "shoes06"] } ] }
# tuoi: 0 = 1 tuổi, 0.0375 ~ 3 tuổi, 0.094 ~ 6 tuổi, 0.1875 = 11 tuổi, 0.5 = 25 tuổi, 1 = 90 tuổi (thang của MakeHuman).
# Tên da/tóc/quần áo là tên trong gói "makehuman_system_assets" (CC0); thiếu gói thì bỏ qua phần đó.
import bpy, sys, os, json, re, base64, math
from mathutils import Matrix, Vector, Quaternion

from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.targetservice import TargetService
from bl_ext.user_default.mpfb.services.assetservice import AssetService

# tên chuẩn -> tên động tác trong UAL (bản không có root motion)
DONG_TAC = [("Idle", "Idle_Loop"), ("Walk", "Walk_Loop"), ("Run", "Jog_Fwd_Loop"), ("Talk", "Idle_Talking_Loop"),
            ("Sit", "Sitting_Idle_Loop"), ("Wave", "Interact"), ("Dance", "Dance_Loop")]


import bl_ext.user_default.mpfb as _MPFB
THU_MUC_TARGET = os.path.join(os.path.dirname(_MPFB.__file__), "data", "targets")

# biểu cảm xuất thành morph (tên morph -> các "expression unit" của MakeHuman và độ mạnh)
BIEU_CAM = {
    "nham": [("eye-left-closure", 1.0), ("eye-right-closure", 1.0)],                   # chớp mắt
    "cuoi": [("mouth-corner-puller", 1.0), ("eye-left-slit", 0.25), ("eye-right-slit", 0.25)],  # cười
    "noi": [("mouth-open", 0.55)],                                                      # mở miệng khi nói
    "buon": [("eyebrows-left-inner-up", 1.0), ("eyebrows-right-inner-up", 1.0), ("mouth-depression", 0.6)],
    "gian": [("eyebrows-left-down", 1.0), ("eyebrows-right-down", 1.0), ("mouth-compression", 0.5)],
}
NGUA_DAU = 12.0   # độ ngẩng đầu bù lại (đo bằng cách so trục xương "head" ở Idle với tư thế nghỉ)
LONG_MAT = re.compile(r"eyebrow|eyelash|teeth|tongue", re.I)   # lông mày, lông mi, răng, lưỡi: ướm lại theo từng biểu cảm


def ghi_bieu_cam(b):
    """Tính độ dịch chuyển của mặt + lông mày + lông mi cho từng biểu cảm (BIEU_CAM), cất vào thuộc tính điểm "bc_<tên>".
    Thuộc tính đi theo lưới qua bước áp xương, áp mask và tách vùng; lúc xuất mới đổi thành morph (morph_tu_thuoc_tinh)."""
    import numpy as np
    from bl_ext.user_default.mpfb.services.clothesservice import ClothesService
    phu = [o for o in bpy.data.objects if o.type == "MESH" and o is not b and LONG_MAT.search(o.name)]
    don = sorted({u for ds in BIEU_CAM.values() for u, _ in ds})
    kb = {}
    for u in don:
        kb[u] = TargetService.load_target(b, os.path.join(THU_MUC_TARGET, "expression/units/asian", u + ".target.gz"), weight=0.0, name="bc_" + u)

    def doc(o):
        if o is b:
            k = b.shape_key_add(name="__doc", from_mix=True)
            a = np.empty(len(k.data) * 3, dtype=np.float32)
            k.data.foreach_get("co", a)
            b.shape_key_remove(k)
            return a
        a = np.empty(len(o.data.vertices) * 3, dtype=np.float32)
        o.data.vertices.foreach_get("co", a)
        return a

    def uom():
        for o in phu:
            ClothesService.fit_clothes_to_human(o, b, set_parent=False)

    goc = {o: doc(o) for o in [b] + phu}
    for ten, ds in BIEU_CAM.items():
        for u, k in ds:
            kb[u].value = k
        uom()
        for o in [b] + phu:
            d = doc(o) - goc[o]
            if np.abs(d).max() > 1e-5:
                at = o.data.attributes.new("bc_" + ten, "FLOAT_VECTOR", "POINT")
                at.data.foreach_set("vector", d)
        for u, k in ds:
            kb[u].value = 0.0
    uom()
    for u in don:
        b.shape_key_remove(kb[u])
    log("biểu cảm:", ", ".join(BIEU_CAM), "trên", b.name, "+", ", ".join(o.name for o in phu))


def morph_tu_thuoc_tinh(objs):
    """Đổi thuộc tính "bc_<tên>" thành shape key <tên> (glTF morph) ngay trước khi xuất."""
    import numpy as np
    for o in objs:
        if o.type != "MESH":
            continue
        ten = [a.name for a in o.data.attributes if a.name.startswith("bc_")]
        if not ten:
            continue
        co = np.empty(len(o.data.vertices) * 3, dtype=np.float32)
        o.data.vertices.foreach_get("co", co)
        for t in ten:
            d = np.empty(len(o.data.vertices) * 3, dtype=np.float32)
            o.data.attributes[t].data.foreach_get("vector", d)
            if np.abs(d).max() > 1e-5:
                if not o.data.shape_keys:
                    o.shape_key_add(name="Basis", from_mix=False)
                sk = o.shape_key_add(name=t[3:], from_mix=False)
                sk.data.foreach_set("co", co + d)
                sk.value = 0.0
            o.data.attributes.remove(o.data.attributes[t])


def log(*a):
    print("[NV]", *a, flush=True)


def tim_tai_san(loai, ten):
    """Tìm file .mhclo/.mhmat theo tên trong thư mục dữ liệu của MPFB (gói system assets)."""
    if not ten:
        return None
    try:
        ds = AssetService.list_mhmat_assets(loai) if loai == "skins" else AssetService.list_mhclo_assets(loai)
        for p in ds:
            if os.path.splitext(os.path.basename(str(p)))[0].lower() == ten.lower():
                return str(p)
    except Exception as e:
        log("tìm", loai, ten, "lỗi", e)
    log("KHÔNG THẤY", loai, ten)
    return None


def tao_nguoi(n):
    m = TargetService.get_default_macro_info_dict()
    m["gender"] = n.get("gioi", 0.5)
    m["age"] = n.get("tuoi", 0.5)
    m["weight"] = n.get("can", 0.5)
    m["muscle"] = n.get("co", 0.5)
    m["height"] = n.get("cao", 0.5)
    m["proportions"] = n.get("ti_le", 0.75)
    a = n.get("a_dong", 1.0)            # tỉ lệ nét Á Đông (phần còn lại là nét "caucasian" của MakeHuman)
    m["race"] = {"asian": a, "caucasian": 1.0 - a, "african": 0.0}
    b = HumanService.create_human(macro_detail_dict=m)
    # nét mặt: {"eyes/@-eye-scale-incr": 0.3, "mouth/mouth-angles-up": 0.4, ...}; "@" = cả trái (l) và phải (r)
    for ten, w in (n.get("mat") or {}).items():
        for t in ([ten.replace("@", "l"), ten.replace("@", "r")] if "@" in ten else [ten]):
            p = os.path.join(THU_MUC_TARGET, t + ".target.gz")
            if os.path.exists(p):
                TargetService.load_target(b, p, weight=w)
            else:
                log("KHÔNG THẤY nét mặt", t)
    for ten, w in (n.get("bieu_cam_nen") or {}).items():   # biểu cảm nền nướng sẵn vào mặt (vd. cười nhẹ 0.25)
        for u, k in BIEU_CAM.get(ten, []):
            TargetService.load_target(b, os.path.join(THU_MUC_TARGET, "expression/units/asian", u + ".target.gz"), weight=w * k)
    HumanService.add_builtin_rig(b, "game_engine")
    da = tim_tai_san("skins", n.get("da"))
    if da:
        HumanService.set_character_skin(da, b, skin_type="GAMEENGINE")
    n.setdefault("rang", "teeth_base")
    n.setdefault("luoi", "tongue01")
    for loai, khoa in (("eyes", "mat_3d"), ("eyebrows", "long_may"), ("eyelashes", "mi"), ("teeth", "rang"), ("tongue", "luoi"), ("hair", "toc")):
        p = tim_tai_san(loai, n.get(khoa))
        if p:
            HumanService.add_mhclo_asset(p, b, asset_type=loai, subdiv_levels=0, material_type="GAMEENGINE")
    for ten in n.get("do", []):
        p = tim_tai_san("clothes", ten)
        if p:
            HumanService.add_mhclo_asset(p, b, asset_type="Clothes", subdiv_levels=0, material_type="GAMEENGINE")
    return b, b.parent


def nap_ual(path):
    truoc = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    moi = set(bpy.data.objects) - truoc
    src = next(o for o in moi if o.type == "ARMATURE")
    for o in moi:
        if o.type == "MESH":
            bpy.data.objects.remove(o, do_unlink=True)
    return src


def ten_nguon(src, ten):
    b = src.data.bones
    if ten in b:
        return ten
    for x in b:
        if x.name.lower() == ten.lower():
            return x.name
    return None


def thu_tu(arm):
    """Danh sách xương theo độ sâu (cha trước con)."""
    tang = {}
    for b in arm.data.bones:
        d = 0
        p = b.parent
        while p:
            d += 1
            p = p.parent
        tang.setdefault(d, []).append(b.name)
    return [tang[k] for k in sorted(tang)]


def dat_tu_the_nhu_nguon(tgt, src):
    """Xoay khung xương đích để mỗi xương cùng hướng với xương nguồn ở tư thế nghỉ, rồi lấy đó làm tư thế nghỉ mới."""
    bpy.context.view_layer.objects.active = tgt
    Wt, Ws = tgt.matrix_world, src.matrix_world
    for tang in thu_tu(tgt):
        for ten in tang:
            sn = ten_nguon(src, ten)
            # chỉ chỉnh tay, chân, ngón (khác nhau giữa tư thế chữ T và chữ A); đầu, cổ, lưng, bàn chân giữ nguyên dáng người
            if not sn or not re.match(r"(clavicle|upperarm|lowerarm|hand|thumb|index|middle|ring|pinky|thigh|calf)_", ten):
                continue
            sb = src.data.bones[sn]
            d_src = (Ws @ sb.tail_local) - (Ws @ sb.head_local)
            pb = tgt.pose.bones[ten]
            h = Wt @ pb.head
            d_cur = (Wt @ pb.tail) - h
            if d_cur.length < 1e-6 or d_src.length < 1e-6:
                continue
            q = d_cur.normalized().rotation_difference(d_src.normalized())
            Mw = Wt @ pb.matrix
            Mw = Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ Mw
            pb.matrix = Wt.inverted() @ Mw
        bpy.context.view_layer.update()
    # áp tư thế mới vào lưới rồi đặt làm tư thế nghỉ
    for o in [c for c in bpy.data.objects if c.type == "MESH" and c.find_armature() == tgt]:
        bpy.context.view_layer.objects.active = o
        if o.data.shape_keys:
            o.shape_key_add(name="__tron", from_mix=True)
            kb = o.data.shape_keys.key_blocks
            giu = kb["__tron"].data
            co = [v.co.copy() for v in giu]
            o.shape_key_clear()
            for i, v in enumerate(o.data.vertices):
                v.co = co[i]
        for md in list(o.modifiers):
            if md.type in ("ARMATURE", "MASK"):
                try:
                    bpy.ops.object.modifier_apply(modifier=md.name)
                except Exception as e:
                    log("áp", o.name, md.name, e)
        md = o.modifiers.new("Armature", "ARMATURE")
        md.object = tgt
        bpy.ops.object.modifier_move_to_index(modifier=md.name, index=0)
    bpy.context.view_layer.objects.active = tgt
    bpy.ops.object.mode_set(mode="POSE")
    bpy.ops.pose.select_all(action="SELECT")
    bpy.ops.pose.armature_apply(selected=False)
    bpy.ops.object.mode_set(mode="OBJECT")


def chuyen_dong_tac(tgt, src):
    Wt, Ws = tgt.matrix_world, src.matrix_world
    Wti = Wt.inverted()
    tang_list = thu_tu(tgt)
    # tỉ lệ chiều cao hông để dịch chuyển hông cho đúng cỡ người (trẻ em nhỏ hơn)
    hs = (Ws @ src.data.bones[ten_nguon(src, "pelvis")].head_local).z
    ht = (Wt @ tgt.data.bones["pelvis"].head_local).z
    k = ht / hs if hs > 1e-4 else 1.0
    ad = tgt.animation_data or tgt.animation_data_create()
    for t in list(ad.nla_tracks):
        ad.nla_tracks.remove(t)
    sad = src.animation_data or src.animation_data_create()
    for t in sad.nla_tracks:
        t.mute = True
    for pb in tgt.pose.bones:
        pb.rotation_mode = "QUATERNION"
    da_lam = []
    for chuan, goc in DONG_TAC:
        a = bpy.data.actions.get(goc)
        if a is None:
            a = next((x for x in bpy.data.actions if x.name.endswith(goc)), None)
        if a is None:
            log("thiếu động tác", goc)
            continue
        sad.action = a
        try:
            sad.action_slot = a.slots[0]
        except Exception:
            pass
        f0, f1 = int(a.frame_range[0]), int(a.frame_range[1])
        moi = bpy.data.actions.new(chuan)
        ad.action = moi
        for f in range(f0, f1 + 1):
            bpy.context.scene.frame_set(f)
            for tang in tang_list:
                for ten in tang:
                    sn = ten_nguon(src, ten)
                    pb = tgt.pose.bones[ten]
                    if not sn:
                        continue
                    spb = src.pose.bones[sn]
                    S_pose = Ws @ spb.matrix
                    S_rest = Ws @ src.data.bones[sn].matrix_local
                    T_rest = Wt @ tgt.data.bones[ten].matrix_local
                    rot = (S_pose.to_quaternion() @ S_rest.to_quaternion().inverted() @ T_rest.to_quaternion())
                    if ten == "head":       # động tác chép sang làm đầu cúi ~14°: ngẩng lại cho mặt nhìn thẳng
                        rot = Quaternion((1, 0, 0), math.radians(-NGUA_DAU)) @ rot
                    if ten == "pelvis":
                        loc = T_rest.translation + (S_pose.translation - S_rest.translation) * k
                    else:
                        loc = (Wt @ pb.head) if ten != "Root" else T_rest.translation
                    Mw = Matrix.Translation(loc) @ rot.to_matrix().to_4x4()
                    local = tgt.convert_space(pose_bone=pb, matrix=Wti @ Mw, from_space="POSE", to_space="LOCAL")
                    pb.rotation_quaternion = local.to_quaternion()
                    pb.keyframe_insert("rotation_quaternion", frame=f)
                    if ten == "pelvis":
                        pb.location = local.translation
                        pb.keyframe_insert("location", frame=f)
                    else:
                        pb.location = (0, 0, 0)
                bpy.context.view_layer.update()
        ad.action = None
        tr = ad.nla_tracks.new()
        tr.name = chuan
        st = tr.strips.new(chuan, f0, moi)
        try:
            st.action_slot = moi.slots[0]
        except Exception:
            pass
        moi.use_fake_user = True
        da_lam.append(chuan)
        log("động tác", chuan, f1 - f0 + 1, "khung")
    for pb in tgt.pose.bones:
        pb.matrix_basis = Matrix.Identity(4)
    return da_lam


MAT_3D = re.compile(r"high-poly|low-poly", re.I)
LONG = re.compile(r"eyebrow|eyelash|hair|bob0|long0|short0|ponytail|braid|afro", re.I)


def nhuom(m, mau, nhan=None):
    """Nhân màu ảnh gốc với một màu (nhuộm tóc; nhan=True: luôn nhân, dùng cho da)."""
    bs = next((x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED"), None)
    if bs is None or not bs.inputs["Base Color"].is_linked:
        return
    mix = m.node_tree.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    sang = sum(mau[:3]) / 3 > 0.3 and not nhan
    mix.blend_type = "MIX" if sang else "MULTIPLY"   # màu sáng (tóc bạc): trộn thay vì nhân
    mix.inputs[0].default_value = 0.8 if sang else 1
    l = bs.inputs["Base Color"].links[0]
    m.node_tree.links.new(l.from_socket, mix.inputs[6])
    mix.inputs[7].default_value = (mau[0], mau[1], mau[2], 1)
    m.node_tree.links.new(mix.outputs[2], bs.inputs["Base Color"])


def sua_vat_lieu(mau_toc=None, mau_da=None):
    """Da, quần áo, mắt: đặc (OPAQUE). Tóc, lông mày, lông mi: cắt theo độ trong (MASK), không xếp lớp trong suốt."""
    for m in bpy.data.materials:
        if not m.use_nodes:
            continue
        bsdf = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if bsdf is None:
            continue
        a = bsdf.inputs["Alpha"]
        if MAT_3D.search(m.name):          # mắt: lớp giác mạc dùng kênh trong của ảnh -> cắt theo độ trong, không nhuộm
            m.surface_render_method = "DITHERED"
            try:
                m.blend_method = "CLIP"
                m.alpha_threshold = 0.5
            except Exception:
                pass
            continue
        if LONG.search(m.name):
            if mau_toc and not re.search(r"eyelash", m.name, re.I):
                nhuom(m, mau_toc)
            m.surface_render_method = "DITHERED"
            try:
                m.blend_method = "CLIP"
                m.alpha_threshold = 0.5
            except Exception:
                pass
        else:
            if mau_da and re.search(r"\.body$", m.name):     # da hơi ngả ấm (da người Việt)
                nhuom(m, mau_da, nhan=True)
            for l in list(a.links):
                m.node_tree.links.remove(l)
            a.default_value = 1.0
            m.surface_render_method = "DITHERED"
            try:
                m.blend_method = "OPAQUE"
            except Exception:
                pass


def xuat(ten, tgt, ra, anh_toi_da, mau_toc=None):
    sua_vat_lieu(mau_toc)
    for im in bpy.data.images:
        # da và mắt giữ nét (anh_toi_da), còn lại 512 cho nhẹ
        toi_da = anh_toi_da if re.search(r"skin|diffuse3|_eye|eye_", im.name, re.I) else min(512, anh_toi_da)
        if im.size[0] > toi_da or im.size[1] > toi_da:
            kk = toi_da / max(im.size[0], im.size[1])
            im.scale(max(1, int(im.size[0] * kk)), max(1, int(im.size[1] * kk)))
    bpy.ops.object.select_all(action="DESELECT")
    tgt.select_set(True)
    for o in bpy.data.objects:
        if o.type == "MESH" and o.find_armature() == tgt:
            o.select_set(True)
    duong = os.path.join(ra, ten + ".glb")
    bpy.ops.export_scene.gltf(filepath=duong, export_format="GLB", use_selection=True, export_animations=True,
                              export_animation_mode="NLA_TRACKS", export_force_sampling=True,
                              export_image_format="WEBP", export_image_quality=85, export_yup=True,
                              export_apply=False, export_morph=False)
    data = open(duong, "rb").read()
    with open(duong + ".js", "w", encoding="utf8") as f:
        f.write('(window.NV_GLB_NHUNG=window.NV_GLB_NHUNG||{})["%s"]="%s";\n' % (ten, base64.b64encode(data).decode()))
    return len(data)


def main():
    argv = sys.argv[sys.argv.index("--") + 1:]
    cfg = json.load(open(argv[0], encoding="utf8"))
    chi = None
    if "--chi" in argv:
        chi = argv[argv.index("--chi") + 1].split(",")
    os.makedirs(cfg["ra"], exist_ok=True)
    for n in cfg["nguoi"]:
        if chi and n["ten"] not in chi:
            continue
        bpy.ops.wm.read_factory_settings(use_empty=True)
        b, tgt = tao_nguoi(n)
        src = nap_ual(cfg["dong_tac"])
        dat_tu_the_nhu_nguon(tgt, src)
        dt = chuyen_dong_tac(tgt, src)
        bpy.data.objects.remove(src, do_unlink=True)
        kb = xuat(n["ten"], tgt, cfg["ra"], cfg.get("anh_toi_da", 1024), n.get("mau_toc", [0.07, 0.055, 0.05]))
        log("XONG", n["ten"], kb // 1024, "KB", ",".join(dt))


if __name__ == "__main__":
    main()
