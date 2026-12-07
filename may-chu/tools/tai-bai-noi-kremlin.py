# Tải bài nói thật bằng tiếng Nga từ kremlin.ru để luyện nghe (và luyện phiên dịch).
# GIẤY PHÉP: chân trang kremlin.ru ghi "Все материалы сайта доступны по лицензии: Creative Commons Attribution 4.0 International"
#   (đã kiểm 2026-11-20). Dùng thương mại được, BẮT BUỘC ghi nguồn, ghi rõ thay đổi, không ngụ ý tác giả tán thành. Trang học ghi đủ.
# Chạy (từ thư mục may-chu):
#   python tools/tai-bai-noi-kremlin.py --khao-sat     (chỉ xem dung lượng, thời lượng ước tính, không tải)
#   python tools/tai-bai-noi-kremlin.py                (tải file mp3 + văn bản trong danh sách chọn)
# Vào: noi-dung-nhap/tieng-nga/phien-dich/nguon-nghe-chon.json   Ra: public/tieng-nga/nghe/*.mp3 + public/tieng-nga/nghe/bai-nghe.json
#      và sổ ghi công tu-lieu/nguon-mo/TIENG-NGA-NGHE.md
import html, json, pathlib, re, sys, time, urllib.request

GOC = pathlib.Path(__file__).resolve().parents[1]
CHON = GOC.parent / "noi-dung-nhap" / "tieng-nga" / "phien-dich" / "nguon-nghe-chon.json"
RA = GOC / "public" / "tieng-nga" / "nghe"
UA = "tieng-nga-study/1.0 (educational; CC BY 4.0 audio; contact via site owner)"
HOST = "http://kremlin.ru"
KHAO_SAT = "--khao-sat" in sys.argv


def lay(u, nhi_phan=False, dau=False):
    for lan in range(4):
        try:
            rq = urllib.request.Request(u, headers={"User-Agent": UA}, method="HEAD" if dau else "GET")
            r = urllib.request.urlopen(rq, timeout=60)
            if dau: return int(r.headers.get("Content-Length", "0"))
            b = r.read()
            return b if nhi_phan else b.decode("utf-8", "ignore")
        except Exception as e:
            time.sleep(6 + 10 * lan)
    raise RuntimeError("không lấy được " + u)


def sach(s):
    return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", s))).strip()


