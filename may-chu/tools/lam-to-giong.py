# Làm to giọng cô (mp3 trong public/tieng-anh/am) cho ngang giọng trình duyệt đọc tên bé.
# Giọng edge-tts ra khá nhỏ (đỉnh chỉ khoảng -6 dB). Ở đây nén nhẹ (như đài phát thanh) rồi kéo đỉnh lên -1 dB:
# phần lời nói to thêm khoảng 6-7 dB mà không bị rè.
# File nào đã làm rồi thì ghi vào am/.da-lam-to để lần sau bỏ qua (chạy lại bao nhiêu lần cũng được).
# Cần ffmpeg. Chạy:  python tools\lam-to-giong.py
import glob, os, re, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
AM = os.path.join(HERE, "..", "public", "tieng-anh", "am")
DAU = os.path.join(AM, ".da-lam-to")
NEN = "acompressor=threshold=0.08:ratio=4:attack=3:release=120:makeup=1"
DINH = -1.0  # dB


def tim_ffmpeg():
    f = shutil.which("ffmpeg")
    if f:
        return f
    for f in glob.glob(os.path.expandvars(r"%LOCALAPPDATA%\Microsoft\WinGet\Packages\*FFmpeg*\*\bin\ffmpeg.exe")):
        return f
    sys.exit("Không thấy ffmpeg. Cài bằng:  winget install Gyan.FFmpeg")


def main():
    ff = tim_ffmpeg()
    da = set(open(DAU, encoding="utf-8").read().split()) if os.path.exists(DAU) else set()
    viec = sorted(f for f in os.listdir(AM) if f.endswith(".mp3") and not f.startswith("_") and f not in da)

    def lam(ten):
        goc, tam = os.path.join(AM, ten), os.path.join(AM, "_tam_" + ten)
        wav = tam[:-4] + ".wav"
        r = subprocess.run([ff, "-hide_banner", "-loglevel", "error", "-y", "-i", goc, "-af", NEN, wav], capture_output=True)
        if r.returncode == 0:
            d = subprocess.run([ff, "-hide_banner", "-i", wav, "-af", "volumedetect", "-f", "null", "-"], capture_output=True)
            m = re.search(r"max_volume: (-?[\d.]+) dB", d.stderr.decode("utf-8", "ignore"))
            tang = max(0.0, DINH - float(m.group(1))) if m else 0.0
            r = subprocess.run([ff, "-hide_banner", "-loglevel", "error", "-y", "-i", wav, "-af",
                                f"volume={tang:.1f}dB,alimiter=limit=0.89:level=false",
                                "-ar", "24000", "-ac", "1", "-b:a", "64k", tam], capture_output=True)
        if os.path.exists(wav):
            os.remove(wav)
        if r.returncode == 0 and os.path.exists(tam) and os.path.getsize(tam) > 500:
            os.replace(tam, goc)
            return ten
        if os.path.exists(tam):
            os.remove(tam)
        print("LỖI:", ten, r.stderr.decode("utf-8", "ignore")[:200])
        return None

    with ThreadPoolExecutor(6) as ex:
        xong = [t for t in ex.map(lam, viec) if t]
    con = {f for f in os.listdir(AM) if f.endswith(".mp3")}
    with open(DAU, "w", encoding="utf-8") as f:
        f.write("\n".join(sorted((da | set(xong)) & con)))
    print(f"Làm to xong {len(xong)}/{len(viec)} file mới (đã làm từ trước: {len(da & con)}).")


if __name__ == "__main__":
    main()
