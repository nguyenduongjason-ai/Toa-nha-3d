# Tạo giọng đọc (mp3) cho Sở thú của bé từ KDT.ZOO_DATA trong public/kdt-so-thu.js.
# Tiếng Việt: vi-VN-HoaiMyNeural (không được thì NamMinh). Tiếng Anh: en-US-JennyNeural, đọc chậm cho bé (cùng giọng lớp tiếng Anh).
# Kết quả: public/so-thu/*.mp3 + public/so-thu/manifest.js (KDT.ZOO_AUDIO). Đoạn nào văn bản không đổi thì bỏ qua.
# LƯU Ý BẢN QUYỀN: edge-tts dùng dịch vụ không chính thức của Microsoft; dùng công khai lâu dài nên chuyển Azure AI Speech hoặc giọng người thật.
import asyncio, hashlib, json, os, re, sys
try:
    import edge_tts
except ImportError:
    sys.exit("Chưa cài edge-tts. Chạy:  python -m pip install edge-tts")

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "..", "public", "kdt-so-thu.js")
OUT = os.path.join(HERE, "..", "public", "so-thu")
os.makedirs(OUT, exist_ok=True)
js = open(SRC, encoding="utf-8").read()
data = json.loads(re.search(r"/\*JSON\*/(.*?)/\*END\*/", js, re.S).group(1))
EN, NU, NAM = "en-US-JennyNeural", "vi-VN-HoaiMyNeural", "vi-VN-NamMinhNeural"

items = [("x:chao", data["chao"], "vi"), ("x:tem", data["tem"], "vi"), ("x:du", data["du"], "vi"), ("x:dung", data["dung"], "vi"), ("x:an", data["an"], "vi")]
for a in data["animals"]:
    items.append(("vi:" + a["id"], a["vi"], "vi"))
    items.append(("en:" + a["id"], a["en"], "en"))
    items.append(("tim:" + a["id"], "Bé hãy đi tìm " + a["ten"].lower() + " nhé!", "vi"))


async def synth(text, voice, path, rate):
    for _ in range(5):
        try:
            await edge_tts.Communicate(text, voice, rate=rate).save(path)
            if os.path.getsize(path) > 500:
                return True
        except Exception:
            pass
        await asyncio.sleep(3)
    return False


async def main():
    thu = os.path.join(OUT, "_thu.mp3")
    nu_ok = await synth("Xin chào.", NU, thu, "-4%")
    if os.path.exists(thu):
        os.remove(thu)
    vi = NU if nu_ok else NAM
    print("Giọng tiếng Việt:", vi)
    manifest, loi = {}, 0
    for key, text, lang in items:
        voice, rate = (EN, "-15%") if lang == "en" else (vi, "-6%")
        h = hashlib.md5((voice + "|" + rate + "|" + text).encode("utf-8")).hexdigest()[:8]
        name = re.sub(r"[^a-z0-9-]", "_", key.lower()) + "-" + h + ".mp3"
        path = os.path.join(OUT, name)
        if not (os.path.exists(path) and os.path.getsize(path) > 500):
            ok = await synth(text, voice, path, rate)
            await asyncio.sleep(1.0)
            print(("  tạo " if ok else "  LỖI ") + name)
            if not ok:
                loi += 1
                continue
        manifest[key] = name
    giu = set(manifest.values())
    for f in os.listdir(OUT):
        if f.endswith(".mp3") and f not in giu:
            os.remove(f and os.path.join(OUT, f))
    with open(os.path.join(OUT, "manifest.js"), "w", encoding="utf-8") as fo:
        fo.write("// Tạo tự động bởi tools/tao-giong-so-thu.py, đừng sửa tay.\nKDT.ZOO_AUDIO = " + json.dumps(manifest, ensure_ascii=False, indent=0) + ";\n")
    print("Xong:", len(manifest), "đoạn,", loi, "lỗi")
    return 1 if loi else 0

sys.exit(asyncio.run(main()))