def doc_trang(href):
    """href dạng /events/president/news/77887 -> (tiêu đề, ngày, nơi, mp3, các đoạn văn bản)"""
    ma = href.split("/")[-1]
    t = lay(HOST + href)
    if len(sach(re.sub(r"<script.*?</script>", "", t, flags=re.S))) < 100: t = ""
    try:                                   # bản văn đầy đủ của lời phát biểu nằm ở trang /transcripts/<mã>
        t_van = lay(HOST + "/events/president/transcripts/" + ma)
    except RuntimeError:
        t_van = ""
    ti = re.search(r'<h1 class="entry-title[^>]*>(.*?)</h1>', t, re.S)
    ng = re.search(r'datetime="([\d-]+)"', t)
    noi = re.search(r'class="read__place[^>]*>(.*?)</div>', t, re.S)
    nd = re.search(r'<div class="entry-content e-content read__internal_content"[^>]*>(.*?)</article>', t_van or t, re.S)
    thuan = nd.group(1) if nd else ""
    doan = [sach(p) for p in re.findall(r"<p[^>]*>(.*?)</p>", thuan, re.S)]
    doan = [d for d in doan if len(d) > 2 and not re.match(r"^(Опубликован в разделах|Дата публикации|Ссылка на материал|Текстовая версия|Статус материала)", d)]
    a = lay(HOST + href + "/audios")
    mp3 = sorted(set(re.findall(r"(http://static\.kremlin\.ru/media/events/audio/[^\"' ]+\.mp3)", a)))
    return {"tieu_de": sach(ti.group(1)) if ti else "", "ngay": ng.group(1) if ng else "", "noi": sach(noi.group(1)) if noi else "",
            "mp3": mp3[0] if mp3 else "", "doan": doan}


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    chon = json.loads(CHON.read_text(encoding="utf-8"))
    RA.mkdir(parents=True, exist_ok=True)
    kq, tong = [], 0
    cache_f = GOC / "tools" / "_cache-nghe.json"   # kết quả đã lấy được, để chạy lại thì cộng dồn
    cache = json.loads(cache_f.read_text(encoding="utf-8")) if cache_f.exists() else {}
    for c in chon["bai"]:
        href = c["href"]
        if href in cache:
            mo_ta = cache[href]
        else:
            try:
                mo_ta = doc_trang(href)
                time.sleep(2.5)
            except RuntimeError as e:
                print('  bỏ qua (lỗi mạng, chạy lại sẽ thử tiếp)', href); time.sleep(20); continue
            cache[href] = mo_ta; cache_f.write_text(json.dumps(cache, ensure_ascii=False), encoding="utf-8")
        if not mo_ta["mp3"]:
            print("  KHÔNG có mp3:", href); continue
        byte = lay(mo_ta["mp3"], dau=True)
        phut = byte / 16000 / 60   # ước theo 128 kbps
        print("%s | %5.1f MB | ~%4.1f phút | %s | %d đoạn chữ | %s" % (href.split("/")[-1], byte / 1e6, phut, mo_ta["ngay"], len(mo_ta["doan"]), mo_ta["tieu_de"][:60]), flush=True)
        if KHAO_SAT: continue
        if phut > c.get("toi_da_phut", chon.get("toi_da_phut", 15)):
            print("   bỏ qua (quá dài)"); continue
        ten = href.split("/")[-1] + ".mp3"
        f = RA / ten
        if not f.exists():
            f.write_bytes(lay(mo_ta["mp3"], nhi_phan=True)); time.sleep(1.5)
        tong += f.stat().st_size
        kq.append({"id": href.split("/")[-1], "tieu_de": mo_ta["tieu_de"], "ngay": mo_ta["ngay"], "noi": mo_ta["noi"], "mp3": "tieng-nga/nghe/" + ten,
                   "phut": round(f.stat().st_size / 16000 / 60, 1), "mb": round(f.stat().st_size / 1e6, 1),
                   "nguon": HOST + href, "chu_de": c["chu_de"], "cap": c["cap"], "ghi_chu": c.get("ghi_chu", ""),
                   "tu_khoa": c.get("tu_khoa", []), "doan": mo_ta["doan"]})
        time.sleep(1.0)
    if KHAO_SAT: return
    (RA / "bai-nghe.json").write_text(json.dumps({"giay_phep": "Creative Commons Attribution 4.0 International (CC BY 4.0)", "nguon": "Nguồn: Quản lý Tổng thống Liên bang Nga, kremlin.ru. Đã cắt, đưa vào bài luyện nghe; không có ý ám chỉ tác giả tán thành chương trình này.",
                                               "bai": kq}, ensure_ascii=False, indent=1), encoding="utf-8")
    md = ["# Bài nghe tiếng Nga: nguồn và ghi công", "", "Giấy phép: Creative Commons Attribution 4.0 International (CC BY 4.0), http://creativecommons.org/licenses/by/4.0/deed.vi",
          "Nguồn: kremlin.ru (chân trang ghi 'Все материалы сайта доступны по лицензии: Creative Commons Attribution 4.0 International', đã kiểm 2026-11-20).",
          "Thay đổi: chỉ chọn nguyên bản ghi âm và văn bản, không cắt sửa nội dung. Tòa nhà không ngụ ý tác giả hay Quản lý Tổng thống Liên bang Nga tán thành chương trình đào tạo này.",
          "Tạo bằng tools/tai-bai-noi-kremlin.py.", "", "## Danh sách", ""]
    md += ["- %s (%s) → %s" % (b["tieu_de"], b["ngay"], b["nguon"]) for b in kq]
    (GOC.parent / "tu-lieu" / "nguon-mo" / "TIENG-NGA-NGHE.md").write_text("\n".join(md) + "\n", encoding="utf-8")
    print("Xong:", len(kq), "bài,", round(tong / 1e6, 1), "MB")


if __name__ == "__main__":
    main()
