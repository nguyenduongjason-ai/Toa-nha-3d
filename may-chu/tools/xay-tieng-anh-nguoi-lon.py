# Dựng public/tieng-anh-nguoi-lon/bai.json từ các bài nháp noi-dung-nhap/tieng-anh-nguoi-lon/*.md
# Chạy: python tools/xay-tieng-anh-nguoi-lon.py   (từ thư mục may-chu)
# Sửa chữ thì sửa file .md rồi chạy lại; KHÔNG sửa bai.json bằng tay.
import csv, json, pathlib, random, re
from collections import Counter, defaultdict, deque

GOC = pathlib.Path(__file__).resolve().parents[1]
NGUON = GOC.parent / "noi-dung-nhap" / "tieng-anh-nguoi-lon"
RA = GOC / "public" / "tieng-anh-nguoi-lon" / "bai.json"
NGSL = GOC.parent / "tu-lieu" / "nguon-mo" / "ngsl" / "NGSL_12_stats.csv"   # NGSL 1.2, CC BY-SA 4.0
VOA = GOC / "public" / "tieng-anh-nguoi-lon" / "voa" / "voa.json"          # tạo bằng tools/tai-voa.py
DANG_KHAC = {"favourite": "favorite"}  # chính tả Anh -> Mỹ để tra NGSL
NGSL_DANG = NGSL.with_name("NGSL_12_lemmatized_for_teaching.csv")
TU_TRONG_BAI = NGUON / "tu-trong-bai.tsv"
# NGSL không có số đếm: coi là từ đã biết để giữ câu về số, giá, giờ.
KHONG_NOI = re.compile(r"(không|đừng|tránh)\s+(nói|viết|dùng)[^\"]*$", re.I)
GHI_CHU = re.compile(r"(trang trọng|thân mật|lịch sự|dùng |nói |cách |viết )", re.I)
# Từ gần nghĩa: không dùng làm phương án nhiễu của nhau (soát chéo lần 2).
DONG_NGHIA = [{"dish", "food"}, {"contract", "agreement", "deal"}, {"send", "forward"}, {"again", "back"}, {"wi-fi", "internet"}]
# Câu xếp chữ có cách xếp khác cũng đúng (bỏ một thẻ).
DUNG_KHAC = {"Sales grew by 20 percent last year.": ["Sales grew 20 percent last year."],
             "Could you help me connect to the Wi-Fi?": ["Could you help me connect to Wi-Fi?"]}
SO_DEM = set("zero two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million first second third fourth fifth".split())
XEM_TRUOC = GOC.parent / "plans" / "261210-0609-tieng-anh-kieu-duolingo" / "xem-truoc-cau-hoi.md"
TRICH_CAU = re.compile(r'"([^"\n]+)"(?:\s*\(((?:[^()\n]|\([^()\n]*\))+)\))?')
TU_ANH = re.compile(r"(?<![^\W_])(?:[ap]\.m\.|[^\W\d_]+(?:['’\-][^\W\d_]+)*)(?![^\W_])", re.I)
# Tên xuất hiện trong bài, kể cả tên viết giống từ thường như May.
TEN_RIENG = set("Lan Minh Vietnam Ho Chi City Nam Hanoi Da Nang An Phat John Smith Anna Lee Sao Mai Stationery Nguyen English Vietnamese Monday Tuesday Wednesday Thursday Friday Saturday Sunday January February March April May June July August September October November December".split())


def doc_ngsl():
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


def doc_dang_tu(ngsl):
    cac_dang = {}
    lemma = {tu: tu for tu in ngsl}
    with NGSL_DANG.open(encoding="utf-8-sig") as f:
        for dong in csv.reader(d for d in f if not d.startswith("##")):
            if not dong:
                continue
            goc, *dang = (tu.strip().lower() for tu in dong)
            dang = [tu for tu in dang if len(tu) > 1]
            cac_dang[goc] = [goc, *dang]
            for tu in [goc, *dang]:
                lemma.setdefault(tu, goc)
    return cac_dang, lemma


def chuan(tu):
    return tu.lower().replace("’", "'")


def tu_trong(cau):
    return TU_ANH.findall(cau)


