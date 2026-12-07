# Dựng public/hoc-suc-khoe/tong-hop.json (lớp bổ sung "đối chiếu nhiều nguồn"; lớp chính của thầy Vũ dựng bằng xay-hoc-suc-khoe-vu.py)
# (trước đây: bai.json) từ giáo trình F:\TRITHUC_DUONG\sach\giao-trinh-suc-khoe\GIAO-TRINH-day-du.md
# Chạy: python -I tools/xay-hoc-suc-khoe.py   (từ thư mục may-chu)
# Sửa chữ thì sửa giáo trình (.md) rồi chạy lại; KHÔNG sửa bai.json bằng tay.
import json, re, pathlib, html

GOC = pathlib.Path(__file__).resolve().parents[1]
NGUON = GOC.parents[1] / "sach" / "giao-trinh-suc-khoe" / "GIAO-TRINH-day-du.md"
RA = GOC / "public" / "hoc-suc-khoe" / "tong-hop.json"

PHAN = {1: "A · Nền tảng", 2: "A · Nền tảng", 3: "A · Nền tảng",
        4: "B · Ăn uống", 5: "B · Ăn uống", 6: "B · Ăn uống",
        7: "C · Đông – Tây", 8: "C · Đông – Tây", 9: "C · Đông – Tây",
        10: "D · Lối sống", 11: "D · Lối sống", 12: "D · Lối sống"}


def dong(s):
    s = html.escape(s, quote=False)
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    s = re.sub(r"(?<![*\w])\*(?!\s)(.+?)(?<!\s)\*(?![*\w])", r"<i>\1</i>", s)
    return s


def md(t):
    """Chuyển đoạn markdown nhỏ (đoạn văn, danh sách, bảng, trích dẫn) sang HTML. Nội dung do ta soạn nên chỉ cần thoát ký tự."""
    out, dongs, i = [], t.strip("\n").split("\n"), 0
    while i < len(dongs):
        d = dongs[i]
        if not d.strip() or d.strip() == "---":
            i += 1; continue
        if d.lstrip().startswith("|"):                       # bảng
            kh = []
            while i < len(dongs) and dongs[i].lstrip().startswith("|"):
                kh.append(dongs[i]); i += 1
            hang = [[c.strip() for c in r.strip().strip("|").split("|")] for r in kh if not re.match(r"^\s*\|[\s:|-]+\|\s*$", r)]
            if hang:
                h = "<div class=bang><table><thead><tr>" + "".join("<th>" + dong(c) + "</th>" for c in hang[0]) + "</tr></thead><tbody>"
                for r in hang[1:]:
                    h += "<tr>" + "".join("<td>" + dong(c) + "</td>" for c in r) + "</tr>"
                out.append(h + "</tbody></table></div>")
            continue
        if d.startswith(">"):                                # trích dẫn
            kh = []
            while i < len(dongs) and dongs[i].startswith(">"):
                kh.append(dongs[i].lstrip("> ").rstrip()); i += 1
            out.append("<blockquote>" + "<br>".join(dong(x) for x in kh if x) + "</blockquote>")
            continue
        if re.match(r"^\s*[-*] ", d) or re.match(r"^\s*\d+\. ", d):   # danh sách (gộp dòng con thụt vào)
            so = bool(re.match(r"^\s*\d+\. ", d))
            muc = []
            while i < len(dongs) and (re.match(r"^\s*[-*] ", dongs[i]) or re.match(r"^\s*\d+\. ", dongs[i]) or (dongs[i].startswith("  ") and dongs[i].strip() and muc)):
                if re.match(r"^\s*([-*]|\d+\.) ", dongs[i]):
                    muc.append(re.sub(r"^\s*([-*]|\d+\.) ", "", dongs[i]))
                else:
                    muc[-1] += " " + dongs[i].strip()
                i += 1
            tag = "ol" if so else "ul"
            out.append("<" + tag + ">" + "".join("<li>" + dong(x) + "</li>" for x in muc) + "</" + tag + ">")
            continue
        kh = []                                              # đoạn văn
        while i < len(dongs) and dongs[i].strip() and not dongs[i].startswith((">", "|")) and not re.match(r"^\s*([-*]|\d+\.) ", dongs[i]) and dongs[i].strip() != "---":
            kh.append(dongs[i].strip()); i += 1
        out.append("<p>" + dong(" ".join(kh)) + "</p>")
    return "".join(out)


def chinh():
    t = NGUON.read_text(encoding="utf-8")
    cac = re.split(r"^## Bài (\d+)\. (.+)$", t, flags=re.M)
    bai = []
    for k in range(1, len(cac), 3):
        so, ten, than = int(cac[k]), cac[k + 1].strip(), cac[k + 2]
        than = re.split(r"^# PHẦN|^## Phụ lục|^# PHỤ LỤC", than, flags=re.M)[0]
        mt = re.search(r"\*\*Mục tiêu:\*\*\s*(.+)", than)
        phan = re.split(r"^### ", than, flags=re.M)[1:]
        muc = {"y": [], "doi_chieu": None, "hoat_dong": None, "cau_hoi": None, "thong_diep": None}
        for p in phan:
            tieu, _, nd = p.partition("\n")
            tieu = re.sub(r"^\d+\.\d+\s*", "", tieu).strip()
            tl = tieu.lower()
            if tl.startswith("đối chiếu"): muc["doi_chieu"] = {"t": tieu, "h": md(nd)}
            elif tl.startswith("hoạt động"): muc["hoat_dong"] = {"t": tieu, "h": md(nd)}
            elif tl.startswith("câu hỏi ôn"):
                muc["cau_hoi"] = [re.sub(r"^\d+\.\s*", "", x).strip() for x in nd.strip().split("\n") if re.match(r"^\s*\d+\.", x)]
            elif tl.startswith("thông điệp"): muc["thong_diep"] = re.sub(r"\*\*|^\s*|\s*$", "", nd.strip().split("\n---")[0])
            else: muc["y"].append({"t": tieu, "h": md(nd)})
        bai.append({"so": so, "ten": ten, "phan": PHAN.get(so, ""), "muc_tieu": dong(mt.group(1)) if mt else "", **muc})
    # phụ lục D: dấu hiệu phải đi khám
    pd = re.search(r"^## Phụ lục D\..*?\n(.+?)(?=^---|\Z)", t, re.M | re.S)
    kham = md(pd.group(1)) if pd else ""
    RA.parent.mkdir(parents=True, exist_ok=True)
    RA.write_text(json.dumps({"khoa": {"tieu_de": "Sức khỏe và dinh dưỡng tích hợp", "so_bai": len(bai)}, "bai": bai, "di_kham": kham}, ensure_ascii=False), encoding="utf-8")
    print("Xong:", len(bai), "bài ->", RA, f"({RA.stat().st_size // 1024} KB)")
    for b in bai:
        print(f"  Bài {b['so']:>2} {b['ten'][:46]:46} ý:{len(b['y'])} đối chiếu:{'x' if b['doi_chieu'] else '-'} hoạt động:{'x' if b['hoat_dong'] else '-'} hỏi:{len(b['cau_hoi'] or [])} điệp:{'x' if b['thong_diep'] else '-'}")


if __name__ == "__main__":
    chinh()
