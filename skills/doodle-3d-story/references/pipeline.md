# Quy trình dựng từng phần (lệnh cụ thể)

Chạy từ gốc repo. `<S>` = `skills/doodle-3d-story`. Mỗi phần P: `videos/NNN-slug/pP/`.

1. **Tạo project**: `node <S>/scripts/new-project.mjs videos/NNN-slug/pP --install` (cài three.js, chép vào `assets/three`).
2. **Lời đọc**: gộp các `Lời dẫn:` của phần thành `narration.txt` (mỗi dòng một đoạn, câu kết thúc bằng dấu chấm/chấm than/hỏi).
3. **Giọng + mốc câu**: `node <S>/scripts/narrate.mjs videos/NNN-slug/pP narration.txt --start 1`.
   - Dùng Docker `tts-local` (VieNeu) và `ai` (Whisper). Script tự bật Docker Desktop nếu tắt (Windows).
   - Ghi `narration/sentences.json` (mốc đã cộng `--start`) và gắn `<audio>` vào `index.html`. Whisper nghe sai chữ được; chỉ dùng **mốc**, lời gốc là `narration.txt`.
   - Docker hay tắt giữa chừng trên máy này; lỗi `dockerDesktopLinuxEngine` nghĩa là engine chưa lên.
3b. **Phụ đề đúng lời gốc**: `python <S>/scripts/align-captions.py videos/NNN-slug/pP 1` (đọc `narration/sent_true.json` do prep-part tạo + `cues.json`, ghi `narration/captions.json`; **bắt buộc trước build-story**, thiếu thì build-story lỗi ENOENT). Chạy `prep-part` trước `narrate`.
4. **Biên dịch thành phim**: `node <S>/scripts/prep-part.mjs videos/NNN-slug/script.md P videos/NNN-slug/pP` (tạo `scenes.json` kèm `Hành động:`), sau khi có giọng/mốc câu (`narration/captions.json`) chạy `node <S>/scripts/build-story.mjs videos/NNN-slug/pP --title1 "..." --title2 "..." --next "..." --source "Nguồn: ..."`. Nó sinh `js/data.js` + `js/story.js`: nhân vật đi/khiêng/đào/đóng theo dòng `Hành động:`, máy quay bám người, lều/hố/thùng đổi theo việc làm, phụ đề theo câu. **Không viết story.js tay** (xem [actions.md](actions.md)). Xem thử nhanh: thêm `--max-scenes 6`. Nhân vật khác mặc định: đặt `cast.json` (cấu trúc như `assets/story-auto/cast-default.json`) trong project.
5. **Kiểm**: tua tuần tự toàn timeline không lỗi ([extending.md](extending.md#6-kiểm-tua-tuần-tự-bắt-lỗi-chỉ-lộ-khi-render-từng-khung)); `npx hyperframes check .` (0 lỗi; cảnh báo "line_unread" về phụ đề ngắn là do giọng nhanh, chấp nhận hoặc giữ phụ đề lâu hơn), `npx hyperframes snapshot . --at <mốc câu>` rồi xem contact sheet.
6. **Render**: `npx hyperframes render . -o renders/film.mp4 --fps 30 --workers 4 --crf 18` (**`--workers 4`: 109 s phim ≈ 2,5 phút**; `--workers 1` chậm gấp ~10 lần, đừng dùng).
7. **Xem MP4**: cắt khung đầu/giữa/cuối bằng ffmpeg, kiểm tiếng (ffprobe thấy luồng audio), chữ không cắt/chồng.
8. Nhiều phần: lặp 1-7 cho từng phần; nối bằng `ffmpeg -f concat` nếu cần bản dài.
9. **Thumbnail** ngay sau bước 7 của từng phần (tự làm, xem [thumbnail.md](thumbnail.md)): `node <S>/scripts/make-thumbnail.mjs --video videos/NNN-slug/pP/renders/film.mp4 --at <giây> --at-b <giây> --kicker "..." --title "DÒNG 1|dòng 2 vàng" --hook "CÂU HỎI?"`.
10. **Gói đăng** cho từng phần (và bản nối): tiêu đề, mô tả có nguồn kiến thức, tag, thumbnail, ghi chú khai báo nội dung tổng hợp. Không dùng từ chỉ cái chết. Hỏi lại trước khi Publish.


**Kiểm skill hoặc thử nhanh:** dùng đoạn 15 s (2 cảnh) thay vì dựng cả phim; quy trình và 6 điểm soi ở [extending.md](extending.md#5-đoạn-thử-15-s-làm-sau-mỗi-lần-sửa-skill-thay-cho-dựng-cả-phim).

## Preview ngắn
Dùng ở bước 4 và 6 của [workflow.md](workflow.md); **không dựng cả phần**.
```sh
node <S>/scripts/new-project.mjs videos/NNN-slug/preview-pP --install     # chỉ lần đầu
node <S>/scripts/prep-part.mjs videos/NNN-slug/script.md P videos/NNN-slug/preview-pP --scenes 1.1,1.4,1.7
node <S>/scripts/narrate.mjs videos/NNN-slug/preview-pP videos/NNN-slug/preview-pP/narration.txt --start 1
python <S>/scripts/align-captions.py videos/NNN-slug/preview-pP 1
node <S>/scripts/build-story.mjs videos/NNN-slug/preview-pP --title1 "PREVIEW" --title2 "Phần P"
npx hyperframes snapshot videos/NNN-slug/preview-pP --at <mốc câu>   # xem contact sheet trước
npx hyperframes render videos/NNN-slug/preview-pP -o renders/preview.mp4 --fps 30 --workers 4 --crf 23
```
`--scenes` giữ đúng thứ tự liệt kê; id sai thì báo lỗi. Với kịch bản thô (bước 4), viết 3-5 cảnh đủ trường vào `preview/script.md` (`## Phần 0 — Preview`) rồi dùng `P=0`. Gửi MP4 + checklist hỏi (nhân vật, bối cảnh, nhịp, thiếu thư viện nào) và ghi phản hồi vào `feedback.md`.
