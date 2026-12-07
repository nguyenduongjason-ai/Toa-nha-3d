# Tải truyện tranh song ngữ Anh-Việt (cấp 1-2) từ Global Digital Library (content.digitallibrary.io)
# cho Góc truyện của lớp tiếng Anh cho bé.
# Chỉ lấy truyện mà CẢ bản tiếng Anh lẫn tiếng Việt đều có giấy phép CC BY / CC BY-SA (dùng được cả khi thương mại,
# phải ghi tên tác giả). Bỏ các truyện "NC" (không thương mại). Bỏ hình có giấy phép không rõ ("U", ví dụ logo).
# Chạy (trong may-chu):  python -I tools/tai-truyen-gdl.py [số_truyện_tối_đa]
# Ra: public/tieng-anh/truyen/truyen.json + public/tieng-anh/truyen/<id>/<trang>.webp
# Dữ liệu thô (danh sách, trang HTML) lưu ở ../tu-lieu/nguon-mo/gdl/ để chạy lại không phải tải lại.
import collections, html, io, json, pathlib, re, sys, time, urllib.request

GOC = pathlib.Path(__file__).resolve().parents[1]
THO = GOC.parent / "tu-lieu" / "nguon-mo" / "gdl"
RA = GOC / "public" / "tieng-anh" / "truyen"
API = "https://content.digitallibrary.io/wp-json/content-api/v1/books/"
MO = {"cc-by-4-0", "cc-by-sa-4-0", "cc-by-3-0", "cc-by-sa-4.0"}
CAP = {"Level 1": 1, "Level 2": 2, "Emergent Readers": 1}
UA = {"User-Agent": "Mozilla/5.0 (education project)"}


def lay(url, tep=None):
    if tep and tep.exists():
        return tep.read_bytes()
    for lan in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90) as r:
                b = r.read()
            if tep:
                tep.parent.mkdir(parents=True, exist_ok=True); tep.write_bytes(b)
            return b
        except Exception as e:
            print("   thử lại", lan + 1, url, e); time.sleep(3)
    raise RuntimeError("không tải được " + url)


def gp(b):
    return (b["license"][0]["slug"] if b.get("license") else "").lower()


def anh(b):
    return {u.rsplit("/", 1)[1] for u in b.get("h5pFiles", []) if "/images/" in u and "cover" not in u.lower()}


def ghep_cap():
    E = json.loads(lay(API + "en", THO / "books-en.json"))["books"]
    V = json.loads(lay(API + "vi", THO / "books-vi.json"))["books"]
    idx = collections.defaultdict(set)
    for i, b in enumerate(E):
        for f in anh(b): idx[f].add(i)
    cap, da = [], set()
    for v in V:
        av = anh(v)
        c = collections.Counter(i for f in av for i in idx.get(f, ()))
        if not c: continue
        i, n = c.most_common(1)[0]
        e = E[i]
        if n < 5 or n < 0.6 * min(len(av), len(anh(e))): continue        # chỉ nhận khi gần như cùng bộ hình
        if html.unescape(v["title"]).strip().lower() == html.unescape(e["title"]).strip().lower(): continue  # chưa dịch
        lv = [CAP[t["name"]] for t in e["topic"] if t["name"] in CAP]
        if not lv or gp(e) not in MO or gp(v) not in MO or e["postId"] in da: continue
        da.add(e["postId"]); cap.append((min(lv), e, v))
    cap.sort(key=lambda x: (x[0], html.unescape(x[1]["title"])))
    return cap


def doc_h5p(b, lang):
    t = lay(b["postLink"], THO / "trang" / f"{lang}-{b['postId']}.html").decode("utf-8", "replace")
    i = t.find("H5PIntegration"); i = t.find("{", i)
    H, _ = json.JSONDecoder().raw_decode(t[i:])
    x = next(iter(H["contents"].values()))
    j = json.loads(x["jsonContent"])
    trang = []
    for ch in j.get("chapters", []):
        hinh, chu = None, []
        for it in ch.get("params", {}).get("content", []):
            c = it.get("content", {}); p = c.get("params", {}); lib = c.get("library", "")
            if lib.startswith("H5P.Image") and p.get("file"):
                l = (p["file"].get("copyright") or {}).get("license", "U")
                if l != "U" and not hinh: hinh = p["file"]["path"]
            elif lib.startswith("H5P.AdvancedText") and p.get("text"):
                s = re.sub(r"<br\s*/?>|</p>", "\n", p["text"])
                s = html.unescape(re.sub(r"<[^>]+>", " ", s))
                chu += [re.sub(r"\s+", " ", d).strip() for d in s.split("\n") if d.strip()]
        trang.append({"anh": hinh, "chu": chu})
    return trang, b["h5pId"]


