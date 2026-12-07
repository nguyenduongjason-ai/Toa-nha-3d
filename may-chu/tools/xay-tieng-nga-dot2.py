# Đợt 2 của lớp Tiếng Nga: dựng dữ liệu cho "Thẻ từ vựng" và "Bảng biến cách", và danh sách từ cần giọng người thật.
# Chạy (từ thư mục may-chu):  python tools/xay-tieng-nga-dot2.py   (sau đó python tools/tai-giong-nga.py)
# Vào:  noi-dung-nhap/tieng-nga/the-tu-vung.txt (thẻ tự soạn), public/tieng-nga/bai.json (từ vựng 12 bài),
#       tu-lieu/nguon-mo/openrussian/nouns.csv (OpenRussian, CC BY-SA 4.0: https://github.com/Badestrand/russian-dictionary)
# Ra:   public/tieng-nga/the-tu.json, public/tieng-nga/bien-cach.json, tools/tu-nga-them.json
import csv, json, pathlib, re, sys

GOC = pathlib.Path(__file__).resolve().parents[1]
PUB = GOC / "public" / "tieng-nga"
NOI = GOC.parent / "noi-dung-nhap" / "tieng-nga"
NOUNS = GOC.parent / "tu-lieu" / "nguon-mo" / "openrussian" / "nouns.csv"
TRONG_AM = "́"
CHU_MAU = ["а́рбуз", "банк", "вода́", "го́род", "дом", "день", "ёлка", "жена́", "зима́", "игра́", "май", "кот", "ла́мпа", "ма́ма", "нос", "окно́",
           "парк", "рот", "сок", "стол", "у́лица", "фильм", "хлеб", "цена́", "чай", "шко́ла", "щи", "подъе́зд", "мы", "рубль", "э́то", "юг", "я́блоко"]
KIRIN_RE = re.compile(r"[а-яёА-ЯЁ]")
CASES = ["nom", "gen", "dat", "acc", "inst", "prep"]


def bd(t): return t.replace(TRONG_AM, "").replace("'", "").strip().lower()
def ac(t): return t.replace("'", TRONG_AM)


def cap_bai(so):
    return "A1" if so <= 12 else "A2" if so <= 24 else "B1" if so <= 36 else "B2"


def doc_thuat_ngu():
    """Thẻ thuật ngữ phiên dịch từ noi-dung-nhap/tieng-nga/phien-dich/02-thuat-ngu-8-linh-vuc.md (các bảng | Nga | Việt | Ghi chú |)."""
    f = NOI / "phien-dich" / "02-thuat-ngu-8-linh-vuc.md"
    if not f.exists(): return []
    out, de = [], ""
    for ln in f.read_text(encoding="utf-8").splitlines():
        m = re.match(r"^## \d+\. (.+)$", ln)
        if m: de = m.group(1).strip(); continue
        if not de or not ln.startswith("|"): continue
        p = [x.strip() for x in ln.strip().strip("|").split("|")]
        if len(p) < 2 or p[0] in ("Nga", "---") or set(p[0]) <= set("-"): continue
        if not KIRIN_RE.search(p[0]): continue
        out.append({"c": "PD", "d": "Phiên dịch · " + de, "tu": p[0], "n": p[1] + ((" (" + p[2] + ")") if len(p) > 2 and p[2] else "")})
    return out


def doc_the():
    cards, thay = [], set()
    bai = json.loads((PUB / "bai.json").read_text(encoding="utf-8"))
    for b in bai["bai"]:
        for w in b["tu_vung"]:
            k = bd(w["tu"])
            if k in thay: continue
            thay.add(k); cards.append({"c": cap_bai(b["so"]), "d": "Trong bài %d" % b["so"], "tu": w["tu"], "n": w["nghia"], "vd": w["vd"], "bai": b["so"]})
    for ln in (NOI / "the-tu-vung.txt").read_text(encoding="utf-8").splitlines():
        if not ln.strip() or ln.startswith("#"): continue
        c, d, tu, n = [x.strip() for x in ln.split("|")]
        assert c in ("A1", "A2", "B1", "B2"), ln
        k = bd(tu)
        if k in thay: continue
        thay.add(k); cards.append({"c": c, "d": d, "tu": tu, "n": n})
    for x in doc_thuat_ngu():
        k = bd(x["tu"])
        if k in thay: continue
        thay.add(k); cards.append(x)
    return cards


def doc_danh_tu(can):
    """Lấy dạng biến cách của các danh từ cần, theo thứ tự hàng trong OpenRussian (đã xếp theo mức phổ biến)."""
    out, thay = [], set()
    with NOUNS.open(encoding="utf-8") as f:
        for i, r in enumerate(csv.DictReader(f, delimiter="\t")):
            k = bd(r["bare"])
            if k in thay or k not in can: continue
            if r["indeclinable"] == "1" or r["sg_nom"].strip() == "": continue
            thay.add(k)
            sg = [ac(r["sg_" + c]) for c in CASES]; pl = [ac(r["pl_" + c]) for c in CASES]
            out.append({"tu": ac(r["accented"]), "g": r["gender"], "dong": r["animate"] == "1", "en": r["translations_en"].split(";")[0][:60],
                        "sg": sg if r["pl_only"] != "1" else [], "pl": pl if r["sg_only"] != "1" else []})
    return out


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    the = doc_the()
    (PUB / "the-tu.json").write_text(json.dumps({"the": the, "nguon": "Thẻ do cô giáo tòa nhà soạn (bản nháp). Cấp A1/A2 là dự kiến."}, ensure_ascii=False, indent=0), encoding="utf-8")
    can = {bd(c["tu"]) for c in the} | {bd(x) for x in CHU_MAU}
    dt = doc_danh_tu(can)
    # thêm các danh từ phổ biến nhất để người học tự khám phá (theo thứ tự trong OpenRussian)
    them = []
    with NOUNS.open(encoding="utf-8") as f:
        for r in csv.DictReader(f, delimiter="\t"):
            k = bd(r["bare"])
            if len(them) >= 120: break
            if " " in k or "-" in k: continue
            them.append(k)
    dt += [x for x in doc_danh_tu(set(them)) if bd(x["tu"]) not in {bd(y["tu"]) for y in dt}]
    (PUB / "bien-cach.json").write_text(json.dumps({"tu": dt, "cach": ["Chủ cách (ai? cái gì?)", "Sở hữu cách (của ai? không có)", "Tặng cách (cho ai?)", "Đối cách (ai? cái gì? bị tác động)", "Công cụ cách (bằng, với)", "Giới cách (ở, về)"],
                  "nguon": "Dạng biến cách: OpenRussian.org (CC BY-SA 4.0), https://en.openrussian.org"}, ensure_ascii=False, indent=0), encoding="utf-8")
    tu_giong = sorted({bd(c["tu"]) for c in the} | {bd(x) for x in CHU_MAU} | {bd(x["tu"]) for x in dt})
    (GOC / "tools" / "tu-nga-them.json").write_text(json.dumps(tu_giong, ensure_ascii=False), encoding="utf-8")
    print("thẻ:", len(the), "| danh từ biến cách:", len(dt), "| từ cần giọng:", len(tu_giong))


if __name__ == "__main__":
    main()
