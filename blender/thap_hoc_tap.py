# Dựng "Tháp học tập" (Tòa nhà tri thức) chi tiết cho khu đô thị web, nướng che khuất (AO) bằng Cycles, xuất .glb.
# Chạy (không cần mở giao diện):
#   F:\Blender\blender-4.5.15-windows-x64\blender.exe -b --factory-startup --python thap_hoc_tap.py -- [--xem]
#   --xem : chụp thêm ảnh xem trước xem-thap.png
# Kết quả: ..\may-chu\public\mo-hinh\thap-hoc-tap.glb (+ .glb.js để mở trang bằng file:// vẫn chạy)
#
# Toạ độ viết theo KHÔNG GIAN CỤC BỘ CỦA THÁP trong three.js (giống nhóm `tow` trong kdt-the-gioi.js):
#   x ngang mặt tiền, y lên, z hướng ra cửa (mặt tiền ở +z). Đế 30x6,5x24, thân 22x32x18 (6,5→38,5 m), mái sảnh tới z≈18,6.
#   Giữ đúng khung này để va chạm, cửa, hướng dẫn viên trên web không phải sửa.
import bpy, bmesh, math, os, random, sys, base64

HERE = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.normpath(os.path.join(HERE, "..", "may-chu", "public", "mo-hinh"))
ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
XEM = "--xem" in ARGS
AO_RES = 1024
random.seed(20261108)

# ---------- dọn cảnh ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def hexcol(h, a=1.0):
    r, g, b = ((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255
    lin = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (lin(r), lin(g), lin(b), a)

MATS = {}
def mat(name, color, rough=0.6, metal=0.0, emit=None):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = hexcol(color)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if emit is not None:
        bsdf.inputs["Emission Color"].default_value = hexcol(emit)
        bsdf.inputs["Emission Strength"].default_value = 1.0
    MATS[name] = m
    return m

M = {
    "da": mat("da_op", 0x9a7752, 0.85),          # đá ốp đế (giữ màu cũ)
    "da_den": mat("da_den", 0x3b3a3a, 0.55),     # chân đế đá tối
    "nhom": mat("nhom", 0x8fa3b2, 0.4),         # nhôm khung, dải tầng
    "nhom_toi": mat("nhom_toi", 0x5d666e, 0.5),  # khung cửa, nan tối
    "kinh": mat("kinh", 0x86bfdc, 0.06),         # kính
    "kinh_sang": mat("kinh_sang", 0x86bfdc, 0.06, emit=0xffd48a),   # ô kính có đèn ban đêm
    "noi_that": mat("noi_that", 0x2a3038, 0.9),
    "trang": mat("trang", 0xe9e6df, 0.6),        # mái sảnh
    "chu": mat("chu", 0xf3d28a, 0.35),           # chữ biển
    "chau": mat("chau", 0x8a8f94, 0.7),
    "la": mat("la", 0x4f9a40, 0.8),
    "dat": mat("dat_tam", 0x8a8a80, 1.0),        # mặt đất tạm khi nướng (không xuất)
}

PARTS = []
def to_b(x, y, z):            # three (x,y,z) -> Blender (x,-z,y)
    return (x, -z, y)
def box(cx, cy, cz, sx, sy, sz, m, name="khoi"):
    bpy.ops.mesh.primitive_cube_add(size=1, location=to_b(cx, cy, cz))
    o = bpy.context.active_object; o.name = name
    o.scale = (sx, sz, sy); o.data.materials.append(m); PARTS.append(o); return o
def cyl(cx, cy, cz, r, h, m, seg=12, name="cot"):
    bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=r, depth=h, location=to_b(cx, cy, cz))
    o = bpy.context.active_object; o.name = name; o.data.materials.append(m); PARTS.append(o); return o
def blob(cx, cy, cz, r, m):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r, location=to_b(cx, cy, cz))
    o = bpy.context.active_object; o.scale = (1, 1, 0.8); o.data.materials.append(m); PARTS.append(o)
    bpy.ops.object.shade_smooth(); return o

# ---------- ĐẾ (podium) 30 x 6,5 x 24, mặt tiền +z = 12 ----------
box(0, 0.25, 0, 30.4, 0.5, 24.4, M["da_den"], "chan_de")
box(0, 3.5, -0.3, 30, 6.0, 23.4, M["da"], "de_loi")                 # lõi đế lùi 0,6 m ở mặt tiền
box(0, 6.35, 0, 30.6, 0.3, 24.6, M["nhom"], "go_mai_de")
for y in (2.2, 4.2):                                                 # rãnh ngang trên ba mặt còn lại
    box(0, y, -12.0, 30.05, 0.06, 0.05, M["nhom_toi"], "ranh")
    for sx in (-1, 1): box(sx * 15.0, y, -0.3, 0.05, 0.06, 23.45, M["nhom_toi"], "ranh")
