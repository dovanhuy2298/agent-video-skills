#!/usr/bin/env python
"""Khởi tạo hồ sơ video pixel: python skills/pixel-art-video/scripts/new-project.py NNN-slug"""
import os, sys, json
sys.stdout.reconfigure(encoding="utf-8")

if len(sys.argv) != 2:
    print(__doc__); sys.exit(2)
root = os.path.join("videos", sys.argv[1])
if os.path.exists(root):
    print("đã tồn tại:", root); sys.exit(1)
for d in ("preview", "p1", "assets", "out"):
    os.makedirs(os.path.join(root, d))
T = {
 "research.md": "# Nghiên cứu\n\n## Phong cách tham chiếu\n- Học được:\n- Không sao chép:\n\n## Chủ đề / kiến thức (nguồn)\n\n## Nhạc\n\n## Thư viện còn thiếu\n\n## Rủi ro (bản quyền, nội dung lặp lại)\n",
 "brief.md": "# Tờ giả định\nLoại video: \nMột câu: \nCảm xúc: \nĐộ dài / số phần / khổ: \nNhân vật chính: \nNhân vật phụ: \nCảnh & hành trình trong ngày: \nCốt truyện (nhịp): \nNhạc (tempo, mood, hợp âm): \nLời dẫn: \nDữ kiện thật (nguồn): \nGiả định: \n(mặc định đã dùng: )\n",
 "outline.md": "# Kịch bản thô\n\n## Nhịp theo thời gian\nCú pháp (kiểm bằng `outline`): cột 1 khoảng giây `a-b`; cột 2 viết tên palette (day, sunset, night, dawn, space); cột 3 `sprite: hành động, sprite: hành động`; cột 4 các lớp nhạc (arp, bass, lead, hat).\n\n| Giây | Cảnh & dải màu | Nhân vật làm gì | Nhạc |\n|---|---|---|---|\n| 0-5 | day,  | nomad: walk | arp, bass |\n\n## Dàn nhân vật (tên, sprite, tính cách)\n\n## Cảnh / địa điểm\n\n## Kế hoạch nhạc (tempo, hợp âm, lớp vào lúc nào)\n\n## Danh sách thiếu của thư viện\n- [ ] \n",
 "feedback.md": "# Góp ý\n\n| Ngày | Phần | Góp ý | Đã sửa / từ chối + lý do |\n|---|---|---|---|\n",
 "notes.md": "# Ghi chú\n",
 "publish.md": "# Gói đăng (chỉ viết sau cổng C)\n\n## Tiêu đề (2-3 phương án, ≤ 70 ký tự, không từ chỉ cái chết)\n\n## Mô tả (móc, mục lục, nguồn nhạc/asset + giấy phép, khai báo nội dung tổng hợp)\n\n## Hashtag (3-5) / Tag (10-15)\n\n## Thumbnail\n",
}
for n, c in T.items():
    open(os.path.join(root, n), "w", encoding="utf-8").write(c)
spec = {"meta": {"title": sys.argv[1]}, "duration": 30,
        "timeline": [{"t": 0, "pal": "day"}], "scene": {"type": "ocean"}, "actors": [],
        "music": {"tempo": 88, "progression": ["C", "G", "Am", "F", "C", "G", "Am", "F", "Dm", "G", "C"],
                  "layers": {"arp": {"from_bar": 0}, "bass": {}, "lead": {"from_bar": 2, "final_hold": True}}}}
for d in ("preview", "p1"):
    open(os.path.join(root, d, "spec.json"), "w", encoding="utf-8").write(json.dumps(spec, indent=2, ensure_ascii=False))
print("đã tạo", root)
