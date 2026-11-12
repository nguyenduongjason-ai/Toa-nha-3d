# Tạo file âm thanh tiếng Việt (mp3) cho Hành trình Amway từ tools/van-ban.json.
# Dùng giọng thần kinh của dịch vụ đọc văn bản của Microsoft Edge qua gói edge-tts (cần Internet khi tạo; chạy xong không cần nữa).
# Kết quả: public/giong/*.mp3 và public/giong/manifest.js (bảng khóa -> tên file, trang tự nạp).
# Đoạn nào đã tạo và văn bản không đổi thì bỏ qua (xóa file mp3 nếu muốn tạo lại).
# LƯU Ý BẢN QUYỀN: edge-tts dùng dịch vụ không chính thức của Microsoft. Nếu dùng thương mại/công khai lâu dài, nên chuyển sang
# Azure AI Speech (có giấy phép rõ ràng, cùng các giọng vi-VN-HoaiMyNeural và vi-VN-NamMinhNeural) hoặc thu giọng người thật.
import asyncio, hashlib, json, os, sys

try:
    import edge_tts
except ImportError:
    sys.exit("Chưa cài edge-tts. Chạy:  python -m pip install edge-tts")

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "public", "giong")
os.makedirs(OUT, exist_ok=True)
items = json.load(open(os.path.join(HERE, "van-ban.json"), encoding="utf-8"))
NU, NAM = "vi-VN-HoaiMyNeural", "vi-VN-NamMinhNeural"


async def synth(text, voice, path, rate="-4%"):
    for lan in range(5):
        try:
            await edge_tts.Communicate(text, voice, rate=rate).save(path)
            if os.path.getsize(path) > 500:
                return True
        except Exception as e:  # NoAudioReceived, mạng chập chờn...
            err = type(e).__name__
        await asyncio.sleep(3)
    return False


async def main():
    # giọng nữ đôi khi bị từ chối: thử một câu, không được thì dùng giọng nam cho toàn bộ để các trạm đồng nhất
    thu = os.path.join(OUT, "_thu.mp3")
    nu_ok = await synth("Xin chào.", NU, thu)
    if os.path.exists(thu):
        os.remove(thu)
    narrator = NU if nu_ok else NAM
    print("Giọng dẫn chuyện:", narrator, "" if nu_ok else "(giọng nữ HoaiMy hiện không dùng được, dùng giọng nam NamMinh)")
    manifest, loi = {}, 0
    for it in items:
        if it["gt"] == "story":
            voice = narrator
        else:                       # hướng dẫn viên: nữ -> HoaiMy, nam -> NamMinh; nếu nữ không dùng được thì dùng giọng dẫn chuyện
            voice = (NU if nu_ok else NAM) if it["gt"] == "f" else NAM
        h = hashlib.md5((voice + "|" + it["text"]).encode("utf-8")).hexdigest()[:8]
        name = it["key"] + "-" + h + ".mp3"
        path = os.path.join(OUT, name)
        if not (os.path.exists(path) and os.path.getsize(path) > 500):
            ok = await synth(it["text"], voice, path)
            await asyncio.sleep(1.2)          # nghỉ giữa các lần gọi để dịch vụ không từ chối
            print(("  tạo " if ok else "  LỖI ") + name)
            if not ok:
                loi += 1
                continue
        manifest[it["key"]] = name
    # dọn các file cũ không còn trong bảng
    giu = set(manifest.values())
    for f in os.listdir(OUT):
        if f.endswith(".mp3") and f not in giu:
            os.remove(os.path.join(OUT, f))
    with open(os.path.join(OUT, "manifest.js"), "w", encoding="utf-8") as f:
        f.write("// Do tools/tao-giong.py tạo; đừng sửa tay.\nKDT.AMWAY_AUDIO = " + json.dumps(manifest, ensure_ascii=False, indent=1) + ";\n")
    tong = sum(os.path.getsize(os.path.join(OUT, v)) for v in manifest.values())
    print("Xong: %d/%d đoạn, %.1f MB, lỗi %d" % (len(manifest), len(items), tong / 1e6, loi))


asyncio.run(main())
