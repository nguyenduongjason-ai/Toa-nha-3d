# Tải truyện tranh Trung-Anh có giọng đọc người thật từ Global Storybooks (global-asp.github.io/storybooks-english)
# cho Góc truyện của lớp tiếng Trung. Chỉ lấy truyện có giấy phép CC BY / CC BY-SA (giấy phép ghi RIÊNG từng truyện);
# bỏ truyện "NC" (không thương mại) và mọi giấy phép lạ.
# Chạy (trong may-chu):  python -I tools/tai-truyen-trung.py [số_truyện_tối_đa]
# Ra: public/tieng-trung/truyen/truyen.json + <id>/NN.mp3 (giọng thật, giữ nguyên) + <id>/NN.webp (hình thu nhỏ)
# Dữ liệu thô (trang HTML) lưu ở ../tu-lieu/nguon-mo/gsn-zh/ để chạy lại không phải tải lại.
import html, io, json, pathlib, re, sys, time, urllib.request

GOC = pathlib.Path(__file__).resolve().parents[1]
THO = GOC.parent / "tu-lieu" / "nguon-mo" / "gsn-zh"
RA = GOC / "public" / "tieng-trung" / "truyen"
BASE = "https://global-asp.github.io/storybooks-english/stories/zh/"
UA = {"User-Agent": "Mozilla/5.0 (education project)"}
MO = {"by", "by-sa"}          # chỉ chấp nhận creativecommons.org/licenses/by/... hoặc by-sa/...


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


def sach(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


def danh_sach_id():
    ids = set()
    for p in ("", "level1", "level2", "level3", "level4"):
        t = lay(BASE + p, THO / f"ds-{p or 'tat-ca'}.html").decode("utf-8", "replace")
        ids |= set(re.findall(r"/stories/zh/(\d{4})", t))
    return sorted(ids)


def doc_truyen(sid):
    t = lay(BASE + sid, THO / f"{sid}.html").decode("utf-8", "replace")
    gp = re.search(r"creativecommons\.org/licenses/([a-z-]+)/([0-9.]+)", t)
    if not gp: return None
    cum = gp.group(1); ver = gp.group(2)
    tieu = re.search(r'<h1><span class="def">(.*?)</span>\s*<span class="l1">(.*?)</span>', t, re.S)
    if not tieu: return None
    ten_zh, ten_en = sach(tieu.group(1)), sach(tieu.group(2))
    cong = {}
    for ch, khoa in (("Written by", "viet"), ("Illustrated by", "ve"), ("Translated by", "dich"), ("Read by", "doc")):
        m = re.search(r'<span class="colophon-heading">' + ch + r':</span>\s*([^<]*)', t)
        if m: cong[khoa] = sach(m.group(1))
    nguon = re.search(r'colophon-heading">Source:</span>\s*<a href="([^"]+)"', t)
    mau = re.compile(r'<div id="text(\d+)" class="columns">(.*?)</div>\s*<hr>', re.S)
    trang = []
    # trang bìa: id="text01" có hình + h1; các trang sau có chữ trong h3.def / h3.l1
    for m in re.finditer(r'id="text(\d+)"', t):
        n = m.group(1)
        j = t.find('id="text', m.end()); j = j if j != -1 else t.find('id="colophon"')
        kh = t[m.start():j]
        h = re.search(r'src="(https://raw\.githubusercontent\.com/[^"]+\.jpg)"', kh)
        a = re.search(r'<audio id="audio' + n + r'"[^>]*src="([^"]+\.mp3)"', kh)
        if n == "01":
            zh, en = ten_zh, ten_en
        else:
            d = re.search(r'level\d-txt def"><h3>(.*?)</h3>', kh, re.S); e = re.search(r'level\d-txt l1"><h3>(.*?)</h3>', kh, re.S)
            zh, en = sach(d.group(1)) if d else "", sach(e.group(1)) if e else ""
        if not a: continue
        trang.append({"n": n, "hinh": h.group(1) if h else None, "am": a.group(1), "zh": zh, "en": en})
    return {"id": sid, "gp": cum, "ver": ver, "zh": ten_zh, "en": ten_en, "cong": cong,
            "nguon": nguon.group(1) if nguon else "", "trang": trang}


def thu_nho(raw, tep):
    from PIL import Image
    im = Image.open(io.BytesIO(raw)).convert("RGB")
    im.thumbnail((800, 800))
    tep.parent.mkdir(parents=True, exist_ok=True)
    im.save(tep, "WEBP", quality=72, method=6)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    toi_da = int(sys.argv[1]) if len(sys.argv) > 1 else 60
    ids = danh_sach_id()
    print("Danh sách có", len(ids), "truyện tiếng Trung")
    ds, bo = [], []
    for sid in ids:
        if len(ds) >= toi_da: break
        try:
            s = doc_truyen(sid)
        except Exception as ex:
            print("!! bỏ", sid, ex); continue
        if not s or not s["trang"]:
            print("!! bỏ (không đọc được)", sid); continue
        if s["gp"] not in MO:
            bo.append((sid, s["zh"], "CC " + s["gp"].upper())); continue
        if not s["cong"].get("doc"):
            bo.append((sid, s["zh"], "không có người đọc")); continue
        for p in s["trang"]:
            f = f"{sid}/{p['n']}"
            if not (RA / (f + ".mp3")).exists():
                (RA / sid).mkdir(parents=True, exist_ok=True)
                (RA / (f + ".mp3")).write_bytes(lay(p["am"]))
            p["am"] = f + ".mp3"
            if p["hinh"]:
                if not (RA / (f + ".webp")).exists(): thu_nho(lay(p["hinh"]), RA / (f + ".webp"))
                p["hinh"] = f + ".webp"
        ds.append({"id": sid, "zh": s["zh"], "en": s["en"], "cong": s["cong"],
                   "giay_phep": f"CC {s['gp'].upper()} {s['ver']}", "nguon": s["nguon"],
                   "trang_nguon": BASE + sid, "trang": [{k: p[k] for k in ("hinh", "am", "zh", "en")} for p in s["trang"]]})
        print(f"  {sid} {s['zh']} / {s['en']}: {len(s['trang'])} trang, CC {s['gp'].upper()} {s['ver']}")
    RA.mkdir(parents=True, exist_ok=True)
    (RA / "truyen.json").write_text(json.dumps({
        "nguon": "Global Storybooks (globalstorybooks.net), từ African Storybook. Giữ nguyên tên người viết, vẽ, dịch, đọc và giấy phép CC của từng truyện.",
        "truyen": ds}, ensure_ascii=False, indent=1), encoding="utf-8")
    dung = {RA / t["am"] for x in ds for t in x["trang"]} | {RA / t["hinh"] for x in ds for t in x["trang"] if t["hinh"]}
    for p in list(RA.rglob("*.mp3")) + list(RA.rglob("*.webp")):     # xoá tệp của truyện/trang đã bỏ
        if p not in dung: p.unlink()
    for p in RA.iterdir():
        if p.is_dir() and not any(p.iterdir()): p.rmdir()
    mb = sum(p.stat().st_size for p in RA.rglob("*") if p.is_file()) / 1048576
    print(f"Xong: {len(ds)} truyện dùng được, {mb:.1f} MB. Bỏ {len(bo)} truyện:")
    for b in bo: print("   -", *b)


if __name__ == "__main__":
    main()
