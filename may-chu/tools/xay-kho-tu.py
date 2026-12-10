# Dựng public/tieng-anh-nguoi-lon/kho-tu.json (Kho từ, giai đoạn 4b) từ noi-dung-nhap/tieng-anh-nguoi-lon/kho-tu-dot-*.tsv.
# Bỏ từ đã có trong khóa (từ cốt lõi và từ trong bài của bai.json), nên chạy SAU xay-tieng-anh-nguoi-lon.py.
# Chạy (trong may-chu):  python -I tools/xay-kho-tu.py      Sửa nghĩa thì sửa tệp .tsv rồi chạy lại; KHÔNG sửa kho-tu.json bằng tay.
import json, pathlib, sys

GOC = pathlib.Path(__file__).resolve().parents[1]
NGUON = GOC.parent / "noi-dung-nhap" / "tieng-anh-nguoi-lon"
BAI = GOC / "public" / "tieng-anh-nguoi-lon" / "bai.json"
RA = GOC / "public" / "tieng-anh-nguoi-lon" / "kho-tu.json"
CO_NHOM = 20


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    d = json.loads(BAI.read_text(encoding="utf-8"))
    khoa = {w["tu"].lower() for b in d["bai"] for w in b["tu_vung"]}
    khoa |= {w["tu"].lower() for b in d["bai"] for w in b.get("tu_trong_bai", [])}
    tu, thieu, trung = [], [], 0
    thay = set()
    for p in sorted(NGUON.glob("kho-tu-dot-*.tsv")):
        for so_dong, dong in enumerate(p.read_text(encoding="utf-8").splitlines(), 1):
            if not dong.strip() or dong.startswith("#"):
                continue
            o = dong.split("\t")
            o += [""] * (5 - len(o))
            hang, w, nghia, vd, vd_vi = (x.strip() for x in o[:5])
            if w.lower() in khoa or w.lower() in thay:
                trung += 1
                continue
            if not (nghia and vd and vd_vi):
                thieu.append(f"{p.name}:{so_dong} {w}")
                continue
            thay.add(w.lower())
            tu.append({"tu": w, "nghia": nghia, "vd": vd, "vd_vi": vd_vi, "hang": int(hang)})
    tu.sort(key=lambda x: x["hang"])
    nhom = [{"so": i // CO_NHOM + 1, "ten": f"Nhóm {i // CO_NHOM + 1}", "tu": tu[i:i + CO_NHOM]}
            for i in range(0, len(tu), CO_NHOM)]
    out = {"nhom": nhom, "nguon_mo": [
        "Danh sách từ: New General Service List 1.2 (Browne, Culligan & Phillips), CC BY-SA 4.0, newgeneralservicelist.com. "
        "Nghĩa tiếng Việt và câu ví dụ do AI soạn và AI khác soát chéo."]}
    RA.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("Đã ghi", RA, "-", len(tu), "từ,", len(nhom), "nhóm; bỏ", trung, "từ đã có trong khóa hoặc trùng")
    if thieu:
        print("Chưa đủ nghĩa/câu ví dụ:", len(thieu), "dòng, ví dụ:", ", ".join(thieu[:10]))


if __name__ == "__main__":
    main()
