# Dựng public/hoc-khoa/<mã>.json cho 5 lớp học mới của tòa nhà (2026-11-20):
#   teamwork-ai   Dùng AI làm việc nhóm (Hưng Kescy)         nguồn: noi-dung-nhap/khoa-hoc/teamwork-ai.md   -> tầng 2
#   vibe-coding   Làm web và app bằng AI                      nguồn: noi-dung-nhap/khoa-hoc/vibe-coding.md   -> tầng 2
#   dong-y        Đông y nhập môn và Nội Kinh                 nguồn: sach/giao-trinh-suc-khoe (Bài 7, 8, 13) + Hoang-De-Noi-Kinh-Tong-Hop.html -> tầng 3
#   dinh-duong    Dinh dưỡng từ gốc (thầy Ngọc Thắng, 45 buổi) nguồn: sach/dinh-duong-tu-goc/Buoi-*.md        -> tầng 3
#   du-an-sach    Khởi tạo dự án và viết sách (Phước trước, tiền sau) nguồn: sach/phuoc-truoc-tien-sau/chuong-*.md -> tầng 6
# Chạy: python -X utf8 -I tools/xay-hoc-khoa.py [mã ...]   (từ thư mục may-chu; không có mã thì dựng cả 5)
# Sửa chữ thì sửa tệp .md nguồn rồi chạy lại; KHÔNG sửa .json bằng tay.
import json, re, shutil, pathlib, importlib.util

GOC = pathlib.Path(__file__).resolve().parents[1]            # .../toa-nha-3d/may-chu
KHO = GOC.parents[1]                                          # .../TRITHUC_DUONG
RA = GOC / "public" / "hoc-khoa"
spec = importlib.util.spec_from_file_location("chung", pathlib.Path(__file__).with_name("xay-hoc-suc-khoe.py"))
chung = importlib.util.module_from_spec(spec); spec.loader.exec_module(chung)
md, dong = chung.md, chung.dong

CANH_BAO_CHUNG = "Bản nháp chờ giảng viên duyệt."
CB_SUC_KHOE = "Thông tin giáo dục, không thay thế bác sĩ. Đang điều trị bệnh, có thai, hay cho trẻ nhỏ thì hỏi bác sĩ trước khi đổi chế độ ăn hoặc dùng bài thuốc. " + CANH_BAO_CHUNG


def bai_rong(so, ten, phan, muc_tieu, **kw):
    b = {"so": so, "ten": ten, "phu": "", "phan": phan, "muc_tieu": muc_tieu, "nhan_mt": "Mục tiêu",
         "y": [], "doi_chieu": None, "hoat_dong": None, "cau_hoi": [], "tom_tat": None, "thong_diep": ""}
    b.update(kw)
    return b


def gom_doi_chieu(ds):
    if not ds:
        return None
    return {"t": ds[0][0], "h": "".join(h if len(ds) == 1 else "<h3>" + dong(t) + "</h3>" + h for t, h in ds)}


