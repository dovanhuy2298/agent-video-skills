# Thumbnail (tự làm sau mỗi phần)

Làm ngay sau khi render và xem xong MP4 của từng phần, không đợi người dùng nhắc.

## Lệnh
```sh
node skills/doodle-3d-story/scripts/make-thumbnail.mjs \
  --video videos/NNN-slug/pP/renders/film.mp4 --at 95 --at-b 310 \
  --kicker "SA MẠC 1 NĂM" --title "100 NGƯỜI NGỐC|vs 20 CHUYÊN GIA" --hook "AI SỐNG SÓT?" \
  --hf videos/NNN-slug/pP
```
Ra `pP/thumbnail/thumbnail-a.jpg` (tựa trên, khung dưới), `thumbnail-b.jpg` (tựa trái xếp dọc, khung phải), `thumbnail.jpg` (= A). Tùy chọn `--only a|b`, `--out`, `--hf` (đường dẫn hyperframes; mặc định lấy trong `node_modules` của project). Dòng cuối của `--title` (sau `|`) tô vàng.

## Chọn khung (`--at`, `--at-b` tính bằng giây)
- Khung có 2-3 nhân vật, mặt biểu cảm rõ (bất ngờ, lo, đắc ý), nền 3D đẹp.
- Tránh khung có bong bóng thoại, chip, phụ đề, chữ lớn: chúng lộ qua lớp tựa. Dùng ffmpeg trích thử vài mốc nếu cần.
- Hai phương án phải khác khung để người dùng chọn.

## Kiểm trước khi bàn giao (xem ảnh thật bằng Read)
- Đọc được khi thu nhỏ còn ~160 px rộng; tựa tối đa 2 dòng, hook ngắn.
- Không từ chỉ cái chết (chết, tử vong, xác, giết...): script tự chặn.
- Không đặt gì ở góc dưới phải (đồng hồ thời lượng YouTube che).
- Font Be Vietnam Pro, chữ trắng viền tối, dòng nhấn vàng; không bị tràn hoặc đè mặt nhân vật.
- Dung lượng ≤ 2 MB. Nếu tràn chữ, rút tựa hoặc chỉnh cỡ chữ mặc định trong `make-thumbnail.mjs`.
- Dấu dưới (ạ, ặ...) ở dòng tựa lớn có thể bị cắt nét; xem kỹ ảnh, đổi từ nếu mất dấu.
