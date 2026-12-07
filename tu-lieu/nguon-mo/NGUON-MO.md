# Tài liệu mở dùng trong tòa nhà (ghi nguồn và giấy phép)

Lập 2026-11-15. Mọi tài liệu lấy từ bên ngoài phải ghi vào đây: nguồn, giấy phép, đang dùng ở đâu, công cụ tải.
Quy tắc: tòa nhà có xu và chợ nên KHÔNG dùng giấy phép có "NC" (không thương mại) hoặc "ND" (cấm sửa).

| Tài liệu | Giấy phép | Dùng ở | Công cụ tải / dựng |
|---|---|---|---|
| New General Service List 1.2 (Browne, Culligan & Phillips), newgeneralservicelist.com | CC BY-SA 4.0: ghi tên tác giả, phần sửa đổi cũng để CC BY-SA | Thứ hạng phổ biến của 144 từ trong "Từ vựng cốt lõi", Tiếng Anh người lớn | tệp gốc ở `ngsl/`; `may-chu/tools/xay-tieng-anh-nguoi-lon.py` |
| VOA Learning English, "Let's Learn English - Level 1" (12 bài: Lesson 2, 3, 16, 17, 18, 19, 21, 22, 23, 24, 35, 47) | Phạm vi công cộng (theo learningenglish.voanews.com/p/6861.html). Ảnh của AP/Reuters trên trang VOA KHÔNG lấy | Bước "Nghe Anna" (mp3 + lời thoại), Tiếng Anh người lớn | `may-chu/tools/tai-voa.py` (trang gốc ở `voa/`) |
| Global Digital Library (digitallibrary.io): 36 truyện tranh song ngữ Anh–Việt cấp 1–2, phần lớn gốc StoryWeaver / Room to Read, bản Việt do UNICEF Việt Nam và Viện Khoa học Giáo dục Việt Nam đóng góp | Chỉ lấy truyện mà cả hai bản đều CC BY 4.0 / CC BY-SA. Mỗi truyện giữ tên tác giả, họa sĩ, người dịch + ghi công đầy đủ ở trang cuối | Góc truyện, lớp tiếng Anh cho bé | `may-chu/tools/tai-truyen-gdl.py` (danh sách + trang gốc ở `gdl/`) |
| Wikimedia Commons: giọng đọc từ (Wiktionary "En-us-*.ogg" giọng Mỹ: 203 từ; Lingua Libre: 13 từ) + 34 âm mẫu IPA | CC BY-SA 3.0 / 4.0, CC0, Public domain; tác giả + giấy phép TỪNG tệp hiện ở cuối trang phat-am.html | Lớp phát âm (cơ bản + IPA giọng Mỹ) | `may-chu/tools/xay-phat-am.py` |
| CMU Pronouncing Dictionary (cmusphinx/cmudict) | Giấy phép mở kiểu BSD (ghi tên Carnegie Mellon) | Phiên âm IPA giọng Mỹ của 217 từ | tệp gốc ở `cmudict/` |

Tự soạn (không phải tài liệu ngoài): nghĩa tiếng Việt, câu ví dụ, gợi ý nghe tiếng Việt, lời giảng 2 lớp phát âm (`noi-dung-nhap/phat-am/noi_dung.py`).
Nguyên tắc từ 2026-11-15: ưu tiên âm thanh người thật thu sẵn, chỉ thiếu mới để máy đọc và ghi rõ "máy đọc". Vẫn là BẢN NHÁP, cần người giỏi tiếng Anh đọc lại.

Chưa kiểm hết: giấy phép từng hình bên trong truyện (công cụ đã bỏ hình ghi "U" như logo; các hình còn lại ghi CC BY theo dữ liệu GDL).