# mặt tiền đế: trụ hai bên, dầm trên, bậu dưới; khoảng giữa là vách kính lõm 0,5 m
box(-13.5, 3.25, 11.7, 3.0, 6.5, 0.6, M["da"], "tru_trai")
box(13.5, 3.25, 11.7, 3.0, 6.5, 0.6, M["da"], "tru_phai")
box(0, 5.5, 11.7, 24, 2.0, 0.6, M["da"], "dam_tren")
box(0, 0.35, 11.7, 24, 0.7, 0.6, M["da_den"], "bau")
box(0, 2.6, 11.45, 24, 3.8, 0.08, M["kinh"], "vach_kinh_sanh")
for i in range(13):                                                  # đố kính đứng mỗi 2 m
    box(-12 + i * 2.0, 2.6, 11.55, 0.12, 3.8, 0.22, M["nhom_toi"], "do_kinh")
box(0, 4.45, 11.55, 24, 0.14, 0.24, M["nhom_toi"], "do_ngang")
box(0, 3.3, 11.55, 24, 0.08, 0.2, M["nhom_toi"], "do_ngang")
# cửa đôi giữa
box(0, 1.65, 11.56, 3.2, 2.9, 0.1, M["nhom_toi"], "khung_cua")
box(-0.78, 1.6, 11.6, 1.4, 2.7, 0.06, M["kinh"], "canh_cua")
box(0.78, 1.6, 11.6, 1.4, 2.7, 0.06, M["kinh"], "canh_cua")
for x in (-0.25, 0.25): box(x, 1.5, 11.68, 0.05, 1.0, 0.06, M["nhom"], "tay_nam")
# cửa sổ dải hai bên hông đế
for sx in (-1, 1):
    for k in range(5):
        z = -9 + k * 4.4
        box(sx * 15.02, 3.4, z, 0.06, 1.6, 3.2, M["kinh"], "cs_hong")

# ---------- MÁI SẢNH + cột ----------
box(0, 4.75, 15.4, 14, 0.35, 6.5, M["trang"], "mai_sanh")
box(0, 4.7, 18.62, 14.1, 0.6, 0.16, M["nhom"], "diem_mai")
for sx in (-1, 1): box(sx * 7.02, 4.7, 15.4, 0.16, 0.6, 6.5, M["nhom"], "diem_mai")
for x in (-6.2, 6.2): cyl(x, 2.3, 18.2, 0.2, 4.6, M["nhom_toi"], 16, "cot_sanh")
for x in (-4, 0, 4): box(x, 4.54, 15.6, 1.6, 0.05, 0.25, M["chu"], "den_tran")   # dải đèn dưới mái

# ---------- BIỂN TÊN trên dầm mặt tiền ----------
font = None
for f in ("C:/Windows/Fonts/timesbd.ttf", "C:/Windows/Fonts/arialbd.ttf"):
    if os.path.exists(f): font = bpy.data.fonts.load(f); break
bpy.ops.object.text_add(location=to_b(0, 5.62, 12.03))
t = bpy.context.active_object; t.name = "bien_ten"
t.data.body = "TÒA NHÀ TRI THỨC"
if font: t.data.font = font
t.data.size = 0.95; t.data.align_x = "CENTER"; t.data.align_y = "CENTER"; t.data.extrude = 0.04
t.rotation_euler = (math.radians(90), 0, 0)
t.data.materials.append(M["chu"])
bpy.ops.object.convert(target="MESH"); PARTS.append(bpy.context.active_object)

# ---------- THÂN THÁP 22 x 32 x 18, 10 tầng x 3,2 m ----------
Y0, FH, NF = 6.5, 3.2, 10
HX, HZ = 11.0, 9.0
box(0, Y0 + 16, 0, 2 * HX - 0.9, 32, 2 * HZ - 0.9, M["noi_that"], "loi_thap")
# kính từng ô (lõm 0,3 m sau mặt nan), ~55% ô có đèn ban đêm
def faces():
    # (tên, trục chạy dọc mặt, toạ độ mặt, số ô, nửa bề rộng)
    return [("truoc", "x", HZ, 8, HX), ("sau", "x", -HZ, 8, HX), ("phai", "z", HX, 6, HZ), ("trai", "z", -HX, 6, HZ)]
