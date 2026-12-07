# Dựng 2 lớp phát âm (giọng Anh–Mỹ): public/phat-am/du-lieu.json + public/phat-am/am/*.mp3
# Nội dung chữ: ../noi-dung-nhap/phat-am/noi_dung.py (sửa ở đó).
# Âm thanh: ƯU TIÊN GIỌNG NGƯỜI THẬT, theo thứ tự
#   1) Wikimedia Commons "En-us-<từ>.ogg" (bản ghi giọng Mỹ của Wiktionary)
#   2) Lingua Libre "LL-Q1860 (eng)-<người đọc>-<từ>.wav" (tình nguyện viên, có thể không phải giọng Mỹ)
#   3) không có -> trang để máy đọc và ghi rõ "máy đọc"
# Âm mẫu IPA: tệp "<tên âm>.ogg" trên Commons (CC BY-SA). Commons có sẵn bản .mp3 nên iPhone phát được.
# Phiên âm: CMUdict (giấy phép kiểu BSD), đổi ARPAbet -> IPA giọng Mỹ.
# Chạy (trong may-chu):  python -I tools/xay-phat-am.py      (chạy lại chỉ tải phần còn thiếu)
import html, json, pathlib, re, runpy, sys, time, urllib.parse, urllib.request

GOC = pathlib.Path(__file__).resolve().parents[1]
ND = GOC.parent / "noi-dung-nhap" / "phat-am" / "noi_dung.py"
THO = GOC.parent / "tu-lieu" / "nguon-mo"
RA = GOC / "public" / "phat-am"
AM_DIR = RA / "am"
UA = {"User-Agent": "toa-nha-tri-thuc-edu/1.0 (non-commercial pronunciation lessons)"}
API = "https://commons.wikimedia.org/w/api.php?"


def lay(url, tep=None, thu=8):
    if tep and tep.exists():
        return tep.read_bytes()
    for lan in range(thu):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90) as r:
                b = r.read()
            if tep:
                tep.parent.mkdir(parents=True, exist_ok=True); tep.write_bytes(b)
            return b
        except Exception as e:
            if lan == thu - 1: raise
            cho = 2 + 3 * lan
            if getattr(e, "code", 0) == 429:          # Wikimedia báo gửi quá nhanh: chờ theo Retry-After
                try: cho = max(cho, int(e.headers.get("Retry-After", "30")))
                except Exception: cho = 30
                print("   (Wikimedia bảo chờ", cho, "giây)")
            time.sleep(cho)


def api(**p):
    p.update(format="json", formatversion="2")
    return json.loads(lay(API + urllib.parse.urlencode(p)))


# ---------- CMUdict -> IPA ----------
NGUYEN = {"IY": "i", "IH": "ɪ", "EH": "ɛ", "AE": "æ", "AA": "ɑ", "AO": "ɔ", "UH": "ʊ", "UW": "u",
          "EY": "eɪ", "AY": "aɪ", "OY": "ɔɪ", "AW": "aʊ", "OW": "oʊ"}
PHU = {"P": "p", "B": "b", "T": "t", "D": "d", "K": "k", "G": "g", "F": "f", "V": "v", "TH": "θ", "DH": "ð",
       "S": "s", "Z": "z", "SH": "ʃ", "ZH": "ʒ", "HH": "h", "CH": "tʃ", "JH": "dʒ", "M": "m", "N": "n",
       "NG": "ŋ", "L": "l", "R": "r", "W": "w", "Y": "j"}
ONSET2 = {"pl", "bl", "kl", "gl", "fl", "sl", "pr", "br", "tr", "dr", "kr", "gr", "fr", "θr", "ʃr", "sp", "st", "sk",
          "sm", "sn", "sw", "tw", "kw", "dw", "pj", "bj", "kj", "fj", "mj", "hj"}
ONSET3 = {"spl", "spr", "str", "skr", "skw"}