def tach_rut_gon(tu):
    tu = chuan(tu)
    bat_quy_tac = {"can't": ("can", "not"), "won't": ("will", "not"),
                  "shan't": ("shall", "not"), "let's": ("let", "us")}
    if tu in bat_quy_tac:
        return bat_quy_tac[tu]
    m = re.fullmatch(r"(.+?)(n't|'m|'re|'ve|'ll|'d|'s)", tu)
    if m:
        duoi = {"n't": "not", "'m": "be", "'re": "be", "'ve": "have", "'ll": "will", "'d": "would", "'s": "be"}
        return m[1], duoi[m[2]]
    return (tu,)


def doc_cau(doan, lemma, cot_loi, tu_la):
    cau_doan = []
    for m in TRICH_CAU.finditer(doan):
        cau, nghia = m[1].strip(), (m[2] or "").strip()
        tu = tu_trong(cau)
        # Bỏ ví dụ câu SAI ("không nói ...") và mẫu cấu trúc có "/" hoặc "...".
        if not tu or KHONG_NOI.search(doan[max(0, m.start() - 25):m.start()]) or re.search(r"/|\.\.\.|…", cau):
            continue
        if GHI_CHU.match(nghia):  # "(trang trọng)" là ghi chú, không phải câu dịch
            nghia = ""
        if not nghia and len(cau.split()) < 3:
            continue
        tieng_anh = all(chuan(t).isascii() for t in tu)
        tu_thuong = [dang for t in tu if t not in TEN_RIENG for dang in tach_rut_gon(t)]
        la = {t for t in tu_thuong if t not in lemma and t not in cot_loi}
        if nghia or tieng_anh:
            tu_la.update(t for t in tu_thuong if t not in lemma)
        if nghia or (tieng_anh and not la and not cau.startswith("-") and "..." not in cau):
            cau_doan.append((cau, nghia, tu_thuong))
    return cau_doan


def doc_nghia():
    if not TU_TRONG_BAI.exists():
        return {}
    with TU_TRONG_BAI.open(encoding="utf-8-sig") as f:
        return {chuan(tu.strip()): nghia.strip()
                for dong in f if not dong.lstrip().startswith("#")
                for tu, _, nghia in [dong.partition("\t")] if tu.strip() and nghia.strip()}


def gan_nghia(a, b):
    a, b = chuan(a), chuan(b)
    return any(a in n and b in n for n in DONG_NGHIA)


def cau_tron(cau):
    # Chỉ câu hoàn chỉnh (kết thúc bằng . ? !) mới dùng cho nghe và nói.
    return bool(re.search(r"[.?!]$", cau))


def chon_khac(rng, dung, cac_nhom, so):
    da_co = {chuan(dung)}
    chon = []
    for nhom in cac_nhom:
        ung_vien = list(nhom)
        rng.shuffle(ung_vien)
        for tu in ung_vien:
            if chuan(tu) not in da_co:
                chon.append(tu)
                da_co.add(chuan(tu))
                if len(chon) == so - 1:
                    chon.append(dung)
                    rng.shuffle(chon)
                    return chon
    return []


def dien_trong(w, tu_bai, tu_khoa, cac_dang, rng):
    tu = chuan(w["tu"])
    dang = cac_dang.get(DANG_KHAC.get(tu, tu), [tu])
    mau = "|".join(map(re.escape, sorted(set([tu, *dang]), key=lambda t: (-len(t), t))))
    m = re.search(rf"(?<![\w'’\-])(?:{mau})(?![\w'’\-])", w["vd"], re.I)
    if not m:
        return None
    dung = m[0]
    # Ưu tiên dạng chia cùng đuôi, rồi dùng dạng gốc làm phương án dự phòng.
    duoi = next((d for d in ("ing", "ed", "est", "er", "s") if chuan(dung) != tu and chuan(dung).endswith(d)), "")
    goc_bai, goc_khoa = ([v["tu"] for v in ds if chuan(v["tu"]) not in dang and chuan(v["tu"]) != tu and not gan_nghia(v["tu"], tu)]
                         for ds in (tu_bai, tu_khoa))
    # Chỉ lấy dạng chia đều (gốc + đuôi) để tránh dạng lạ như "conditionings".
    deu = lambda goc, t: t in (goc + duoi, goc + "e" + duoi, goc[:-1] + duoi, goc[:-1] + "i" + duoi)
    cung_dang = [t for goc in goc_khoa for t in cac_dang.get(chuan(goc), [])[1:]
                 if duoi and deu(chuan(goc), t) and t not in dang]
    cac_nhom = [cung_dang, goc_bai, goc_khoa]
    # Sau "a"/"an" thì mọi lựa chọn phải hợp mạo từ, không để lộ đáp án.
    mao = re.search(r"\b(an?)\s*$", w["vd"][:m.start()], re.I)
    if mao:
        nguyen_am = mao[1].lower() == "an"
        cac_nhom = [[v for v in ds if (v[:1].lower() in "aeiou") == nguyen_am] for ds in cac_nhom]
    if dung[0].isupper():
        cac_nhom = [[v[0].upper() + v[1:] for v in ds] for ds in cac_nhom]
    chon = chon_khac(rng, dung, cac_nhom, 4)
    return {"loai": "dien_trong", "cau": w["vd"][:m.start()] + "___" + w["vd"][m.end():],
            "dung": dung, "chon": chon, "goi_y": w["nghia"]} if chon else None


