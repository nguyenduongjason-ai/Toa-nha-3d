# Cân bằng độ to giọng cô: mọi mp3 trong public/tieng-anh/am có phần LỜI NÓI cùng một mức (MUC dB),
# để bé nghe từ đơn ("apple"), câu tiếng Việt, lời khen... to nhỏ như nhau (trước đây chênh nhau tới 10 dB).
# Cách đo: bỏ hết khoảng lặng (dưới -45 dB) rồi lấy mức trung bình; tăng/giảm cho bằng MUC, có bộ chặn đỉnh để không rè.
# File đã cân bằng ghi vào am/.da-can-bang (chạy lại bao nhiêu lần cũng được). Chạy sau lam-to-giong.py.
# Cần ffmpeg. Chạy:  python tools\can-bang-giong.py      (thêm --do để chỉ đo, không sửa)
import glob, os, re, shutil, statistics, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
AM = os.path.join(HERE, "..", "public", "tieng-anh", "am")
DAU = os.path.join(AM, ".da-can-bang")
MUC = -15.0          # dB, mức trung bình của phần lời nói
LANG = "silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_threshold=-45dB:stop_duration=0.05"


def tim_ffmpeg():
    f = shutil.which("ffmpeg")
    if f:
        return f
    for f in glob.glob(os.path.expandvars(r"%LOCALAPPDATA%\Microsoft\WinGet\Packages\*FFmpeg*\*\bin\ffmpeg.exe")):
        return f
    sys.exit("Không thấy ffmpeg. Cài bằng:  winget install Gyan.FFmpeg")


FF = tim_ffmpeg()


def muc_loi(path):
    r = subprocess.run([FF, "-hide_banner", "-i", path, "-af", LANG + ",volumedetect", "-f", "null", "-"], capture_output=True)
    m = re.search(r"mean_volume: (-?[\d.]+) dB", r.stderr.decode("utf-8", "ignore"))
    return float(m.group(1)) if m else None


def main():
    chi_do = "--do" in sys.argv
    da = set(open(DAU, encoding="utf-8").read().split()) if os.path.exists(DAU) else set()
    tat = sorted(f for f in os.listdir(AM) if f.endswith(".mp3") and not f.startswith("_"))
    viec = tat if chi_do else [f for f in tat if f not in da]

    def lam(ten):
        goc = os.path.join(AM, ten)
        m = muc_loi(goc)
        if m is None:
            return ten, None, None
        if chi_do:
            return ten, m, m
        tang = MUC - m
        tam = os.path.join(AM, "_tam_" + ten)
        r = subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-y", "-i", goc, "-af",
                            f"volume={tang:.2f}dB,alimiter=limit=0.89:level=false",
                            "-ar", "24000", "-ac", "1", "-b:a", "64k", tam], capture_output=True)
        if r.returncode != 0 or not os.path.exists(tam) or os.path.getsize(tam) < 500:
            if os.path.exists(tam):
                os.remove(tam)
            return ten, m, None
        os.replace(tam, goc)
        return ten, m, muc_loi(goc)

    with ThreadPoolExecutor(6) as ex:
        kq = list(ex.map(lam, viec))
    xong = [k for k in kq if k[2] is not None]
    if not chi_do and xong:
        with open(DAU, "a", encoding="utf-8") as f:
            for t, _, _ in xong:
                f.write(t + "\n")
    truoc = [k[1] for k in kq if k[1] is not None]
    sau = [k[2] for k in xong]
    if truoc:
        print("Trước: thấp %.1f, cao %.1f, chênh %.1f dB" % (min(truoc), max(truoc), max(truoc) - min(truoc)))
    if sau and not chi_do:
        print("Sau:   thấp %.1f, cao %.1f, chênh %.1f dB, giữa %.1f" % (min(sau), max(sau), max(sau) - min(sau), statistics.median(sau)))
    loi = [k[0] for k in kq if k[2] is None]
    print(("Đã cân bằng %d file mới (đã làm từ trước: %d)." % (len(xong), len(da))) if not chi_do else "Chỉ đo, không sửa.",
          ("LỖI: " + ", ".join(loi[:10])) if loi else "")


if __name__ == "__main__":
    main()