# ---------- 1. Lớp tự soạn bằng markdown (teamwork-ai, vibe-coding) ----------
def tu_md(tep):
    t = tep.read_text(encoding="utf-8")
    dau = re.match(r"# (.+)", t).group(1).strip()
    mo_ta = " ".join(x.lstrip("> ").strip() for x in t.split("\n") if x.startswith(">"))
    cac = re.split(r"^## Bài (\d+)\. (.+)$", t, flags=re.M)
    bai = []
    for k in range(1, len(cac), 3):
        so, ten, than = int(cac[k]), cac[k + 1].strip(), cac[k + 2]
        phan = re.search(r"\*\*Phần:\*\*\s*(.+)", than)
        mt = re.search(r"\*\*Mục tiêu:\*\*\s*(.+)", than)
        b = bai_rong(so, ten, phan.group(1).strip() if phan else "", dong(mt.group(1)) if mt else "")
        dc = []
        for p in re.split(r"^### ", than, flags=re.M)[1:]:
            tieu, _, nd = p.partition("\n")
            tieu = tieu.strip(); tl = tieu.lower()
            if tl.startswith("thận trọng"):
                dc.append((tieu.split("—", 1)[-1].strip() if "—" in tieu else "Thận trọng", md(nd)))
            elif tl.startswith("làm thử"):
                b["hoat_dong"] = {"t": tieu.split("—", 1)[-1].strip() if "—" in tieu else "Làm thử", "h": md(nd)}
            elif tl.startswith("câu hỏi ôn"):
                b["cau_hoi"] = [re.sub(r"^\d+\.\s*", "", x).strip() for x in nd.strip().split("\n") if re.match(r"^\s*\d+\.", x)]
            elif tl.startswith("thông điệp"):
                b["thong_diep"] = re.sub(r"\*\*", "", nd.strip().split("\n---")[0].strip())
            else:
                b["y"].append({"t": tieu, "h": md(nd)})
        if dc:
            b["doi_chieu"] = {"t": "Thận trọng: nguồn và chỗ còn trống", "h": "".join(h if len(dc) == 1 else "<h3>" + dong(t) + "</h3>" + h for t, h in dc)}
        bai.append(b)
    return dau, mo_ta, bai


# ---------- 2. Dinh dưỡng từ gốc (thầy Ngọc Thắng) ----------
PHAN_THANG = [(1, 13, "1 · Lục vị và ma trận ăn uống"), (14, 20, "2 · Trẻ em, học đường, tuổi dậy thì"), (21, 27, "3 · Xương khớp, phốt-pho, muối"),
              (28, 34, "4 · Mật, đờm, mỡ bụng và các bệnh thường gặp"), (35, 38, "5 · Tủy, ung thư, ba cấp năng lượng"), (39, 45, "6 · Nước, béo, nhịp sống bốn mùa")]
TEN_RIENG = {"parkinson": "Parkinson", "estrogen": "Estrogen"}


def la_hoa(tok):
    ch = [c for c in tok if c.isalpha()]
    return (not ch) or all(c.isupper() for c in ch)


def cau(x):
    """Đầu mục viết hoa toàn bộ (do chép từ video) -> chữ thường, hoa chữ cái đầu; phần sau đó giữ nguyên."""
    toks = x.strip().split(" ")
    i = 0
    while i < len(toks) and la_hoa(toks[i]):
        i += 1
    ra = [w.lower() if not re.match(r"^[\d–\-.]+$", w) else w for w in toks[:i]] + toks[i:]
    s = " ".join(ra)
    s = re.sub(r"°c", "°C", s)
    for k, v in TEN_RIENG.items():
        s = re.sub(k, v, s, flags=re.I)
    for j, c in enumerate(s):
        if c.isalpha():
            return s[:j] + c.upper() + s[j + 1:]
    return s


def tach_tieu_de(dau):
    vi = [i for i in (dau.find(":"), dau.find(" — "), dau.find(";")) if i >= 0]
    i = min(vi) if vi else -1
    head, tail = (dau[:i], dau[i:].lstrip(": —;")) if i >= 0 else (dau, "")
    return cau(head), (tail[:1].upper() + tail[1:]) if tail else ""


