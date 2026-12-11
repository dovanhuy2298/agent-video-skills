---
name: pixel-art-video
description: Làm video pixel art 8-bit (cảnh + nhân vật + nhạc chiptune, có thể kèm lời dẫn) từ ý tưởng đến MP4 đăng YouTube, bằng một file spec JSON và engine dùng chung trong lib/pixel (không viết code vẽ riêng cho từng video). Quy trình nghiên cứu → thảo luận → preview → xin ý kiến → cải tiến, có cổng duyệt. Dùng khi người dùng yêu cầu video pixel / 8-bit / chiptune / pixel art, nhạc nền lặp, hoạt hình pixel kể chuyện.
---

# Pixel Video

Quy trình **10 bước, 4 cổng duyệt** (A ý tưởng, B kịch bản thô, C từng phần, D gói đăng), cùng khung với `doodle-3d-story`. Chi tiết: [workflow.md](references/workflow.md). **Không sang bước sau khi người dùng chưa duyệt cổng trước. Không render cả video để xin ý kiến: chỉ preview ngắn 15-30 s.** Mọi giao tiếp với chủ kênh bằng tiếng Việt.

Video là một **spec** (`spec.json`), không phải code. Engine `lib/pixel/` (chạy qua `tools/pixel-art-video.py`) vẽ ở 240x135, phóng 8 lần kiểu nearest-neighbour lên 1920x1080, và tổng hợp nhạc chiptune từ spec. Phong cách đã chốt và các điều cấm: [visual-style.md](references/visual-style.md).

## Luồng
1. **Nghiên cứu** ([research.md](references/research.md)): phân tích video tham chiếu (nếu có), chủ đề/kiến thức, nhạc, thư viện hiện có còn thiếu gì, rủi ro bản quyền/nội dung lặp lại. Ra `research.md`.
2. **Thảo luận** ([interview.md](references/interview.md)): hỏi theo vòng ≤ 4 câu, có mặc định, dựa trên nghiên cứu → `brief.md`. **CỔNG A**: "Chốt ý tưởng chưa?".
3. **Kịch bản thô** → `outline.md` (bảng nhịp theo thời gian, dàn nhân vật, danh sách cảnh, dải màu, kế hoạch nhạc, **danh sách thiếu** của thư viện).
4. **Preview kịch bản thô** (15-30 s, 3 khoảnh khắc tiêu biểu). **CỔNG B**: trao đổi, sửa outline đến khi duyệt.
5. **Spec chi tiết từng phần** (`check` 0 lỗi, tự xem `sheet`).
6. **Preview ngắn phần đó** (`render --from --to`, chọn đoạn rủi ro nhất), không render cả phần.
7. **Trao đổi** → ghi `feedback.md`, sửa, render lại chỉ đoạn bị góp ý. Lặp 5-7 đến khi duyệt (**CỔNG C**), rồi mới sang phần kế.
8. **Render bản cuối** từng phần đã duyệt ([pipeline.md](references/pipeline.md)).
9. **Thumbnail + `publish.md`** (tiêu đề, mô tả có mục lục + khai báo nội dung tổng hợp/hoạt hình, tag, nguồn nhạc/asset). **CỔNG D**. Được phép tải lên Studio nhưng **hỏi lại trước khi bấm Publish**. **Không dùng từ chỉ cái chết** (chết, tử vong, xác...) trong tiêu đề/mô tả/tag/thumbnail.
10. **Rút kinh nghiệm**: luôn hỏi "Có điều gì cần rút kinh nghiệm cho video tiếp theo để cập nhật skill không?" Có thì cập nhật skill tổng quát, kiểm bằng đoạn thử 15 s, ghi [lessons.md](references/lessons.md).

Khởi tạo hồ sơ: `python skills/pixel-art-video/scripts/new-project.py NNN-slug` (tạo `videos/NNN-slug/` với các file mẫu).

## Quy tắc xuyên suốt
- **Thư viện trước, vá sau**: preview lộ thiếu cảnh/actor/sprite/palette/hợp âm thì **sửa `lib/pixel` trước** ([extending.md](references/extending.md)), không vá riêng trong spec của một video. Sửa xong chạy lại `check` + `sheet` cho mọi `lib/pixel/examples/*.json` để chắc các spec cũ vẫn ra đúng.
- **Tự xem trước khi gửi**: `check` → `sheet` (Read ảnh) → sửa → mới gửi người dùng. Soi: bóng nhân vật đọc được không, vật nào chồng nhau, vật thế giới có đè lên nhân vật lúc nhân vật dừng không, mặt trời/trăng có bị che không, màu đúng giờ không.
- **Mỗi video một ý riêng**: đổi cảnh, dải màu, nhân vật, nhạc, câu chuyện; không dùng lại một spec chỉ đổi màu (rủi ro "nội dung lặp lại" khi kiếm tiền).
- **Bản quyền**: chỉ nhân vật, truyện, nhạc tự tạo; asset ngoài phải CC0 hoặc có giấy phép thương mại, ghi nguồn + giấy phép vào hồ sơ. **Không chép khung hình, sprite, nhạc của video người khác**: chỉ học phong cách. Không dùng AI sinh ảnh/video cho khung hình (vỡ lưới pixel, nhấp nháy).
- **Agent không nghe được nhạc**: nói thẳng và nhờ người dùng nghe, ghi nhận xét vào `feedback.md`.
- Điều chưa kiểm chứng không đưa vào lời dẫn như sự thật (nếu video có kiến thức thật: có nguồn, giả định ghi `[GIẢ ĐỊNH]`).
- Lời dẫn (nếu có), hành động, cảnh phải khớp nhau; spec nào có `actions` thì mỗi hành động tương ứng một nhịp trong `outline.md`.

## Thư viện hiện có
- **Cảnh**: biển, rừng, thành phố đêm, sa mạc, vũ trụ, phòng (cửa sổ thấy bầu trời theo giờ). **Thời tiết**: mưa, tuyết. **Palette**: day, sunset, night, dawn, space.
- **Actor**: sprite (đứng/đi bất kỳ), thuyền, rùa biển, chim, đèn đường, xe, lửa trại, đom đóm. **Camera**: zoom số nguyên + bám actor. **Chữ**: phụ đề/tiêu đề/thumbnail Be Vietnam Pro.
- **Nhân vật**: `char` tạo người 14x20 theo tham số (mũ, màu áo/tóc...); `import` nhập sprite PNG có giấy phép.
- Ví dụ chạy được: `lib/pixel/examples/*.json` (+ `desert-walk.outline.md` mẫu outline).

## Giới hạn hiện tại (nói thẳng với người dùng)
- Nhân vật vẫn là người 14x20 (hoặc 7x9) vẽ bằng code: dùng được, nhưng kém sprite do họa sĩ vẽ; muốn đẹp hơn thì nhập asset PNG sạch giấy phép.
- Chưa có: khung hội thoại có tên người nói, hiệu ứng hạt khác (tàn lửa, cánh hoa, sương), cảnh hang/dưới nước/làng/tàu, sprite lớn hơn ~20 px, nối TTS/Whisper và `voice-render`/`publish-prep`, render song song.
- Nhạc chiptune đơn giản (arp, bass, lead, hi-hat), chưa được người dùng nghe kiểm; agent không nghe được.
- Render ≈ 0,65 s cho mỗi giây video (≈ 2,6 s mỗi giây video nếu có `captions`, vì phải xuất khung đủ độ phân giải).
