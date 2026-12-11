---
name: cutout-shorts
description: Làm YouTube Short dọc 9:16 hoạt hình 2D cut-out (nhân vật búp bê/thú, giọng đọc TTS tiếng Việt, nhạc + SFX tự tổng hợp, phụ đề to) từ ý tưởng đến MP4 bằng một file spec JSON và engine dùng chung lib/toon, không viết code vẽ riêng cho từng video. Kể chuyện ngôi thứ nhất có twist, hội thoại hai ba nhân vật, chat điện thoại, list/so sánh, gag thú cưng. Dùng khi người dùng muốn short hoạt hình, storytime, video ngắn dẫn sub về video dài, "tôi kể chuyện", short có plot twist.
---

# Short Toon

Short 15-35 s, 1080x1920, dựng từ **spec JSON** (`shorts/NNN-slug/spec.json`), không phải code. Engine `lib/toon/` (CLI `tools/toon-video.py`) vẽ khung 720x1280 @30fps (supersample x2), tạo giọng đọc bằng TTS Docker, tổng hợp nhạc + SFX, ghép MP4. Mọi giao tiếp với chủ kênh bằng tiếng Việt.

Mục đích của short: **kéo người xem sang video dài** (kênh dài tăng sub chậm). Nên có nhân vật/loạt lặp lại, không phải mỗi clip một thứ lạ. Công thức truyện và số liệu nghiên cứu: [story-craft.md](references/story-craft.md).

## Quy trình, 4 cổng duyệt (không sang bước sau khi người dùng chưa duyệt)
1. **Ý tưởng** (`brief.md`): loạt + nhân vật kể, tình huống 1 câu, hook, twist, cầu nối sang video dài. **CỔNG A**: "Chốt ý tưởng chưa?". Hỏi ≤ 4 câu, có mặc định.
2. **Kịch bản** (`script` = chỉ phần `lines` của spec): 5-7 dòng, 55-75 từ, mỗi dòng 1 nhịp hình ảnh. Chạy `check` (báo dòng quá dài, ước tổng giây). **CỔNG B**: người dùng duyệt lời.
3. **Dựng hình trên bản ước lượng**: viết phần `bg/actors/layers/sfx` của spec, chạy `sheet --fake` rồi **tự Read ảnh** (xem mục "Tự xem trước khi gửi"), sửa đến khi sạch, mới gửi người dùng. Không cần Docker ở bước này.
4. **Giọng + preview**: `tts` (cần Docker), `render --from S --to S` đoạn rủi ro nhất. **CỔNG C**: người dùng xem, ghi `feedback.md`, sửa, lặp. Agent **không nghe được** âm thanh: nói thẳng và nhờ người dùng nghe giọng, nhạc, độ to SFX.
5. **Bản cuối** `all` (hoặc `audio` + `render`) → `out/short.mp4`.
6. **Gói đăng** `publish.md`: tiêu đề (3-8 từ, đời thường, gợi tò mò), mô tả (kèm link video dài + khai báo nội dung hoạt hình/tổng hợp), tag, bình luận ghim, chữ thumbnail. **CỔNG D**. Được phép tải lên Studio nhưng **hỏi lại trước khi bấm Publish**. **Không dùng từ chỉ cái chết** (chết, tử vong, xác...) trong tiêu đề/mô tả/tag/thumbnail.
7. **Rút kinh nghiệm**: hỏi "Có điều gì cần cập nhật skill không?"; có thì sửa `lib/toon` (không vá riêng một spec), kiểm lại 2 ví dụ, ghi [lessons.md](references/lessons.md).

Tạo hồ sơ: `python skills/cutout-shorts/scripts/new-project.py NNN-slug [--example chat-nham-nhom]`.

## Lệnh
```
python tools/toon-video.py check  shorts/NNN-slug
python tools/toon-video.py sheet  shorts/NNN-slug --fake      # ảnh 1 khung giữa mỗi dòng
python tools/toon-video.py still  shorts/NNN-slug 3.2 9 --fake
python tools/toon-video.py tts    shorts/NNN-slug             # Docker TTS + chỉnh giọng
python tools/toon-video.py render shorts/NNN-slug --from 4 --to 9   # preview có tiếng
python tools/toon-video.py all    shorts/NNN-slug             # bản cuối
```
`--fake` = ước lượng độ dài lời đọc, không cần TTS (thời điểm sai lệch ±0.5 s so với bản thật; sau `tts` phải xem lại `sheet` không `--fake`).

