"""Đóng gói mô hình thú tải từ Sketchfab (glTF + bin + ảnh) thành MỘT tệp .glb nhẹ cho Sở thú.
- chỉ giữ các hoạt ảnh cần (đi / đứng / ăn ...), bỏ phần còn lại (voi có 28 hoạt ảnh nặng ~5 MB)
- thu ảnh màu về <= 1024 px (JPEG), bỏ bản đồ pháp tuyến / kim loại (không cần cho kiểu low poly)
- chuyển 'specular-glossiness' của ngựa vằn sang màu cơ bản
Chạy:  F:\\video-ai\\venv\\Scripts\\python.exe -I dong_goi.py   (cần Pillow). Đầu ra: ../may-chu/public/so-thu/thu/<loài>-a.glb
"""
import json, struct, io, os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, "..", "may-chu", "public", "so-thu", "thu"))
MAXTEX = 1024
# loài -> hoạt ảnh giữ lại (tên trong tệp gốc) ; đổi tên theo vai trò: idle / walk / eat
KEEP = {
    "voi": {"idle": "TRS|idle", "walk": "TRS|walk", "eat": "TRS|eating"},
    "ngua-van": {"idle": "Idle01", "walk": "Trot", "eat": "Eating"},
    "chim-canh-cut": {"idle": "Idle", "walk": "Walk", "swim": "Penguin swim"},
    "ho": {"walk": "Run"},
    "huou": {"walk": "Take 01"},
    "tho": {"walk": "Take 001"},
    "hong-hac": {"idle": "Animation"},
}


def pad4(b, fill=b"\0"):
    return b + fill * ((4 - len(b) % 4) % 4)