def thu_nho(raw, tep):
    from PIL import Image
    im = Image.open(io.BytesIO(raw)).convert("RGB")
    im.thumbnail((800, 800))
    tep.parent.mkdir(parents=True, exist_ok=True)
    im.save(tep, "WEBP", quality=72, method=6)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    toi_da = int(sys.argv[1]) if len(sys.argv) > 1 else 40
    cap = ghep_cap()
    print("Có", len(cap), "cặp truyện Anh-Việt cấp 1-2 giấy phép mở; lấy tối đa", toi_da)
    ds = []
    for capdo, e, v in cap:
        if len(ds) >= toi_da: break
        ten_en, ten_vi = html.unescape(e["title"]).strip(), html.unescape(v["title"]).strip()
        try:
            te, hid = doc_h5p(e, "en"); tv, _ = doc_h5p(v, "vi")
        except Exception as ex:
            print("!! bỏ", ten_en, ex); continue
        if len(te) != len(tv) or len(te) < 4:
            print("!! bỏ (số trang lệch)", ten_en, len(te), len(tv)); continue
        # trang 1 = bìa + tên tác giả; các trang sau = truyện; cuối sách = trang ghi bản quyền (không đọc to)
        cong = {"en": " · ".join(c for c in te[0]["chu"] if c != ten_en), "vi": " · ".join(c for c in tv[0]["chu"] if c != ten_vi)}
        ghi_cong = []
        la_gc = lambda a: any(k in " ".join(a["chu"]) for k in ("StoryWeaver platform", "Attribution", "Creative Commons", "(English)", "Released under"))
        # trang cuối chưa dịch (chữ Việt y hệt chữ Anh) cũng coi là phụ lục, không đọc
        while len(te) > 2 and (la_gc(te[-1]) or te[-1]["chu"] == tv[-1]["chu"]):
            for c in te[-1]["chu"]:
                if c not in ghi_cong and "StoryWeaver platform" not in c: ghi_cong.insert(0, c)
            te.pop(); tv.pop()
        lech = sum(1 for a, b in zip(te, tv) if a["anh"] and b["anh"] and a["anh"].rsplit("/", 1)[1] != b["anh"].rsplit("/", 1)[1])
        if lech > 1:
            print("!! bỏ (hình lệch)", ten_en, lech); continue
        if len(te) < 5:
            print("!! bỏ (bản Việt gần như chưa dịch)", ten_en); continue
        sid = f"{e['postId']}"
        trang = []
        for k, (a, b) in enumerate(zip(te, tv)):
            if not (a["chu"] or b["chu"]) and not a["anh"]: continue
            f = None
            if a["anh"]:
                f = f"{sid}/{k:02d}.webp"
                if not (RA / f).exists():
                    raw = lay(f"https://content.digitallibrary.io/wp-content/uploads/h5p/content/{hid}/{a['anh']}")
                    thu_nho(raw, RA / f)
            trang.append({"anh": f, "en": " ".join(a["chu"]), "vi": " ".join(b["chu"])})
        trang[0]["en"], trang[0]["vi"] = ten_en, ten_vi     # trang bìa chỉ hiện tên truyện
        ds.append({"id": sid, "cap": capdo, "en": ten_en, "vi": ten_vi, "tac_gia": cong, "ghi_cong": ghi_cong,
                   "giay_phep": {"en": e["license"][0]["name"], "vi": v["license"][0]["name"]},
                   "nguon": {"en": e["postLink"], "vi": v["postLink"]}, "trang": trang})
        print(f"  [{capdo}] {ten_en} / {ten_vi}: {len(trang)} trang")
    RA.mkdir(parents=True, exist_ok=True)
    (RA / "truyen.json").write_text(json.dumps({
        "nguon": "Global Digital Library (digitallibrary.io). Mỗi truyện giữ nguyên tên tác giả, người vẽ, người dịch và giấy phép CC.",
        "truyen": ds}, ensure_ascii=False, indent=1), encoding="utf-8")
    dung = {t["anh"] for x in ds for t in x["trang"] if t["anh"]}
    for p in RA.rglob("*.webp"):                      # xoá hình của trang/truyện đã bỏ
        if p.relative_to(RA).as_posix() not in dung: p.unlink()
    for p in RA.iterdir():
        if p.is_dir() and not any(p.iterdir()): p.rmdir()
    kb = sum(p.stat().st_size for p in RA.rglob("*.webp")) // 1024
    print("Xong:", len(ds), "truyện,", kb, "KB hình")


if __name__ == "__main__":
    main()