def ghep_cap(rng, *cac_nhom):
    cap, da_co_tu, da_co_nghia = [], set(), set()
    for nhom in cac_nhom:
        for w in rng.sample(nhom, len(nhom)):
            tu, nghia = w["tu"], w["nghia"]
            if chuan(tu) in da_co_tu or chuan(nghia) in da_co_nghia:
                continue
            cap.append([tu, nghia])
            da_co_tu.add(chuan(tu))
            da_co_nghia.add(chuan(nghia))
            if len(cap) == 5:
                rng.shuffle(cap)
                return {"loai": "ghep_cap", "cap": cap}
    return None


def trung_nghia(a, b):
    # Hai nghĩa có chung một chữ (vd "làm việc" / "công việc") thì không dùng làm phương án nhiễu.
    chu = lambda x: set(re.findall(r"\w+", re.sub(r"\(.*?\)", "", x.lower())))
    return bool(chu(a) & chu(b))


def cau_hoi_tu(w, tu_bai, tu_khoa, cac_dang, rng):
    for loai, hoi, dap_an in [("chon_nghia", "tu", "nghia"), ("chon_tu", "nghia", "tu")]:
        nhom = ([v[dap_an] for v in ds if chuan(v[hoi]) != chuan(w[hoi]) and not trung_nghia(v["nghia"], w["nghia"]) and not gan_nghia(v["tu"], w["tu"])]
                for ds in (tu_bai, tu_khoa))
        chon = chon_khac(rng, w[dap_an], nhom, 4)
        if chon:
            yield {"loai": loai, "hoi": w[hoi], "dung": w[dap_an], "chon": chon}
    if "vd" in w:
        q = dien_trong(w, tu_bai, tu_khoa, cac_dang, rng)
        if q:
            yield q


def cau_hoi_cau(cau_doan, cau_bai, tu_bai, rng):
    da_gap = set()
    for cau, nghia, _ in cau_doan:
        if (cau, nghia) in da_gap:
            continue
        da_gap.add((cau, nghia))
        tu = tu_trong(cau)
        if nghia and 3 <= len(cau.split()) <= 12:
            da_co = set(map(chuan, tu))
            nhieu = list(dict.fromkeys(w["tu"] for w in tu_bai
                                       if TU_ANH.fullmatch(w["tu"]) and len(w["tu"]) > 2 and chuan(w["tu"]) not in da_co))
            if len(nhieu) >= 2:
                chu = cau.split() + rng.sample(nhieu, 2)
                rng.shuffle(chu)
                q = {"loai": "xep_cau", "nghia": nghia, "dung": cau, "chu": chu}
                if cau in DUNG_KHAC:
                    q["dung_khac"] = DUNG_KHAC[cau]
                yield q
        if 2 <= len(cau.split()) <= 15 and cau_tron(cau):  # đoạn dài (email mẫu) không hợp để nghe/nói một lượt
            tieng = re.sub(r"[^\w\s]", "", chuan(cau))
            nhieu = [d for d in cau_bai if 3 <= len(d.split()) <= 15 and cau_tron(d) and re.sub(r"[^\w\s]", "", chuan(d)) != tieng]
            chon = chon_khac(rng, cau, [nhieu], 3)
            if chon:
                yield {"loai": "nghe_chon", "doc": cau, "dung": cau, "chon": chon}
            if len(tu) <= 7:
                yield {"loai": "nghe_go", "doc": cau, "dung": cau}
            yield {"loai": "noi_theo", "cau": cau}