def thang():
    bai = []
    for f in sorted((KHO / "sach" / "dinh-duong-tu-goc").glob("Buoi-*.md")):
        m = re.match(r"Buoi-(\d+)(b?)\.md", f.name)
        if not m: continue
        so = int(m.group(1)) + (0.5 if m.group(2) else 0)
        t = f.read_text(encoding="utf-8")
        dau = re.match(r"# Buổi \S+ — (.+)", t).group(1).strip()
        ten, phu = tach_tieu_de(dau)
        ng = re.search(r"^> (.+?)(?=\n\n|\n## )", t, re.M | re.S)
        ng_txt = re.sub(r"\n> ?", " ", ng.group(0))[2:] if ng else ""
        ng_txt = re.sub(r"^Nguồn:\s*", "", re.sub(r"\s+", " ", ng_txt).replace("⚠️", "").strip())
        y, dc, gy, tt = [], [], None, None
        for p in re.split(r"^## ", t, flags=re.M)[1:]:
            tieu, _, nd = p.partition("\n")
            tieu = re.sub(r"^\d+\.\s*", "", tieu).replace("⚠️", "").strip()
            tl = tieu.lower()
            if tl.startswith("tóm tắt"): tt = md(nd)
            elif tl.startswith("gợi ý khi giảng"): gy = {"t": "Gợi ý thực hành và suy ngẫm", "h": md(nd)}
            elif "đính chính" in tl or tl.startswith("ghi chú nguồn") or "an toàn" in tl or "thận trọng" in tl:
                dc.append((cau(tieu) if la_hoa(tieu.split(" ")[0]) else tieu, md(nd)))
            else: y.append({"t": tieu, "h": md(nd)})
        phan = next(tt_ for a, b_, tt_ in PHAN_THANG if a <= int(so) <= b_)
        b = bai_rong(so, ten, phan, dong("Nguồn: " + ng_txt), nhan_mt="Nguồn", phu=phu.strip(), y=y, hoat_dong=gy, tom_tat=tt)
        b["doi_chieu"] = gom_doi_chieu(dc)
        if b["doi_chieu"]: b["doi_chieu"]["t"] = "Đính chính và thận trọng khi dùng nội dung này"
        b["nhan_so"] = "20b" if so == 20.5 else str(int(so))
        bai.append(b)
    for i, b in enumerate(bai, 1):   # số thứ tự liên tục để lưu tiến độ; nhãn hiển thị (nhan_so) giữ số buổi gốc
        b["so"] = i
    return "Dinh dưỡng từ gốc · thầy Ngọc Thắng", ("%d buổi (video của thầy Ngọc Thắng, playlist \"Dinh dưỡng từ gốc\"), do máy chép lời rồi biên soạn lại. Buổi 2 không có trong sách." % len(bai)), bai


# ---------- 3. Khởi tạo dự án và viết sách: Phước trước, tiền sau ----------
PHAN_PHUOC = [(1, 5, "I · Tiền: ba chữ khó"), (6, 9, "II · Phước: cái gốc của tiền"), (10, 14, "III · Người: vì sao tôi mở doanh nghiệp"),
              (15, 21, "IV · Cách làm: chơi kiểu mới"), (22, 26, "V · Nhân rộng")]


def phuoc():
    g = KHO / "sach" / "phuoc-truoc-tien-sau"
    bai = []
    # lời mở đầu + dẫn nhập: gom thành bài 0 không cần; vào thẳng 26 chương
    for f in sorted(g.glob("chuong-[0-9][0-9].md")):
        so = int(f.stem.split("-")[1])
        t = f.read_text(encoding="utf-8")
        ten = re.search(r"^## (.+)$", t, re.M).group(1).strip()
        than = re.split(r"^## .+$", t, maxsplit=1, flags=re.M)[1]
        phan_cuoi = re.split(r"^\*\*Mang theo từ chương này\*\*", than, flags=re.M)
        thong_diep = ""
        tom_tat = None
        if len(phan_cuoi) > 1:
            tom_tat = md(phan_cuoi[1].replace("---", "").strip())
        than = phan_cuoi[0]
        cacs = re.split(r"^### ", than, flags=re.M)
        mo = cacs[0].strip()
        y, hd = [], None
        if mo:
            y.append({"t": "Mở đầu", "h": md(mo)})
        for p in cacs[1:]:
            tieu, _, nd = p.partition("\n")
            tieu = tieu.strip()
            if re.match(r"(tự (đo|soi|hỏi|xét)|làm ngay|dùng |phép thử|nói lại)", tieu, re.I):
                hd = {"t": hd["t"] + " · " + tieu, "h": hd["h"] + "<h3>" + dong(tieu) + "</h3>" + md(nd)} if hd else {"t": tieu, "h": md(nd)}
            else:
                y.append({"t": tieu, "h": md(nd)})
        if not y:
            continue
        phan = next(tt for a, b_, tt in PHAN_PHUOC if a <= so <= b_)
        bai.append(bai_rong(so, ten, phan, "Chương " + str(so) + " của sách Phước trước, tiền sau.", nhan_mt="Nguồn",
                            y=y, hoat_dong=hd, tom_tat=tom_tat or None, thong_diep=ten))
        if tom_tat is None:
            bai[-1]["tom_tat"] = None
    return "Khởi tạo dự án và viết sách · Phước trước, tiền sau", "26 chương, dựng từ buổi giảng \"Khởi tạo dự án\" (6/8/2026) và wiki các khóa của thầy, do tác giả Nguyễn Ngọc Dưỡng biên soạn. Bản thảo lần 3.", bai


