# Tải giọng người thật (Lingua Libre trên Wikimedia Commons, CC BY-SA 4.0) cho các TỪ tiếng Nga trong khoá.
# Chạy (từ thư mục may-chu): python tools/tai-giong-nga.py
# Đọc: public/tieng-nga/bai.json (từ vựng) + danh sách chữ cái/thẻ trong tools/tu-nga-them.json (nếu có).
# Ghi: public/tieng-nga/giong/<mã>.wav + public/tieng-nga/giong.json  và  tu-lieu/nguon-mo/TIENG-NGA-GIONG.md (ghi công người đọc).
# Mỗi từ chọn 1 người đọc; ưu tiên ít người nhất có thể để giọng đều. Từ không có thì để máy đọc.
import json, re, sys, time, pathlib, urllib.parse, urllib.request, urllib.error, hashlib, collections

GOC = pathlib.Path(__file__).resolve().parents[1]
PUB = GOC / "public" / "tieng-nga"
RA = PUB / "giong"
UA = "tieng-nga-study/1.0 (educational; open-license audio)"
API = "https://commons.wikimedia.org/w/api.php"
KIRIN = re.compile(r"[а-яёА-ЯЁ]")
KHONG_TAI = "--khong-tai" in sys.argv   # chỉ ghi nhận các file đã tải về (không gọi máy chủ), để dùng ngay phần đã có


def bo_dau(t):
    return t.replace("́", "").strip().lower()


def goi(url, **q):
    """Gọi một địa chỉ. Gặp 429 (bị giới hạn tốc độ) thì nghỉ ĐÚNG số giây máy chủ yêu cầu rồi mới thử lại, không dồn dập."""
    if q:
        url += "?" + urllib.parse.urlencode(q)
    for lan in range(4):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=25).read()
        except urllib.error.HTTPError as e:
            if e.code == 429:
                cho = min(int(e.headers.get("Retry-After", "600") or 600), 900) + 30
                print("  bị giới hạn tốc độ (429), nghỉ", cho, "giây", flush=True); time.sleep(cho)
            elif e.code in (404, 410):
                raise RuntimeError("không có file " + url)
            else:
                time.sleep(5 + lan * 10)
        except Exception:
            time.sleep(5 + lan * 10)
    raise RuntimeError("không gọi được " + url)