def cmu_ipa(phones):
    seg = []  # (ipa, la_nguyen_am, nhan)
    for ph in phones:
        g, so = re.match(r"([A-Z]+)(\d?)", ph).groups()
        if g == "AH": seg.append(("ʌ" if so in "12" and so else "ə", True, so == "1"))
        elif g == "ER": seg.append(("ɝ" if so in "12" and so else "ɚ", True, so == "1"))
        elif g in NGUYEN: seg.append((NGUYEN[g], True, so == "1"))
        else: seg.append((PHU[g], False, False))
    nv = sum(1 for s in seg if s[1])
    out = [s[0] for s in seg]
    if nv > 1:
        i = next((k for k, s in enumerate(seg) if s[1] and s[2]), None)
        if i is not None:
            j = i
            while j > 0 and not seg[j - 1][1]: j -= 1
            cons = [seg[k][0] for k in range(j, i)]
            n = len(cons)
            if n >= 3 and "".join(cons[-3:]) in ONSET3: keep = 3
            elif n >= 2 and "".join(cons[-2:]) in ONSET2: keep = 2
            elif n >= 1 and cons[-1] != "ŋ": keep = 1
            else: keep = 0
            out.insert(i - keep, "ˈ")
    return "".join(out)


def doc_cmu():
    f = THO / "cmudict" / "cmudict.dict"
    t = lay("https://raw.githubusercontent.com/cmusphinx/cmudict/master/cmudict.dict", f).decode("utf-8")
    d = {}
    for dong in t.splitlines():
        p = dong.split("#")[0].split()
        if len(p) < 2 or "(" in p[0]: continue        # chỉ lấy cách đọc đầu tiên
        d[p[0].lower()] = p[1:]
    return d


# ---------- Wikimedia Commons ----------
def thong_tin(titles):
    """titles -> {title: {mp3, url, giay_phep, tac_gia}} (chỉ những tệp có)"""
    kq = {}
    for k in range(0, len(titles), 40):
        r = api(action="query", titles="|".join(titles[k:k + 40]), prop="videoinfo",
                viprop="url|derivatives|extmetadata", viextmetadatafilter="LicenseShortName|Artist")
        ten_goc = {n["to"]: n["from"] for n in r["query"].get("normalized", [])}
        for p in r["query"]["pages"]:
            if p.get("missing") or not p.get("videoinfo"): continue
            vi = p["videoinfo"][0]; m = vi.get("extmetadata", {})
            mp3 = next((d["src"] for d in vi.get("derivatives", []) if d.get("type") == "audio/mpeg"), None)
            if not mp3 and vi.get("url", "").lower().endswith(".mp3"): mp3 = vi["url"]
            tg = html.unescape(re.sub(r"<[^>]+>", "", (m.get("Artist") or {}).get("value", ""))).strip()
            kq[ten_goc.get(p["title"], p["title"])] = {"mp3": mp3, "url": vi.get("descriptionurl", ""),
                "giay_phep": (m.get("LicenseShortName") or {}).get("value", "?"), "tac_gia": tg[:120] or "không ghi"}
        time.sleep(0.3)
    return kq