def tao_bai_nho(b, so, cau_doan, cau_bai, tu_khoa, cac_dang):
    rng = random.Random(b["so"] * 100 + so)
    tu = b["tu_vung"]
    dau, cuoi = (so - 1) * 3, so * 3
    them = [w for w in b["tu_trong_bai"] if w["nghia"]]
    tu_bai = tu + them
    nhom = defaultdict(deque)
    for q in cau_hoi_cau(cau_doan, cau_bai, tu_bai, rng):
        nhom[q["loai"]].append(q)
    for danh_sach in (tu[dau:cuoi], them):
        for w in danh_sach:
            for q in cau_hoi_tu(w, tu_bai, tu_khoa, cac_dang, rng):
                nhom[q["loai"]].append(q)
    cap = ghep_cap(rng, tu[dau:cuoi], them, tu[:dau], tu[cuoi:])
    if cap:
        nhom["ghep_cap"].append(cap)

    # Giữ 3 từ của phần, sau đó lấy luân phiên theo kiểu.
    chon = [nhom["chon_nghia"].popleft() for _ in tu[dau:cuoi]]
    if them:
        # Từ có nghĩa được luyện rải qua các phần của bài.
        w = them[(so - 1) % len(them)]
        for loai, noi_dung in (("chon_nghia", "tu"), ("chon_tu", "nghia")):
            ds = nhom[loai]
            q = next((q for q in ds if q["hoi"] == w[noi_dung]), None)
            if q:
                ds.remove(q)
                ds.appendleft(q)
    cac_kieu = list(nhom)
    rng.shuffle(cac_kieu)
    while len(chon) < 15 and any(nhom.values()):
        for loai in cac_kieu:
            if nhom[loai] and len(chon) < 15:
                chon.append(nhom[loai].popleft())
    if len(chon) < 10:
        for w in tu[:dau] + tu[cuoi:]:
            chon.extend(cau_hoi_tu(w, tu_bai, tu_khoa, cac_dang, rng))
            if len(chon) >= 10:
                break
    assert 10 <= len(chon) <= 15, (b["so"], so, len(chon))

    # Xếp kiểu còn nhiều nhất vào vị trí có thể xen kẽ.
    rng.shuffle(chon)
    nhom.clear()
    for q in chon:
        nhom[q["loai"]].append(q)
    ket_qua = []
    loai_truoc = None
    while nhom:
        loai = max(nhom, key=lambda k: (k != loai_truoc, len(nhom[k])))
        q = nhom[loai].popleft()
        ket_qua.append({"id": f"b{b['so']}-p{so}-q{len(ket_qua) + 1}", **q})
        if not nhom[loai]:
            del nhom[loai]
        loai_truoc = loai
    return {"so": so, "ten": f"Phần {so}", "cau_hoi": ket_qua}


def them_luyen_tap(bai, ngsl):
    cac_dang, lemma = doc_dang_tu(ngsl)
    tu_khoa = [w for b in bai for w in b["tu_vung"]]
    cot_loi = {lemma.get(chuan(w["tu"]), chuan(w["tu"])) for w in tu_khoa}
    dang_cot_loi = {t for w in tu_khoa for t in tu_trong(chuan(w["tu"]))}
    nghia = doc_nghia()
    # Số đếm và từ ngoài NGSL đã có nghĩa trong tu-trong-bai.tsv được coi là từ đã biết.
    for t in SO_DEM | set(nghia):
        lemma.setdefault(t, t)
        lemma.setdefault(t + "s", t)  # số nhiều của từ ngoài NGSL: peanuts -> peanut
    # Từ nằm trong mục cốt lõi nhiều chữ ("Best regards") cũng coi là đã học.
    da_gap, tu_la = set(cot_loi) | {lemma.get(t, t) for t in dang_cot_loi}, set()
    cau_tung_bai = []
    for b in bai:
        cac_doan = [doc_cau(d, lemma, dang_cot_loi, tu_la) for d in b["doan"]]
        cau_bai = []
        b["tu_trong_bai"] = []
        for doan in cac_doan:
            for cau, _, tu in doan:
                if len(cau.split()) >= 2:
                    cau_bai.append(cau)
                for dang in tu:
                    goc = lemma.get(dang)
                    hang = ngsl.get(goc)
                    if goc is None or goc in da_gap or (hang is not None and hang <= 60):
                        continue
                    if hang is None and goc not in SO_DEM and goc not in nghia:
                        continue
                    b["tu_trong_bai"].append({"tu": goc, "hang": hang, "nhom": nhom(hang),
                                             "nghia": nghia.get(goc), "cau": cau})
                    da_gap.add(goc)
        cau_tung_bai.append((cac_doan, list(dict.fromkeys(cau_bai))))
    tu_khoa.extend(w for b in bai for w in b["tu_trong_bai"] if w["nghia"])
    for b, (cac_doan, cau_bai) in zip(bai, cau_tung_bai):
        b["bai_nho"] = [tao_bai_nho(b, so, d, cau_bai, tu_khoa, cac_dang)
                        for so, d in enumerate(cac_doan, 1)]
    return tu_la