## Spec (tóm tắt, chi tiết: [spec.md](references/spec.md))
`voices` (pitch/màu phụ đề từng giọng) · `lines[{text,voice,caption_y?}]` · `bg` (nền, đổi theo thời điểm) · `actors` (nhân vật + `track` keyframe: mood/x/y/s/shake/flip, `move` để trượt) · `layers` (widget: phone, bubble, card, rows, text, stamp, ring, hearts, counter, shape, flash; `defs` + `ref` để dùng lại) · `camera`, `shakes` · `sfx` · `music` · `caption` · `badge`.
**Thời gian dùng ký hiệu `dòng.phần`**: `2.35` = dòng 2 đã đọc 35% (đếm từ 0). Nhờ vậy sửa lời không phải tính lại giây.

## Quy tắc xuyên suốt
- **Thư viện trước, vá sau**: thiếu nền/widget/preset/SFX thì **thêm vào `lib/toon`** ([extending.md](references/extending.md)), không nhét hack vào spec một video. Sửa xong chạy lại `check` + `sheet --fake` cho cả `lib/toon/examples/*`.
- **Tự xem trước khi gửi**: Read `sheet.png`. Soi: chữ phụ đề có đè mặt nhân vật/bong bóng không; bong bóng có trỏ đúng người nói; widget nào đè lên nhau (layer `z`: mặc định layer 0, actor 10); tay/chân/nhân vật có bị cắt mép; caption khớp cảnh; nhân vật đang nói thì miệng mở (actor cần `voice` = giọng của dòng).
- **Lời, hành động, cảnh phải khớp nhau** ở từng dòng (người ta thấy gì thì lời đang nói đúng cái đó).
- **Vùng an toàn** (giao diện Shorts che): tránh đặt chữ quan trọng ở y > 1030 và y < 150 (badge ở y 70-140 là ngoại lệ). Phụ đề mặc định y=866; scene có nhân vật cao thì đặt `caption.y` trên cùng (≈290) hoặc `caption_y` riêng cho dòng.
- **Không full re-render để thử nghiệm**: khi nâng cấp engine chỉ `still`/`sheet`/`render --from --to`. Chỉ render cả short khi đã qua cổng C.
- **Bản quyền/nội dung lặp**: nhân vật, truyện, nhạc tự tạo; không dùng meme/IP/nhân vật có bản quyền; không chép video người khác. Mỗi tập một tình huống và twist riêng, chỉ giữ nhân vật + khung.
- **Không hứa lượt xem**: nói rõ mẫu nghiên cứu nhỏ và views không bảo đảm sub.

## Thư viện hiện có (chi tiết [library.md](references/library.md))
Nền: color gradient hearts hallway classroom room street office night kitchen. Nhân vật: `peg` (preset ti, thay, crush, me, boss, kid, friend, hoặc tự khai outfit/hair/màu/kính/da) và thú cat/dog/mouse. Mood: happy shock panic jaw deadpan neutral sad angry. Widget: phone, bubble, card, rows, text, stamp, ring, hearts, counter, shape, flash. SFX: send typing pop whoosh shock error ding count tension burst sad win boom dun melody sweep note noise. Nhạc: cheery calm tense sad none.

## Giới hạn hiện tại (nói thẳng)
- Nhân vật là búp bê tĩnh có đổi mặt/lắc/nghiêng/trượt, **chưa có tay chân cử động riêng** (đi, vẫy, chỉ). Cảnh cần hành động thể chất thì dùng bong bóng + hiệu ứng + chuyển cảnh.
- Giọng TTS VieNeu đơn giọng, khác nhau chỉ nhờ pitch; cảm xúc giọng hạn chế.
- Nhạc/SFX tổng hợp đơn giản; agent chưa nghe kiểm.
- Chưa có thumbnail tự động, chưa nối `publish-prep` của pipeline dài; phần `publish.md` viết tay theo mẫu.
- TTS cần Docker + GPU (`docker compose run tts-local`); không có thì chỉ làm được bản `--fake` không tiếng.