def pack(loai, keep):
    d = os.path.join(HERE, loai)
    g = json.load(open(os.path.join(d, "scene.gltf"), encoding="utf8"))
    bin_ = open(os.path.join(d, "scene.bin"), "rb").read()
    # --- hoạt ảnh giữ lại
    byname = {a.get("name"): a for a in g.get("animations", [])}
    anims = []
    for role, name in keep.items():
        a = dict(byname[name]); a["name"] = role; anims.append(a)
    g["animations"] = anims
    # --- vật liệu: chỉ giữ màu cơ bản
    keep_tex = []
    def tex_idx(t):
        if t is None: return None
        i = t["index"]
        if i not in keep_tex: keep_tex.append(i)
        return keep_tex.index(i)
    for m in g.get("materials", []):
        ext = m.get("extensions", {})
        pbr = m.setdefault("pbrMetallicRoughness", {})
        sg = ext.get("KHR_materials_pbrSpecularGlossiness")
        if sg:
            if "diffuseTexture" in sg: pbr["baseColorTexture"] = sg["diffuseTexture"]
            if "diffuseFactor" in sg: pbr["baseColorFactor"] = sg["diffuseFactor"]
        m["extensions"] = {}
        m.pop("extensions")
        pbr.pop("metallicRoughnessTexture", None)
        pbr["metallicFactor"] = 0.0; pbr["roughnessFactor"] = 0.9
        m.pop("normalTexture", None); m.pop("occlusionTexture", None); m.pop("emissiveTexture", None)
        if "baseColorTexture" in pbr:
            pbr["baseColorTexture"] = {"index": tex_idx(pbr["baseColorTexture"]), "texCoord": pbr["baseColorTexture"].get("texCoord", 0)}
    old_tex = g.get("textures", [])
    g["textures"] = [dict(old_tex[i]) for i in keep_tex]
    g.pop("extensionsUsed", None); g.pop("extensionsRequired", None)
    # --- ảnh: nén lại
    keep_img = []
    for t in g["textures"]:
        i = t["source"]
        if i not in keep_img: keep_img.append(i)
        t["source"] = keep_img.index(i)
    old_img = g.get("images", [])
    new_images, blobs = [], []
    new_images, blobs = [], []
    all_opaque = True
    for i in keep_img:
        im = Image.open(os.path.join(d, old_img[i]["uri"]))
        im.thumbnail((MAXTEX, MAXTEX))
        has_alpha = im.mode in ("RGBA", "LA", "P") and im.convert("RGBA").getchannel("A").getextrema()[0] < 250
        buf = io.BytesIO()
        if not has_alpha:
            im.convert("RGB").save(buf, "JPEG", quality=82); mime = "image/jpeg"
        else:
            all_opaque = False
            im.convert("RGBA").save(buf, "PNG", optimize=True); mime = "image/png"
        blobs.append((buf.getvalue(), mime))
    if all_opaque:
        for m in g["materials"]: m.pop("alphaMode", None); m.pop("alphaCutoff", None)
    # --- gom accessor đang dùng
    used = []
    def acc(i):
        if i is None: return None
        if i not in used: used.append(i)
        return used.index(i)
    for me in g["meshes"]:
        for p in me["primitives"]:
            p["attributes"] = {k: acc(v) for k, v in p["attributes"].items()}
            if "indices" in p: p["indices"] = acc(p["indices"])
            if "targets" in p: p["targets"] = [{k: acc(v) for k, v in t.items()} for t in p["targets"]]
    for s in g.get("skins", []):
        if "inverseBindMatrices" in s: s["inverseBindMatrices"] = acc(s["inverseBindMatrices"])
    for a in g["animations"]:
        for s in a["samplers"]:
            s["input"] = acc(s["input"]); s["output"] = acc(s["output"])
    old_acc = g["accessors"]
    new_acc = [dict(old_acc[i]) for i in used]
    # --- dựng lại bin: accessor không xen kẽ (không byteStride) được chép riêng đúng đoạn cần; xen kẽ giữ nguyên cả view
    NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT2": 4, "MAT3": 9, "MAT4": 16}
    CS = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}
    out_bin = b""; new_bv = []; shared = {}
    for a in new_acc:
        assert "sparse" not in a
        v = g["bufferViews"][a["bufferView"]]; base = v.get("byteOffset", 0)
        es = a["count"] and NC[a["type"]] * CS[a["componentType"]]
        if v.get("byteStride") and v["byteStride"] != es:
            if a["bufferView"] not in shared:
                data = bin_[base:base + v["byteLength"]]
                out_bin = pad4(out_bin); nv = dict(v); nv["byteOffset"] = len(out_bin); nv["buffer"] = 0
                out_bin += data; new_bv.append(nv); shared[a["bufferView"]] = len(new_bv) - 1
            a["bufferView"] = shared[a["bufferView"]]
        else:
            n = a["count"] * NC[a["type"]] * CS[a["componentType"]]
            o = base + a.get("byteOffset", 0)
            out_bin = pad4(out_bin)
            nv = {"buffer": 0, "byteOffset": len(out_bin), "byteLength": n}
            if "target" in v: nv["target"] = v["target"]
            out_bin += bin_[o:o + n]; new_bv.append(nv)
            a["bufferView"] = len(new_bv) - 1; a.pop("byteOffset", None)
    for blob, mime in blobs:
        out_bin = pad4(out_bin)
        new_bv.append({"buffer": 0, "byteOffset": len(out_bin), "byteLength": len(blob)})
        new_images.append({"bufferView": len(new_bv) - 1, "mimeType": mime})
        out_bin += blob
    out_bin = pad4(out_bin)
    g["accessors"] = new_acc; g["bufferViews"] = new_bv; g["images"] = new_images
    g["buffers"] = [{"byteLength": len(out_bin)}]
    if not new_images: g.pop("images"); g.pop("textures")
    js = pad4(json.dumps(g, separators=(",", ":")).encode("utf8"), b" ")
    total = 12 + 8 + len(js) + 8 + len(out_bin)
    path = os.path.join(OUT, loai + "-a.glb")
    with open(path, "wb") as f:
        f.write(struct.pack("<4sII", b"glTF", 2, total))
        f.write(struct.pack("<I4s", len(js), b"JSON")); f.write(js)
        f.write(struct.pack("<I4s", len(out_bin), b"BIN\0")); f.write(out_bin)
    print("%-14s %7.0f KB  hoat anh: %s" % (loai, total / 1024, ",".join(keep)))


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for k, v in KEEP.items():
        pack(k, v)
