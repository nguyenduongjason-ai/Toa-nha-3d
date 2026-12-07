# Dựng public/hoc-suc-khoe/vu.json từ 25 chương Buổi 1-25 của thầy Vũ (khóa Mentor dinh dưỡng K03):
#   F:\TRITHUC_DUONG\sach\mentor-dd-k03\Buoi-NN.md
# Chạy: python -X utf8 -I tools/xay-hoc-suc-khoe-vu.py   (từ thư mục may-chu). Sửa chương (.md) rồi chạy lại; KHÔNG sửa vu.json bằng tay.
# Mỗi chương -> các bước: ý chính (từng mục đánh số) -> "thận trọng" (Ghi chú nguồn) -> gợi ý thực hành (Gợi ý khi giảng) -> tóm tắt một trang.
import json, re, pathlib, importlib.util

GOC = pathlib.Path(__file__).resolve().parents[1]
NGUON = GOC.parents[1] / "sach" / "mentor-dd-k03"
RA = GOC / "public" / "hoc-suc-khoe" / "vu.json"
spec = importlib.util.spec_from_file_location("chung", pathlib.Path(__file__).with_name("xay-hoc-suc-khoe.py"))
chung = importlib.util.module_from_spec(spec); spec.loader.exec_module(chung)
md, dong = chung.md, chung.dong

PHAN = [(1, 5, "1 · Nền tảng"), (6, 9, "2 · Ba nền tảng của khỏe cơ bản"), (10, 11, "3 · Miễn dịch"),
        (12, 18, "4 · Sáu quan niệm chuẩn về sức khỏe"), (19, 25, "5 · Tứ trụ sức khỏe và dinh dưỡng học mở đầu"),
        (26, 44, "6 · Dinh dưỡng đa lượng và vi chất"), (45, 52, "7 · Ngũ tạng, âm dương và cơ quan"), (53, 72, "8 · Bệnh lý và các hệ cơ quan")]
LUU_Y = {5: "Video Buổi 5 không có phụ đề; chương này dựng lại từ phần ôn đầu Buổi 6.",
         4: "Phụ đề Buổi 4 chỉ còn phần đầu của video.",
         22: "Phụ đề Buổi 22 trùng gần hết Buổi 21; chương dựng lại từ phần ôn đầu Buổi 23, ít chi tiết."}


def hoa_nhieu(x):
    ch = [c for c in x if c.isalpha()]
    return bool(ch) and sum(c.isupper() for c in ch) / len(ch) > 0.5


TEN_RIENG = {"parkinson": "Parkinson", "estrogen": "Estrogen", "harvard": "Harvard", "neuron": "neuron"}


def cau(x):
    x = x.strip()
    x = (x[:1].upper() + x[1:].lower()) if hoa_nhieu(x) else x
    for k, v in TEN_RIENG.items():
        x = re.sub(r'(?<!\w)' + k + r'(?!\w)', v, x, flags=re.I)
    return x


def tach_tieu_de(dau):
    """'TÊN: phụ' hoặc 'TÊN — phụ' -> (tên, phụ). Với 'Quan niệm chuẩn số N ...' thì tên lấy thêm câu trong ngoặc kép."""
    vi = [i for i in (dau.find(":"), dau.find(" — ")) if i >= 0]
    i = min(vi) if vi else -1
    head, tail = (dau[:i], dau[i:].lstrip(": —")) if i >= 0 else (dau, "")
    if re.match(r"quan niệm chuẩn", head.strip(), re.I):
        q = re.search(r'["“](.+?)["”]', tail)
        if q:
            tail = (tail[:q.start()] + tail[q.end():]).lstrip(" —:,")
            return cau(head) + ": " + cau(q.group(1)), cau(tail)
    return cau(head), cau(tail)


def phan(so):
    return next(t for a, b, t in PHAN if a <= so <= b)


def chinh():
    bai = []
    for f in sorted(NGUON.glob("Buoi-[0-9][0-9].md")):
        t = f.read_text(encoding="utf-8")
        so = int(f.stem.split("-")[1])
        dau = re.match(r"# Buổi \d+ — (.+)", t).group(1).strip()
        ten, phu = tach_tieu_de(dau)
        nguon = re.search(r"^> (.+?)(?=\n\n|\n## )", t, re.M | re.S)
        nguon_txt = re.sub(r"\n> ?", " ", nguon.group(0))[2:] if nguon else ""
        nguon_txt = re.sub(r"^Nguồn:\s*", "", re.sub(r"\s+", " ", nguon_txt).replace("⚠️", "").strip())
        phan_md = re.split(r"^## ", t, flags=re.M)[1:]
        y, tc, gy, tt = [], None, None, None
        for p in phan_md:
            tieu, _, nd = p.partition("\n")
            tieu = re.sub(r"^\d+\.\s*", "", tieu).strip()
            tl = tieu.lower()
            if tl.startswith("tóm tắt"): tt = md(nd)
            elif tl.startswith("gợi ý khi giảng"): gy = {"t": "Gợi ý thực hành và suy ngẫm", "h": md(nd)}
            elif tl.startswith("ghi chú nguồn"): tc = {"t": "Thận trọng khi dùng nội dung này", "h": md(nd)}
            else: y.append({"t": tieu, "h": md(nd)})
        mt = "Nguồn: " + nguon_txt + (" " + LUU_Y[so] if so in LUU_Y and LUU_Y[so] not in nguon_txt else "")
        bai.append({"so": so, "ten": ten, "phu": phu.strip(), "phan": phan(so), "muc_tieu": dong(mt), "nhan_mt": "Nguồn",
                    "y": y, "doi_chieu": tc, "hoat_dong": gy, "cau_hoi": [], "tom_tat": tt, "thong_diep": ""})
    # dấu hiệu phải đi khám: dùng chung với giáo trình tích hợp (Phụ lục D)
    tong = json.loads((RA.parent / "tong-hop.json").read_text(encoding="utf-8")) if (RA.parent / "tong-hop.json").exists() else {}
    RA.parent.mkdir(parents=True, exist_ok=True)
    RA.write_text(json.dumps({"khoa": {"tieu_de": "Dinh dưỡng học · lớp Mentor K03 của thầy Vũ", "so_bai": len(bai)}, "bai": bai, "di_kham": tong.get("di_kham", "")}, ensure_ascii=False), encoding="utf-8")
    print("Xong:", len(bai), "bài ->", RA, f"({RA.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    chinh()
