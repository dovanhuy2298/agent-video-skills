# Lệnh dựng (bước 4-8 của [workflow.md](workflow.md))

Chạy từ gốc repo. Cần Python + numpy + Pillow + ffmpeg.

| Việc | Lệnh |
|---|---|
| Khởi tạo hồ sơ | `python skills/pixel-art-video/scripts/new-project.py NNN-slug` |
| Kiểm spec | `python tools/pixel-art-video.py check SPEC` (0 ERROR; xử lý warn: nhạc ≠ thời lượng, hành động sai khoảng) |
| Xem nhanh | `python tools/pixel-art-video.py sheet SPEC OUT.png 12` rồi Read ảnh |
| Outline khớp spec | `python tools/pixel-art-video.py outline videos/NNN-slug/outline.md SPEC` (nhịp, dải màu, hành động, lớp nhạc) |
| Một khung gốc 1920x1080 | `python tools/pixel-art-video.py frame SPEC OUT.png T` (thumbnail, soi chi tiết) |
| Thumbnail | `python tools/pixel-art-video.py thumb SPEC OUT.png T "TIÊU ĐỀ" --sub "phụ đề"` (khung + chữ Be Vietnam Pro có viền) |
| Tạo nhân vật | `python tools/pixel-art-video.py char NAME --coat e04a3c --hat cap ...` (14x20; idle/walk/wave) |
| Nhập sprite PNG | `python tools/pixel-art-video.py import SHEET.png NAME --cell 16x24 --anim idle:0 --anim walk:1-4@7 --source URL --license CC0` |
| Preview đoạn | `python tools/pixel-art-video.py render SPEC OUT.mp4 --from 0 --to 15` |
| Bản cuối | `python tools/pixel-art-video.py render SPEC OUT.mp4` (≈ 0,65 s render / giây video; có `captions` ≈ 2,6 s / giây) |

Quy ước thư mục: `videos/NNN-slug/{research,brief,outline,feedback,notes,publish}.md`, `preview/spec.json`, `pP/spec.json`, `pP/out/*.mp4`, `assets/` (asset ngoài kèm file giấy phép). Preview và bản cuối nằm trong `out/`, không commit mp4/wav.

## Sau khi sửa thư viện (`lib/pixel`)
1. `check` mọi `lib/pixel/examples/*.json`.
2. Render lại một đoạn 10-15 s của ví dụ cũ và so với bản trước (độ lệch khung ≈ 0) để chắc không hồi quy.
3. `sheet` một spec mới dùng tính năng vừa thêm, tự xem.
4. Ghi dòng vào [lessons.md](lessons.md).