for nm, ax, pos, nb, half in faces():
    bw = 2 * half / nb
    inset = pos - math.copysign(0.3, pos)
    for f in range(NF):
        yc = Y0 + f * FH + FH / 2 + 0.12
        for b in range(nb):
            c = -half + (b + 0.5) * bw
            m = M["kinh_sang"] if random.random() < 0.55 else M["kinh"]
            if ax == "x": box(c, yc, inset, bw - 0.05, FH - 0.3, 0.06, m, "o_kinh")
            else: box(inset, yc, c, 0.06, FH - 0.3, bw - 0.05, m, "o_kinh")
    # nan đứng nhô 0,35 m ở ranh giới các ô
    for b in range(1, nb):
        c = -half + b * bw
        if ax == "x": box(c, Y0 + 16, pos + math.copysign(0.05, pos), 0.12, 32, 0.6, M["nhom"], "nan")
        else: box(pos + math.copysign(0.05, pos), Y0 + 16, c, 0.6, 32, 0.12, M["nhom"], "nan")
# dải ngăn tầng (vành đai mỗi sàn)
for f in range(NF + 1):
    y = Y0 + f * FH
    box(0, y, 0, 2 * HX + 0.3, 0.26, 2 * HZ + 0.3, M["nhom"], "dai_tang")
# cột góc
for sx in (-1, 1):
    for sz in (-1, 1):
        box(sx * (HX - 0.05), Y0 + 16, sz * (HZ - 0.05), 0.55, 32, 0.55, M["nhom"], "cot_goc")

# ---------- MÁI THÁP ----------
box(0, 38.9, 0, 22.6, 0.8, 18.6, M["nhom"], "tuong_mai")
box(0, 39.35, 0, 21.4, 0.1, 17.4, M["da_den"], "san_mai")
box(2, 40.6, 0, 10, 2.6, 7, M["nhom"], "khoi_ky_thuat")
for k in range(9): box(2 - 4.5 + k * 1.125, 40.6, 3.52, 0.08, 2.2, 0.06, M["nhom_toi"], "la_sach")
for sx in (-1, 1):                                                   # lan can kính mái
    box(sx * 11.15, 39.9, 0, 0.06, 1.0, 18.3, M["kinh"], "lan_can")
for sz in (-1, 1):
    box(0, 39.9, sz * 9.15, 22.3, 1.0, 0.06, M["kinh"], "lan_can")
cyl(-8.5, 43.3, -6.0, 0.08, 8.0, M["nhom_toi"], 8, "cot_anten")

# ---------- CHẬU CÂY trước sảnh ----------
for sx in (-1, 1):
    box(sx * 8.8, 0.35, 14.2, 2.6, 0.7, 1.1, M["chau"], "chau")
    for k in range(3): blob(sx * 8.8 - 0.8 + k * 0.8, 0.95, 14.2, 0.55, M["la"])

# ---------- gộp thành một vật thể ----------
bpy.ops.object.select_all(action="DESELECT")
for o in PARTS: o.select_set(True)
bpy.context.view_layer.objects.active = PARTS[0]
bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
bpy.ops.object.join()
thap = bpy.context.active_object; thap.name = "ThapHocTap"
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
me = thap.data
# pháp tuyến phẳng cho khối hộp, tách cạnh sắc
bpy.ops.object.shade_flat()

# ---------- UV cho bản đồ che khuất ----------
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.003, area_weight=0.0, scale_to_bounds=False)
bpy.ops.uv.pack_islands(margin=0.003)
bpy.ops.object.mode_set(mode="OBJECT")
print("so tam giac:", sum(len(p.vertices) - 2 for p in me.polygons))

# mặt đất tạm để chân tường tối đúng (không xuất)
bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, 0)); dat = bpy.context.active_object; dat.data.materials.append(M["dat"])

# ---------- nướng AO bằng Cycles (GPU nếu có) ----------
scene.render.engine = "CYCLES"
prefs = bpy.context.preferences.addons["cycles"].preferences
for kind in ("OPTIX", "CUDA"):
    try:
        prefs.compute_device_type = kind; prefs.refresh_devices()
        gpus = [d for d in prefs.devices if d.type == kind]
        if gpus:
            for d in prefs.devices: d.use = d.type == kind
            scene.cycles.device = "GPU"; print("thiet bi nuong:", kind); break
    except Exception as e: print("khong dung", kind, e)
