# Cắt khoảng lặng thừa ở đầu và cuối mp3 giọng cô (public/tieng-anh/am).
# edge-tts để sẵn khoảng 0.27 giây lặng ở đầu và gần 1 giây lặng ở cuối mỗi câu, nên khi nối "Giỏi lắm!" + tên bé
# (tên do máy đọc) thì bé phải chờ hơn 1 giây. Cắt còn ĐAU giây ở đầu, CUOI giây ở cuối; nhịp nghỉ giữa các câu do trang
# tự đặt (dấu "-" trong tieng-anh.js), không dựa vào khoảng lặng trong file nữa.
# File đã cắt ghi vào am/.da-cat-lang. Tự chạy trong TaoGiongTiengAnh.bat (sau lam-to-giong.py, can-bang-giong.py).
import glob, os, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
AM = os.path.join(HERE, "..", "public", "tieng-anh", "am")
DAU = os.path.join(AM, ".da-cat-lang")
DAU_GIU, CUOI_GIU, NGUONG = 0.04, 0.08, "-50dB"
LOC = (f"silenceremove=start_periods=1:start_threshold={NGUONG}:start_silence={DAU_GIU},"
       f"areverse,silenceremove=start_periods=1:start_threshold={NGUONG}:start_silence={CUOI_GIU},areverse")


def tim_ffmpeg():
    f = shutil.which("ffmpeg")
    if f:
        return f
    for f in glob.glob(os.path.expandvars(r"%LOCALAPPDATA%\Microsoft\WinGet\Packages\*FFmpeg*\*\bin\ffmpeg.exe")):
        return f
    sys.exit("Không thấy ffmpeg. Cài bằng:  winget install Gyan.FFmpeg")


FF = tim_ffmpeg()


def main():
    da = set(open(DAU, encoding="utf-8").read().split()) if os.path.exists(DAU) else set()
    viec = sorted(f for f in os.listdir(AM) if f.endswith(".mp3") and not f.startswith("_") and f not in da)

    def lam(ten):
        goc, tam = os.path.join(AM, ten), os.path.join(AM, "_tam_" + ten)
        r = subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-y", "-i", goc, "-af", LOC,
                            "-ar", "24000", "-ac", "1", "-b:a", "64k", tam], capture_output=True)
        if r.returncode != 0 or not os.path.exists(tam) or os.path.getsize(tam) < 500:
            if os.path.exists(tam):
                os.remove(tam)
            return ten, False
        os.replace(tam, goc)
        return ten, True

    with ThreadPoolExecutor(6) as ex:
        kq = list(ex.map(lam, viec))
    xong = [t for t, ok in kq if ok]
    if xong:
        with open(DAU, "a", encoding="utf-8") as f:
            f.write("".join(t + "\n" for t in xong))
    loi = [t for t, ok in kq if not ok]
    print("Cắt khoảng lặng xong %d/%d file mới (đã làm từ trước: %d)." % (len(xong), len(viec), len(da)), ("LỖI: " + ", ".join(loi[:10])) if loi else "")


if __name__ == "__main__":
    main()