def ung_vien(tu):
    """Các file Lingua Libre đọc đúng từ này: [(người đọc, tiêu đề file)]"""
    d = json.loads(goi(API, action="query", list="search", srnamespace=6, srlimit=40, format="json",
                       srsearch='"LL-Q7737 (rus)" intitle:"-%s.wav"' % tu))
    kq = []
    for h in d["query"]["search"]:
        m = re.fullmatch(r"File:LL-Q7737 \(rus\)-([^-]+)-(.+)\.wav", h["title"])
        if m and m.group(2).strip().lower() == tu:
            kq.append((m.group(1), h["title"]))
    return kq


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    bai = json.loads((PUB / "bai.json").read_text(encoding="utf-8"))
    tu = {}
    for b in bai["bai"]:
        for w in b["tu_vung"]:
            tu[bo_dau(w["tu"])] = 1
    them = GOC / "tools" / "tu-nga-them.json"
    if them.exists():
        for w in json.loads(them.read_text(encoding="utf-8")):
            tu[bo_dau(w)] = 1
    # cụm nhiều chữ (xin chào bạn…) không có trong Lingua Libre: chỉ lấy từ đơn
    don = sorted(w for w in tu if KIRIN.search(w) and " " not in w)
    print("từ đơn cần tìm:", len(don))
    cache_f = GOC / "tools" / "_cache-giong.json"   # kết quả tìm đã có, để chạy lại thì đi tiếp, không gọi lại từ đầu
    cu = json.loads(cache_f.read_text(encoding="utf-8")) if cache_f.exists() else {}
    for i, w in enumerate(don):
        if w in cu: continue
        try:
            cu[w] = ung_vien(w)
        except RuntimeError:
            print("  bị chặn tạm ở", w, "- nghỉ 90 giây rồi thử lại"); time.sleep(90)
            try: cu[w] = ung_vien(w)
            except RuntimeError: print("  bỏ qua", w); continue
        cache_f.write_text(json.dumps(cu, ensure_ascii=False), encoding="utf-8")
        time.sleep(1.2)
        if i % 25 == 0: print("  đã tìm", i, "/", len(don), flush=True)
    don = [w for w in don if w in cu]
    # chọn người đọc phủ nhiều từ nhất, rồi người kế tiếp cho các từ còn lại
    con = {w for w in don if cu[w]}
    chon = {}
    while con:
        dem = collections.Counter(n for w in con for n, _ in cu[w])
        ng = dem.most_common(1)[0][0]
        for w in list(con):
            for n, t in cu[w]:
                if n == ng:
                    chon[w] = (n, t); con.discard(w); break
    RA.mkdir(parents=True, exist_ok=True)
    cu_json = {}
    cu_file = PUB / "giong.json"
    if cu_file.exists():
        cu_json = json.loads(cu_file.read_text(encoding="utf-8"))
    # lấy địa chỉ file hàng loạt (50 file/lần) rồi tải thẳng từ upload.wikimedia.org, nhanh hơn và ít bị chặn hơn Special:FilePath
    url = {}
    tieu = sorted({t for _, t in chon.values()})
    for i in range(0, 0 if KHONG_TAI else len(tieu), 10):
        d = json.loads(goi(API, action="query", prop="imageinfo", iiprop="url", format="json", titles="|".join(tieu[i:i + 10])))
        for pg in d["query"]["pages"].values():
            if pg.get("imageinfo"): url[pg["title"]] = pg["imageinfo"][0]["url"]
        time.sleep(0.5)
        if i % 50 == 0: print('  địa chỉ file', i, '/', len(tieu), flush=True)
    print('  có địa chỉ', len(url), 'file; bắt đầu tải', flush=True)
    for w, (n, t) in sorted(chon.items()):
        ma = hashlib.sha1(t.encode()).hexdigest()[:10]
        f = RA / (ma + ".wav")
        if not f.exists() and not KHONG_TAI:
            u = url.get(t.replace("_", " "))
            if not u: print("  không có địa chỉ cho", w); continue
            try:
                f.write_bytes(goi(u)); time.sleep(4)   # tải chậm, 1 file/4 giây, để không làm phiền máy chủ Wikimedia
            except RuntimeError:
                print("  không tải được", w, "- bỏ qua, chạy lại sau sẽ thử tiếp"); time.sleep(20); continue
        if f.exists(): cu_json[w] = {"f": ma + ".wav", "ng": n, "t": t[5:]}
    cu_file.write_text(json.dumps(cu_json, ensure_ascii=False, indent=0), encoding="utf-8")
    thieu = [w for w in don if w not in cu_json]   # chưa có file âm thanh (chưa tìm thấy hoặc chưa tải xong)
    ng = collections.Counter(v["ng"] for v in cu_json.values())
    md = ["# Giọng đọc tiếng Nga: Lingua Libre (Wikimedia Commons)", "",
          "Giấy phép: Creative Commons Attribution-ShareAlike 4.0 (CC BY-SA 4.0). Tác giả là các tình nguyện viên đọc trên Lingua Libre.",
          "Nguồn: https://lingualibre.org · https://commons.wikimedia.org (tên file `LL-Q7737 (rus)-<người đọc>-<từ>.wav`).",
          "Tạo bằng tools/tai-giong-nga.py. Muốn dùng lại file thì phải ghi công người đọc và giữ giấy phép CC BY-SA 4.0 cho phần âm thanh.", "",
          "## Số từ theo người đọc", ""] + ["- %s: %d từ" % (n, c) for n, c in ng.most_common()] + ["", "## Từ → file gốc", ""]
    md += ["- %s → %s (người đọc: %s)" % (w, v["t"], v["ng"]) for w, v in sorted(cu_json.items())]
    md += ["", "## Chưa có giọng người thật (máy đọc thay)", "", ", ".join(thieu) or "(không)"]
    out = GOC.parent / "tu-lieu" / "nguon-mo" / "TIENG-NGA-GIONG.md"
    out.write_text("\n".join(md) + "\n", encoding="utf-8")
    tong = sum(f.stat().st_size for f in RA.glob("*.wav"))
    print("Có giọng:", len(cu_json), "/", len(don), "từ,", len(ng), "người đọc,", round(tong / 1e6, 1), "MB. Thiếu:", len(thieu))


if __name__ == "__main__":
    main()