scene.cycles.samples = 1024
scene.world = bpy.data.worlds.new("troi"); scene.world.light_settings.distance = 6.0
img = bpy.data.images.new("thap_ao", AO_RES, AO_RES, alpha=False, float_buffer=False)
img.colorspace_settings.name = "Non-Color"
# nhóm nút "glTF Material Output" để bộ xuất ghi Occlusion
grp = bpy.data.node_groups.get("glTF Material Output") or bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
if not grp.interface.items_tree:
    grp.interface.new_socket("Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
for m in set(me.materials):
    nt = m.node_tree
    tex = nt.nodes.new("ShaderNodeTexImage"); tex.image = img; tex.name = "AO"; tex.location = (-600, -300)
    sep = nt.nodes.new("ShaderNodeSeparateColor"); sep.location = (-300, -300)
    g = nt.nodes.new("ShaderNodeGroup"); g.node_tree = grp; g.location = (0, -300)
    nt.links.new(tex.outputs["Color"], sep.inputs["Color"]); nt.links.new(sep.outputs["Red"], g.inputs["Occlusion"])
    for n in nt.nodes: n.select = False
    tex.select = True; nt.nodes.active = tex
bpy.ops.object.select_all(action="DESELECT"); thap.select_set(True); bpy.context.view_layer.objects.active = thap
scene.render.bake.margin = 6
bpy.ops.object.bake(type="AO")
# làm mềm hạt nhiễu: lọc trung bình 3x3 rất nhẹ ngay trên điểm ảnh
px = list(img.pixels); W = AO_RES
try:
    import numpy as np
    a = np.array(px, dtype=np.float32).reshape(W, W, 4)
    r = a[:, :, 0]; s = r.copy()
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if dx or dy: s += np.roll(np.roll(r, dy, 0), dx, 1)
    r2 = s / 9.0
    r2 = np.clip(0.25 + 0.75 * r2, 0, 1)          # không để góc đen kịt
    a[:, :, 0] = a[:, :, 1] = a[:, :, 2] = r2
    img.pixels = a.ravel().tolist()
except Exception as e:
    print("bo qua lam min:", e)
img.filepath_raw = os.path.join(OUT_DIR, "thap-hoc-tap-ao.png"); img.file_format = "PNG"
os.makedirs(OUT_DIR, exist_ok=True); img.save()
bpy.data.objects.remove(dat, do_unlink=True)

# ---------- xuất .glb ----------
glb = os.path.join(OUT_DIR, "thap-hoc-tap.glb")
bpy.ops.object.select_all(action="DESELECT"); thap.select_set(True)
bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB", use_selection=True, export_yup=True, export_apply=True,
                          export_image_format="JPEG", export_jpeg_quality=88, export_texcoords=True, export_normals=True,
                          export_materials="EXPORT")
data = open(glb, "rb").read()
with open(glb + ".js", "w", encoding="utf-8") as f:
    f.write("// Tạo bởi toa-nha-3d/blender/thap_hoc_tap.py — không sửa tay.\n")
    f.write("window.KDT_GLB = window.KDT_GLB || {}; KDT_GLB[\"thap-hoc-tap\"] = \"" + base64.b64encode(data).decode() + "\";\n")
print("DA XUAT", glb, len(data), "byte")

# ---------- ảnh xem trước ----------
if XEM:
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes["Background"]; bg.inputs["Color"].default_value = (0.55, 0.7, 0.9, 1); bg.inputs["Strength"].default_value = 1.0
    bpy.ops.mesh.primitive_plane_add(size=300, location=(0, 0, -0.01)); bpy.context.active_object.data.materials.append(M["dat"])
    bpy.ops.object.light_add(type="SUN", rotation=(math.radians(50), math.radians(10), math.radians(-30))); bpy.context.active_object.data.energy = 4
    bpy.ops.object.camera_add(location=(42, -62, 26)); cam = bpy.context.active_object
    d = (0 - 42, 2 - (-62), 18 - 26); cam.rotation_euler = (math.atan2(math.hypot(d[0], d[1]), -d[2]), 0, math.atan2(d[1], d[0]) - math.pi / 2)
    cam.data.lens = 35; scene.camera = cam
    MATS["kinh_sang"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0.0
    scene.cycles.samples = 64; scene.render.resolution_x = 1200; scene.render.resolution_y = 900
    scene.render.filepath = os.path.join(HERE, "xem-thap.png"); bpy.ops.render.render(write_still=True)
    print("DA CHUP", scene.render.filepath)
