# Dựng public/tieng-nga/bai.json từ các bài nháp noi-dung-nhap/tieng-nga/NN-*.md
# Chạy: python tools/xay-tieng-nga.py   (từ thư mục may-chu)
# Sửa chữ thì sửa file .md rồi chạy lại; KHÔNG sửa bai.json bằng tay.
import json, re, pathlib

GOC = pathlib.Path(__file__).resolve().parents[1]
NGUON = GOC.parent / "noi-dung-nhap" / "tieng-nga"
RA = GOC / "public" / "tieng-nga" / "bai.json"
KIRIN = re.compile(r"[а-яёА-ЯЁ]")


def doc_tu_vung(t):
    m = re.search(r"^## Từ vựng cốt lõi\s*\n(.+?)(?=\n## |\Z)", t, re.M | re.S)
    if not m:
        return []
    out = []
    for d in re.findall(r"^- (.+)$", m.group(1), re.M):
        p = [x.strip() for x in d.split("|")]
        assert len(p) == 3, d
        assert KIRIN.search(p[0]), ("từ không có chữ Nga", d)
        out.append({"tu": p[0], "nghia": p[1], "vd": p[2]})
    return out


def doc_bai(p):
    t = p.read_text(encoding="utf-8")
    ten = re.search(r"^# (.+)$", t, re.M).group(1).strip()
    kq = [(int(m.group(1)), m.group(2).strip()) for m in re.finditer(r"^## Đoạn (\d+)\s*\n(.+?)(?=\n## |\Z)", t, re.M | re.S)]
    assert [k for k, _ in kq] == [1, 2, 3, 4], (p.name, "đoạn sai thứ tự", [k for k, _ in kq])
    bt = re.search(r"^## Bài tập nhỏ\s*\n(.+?)(?=\n## |\Z)", t, re.M | re.S)
    return {"so": int(p.name[:2]), "ten": ten, "doan": [x for _, x in kq],
            "bai_tap": bt.group(1).strip() if bt else "", "tu_vung": doc_tu_vung(t)}


def doc_de_cuong():
    t = (NGUON / "00-de-cuong.md").read_text(encoding="utf-8")
    info = dict(re.findall(r"^- (Dành cho|Mục tiêu|Cách học|Quy ước|Trạng thái): (.+)$", t, re.M))
    phan = []
    for m in re.finditer(r"^## (Phần \d+: .+)\n((?:- .+\n?)+)", t, re.M):
        so = [int(x) for x in re.findall(r"- Bài (\d+):", m.group(2))]
        phan.append({"ten": m.group(1).strip(), "bai": so})
    tde = re.search(r"^# (?:Khoá \d+: )?(.+)$", t, re.M).group(1).strip()
    tde = re.sub(r"\s*\(.*\)\s*$", "", tde)   # bỏ phần ghi chú trong ngoặc ở cuối
    return {"tieu_de": tde, **{k: v.strip() for k, v in info.items()}, "phan": phan}


def main():
    import sys
    sys.stdout.reconfigure(encoding="utf-8")
    bai = [doc_bai(p) for p in sorted(NGUON.glob("[0-9][0-9]-*.md")) if not p.name.startswith("00")]
    kc = doc_de_cuong()
    so_trong_phan = sorted(s for p in kc["phan"] for s in p["bai"])
    assert so_trong_phan == [b["so"] for b in bai], ("đề cương và bài không khớp", so_trong_phan, [b["so"] for b in bai])
    out = {"khoa": kc, "bai": bai, "nguon_mo": [
        "Nội dung bài: do cô giáo của tòa nhà soạn, bản nháp chờ giáo viên tiếng Nga duyệt.",
        "Âm thanh hiện dùng giọng đọc có sẵn của máy; sẽ thay bằng giọng người thật (Lingua Libre CC BY-SA, giáo viên thu)."]}
    RA.parent.mkdir(parents=True, exist_ok=True)
    RA.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print("Đã ghi", RA, "-", len(bai), "bài,", sum(len(b["tu_vung"]) for b in bai), "từ")


if __name__ == "__main__":
    main()