# ---------- 4. Đông y nhập môn và Nội Kinh ----------
def doc_noi_kinh_html():
    h = (KHO / "sach" / "giao-trinh-suc-khoe" / "noi-kinh" / "Hoang-De-Noi-Kinh-Tong-Hop.html").read_text(encoding="utf-8")
    ds = []
    for m in re.finditer(r'<section class="card" id="t(\d+)">(.+?)</section>', h, re.S):
        so, nd = int(m.group(1)), m.group(2)
        ten = re.search(r'<span class="no">\d+</span>(.+?)\s*<span class="han">(.+?)</span>', nd)
        phu = re.sub("<[^>]+>", "", ten.group(2)) if ten else ""
        sum_ = re.search(r'<p class="sum">(.+?)</p>', nd, re.S)
        phan = re.split(r"(?=<h3>)", re.search(r'<div class="body">(.+)</div>\s*$', nd, re.S).group(1))
        y, doi, ung, luu = [], None, None, None
        for ph in phan:
            ht = re.match(r"<h3>(.+?)</h3>(.*)", ph, re.S)
            if not ht: continue
            tt, nd2 = ht.group(1), ht.group(2)
            u = re.search(r'<div class="use">(.+?)</div>', nd2, re.S)
            n = re.search(r'<div class="note">(.+?)</div>', nd2, re.S)
            nd2 = re.sub(r'<div class="(use|note)">.+?</div>', "", nd2, flags=re.S)
            if u: ung = u.group(1)
            if n: luu = n.group(1)
            if tt.lower().startswith("đối chiếu"): doi = nd2
            else: y.append({"t": re.sub("<[^>]+>", "", tt), "h": nd2})
        ds.append({"so": so, "ten": re.sub("<[^>]+>", "", ten.group(1)).strip() if ten else "Chủ đề " + str(so), "phu": phu,
                   "tom": sum_.group(1) if sum_ else "", "y": y, "doi": doi, "ung": ung, "luu": luu})
    return ds