def ghi_xem_truoc(bai):
    dem = Counter(q["loai"] for b in bai for p in b["bai_nho"] for q in p["cau_hoi"])
    tu = [w for b in bai for w in b["tu_trong_bai"]]
    thieu = [w for w in tu if w["nghia"] is None]
    thong_ke = [f"Tổng câu hỏi: {sum(dem.values())}",
                *(f"{loai}: {so}" for loai, so in sorted(dem.items())),
                f"Tổng từ trong bài: {len(tu)}", f"Số từ chưa nghĩa: {len(thieu)}"]
    dong = ["# Xem trước câu hỏi luyện tập tiếng Anh người lớn", "", *(f"- {s}" for s in thong_ke)]
    for b in bai:
        dong.extend(["", f"## {b['ten']}"])
        for p in b["bai_nho"]:
            dong.extend(["", f"### {p['ten']}", ""])
            for q in p["cau_hoi"]:
                noi_dung = next((q[k] for k in ("hoi", "nghia", "cau", "doc") if k in q), "Ghép 5 cặp từ")
                if "goi_y" in q:
                    noi_dung += f" (gợi ý: {q['goi_y']})"
                dap_an = q.get("dung", q.get("cau", ""))
                if "cap" in q:
                    dap_an = "; ".join(f"{a} → {v}" for a, v in q["cap"])
                lua_chon = q.get("chon", q.get("chu", []))
                lua_chon = " / " + " · ".join(lua_chon) if lua_chon else ""
                dong.append(f"- {q['id']} · {q['loai']} · {noi_dung}{lua_chon} → **{dap_an}**")
    dong.extend(["", "## Từ trong bài chưa có nghĩa", "",
                 *(f"- {w['tu']} (hạng {w['hang']}) — {w['cau']}" for w in thieu)])
    XEM_TRUOC.write_text("\n".join(dong) + "\n", encoding="utf-8")
    if not TU_TRONG_BAI.exists():
        with TU_TRONG_BAI.open("x", encoding="utf-8") as f:
            f.write("# Điền nghĩa tiếng Việt sau dấu tab, mỗi dòng một từ gốc.\n")
            f.writelines(w["tu"] + "\t\n" for w in thieu)
    return thong_ke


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
    tu_la = them_luyen_tap(bai, ngsl)
    out = {"khoa": doc_de_cuong(), "bai": bai, "nguon_mo": [
        "Từ vựng: thứ hạng phổ biến theo New General Service List 1.2 (Browne, Culligan & Phillips), CC BY-SA 4.0, newgeneralservicelist.com",
        "Bài nghe: VOA Learning English, Let's Learn English - Level 1, phạm vi công cộng, learningenglish.voanews.com"]}
    RA.parent.mkdir(parents=True, exist_ok=True)
    RA.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print("Đã ghi", RA, "-", len(bai), "bài,", sum(len(b["tu_vung"]) for b in bai), "từ,", sum("nghe" in b for b in bai), "bài nghe")
    ngoai = [w["tu"] for b in bai for w in b["tu_vung"] if w["hang"] is None]
    if ngoai: print("Từ ngoài NGSL:", ", ".join(ngoai))
    print(*ghi_xem_truoc(bai), sep="\n")
    print("Từ lạ cần xem:", ", ".join(sorted(tu_la)))


if __name__ == "__main__":
    main()