def tim_lingua_libre(w):
    r = api(action="query", list="search", srnamespace=6, srlimit=50,
            srsearch=f'intitle:"LL-Q1860 (eng)" intitle:"{w}"')
    duoi = f"-{w}.wav".lower()
    return [x["title"] for x in r["query"]["search"] if x["title"].lower().endswith(duoi)]


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    N = runpy.run_path(str(ND))
    AM, NGHIA = N["AM"], N["NGHIA"]
    tu = []
    def them(w):
        if w not in tu: tu.append(w)
    for a in AM.values(): [them(w) for w in a["tu"]]
    for b in N["CO_BAN_BAI"]:
        for _, _, w in b.get("chu", []): them(w)
        for x, y in b.get("cap", []): them(x); them(y)
        for _, ds in b.get("nhom", []): [them(w) for w in ds]
        for w, _ in b.get("nhan", []): them(w)
    print("Tổng", len(tu), "từ,", len(AM), "âm")
    thieu_nghia = [w for w in tu if w not in NGHIA]
    if thieu_nghia: print("!! thiếu nghĩa:", thieu_nghia)

    cmu = doc_cmu()
    ipa = {}
    for w in tu:
        if w.lower() in cmu: ipa[w] = cmu_ipa(cmu[w.lower()])
        else: print("!! CMUdict không có:", w)
    ipa.update(N.get("IPA_SUA", {}))

    # 1) giọng Mỹ của Wiktionary
    cand = {}
    for w in tu:
        for t in (f"File:En-us-{w}.ogg", f"File:En-us-{w}.oga", f"File:En-us-{w}.wav", f"File:En-us-{w}.mp3"):
            cand.setdefault(w, []).append(t)
    tt = thong_tin([t for ts in cand.values() for t in ts])
    am_tu, nguon = {}, {}
    for w in tu:
        t = next((t for t in cand[w] if t in tt and tt[t]["mp3"]), None)
        if t: am_tu[w] = (t, tt[t], "Wiktionary (giọng Mỹ)")
    # 2) Lingua Libre
    con = [w for w in tu if w not in am_tu]
    print("Không có bản En-us:", len(con), "từ -> tìm Lingua Libre")
    for w in con:
        ts = tim_lingua_libre(w)
        if ts:
            info = thong_tin(ts[:5])
            t = next((t for t in ts[:5] if t in info and info[t]["mp3"]), None)
            if t: am_tu[w] = (t, info[t], "Lingua Libre")
        time.sleep(0.3)
    may_doc = [w for w in tu if w not in am_tu]
    print("Có giọng thật:", len(am_tu), "/", len(tu), "| máy đọc:", may_doc)

    # âm mẫu IPA
    mau_t = sorted({f"File:{a['mau']}" for a in AM.values() if a.get("mau")})
    mau = thong_tin(mau_t)
    thieu_mau = [t for t in mau_t if t not in mau or not mau[t]["mp3"]]
    if thieu_mau: print("!! thiếu âm mẫu:", thieu_mau)

    # tải mp3
    AM_DIR.mkdir(parents=True, exist_ok=True)
    ghi_cong, dung = [], set()
    def tai(info, ten, t, loai):
        f = AM_DIR / ten
        if not f.exists():
            lay(info["mp3"], f); time.sleep(1.0)
        dung.add(ten)
        ghi_cong.append({"tep": t.replace("File:", ""), "tac_gia": info["tac_gia"], "giay_phep": info["giay_phep"], "url": info["url"], "loai": loai})
        return "am/" + ten
    TU = {}
    for w in tu:
        x = {"ipa": ipa.get(w, ""), "nghia": NGHIA.get(w, ""), "mp3": None, "nguon": "máy đọc"}
        if w in am_tu:
            t, info, ng = am_tu[w]
            x["mp3"] = tai(info, "tu-" + slug(w) + ".mp3", t, ng); x["nguon"] = ng
        TU[w] = x
    AMS = {}
    for k, a in AM.items():
        y = {kk: vv for kk, vv in a.items() if kk != "mau"}
        t = f"File:{a['mau']}" if a.get("mau") else None
        y["mau_mp3"] = tai(mau[t], "am-" + slug(a["mau"].rsplit(".", 1)[0]) + ".mp3", t, "Âm mẫu IPA") if t and t in mau and mau[t]["mp3"] else None
        AMS[k] = y
    for f in AM_DIR.glob("*.mp3"):
        if f.name not in dung: f.unlink()

    out = {"giong": "Anh–Mỹ (General American)", "am": AMS, "tu": TU,
           "ipa_bai": N["IPA_BAI"], "co_ban_bai": N["CO_BAN_BAI"],
           "nguon": ["Giọng đọc từ: Wiktionary / Lingua Libre trên Wikimedia Commons (CC BY-SA, ghi công từng tệp bên dưới)",
                     "Âm mẫu IPA: Wikimedia Commons (CC BY-SA 3.0)",
                     "Phiên âm: CMU Pronouncing Dictionary (Carnegie Mellon University, giấy phép mở kiểu BSD)",
                     "Lời giảng tiếng Việt: cô giáo của tòa nhà soạn (bản nháp)"],
           "ghi_cong": sorted({json.dumps(g, ensure_ascii=False) for g in ghi_cong})}
    out["ghi_cong"] = [json.loads(g) for g in out["ghi_cong"]]
    (RA / "du-lieu.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    kb = sum(f.stat().st_size for f in AM_DIR.glob("*.mp3")) // 1024
    lic = {}
    for g in out["ghi_cong"]: lic[g["giay_phep"]] = lic.get(g["giay_phep"], 0) + 1
    print("Xong:", len(dung), "tệp mp3,", kb, "KB | giấy phép:", lic)


if __name__ == "__main__":
    main()
