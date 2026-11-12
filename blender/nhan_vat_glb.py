# Chuyển nhân vật Quaternius (CC0) sang .glb gọn cho trang web: giữ vài động tác cần dùng, đổi tên chuẩn, thu nhỏ ảnh.
# Chạy: blender.exe -b --factory-startup --python nhan_vat_glb.py -- <cau-hinh.json>
# cau-hinh.json: {"ra": "<thư mục public/nhan-vat>", "anh_toi_da": 1024,
#   "mau": [{"ten": "nv-00", "nguon": "<file .gltf/.glb/.fbx>", "dong_tac": "<file .glb chứa động tác, không bắt buộc>"}]}
# Kết quả: <ra>/<ten>.glb và <ra>/<ten>.glb.js (bản nhúng base64 để mở trang bằng file:// vẫn chạy).
import bpy, sys, json, os, re, base64

# tên chuẩn -> mẫu tên động tác trong bộ gốc (lấy cái khớp đầu tiên)
DONG_TAC = [
    ("Idle", r"^(Idle|Idle_Loop|CharacterArmature\|Idle)$"),
    ("Walk", r"^(Walk|Walk_Loop|CharacterArmature\|Walk)$"),
    ("Run", r"^(Run|Jog_Fwd_Loop|CharacterArmature\|Run)$"),
    ("Wave", r"(Wave)"),
    ("Talk", r"(Idle_Talking_Loop|Talk)"),
    ("Sit", r"(Sitting_Idle_Loop|SitIdle|Sit)"),
    ("Yes", r"(^Yes$|\|Yes$)"),
]


def nap(path):
    p = path.lower()
    if p.endswith(".fbx"):
        bpy.ops.import_scene.fbx(filepath=path)
    else:
        bpy.ops.import_scene.gltf(filepath=path)


def mot_mau(m, ra, anh_toi_da):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    nap(m["nguon"])
    arm = next((o for o in bpy.data.objects if o.type == "ARMATURE"), None)
    if arm is None:
        raise RuntimeError("không thấy khung xương trong " + m["nguon"])
    # bỏ vũ khí đi kèm (tòa nhà học tập không có súng, kiếm)
    for o in list(bpy.data.objects):
        if o.type == "MESH" and re.search(r"pistol|gun|sword|rifle|knife|axe|shield", o.name, re.I):
            print("bỏ", o.name)
            bpy.data.objects.remove(o, do_unlink=True)
    if m.get("dong_tac"):
        truoc = set(bpy.data.objects)
        nap(m["dong_tac"])
        for o in set(bpy.data.objects) - truoc:      # chỉ giữ động tác, bỏ hình nộm đi kèm
            bpy.data.objects.remove(o, do_unlink=True)
    # chọn và đổi tên động tác
    giu = {}
    for chuan, mau in DONG_TAC:
        for a in bpy.data.actions:
            if a not in giu.values() and re.search(mau, a.name):
                giu[chuan] = a
                break
    for a in list(bpy.data.actions):
        if a not in giu.values():
            bpy.data.actions.remove(a)
    for chuan, a in giu.items():
        a.name = chuan
        a.use_fake_user = True
    # mỗi động tác một rãnh NLA trên khung xương (Blender 4.4+ cần gán "slot" của action cho đúng đối tượng)
    ad = arm.animation_data or arm.animation_data_create()
    ad.action = None
    for t in list(ad.nla_tracks):
        ad.nla_tracks.remove(t)
    for chuan, a in giu.items():
        tr = ad.nla_tracks.new()
        tr.name = chuan
        st = tr.strips.new(chuan, int(a.frame_range[0]), a)
        if hasattr(st, "action_slot") and len(getattr(a, "slots", [])):
            try:
                st.action_slot = a.slots[0]
            except Exception as e:
                print("slot", chuan, e)
        tr.mute = False
    # thu nhỏ ảnh
    for im in bpy.data.images:
        if im.size[0] > anh_toi_da or im.size[1] > anh_toi_da:
            k = anh_toi_da / max(im.size[0], im.size[1])
            im.scale(max(1, int(im.size[0] * k)), max(1, int(im.size[1] * k)))
    tam = os.path.join(ra, m["ten"] + ".glb")
    bpy.ops.export_scene.gltf(filepath=tam, export_format="GLB", export_animations=True,
                              export_animation_mode="NLA_TRACKS", export_force_sampling=True,
                              export_image_format="AUTO", export_yup=True, export_apply=False)
    data = open(tam, "rb").read()
    with open(tam + ".js", "w", encoding="utf8") as f:
        f.write('(window.NV_GLB_NHUNG=window.NV_GLB_NHUNG||{})["%s"]="%s";\n' % (m["ten"], base64.b64encode(data).decode()))
    print("XONG", m["ten"], len(data) // 1024, "KB, động tác:", ", ".join(sorted(giu)))


def main():
    cfg = json.load(open(sys.argv[sys.argv.index("--") + 1], encoding="utf8"))
    ra = cfg["ra"]
    os.makedirs(ra, exist_ok=True)
    for m in cfg["mau"]:
        mot_mau(m, ra, cfg.get("anh_toi_da", 1024))


main()
