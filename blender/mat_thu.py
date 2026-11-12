# Thử chỉnh khuôn mặt: dựng vài phương án rồi chụp cận mặt để so sánh (không xuất gì cho trang web).
# Chạy: blender.exe -b --python mat_thu.py -- <phuong-an.json> <thu-muc-anh>
# phuong-an.json: [{"ten": "a", "nguoi": {...như tu_do_cau_hinh...}, "toc": "short02", "mat": {...}, "bieu_cam": {"cuoi": 0.3}}]
import bpy, sys, os, json, math
from mathutils import Vector

_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "nguoi_viet.py"), encoding="utf8").read()
NV = {"__name__": "nguoi_viet_lib", "__file__": __file__}
exec(compile(_src, "nguoi_viet.py", "exec"), NV)


def chup(b, tgt, path):
    sc = bpy.context.scene
    hb = tgt.data.bones["head"]
    k = (tgt.matrix_world @ hb.head_local).z / 1.477      # cỡ người so với người lớn
    head = tgt.matrix_world @ hb.head_local + Vector((0, 0, 0.075 * k))
    front = head.y - 0.12 * k
    cam_d = bpy.data.cameras.new("cam")
    cam_d.lens = 85
    cam = bpy.data.objects.new("cam", cam_d)
    sc.collection.objects.link(cam)
    cam.location = (0, front - 1.0 * k, head.z)
    cam.rotation_euler = (math.radians(90), 0, 0)
    sc.camera = cam
    for ten, loc, e in (("chinh", (-1.2, -2.0, head.z + 1.0), 4.0), ("phu", (1.5, -1.5, head.z + 0.2), 1.5)):
        ld = bpy.data.lights.new(ten, "SUN")
        ld.energy = e
        lo = bpy.data.objects.new(ten, ld)
        sc.collection.objects.link(lo)
        lo.location = loc
        lo.rotation_euler = (Vector((0, 0, head.z)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.35, 0.38, 0.45, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 0.8
    sc.world = w
    sc.render.engine = "BLENDER_EEVEE_NEXT"
    sc.render.resolution_x = 420
    sc.render.resolution_y = 520
    sc.render.filepath = path
    sc.view_settings.view_transform = "AgX" if "AgX" in [x.identifier for x in sc.view_settings.bl_rna.properties["view_transform"].enum_items] else "Filmic"
    bpy.ops.render.render(write_still=True)


def main():
    argv = sys.argv[sys.argv.index("--") + 1:]
    ds = json.load(open(argv[0], encoding="utf8"))
    ra = argv[1]
    for pa in ds:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        n = dict(pa["nguoi"])
        n["toc"] = pa.get("toc")
        n["do"] = pa.get("do", [])
        n["mat"] = pa.get("mat", {})
        n["bieu_cam_nen"] = pa.get("bieu_cam", {})
        b, tgt = NV["tao_nguoi"](n)
        NV["sua_vat_lieu"](pa.get("mau_toc", [0.07, 0.055, 0.05]), pa.get("mau_da"))
        tgt.data.pose_position = "REST"
        chup(b, tgt, os.path.join(ra, pa["ten"] + ".png"))
        NV["log"]("CHỤP", pa["ten"])


main()
