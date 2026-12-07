# Dựng public/tieng-anh-nguoi-lon/bai.json từ các bài nháp noi-dung-nhap/tieng-anh-nguoi-lon/*.md
# Chạy: python tools/xay-tieng-anh-nguoi-lon.py   (từ thư mục may-chu)
# Sửa chữ thì sửa file .md rồi chạy lại; KHÔNG sửa bai.json bằng tay.
import json, re, pathlib

GOC = pathlib.Path(__file__).resolve().parents[1]
NGUON = GOC.parent / "noi-dung-nhap" / "tieng-anh-nguoi-lon"
RA = GOC / "public" / "tieng-anh-nguoi-lon" / "bai.json"
NGSL = GOC.parent / "tu-lieu" / "nguon-mo" / "ngsl" / "NGSL_12_stats.csv"   # NGSL 1.2, CC BY-SA 4.0
VOA = GOC / "public" / "tieng-anh-nguoi-lon" / "voa" / "voa.json"          # tạo bằng tools/tai-voa.py
DANG_KHAC = {"favourite": "favorite"}  # chính tả Anh -> Mỹ để tra NGSL


def doc_ngsl():
    import csv
    if not NGSL.exists():
        return {}
    with NGSL.open(encoding="utf-8") as f:
        return {r["Lemma"].strip().lower(): int(r["SFI Rank"]) for r in csv.DictReader(f)}


def nhom(hang):
    # nhóm theo thứ hạng phổ biến trong NGSL (không phải cấp CEFR chính thức)
    if hang is None: return "ngoài NGSL"
    if hang <= 500: return "500 từ đầu"
    if hang <= 1000: return "1000 từ đầu"
    if hang <= 2000: return "2000 từ đầu"
    return "2800 từ NGSL"


def doc_tu_vung(t, ngsl):
    m = re.search(r"^## Từ vựng cốt lõi\s*\n(.+?)(?=\n## |\Z)", t, re.M | re.S)
    if not m: return []
    out = []
    for d in re.findall(r"^- (.+)$", m.group(1), re.M):
        tu, nghia, vd = [x.strip() for x in d.split("|")]
        h = ngsl.get(DANG_KHAC.get(tu.lower(), tu.lower()))
        out.append({"tu": tu, "nghia": nghia, "vd": vd, "hang": h, "nhom": nhom(h)})
    return out


def doc_bai(p, ngsl=None):
    t = p.read_text(encoding="utf-8")
    t = t.split("## Dạng dán vào BAI_HOC")[0]
    ten = re.search(r"^# (.+)$", t, re.M).group(1).strip()
    doan = [m.group(1).strip() for m in re.finditer(r"^## Đoạn \d+\s*\n(.+?)(?=\n## |\Z)", t, re.M | re.S)]
    bt = re.search(r"^## Bài tập nhỏ\s*\n(.+?)(?=\n## |\Z)", t, re.M | re.S)
    return {"so": int(p.name[:2]), "ten": ten, "doan": doan, "bai_tap": bt.group(1).strip() if bt else "",
            "tu_vung": doc_tu_vung(t, ngsl or {})}


def doc_de_cuong():
    t = (NGUON / "00-de-cuong.md").read_text(encoding="utf-8")
    info = dict(re.findall(r"^- (Dành cho|Mục tiêu|Cách học|Trạng thái): (.+)$", t, re.M))
    phan = []
    for m in re.finditer(r"^## (Phần \d+: .+)\n((?:- .+\n?)+)", t, re.M):
        so = [int(x) for x in re.findall(r"- Bài (\d+):", m.group(2))]
        phan.append({"ten": m.group(1).strip(), "bai": so})
    return {"tieu_de": re.search(r"^# Khoá: (.+)$", t, re.M).group(1).strip(), **{k: v.strip() for k, v in info.items()}, "phan": phan}


def main():
    import sys
    sys.stdout.reconfigure(encoding="utf-8")
    ngsl = doc_ngsl()
    bai = [doc_bai(p, ngsl) for p in sorted(NGUON.glob("[0-9][0-9]-*.md")) if not p.name.startswith("00")]
    voa = {v["bai"]: v for v in json.loads(VOA.read_text(encoding="utf-8"))["bai"]} if VOA.exists() else {}
    for b in bai:
        if b["so"] in voa:
            b["nghe"] = voa[b["so"]]
    for b in bai:
        assert len(b["doan"]) == 4, (b["ten"], len(b["doan"]))
    out = {"khoa": doc_de_cuong(), "bai": bai, "nguon_mo": [
        "Từ vựng: thứ hạng phổ biến theo New General Service List 1.2 (Browne, Culligan & Phillips), CC BY-SA 4.0, newgeneralservicelist.com",
        "Bài nghe: VOA Learning English, Let's Learn English - Level 1, phạm vi công cộng, learningenglish.voanews.com"]}
    RA.parent.mkdir(parents=True, exist_ok=True)
    RA.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print("Đã ghi", RA, "-", len(bai), "bài,", sum(len(b["tu_vung"]) for b in bai), "từ,", sum("nghe" in b for b in bai), "bài nghe")
    ngoai = [w["tu"] for b in bai for w in b["tu_vung"] if w["hang"] is None]
    if ngoai: print("Từ ngoài NGSL:", ", ".join(ngoai))


if __name__ == "__main__":
    main()
