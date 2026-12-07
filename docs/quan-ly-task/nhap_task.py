"""Nhập 20 việc nợ (docs/09) vào Forgejo thành Issue có nhãn.

Chạy trên máy của bạn, token KHÔNG đưa cho ai:
  PowerShell:
    $env:FORGEJO_TOKEN = "dán-token-vào-đây"
    python nhap_task.py --url https://toanha3d.duckdns.org --repo TEN_CHU/TEN_KHO --thu

  --thu  : chỉ in ra những gì sẽ tạo, không tạo gì cả (chạy cái này trước).
  bỏ --thu: tạo thật. Chạy lại nhiều lần không tạo trùng (bỏ qua việc đã có tiêu đề).

Token: Forgejo > ảnh đại diện > Settings > Applications > tạo token có quyền
"write:issue" (và "read:repository"). Dùng xong có thể xóa token.
"""
import argparse, json, os, sys, urllib.request, urllib.error

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

NHAN = {
    "bắt buộc": "d73a4a", "quan trọng": "fbca04", "dài hạn": "0e8a16",
    "3D": "5319e7", "bảo mật": "b60205", "hạ tầng": "1d76db",
    "kiểm thử": "c5def5", "nội dung": "f9d0c4", "gấp": "e11d21",
}

# (số, tiêu đề, mức, công, tài liệu, nhãn thêm)
VIEC = [
 (1, "Sao lưu dữ liệu Durable Object ra R2", "bắt buộc", "nhỏ", "08", ["hạ tầng"]),
 (2, "Giới hạn lần thử mã mời + giới hạn kết nối WS theo IP", "bắt buộc", "nhỏ", "07", ["bảo mật"]),
 (3, "Máy chủ từ chối khởi động khi thiếu cấu hình bắt buộc", "bắt buộc", "nhỏ", "07", ["bảo mật"]),
 (4, "Gom kiểm tra mã mời/Origin thành middleware + bảng tuyến", "bắt buộc", "nhỏ", "01, 05", ["hạ tầng"]),
 (5, "npm test một lệnh + CI", "bắt buộc", "nhỏ", "08", ["kiểm thử"]),
 (6, "Thử tải bậc A (100 người ảo) và ghi kết quả", "bắt buộc", "vừa", "06", ["kiểm thử"]),
 (7, "Chia shard HanMuc (không còn một DO toàn cục)", "quan trọng", "vừa", "02, 06", ["hạ tầng"]),
 (8, "Mã mời theo người/nhóm hoặc danh tính; thu hồi được phiên", "quan trọng", "vừa", "07", ["bảo mật"]),
 (9, "Tách nội dung (bài học, kịch bản, vật phẩm) ra JSON thuần", "quan trọng", "vừa", "01, 05", ["nội dung"]),
 (10, "Phiên bản hóa API/WS (/v1, trường v) + OpenAPI", "quan trọng", "vừa", "03", ["hạ tầng"]),
 (11, "Chia phía khách thành module; dùng bundler; bỏ biến toàn cục", "quan trọng", "lớn", "01", ["3D"]),
 (12, "Bus sự kiện phía máy chủ (Queues) + nhật ký sự kiện", "quan trọng", "vừa", "00, 02", ["hạ tầng"]),
 (13, "Môi trường staging + triển khai dần + quay lui", "quan trọng", "vừa", "08", ["hạ tầng"]),
 (14, "Giám sát + cảnh báo (kết nối, lỗi, độ trễ, chi phí)", "quan trọng", "vừa", "08", ["hạ tầng"]),
 (15, "Hệ plugin/manifest + cờ tính năng", "dài hạn", "lớn", "05", ["hạ tầng"]),
 (16, "Lọc theo vùng quan tâm; phòng theo lưới không gian", "dài hạn", "lớn", "06", ["3D"]),
 (17, "Sổ cái shard + chuyển khoản liên shard hai pha", "dài hạn", "lớn", "02", ["hạ tầng"]),
 (18, "SFU cho giọng nói/video", "dài hạn", "lớn", "06", ["3D"]),
 (19, "Kiểm toán bảo mật độc lập; thử xâm nhập", "dài hạn", "vừa", "07", ["bảo mật"]),
 (20, "Đội/quy trình tiếp quản (không phụ thuộc một người)", "dài hạn", "—", "08", []),
]


def goi(url, token, method="GET", data=None):
    req = urllib.request.Request(url, method=method,
        data=json.dumps(data).encode() if data is not None else None,
        headers={"Authorization": "token " + token, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.loads(r.read() or b"null")
    except urllib.error.HTTPError as e:
        sys.exit(f"Lỗi {e.code} khi {method} {url}: {e.read().decode()[:300]}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", required=True)
    ap.add_argument("--repo", required=True, help="chu/kho")
    ap.add_argument("--thu", action="store_true")
    a = ap.parse_args()
    token = os.environ.get("FORGEJO_TOKEN", "")
    if not token and not a.thu:
        sys.exit("Chưa đặt biến FORGEJO_TOKEN.")
    api = f"{a.url.rstrip('/')}/api/v1/repos/{a.repo}"

    if a.thu:
        for n, t, muc, cong, doc, them in VIEC:
            print(f"#{n:>2} [{muc}] {t}  (công {cong}; nhãn: {', '.join([muc]+them)})")
        print("\nChế độ thử: chưa tạo gì.")
        return

    co = {l["name"]: l["id"] for l in goi(api + "/labels?limit=100", token)}
    for ten, mau in NHAN.items():
        if ten not in co:
            co[ten] = goi(api + "/labels", token, "POST", {"name": ten, "color": "#" + mau})["id"]
    da_co = set()
    page = 1
    while True:
        ds = goi(f"{api}/issues?state=all&type=issues&limit=50&page={page}", token)
        if not ds:
            break
        da_co |= {i["title"] for i in ds}
        page += 1
    tao = 0
    for n, t, muc, cong, doc, them in VIEC:
        tieu_de = f"[{n:02d}] {t}"
        if tieu_de in da_co:
            continue
        thân = (f"Nguồn: `toa-nha-3d/docs/09-khoang-cach-hien-trang.md`, việc #{n}.\n\n"
                f"- Mức: **{muc}**\n- Công: **{cong}**\n- Tài liệu liên quan: {doc}\n\n"
                "Tiêu chí xong: (người nhận điền)")
        goi(api + "/issues", token, "POST",
            {"title": tieu_de, "body": thân, "labels": [co[x] for x in [muc] + them]})
        tao += 1
    print(f"Đã tạo {tao} việc mới, bỏ qua {len(VIEC)-tao} việc đã có.")


main()
