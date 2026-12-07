# Tải bài nghe VOA "Let's Learn English - Level 1" cho 12 bài Tiếng Anh người lớn.
# VOA Learning English: văn bản + MP3 thuộc PHẠM VI CÔNG CỘNG (theo learningenglish.voanews.com/p/6861.html).
# Chạy (trong may-chu):  python -I tools/tai-voa.py
# Ra: public/tieng-anh-nguoi-lon/voa/bai-XX.mp3 + voa.json ; trang gốc lưu ở ../tu-lieu/nguon-mo/voa/
import html, json, pathlib, re, sys, urllib.request

GOC = pathlib.Path(__file__).resolve().parents[1]
THO = GOC.parent / "tu-lieu" / "nguon-mo" / "voa"
RA = GOC / "public" / "tieng-anh-nguoi-lon" / "voa"

# bài của mình -> (bài VOA, đường dẫn, gợi ý nghe tiếng Việt do cô soạn)
CHON = {
    1: ("lets-learn-english-lesson-2-hello/3113733", "Nghe Anna gặp hàng xóm mới. Để ý câu hỏi \"Where are you from?\" và câu chào tạm biệt \"Nice to meet you!\"."),
    2: ("are-you-free-on-friday-lets-learn-english/3355785", "Anna hẹn bạn đi xem phim nhưng cả hai đều bận. Nghe các thứ trong tuần và giờ hẹn họ nói."),
    3: ("lets-learn-english-lesson-16-where-are-you-from/3355849", "Anna phỏng vấn khách du lịch. Nghe kỹ âm cuối của tên nước và tên ngôn ngữ, rồi nhại lại."),
    4: ("lets-learn-english-lesson-18-she-always-does-that/3357748", "Nghe các câu có always, usually, never và chữ \"s\" ở động từ sau he, she."),
    5: ("lets-learn-english-lesson-23-what-do-you-want/3413753", "Anna và sếp gọi món ở các xe đồ ăn. Nghe cách hỏi và gọi món: \"What do you want?\", \"I want...\"."),
    6: ("lets-learn-english-lesson-3-i-am-here/3126527", "Anna gọi điện thoại để hẹn ăn tối. Nghe cách mở đầu và kết thúc một cuộc gọi."),
    7: ("lets-learn-english-lesson-21-can-you-come-to-the-party/3406732", "Marsha mời Anna dự tiệc. Nghe cách mời và cách từ chối lịch sự, rồi dùng lại khi viết email."),
    8: ("lets-learn-english-lesson-35-lets-make-dinner/3571922", "Anna và Marsha chuẩn bị bữa tối mời khách. Nghe tên món ăn và cách mời khách dùng bữa."),
    9: ("lets-learn-english-lesson-24-yesterday-was-amazing/3439164", "Anna kể về lễ hội hôm qua. Nghe các động từ ở thì quá khứ (was, saw, learned...)."),
    10: ("lets-learn-english-lesson-22/3397314", "Anna lên kế hoạch cho chương trình mới. Nghe cách nói về kế hoạch và ý tưởng."),
    11: ("lets-learn-english-lesson-47-how-can-i-help/3737352", "Anna hỏi bạn \"How can I help?\". Nghe cách đề nghị giúp đỡ, câu rất hay dùng khi khách phàn nàn."),
    12: ("lets-learn-english-lesson-19-when-do-you-start/3357760", "Anna gọi cho sếp báo đi muộn và nhận việc mới. Nghe cách nói chuyện công việc với cấp trên."),
}

UA = {"User-Agent": "Mozilla/5.0 (education project)"}


def lay(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        return r.read()


def chu(t):
    t = re.sub(r"(?s)<script.*?</script>|<style.*?</style>", "", t)
    return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", t))).strip()


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    THO.mkdir(parents=True, exist_ok=True)
    RA.mkdir(parents=True, exist_ok=True)
    out = []
    for so, (duong, goi_y) in CHON.items():
        url = f"https://learningenglish.voanews.com/a/{duong}.html"
        f = THO / (duong.rsplit("/", 1)[1] + ".html")
        if not f.exists():
            f.write_bytes(lay(url))
        t = f.read_text(encoding="utf-8")
        ten = html.unescape(re.search(r"<title>(.*?)</title>", t, re.S).group(1).strip())
        mp3 = sorted(u for u in set(re.findall(r"https://voa-audio[^\"' ]+\.mp3", t)) if not u.endswith("_hq.mp3"))
        if not mp3:
            print("!! không thấy mp3:", ten); continue
        body = chu(t)
        a = body.find("Pop-out player")
        m = re.search(r"(?:Listening )?Quiz ", body[a:]) if a > 0 else None
        loi = body[a + len("Pop-out player"):a + m.start()].strip() if m else ""
        loi = re.sub(r"\s*\*[^*]*$", "", loi).replace("​", "").strip()  # bỏ chú thích "* ..." cuối bài
        loi = re.sub(r"([!?])([A-Z])", r"\1 \2", re.sub(r"\s+([,.!?;:])", r"\1", loi))
        # tách lời thoại theo "Tên:" (tên chỉ gồm chữ, có thể "Ms. Weaver")
        cau = [c.strip() for c in re.split(r"\s(?=(?:M[rs]s?\. )?[A-Z][a-z]+(?: [A-Z][a-z]+)?(?: \([^)]*\))?: )", " " + loi) if c.strip()]
        ra_mp3 = RA / f"bai-{so:02d}.mp3"
        if not ra_mp3.exists():
            ra_mp3.write_bytes(lay(mp3[0]))
        out.append({"bai": so, "ten_voa": ten, "url": url, "mp3": f"voa/bai-{so:02d}.mp3", "goi_y": goi_y, "loi": cau})
        print(f"Bài {so}: {ten} | {ra_mp3.stat().st_size // 1024} KB | {len(cau)} câu thoại")
    (RA / "voa.json").write_text(json.dumps({
        "nguon": "VOA Learning English, Let's Learn English - Level 1 (learningenglish.voanews.com). Phạm vi công cộng.",
        "bai": out}, ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