def dong_y():
    gt = KHO / "sach" / "giao-trinh-suc-khoe"
    tong = json.loads((RA.parent / "hoc-suc-khoe" / "tong-hop.json").read_text(encoding="utf-8")) if (RA.parent / "hoc-suc-khoe" / "tong-hop.json").exists() else {"bai": []}
    bai = []
    # Phần 1: hai bài Đông y nhập môn lấy sẵn từ giáo trình tích hợp (Bài 7, 8)
    for b in tong["bai"]:
        if b["so"] in (7, 8):
            c = dict(b); c["phan"] = "1 · Đông y nhập môn"; bai.append(c)
    # Phần 2: Bài 13 Nội Kinh (giới thiệu)
    t = (gt / "06-Bai-13-Hoang-De-Noi-Kinh.md").read_text(encoding="utf-8")
    than = re.split(r"^## Bài 13\. .+$", t, flags=re.M)[1]
    than = re.split(r"^### Ghi chú cho người biên soạn", than, flags=re.M)[0]
    mt = re.search(r"\*\*Mục tiêu:\*\*\s*(.+)", than)
    b13 = bai_rong(13, "Hoàng Đế Nội Kinh: gốc của ngôn ngữ Đông y", "2 · Nội Kinh", dong(mt.group(1)) if mt else "")
    for p in re.split(r"^### ", than, flags=re.M)[1:]:
        tieu, _, nd = p.partition("\n")
        tieu = re.sub(r"^\d+\.\d+\s*", "", tieu).strip(); tl = tieu.lower()
        if tl.startswith("đối chiếu"): b13["doi_chieu"] = {"t": tieu, "h": md(nd)}
        elif tl.startswith("hoạt động"): b13["hoat_dong"] = {"t": tieu, "h": md(nd)}
        elif tl.startswith("câu hỏi ôn"):
            b13["cau_hoi"] = [re.sub(r"^\d+\.\s*", "", x).strip() for x in nd.strip().split("\n") if re.match(r"^\s*\d+\.", x)]
        elif tl.startswith("thông điệp"): b13["thong_diep"] = re.sub(r"\*\*|^\s*|\s*$", "", nd.strip().split("\n---")[0])
        else: b13["y"].append({"t": tieu, "h": md(nd)})
    bai.append(b13)
    # Phần 3: 14 chủ đề của bản tổng hợp Nội Kinh (162 thiên)
    for d in doc_noi_kinh_html():
        b = bai_rong(13 + d["so"], d["ten"], "3 · Nội Kinh theo chủ đề", d["tom"], phu=d["phu"], y=d["y"])
        if d["doi"] or d["luu"]:
            b["doi_chieu"] = {"t": "Đối chiếu và lưu ý", "h": (d["doi"] or "") + ('<div class="khung"><b>Lưu ý.</b> ' + d["luu"] + "</div>" if d["luu"] else "")}
        if d["ung"]:
            b["hoat_dong"] = {"t": "Ứng dụng", "h": "<p>" + d["ung"] + "</p>"}
        b["thong_diep"] = re.sub("<[^>]+>", "", d["tom"])
        bai.append(b)
    # bài cuối: kinh điển Đông y mở rộng (mở trang tổng hợp có sẵn)
    b = bai_rong(14 + len(doc_noi_kinh_html()), "Kinh điển Đông y mở rộng", "4 · Kinh điển khác",
                 "Biết có những bộ sách nào ngoài Nội Kinh và đọc chúng ra sao.")
    b["y"] = [{"t": "Các bộ sách trong bảng tổng hợp", "h": md("- **Thần Nông bản thảo:** dược vật, phân thượng, trung, hạ phẩm.\n- **Thiên Kim Yếu Phương** (Tôn Tư Mạc): phương thuốc và dưỡng sinh.\n- **Kim Quỹ Yếu Lược** (Trương Trọng Cảnh): bệnh nội khoa tạp bệnh và bài thuốc.\n- **Hải Thượng Y Tông Tâm Lĩnh** (Hải Thượng Lãn Ông, Lê Hữu Trác): y học Việt Nam.\n- **Vệ sinh yếu quyết:** giữ gìn sức khỏe, dưỡng sinh.")},
              {"t": "Đọc bản tổng hợp đầy đủ", "h": '<p>Bản tổng hợp một bảng cho lớp học: <a href="hoc-khoa/tai-lieu/kinh-dien/bang-tong-hop-kinh-dien.html" target="_blank" rel="noopener">mở bảng tổng hợp kinh điển</a> (mở ở trang mới). Bản tổng hợp Nội Kinh đầy đủ 162 thiên: <a href="hoc-khoa/tai-lieu/noi-kinh/Hoang-De-Noi-Kinh-Tong-Hop.html" target="_blank" rel="noopener">mở bản Nội Kinh tổng hợp</a>.</p>'}]
    b["doi_chieu"] = {"t": "Thận trọng", "h": md("Đây là thông tin tham khảo văn hóa và y học cổ truyền, **không phải hướng dẫn điều trị**. Bài thuốc cổ phương có thể tương tác với thuốc đang dùng và không hợp mọi cơ địa. Hán văn và số thiên chưa được thầy thuốc kiểm; cần soát trước khi trích dẫn.")}
    b["thong_diep"] = "Đọc kinh điển để hiểu cách nghĩ của người xưa, không phải để tự kê đơn."
    bai.append(b)
    for i, b in enumerate(bai, 1):
        b["so"] = i
    return "Đông y nhập môn và Nội Kinh", "Từ ngôn ngữ Đông y cơ bản đến Hoàng Đế Nội Kinh (162 thiên, gom 14 chủ đề) và các kinh điển khác. Có đối chiếu y học hiện đại.", bai


