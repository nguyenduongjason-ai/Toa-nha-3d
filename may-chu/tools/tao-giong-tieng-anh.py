# Tạo giọng đọc (mp3) cho Lớp tiếng Anh cho bé từ public/tieng-anh/bai.json.
# Tiếng Anh: giọng en-US-JennyNeural (đọc chậm cho bé). Tiếng Việt: vi-VN-HoaiMyNeural (không được thì NamMinh).
# Kết quả: public/tieng-anh/am/*.mp3 + public/tieng-anh/am.json (bảng khóa -> tên file, trang tự nạp).
# Đoạn nào đã có và chữ không đổi thì bỏ qua. Cần Internet khi tạo; chạy xong thì không cần nữa.
# LƯU Ý BẢN QUYỀN: edge-tts là dịch vụ không chính thức của Microsoft. Dùng lâu dài/công khai nên chuyển Azure AI Speech
# (cùng tên giọng, có giấy phép) hoặc thu giọng giáo viên thật.
import asyncio, hashlib, json, os, sys

try:
    import edge_tts
except ImportError:
    sys.exit("Chưa cài edge-tts. Chạy:  python -m pip install edge-tts")

HERE = os.path.dirname(os.path.abspath(__file__))
GOC = os.path.join(HERE, "..", "public", "tieng-anh")
OUT = os.path.join(GOC, "am")
os.makedirs(OUT, exist_ok=True)
data = json.load(open(os.path.join(GOC, "bai.json"), encoding="utf-8"))
EN, NU, NAM = "en-US-JennyNeural", "vi-VN-HoaiMyNeural", "vi-VN-NamMinhNeural"


def slug(t):
    import unicodedata
    t = unicodedata.normalize("NFD", t.lower()).replace("đ", "d")
    t = "".join(ch for ch in t if unicodedata.category(ch) != "Mn")
    return "-".join("".join(ch if ch.isalnum() else " " for ch in t).split())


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
    vi = NU if await synth("Xin chào.", NU, thu, "+0%") else NAM
    if os.path.exists(thu):
        os.remove(thu)
    print("Giọng tiếng Việt:", vi)

    viec = []  # (khóa, chữ, giọng, tốc độ)
    for k, w in data["tu"].items():
        viec.append(("en:" + k, w["en"], EN, "-20%"))
        viec.append(("vi:" + k, w["vi"], vi, "-5%"))
    for k, c in data["cau"].items():
        viec.append(("cau:" + k, c["en"], EN, "-15%"))
        viec.append(("cauvi:" + k, c["vi"], vi, "-5%"))
    for chu, tu in data["chu"]:
        viec.append(("abc:" + chu, f"{chu}. {chu} is for {data['tu'][tu]['en']}.", EN, "-20%"))
    # tên các bé (mỗi dòng một tên trong public/tieng-anh/ten-be.txt) để cô gọi tên bằng đúng giọng của cô
    ten_file = os.path.join(GOC, "ten-be.txt")
    if os.path.exists(ten_file):
        for t in open(ten_file, encoding="utf-8").read().splitlines():
            t = t.strip()
            if t and not t.startswith("#"):
                viec.append(("ten:" + slug(t), t + "!", EN, "-10%"))
                for k, c in data.get("coTen", {}).items():   # cả câu có tên bé, đọc liền một hơi cho tự nhiên
                    if not k.startswith("_"):
                        viec.append(("coten:" + k + ":" + slug(t), c["t"].replace("{ten}", t), EN if c["l"] == "en" else vi, "-10%" if c["l"] == "en" else "-3%"))
    for k, c in data["co"].items():
        viec.append(("co:" + k, c["t"], EN if c["l"] == "en" else vi, "-10%" if c["l"] == "en" else "-3%"))

    manifest, loi = {}, []
    sem = asyncio.Semaphore(4)

    async def lam(key, text, voice, rate):
        h = hashlib.md5((voice + "|" + rate + "|" + text).encode("utf-8")).hexdigest()[:8]
        name = key.replace(":", "_") + "-" + h + ".mp3"
        path = os.path.join(OUT, name)
        if not (os.path.exists(path) and os.path.getsize(path) > 500):
            async with sem:
                ok = await synth(text, voice, path, rate)
                await asyncio.sleep(0.4)
            if not ok:
                loi.append(key)
                return
        manifest[key] = name

    await asyncio.gather(*(lam(*v) for v in viec))
    giu = set(manifest.values())
    for f in os.listdir(OUT):
        if f.endswith(".mp3") and f not in giu and not loi:
            os.remove(os.path.join(OUT, f))
    with open(os.path.join(GOC, "am.json"), "w", encoding="utf-8") as f:
        json.dump(dict(sorted(manifest.items())), f, ensure_ascii=False, indent=0)
    print(f"Xong: {len(manifest)}/{len(viec)} đoạn.", ("LỖI: " + ", ".join(loi)) if loi else "")
    # giọng edge-tts ra nhỏ hơn giọng trình duyệt đọc tên bé -> làm to cho đều (cần ffmpeg)
    import subprocess
    subprocess.run([sys.executable, os.path.join(HERE, "lam-to-giong.py")])
    subprocess.run([sys.executable, os.path.join(HERE, "can-bang-giong.py")])   # mọi câu to nhỏ như nhau
    subprocess.run([sys.executable, os.path.join(HERE, "cat-lang-giong.py")])   # bỏ khoảng lặng thừa đầu/cuối để nối tên bé liền mạch


asyncio.run(main())