def chep_tai_lieu():
    """Sao các trang HTML nguồn (Nội Kinh, kinh điển) vào public/hoc-khoa/tai-lieu để link trong bài mở được."""
    for ten in ("noi-kinh", "kinh-dien"):
        nguon = KHO / "sach" / "giao-trinh-suc-khoe" / ten
        dich = RA / "tai-lieu" / ten
        dich.mkdir(parents=True, exist_ok=True)
        for f in nguon.glob("*.html"):
            shutil.copy2(f, dich / f.name)


KHOA = {
    "teamwork-ai": dict(ham=lambda: tu_md(KHO / "toa-nha-3d" / "noi-dung-nhap" / "khoa-hoc" / "teamwork-ai.md"), nhan="Buổi", canh_bao=CANH_BAO_CHUNG + " Buổi 4 và 5 là phần người soạn đề xuất, video nguồn chưa nói tới."),
    "vibe-coding": dict(ham=lambda: tu_md(KHO / "toa-nha-3d" / "noi-dung-nhap" / "khoa-hoc" / "vibe-coding.md"), nhan="Bài", canh_bao=CANH_BAO_CHUNG + " Bảo mật và giá cả cần đối chiếu nguồn chính thức trước khi áp dụng cho hệ thống thật."),
    "dong-y": dict(ham=dong_y, nhan="Bài", suc_khoe=True, canh_bao=CB_SUC_KHOE),
    "dinh-duong": dict(ham=thang, nhan="Buổi", suc_khoe=True, canh_bao=CB_SUC_KHOE + " Nội dung là lời thầy Ngọc Thắng qua bản chép lời máy, có chỗ chưa được y học hiện đại xác nhận (đã đóng khung \"Đính chính và thận trọng\")."),
    "du-an-sach": dict(ham=phuoc, nhan="Chương", canh_bao=CANH_BAO_CHUNG + " Chương có ví dụ kinh doanh là kinh nghiệm cá nhân của tác giả, không phải cam kết kết quả."),
}


def dung(ma):
    c = KHOA[ma]
    tieu_de, mo_ta, bai = c["ham"]()
    RA.mkdir(parents=True, exist_ok=True)
    (RA / (ma + ".json")).write_text(json.dumps({"khoa": {"ma": ma, "tieu_de": tieu_de, "mo_ta": mo_ta, "nhan": c["nhan"], "canh_bao": c["canh_bao"], "suc_khoe": bool(c.get("suc_khoe")), "so_bai": len(bai)},
                                                  "bai": bai}, ensure_ascii=False), encoding="utf-8")
    kb = (RA / (ma + ".json")).stat().st_size // 1024
    print(f"{ma}: {len(bai)} bài, {kb} KB")
    for b in bai[:60]:
        print(f"   {b['so']:>2} {str(b.get('so_goc', b['so'])):>3} {b['ten'][:56]:56} ý:{len(b['y'])} lưu ý:{'x' if b['doi_chieu'] else '-'} làm:{'x' if b['hoat_dong'] else '-'} hỏi:{len(b['cau_hoi'] or [])}")


if __name__ == "__main__":
    import sys
    chep_tai_lieu()
    for ma in (sys.argv[1:] or list(KHOA)):
        dung(ma)
