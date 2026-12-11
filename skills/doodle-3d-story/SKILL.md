---
name: doodle-3d-story
description: Làm video hoạt hình kể chuyện "Nếu... thì sao?" có kiến thức sinh tồn/thực tế thật bên trong (vd 100 người đại trà ở nơi đủ đầy vs 20 chuyên gia ở sa mạc), từ ý tưởng đến MP4 đăng YouTube. Skill tự phỏng vấn người dùng để chốt giả định, viết KỊCH BẢN ĐẦY ĐỦ (mỗi phần/video dài 10-15 phút, nhiều phần nếu cần), kiểm chứng kiến thức có nguồn, rồi dựng phim bằng HyperFrames: nhân vật vẽ nguệch 2D có xương, ĐI LẠI và LÀM VIỆC thật trong môi trường 3D (khiêng, đào, đóng búa, dựng lều... môi trường đổi theo việc họ làm), máy quay bám nhân vật, giọng đọc tiếng Việt, phụ đề font Be Vietnam Pro, và TỰ TẠO THUMBNAIL ngay sau khi render xong từng phần. Dùng khi yêu cầu "video hoạt hình so sánh", "chuyện gì xảy ra nếu", "what if", "A vs B mô phỏng", "hoạt hình sinh tồn", "hoạt hình giả định".
---

# What-if Toon

Quy trình **10 bước, 4 cổng duyệt** (A ý tưởng, B kịch bản thô, C từng phần, D gói đăng). Chi tiết từng bước, đầu vào/đầu ra: [workflow.md](references/workflow.md). **Không sang bước sau khi người dùng chưa duyệt cổng trước. Không dựng cả phần/cả phim để xin ý kiến: chỉ preview ngắn 30-60 s.** Mọi giao tiếp với chủ kênh bằng tiếng Việt.

Đây là **phim hoạt hình: nhân vật làm việc trong môi trường** (không phải ảnh người đứng im), có hành động và kiến thức thật, không phải bảng số. Khác `relief-map-video` (bản đồ) và `editorial-explainer` (tài liệu). Phong cách đã chốt: [visual-style.md](references/visual-style.md). Cấu trúc kể rút từ video tham khảo: [reference-video-analysis.md](references/reference-video-analysis.md) (chỉ lấy nội dung, đồ họa của nó kém).

## Luồng
1. **Nghiên cứu + hỏi đáp** từ ý tưởng thô: agent tra nguồn trước ([knowledge.md](references/knowledge.md)) rồi mới hỏi, mỗi vòng ≤ 4 câu có mặc định ([interview.md](references/interview.md)). Ra `research.md`.
2. **Ý tưởng chi tiết** → `brief.md`. **CỔNG A**: hỏi "Chốt ý tưởng chưa?".
3. **Kịch bản thô** → `outline.md` (các phần, nhịp, cơ chế, cú đảo) + `cast.md/json` + danh sách địa điểm.
4. **Preview kịch bản thô** (3-5 cảnh tiêu biểu, 30-60 s) cho người dùng thấy nhân vật, bối cảnh, giọng điệu. **CỔNG B**: trao đổi, sửa outline/cast đến khi duyệt.
5. **Kịch bản chi tiết từng phần** (một phần một lần; `check-script.mjs` 0 lỗi; theo [character-depth.md](references/character-depth.md), [script-craft.md](references/script-craft.md), [script-template.md](references/script-template.md), [actions.md](references/actions.md)). Mỗi phần = một video 10-15 phút (2.500-3.700 từ lời dẫn). Cảnh có nhân vật phải có `Nơi:` + `Hành động:` khớp lời dẫn; cảnh dạy cơ chế khó thì thêm `Minh họa:`.
6. **Preview ngắn phần đó** (2-4 cảnh rủi ro nhất, `prep-part.mjs --scenes`), không dựng cả phần.
7. **Trao đổi** → ghi `feedback.md`, sửa, dựng lại chỉ cảnh bị góp ý. Lặp 5-7 đến khi người dùng duyệt phần đó (**CỔNG C**), rồi mới viết phần kế.
8. **Dựng bản cuối** từng phần đã duyệt: [pipeline.md](references/pipeline.md) (narrate → prep-part → build-story → check → render `--workers 4` → xem MP4). Font mọi chữ: **Be Vietnam Pro**.
9. **Thumbnail** (tự làm ngay sau khi render, [thumbnail.md](references/thumbnail.md)) + **`publish.md`**: tiêu đề, mô tả (có mục lục thời gian, nguồn, khai báo nội dung hoạt hình/giả lập), hashtag, tag. **CỔNG D**: người dùng duyệt; hỏi lại trước khi bấm Publish. **Không dùng từ chỉ cái chết** (chết, tử vong, xác...) trong tiêu đề/mô tả/tag/thumbnail.
10. **Rút kinh nghiệm**: luôn hỏi "Có điều gì cần rút kinh nghiệm cho video tiếp theo để cập nhật skill không?" Có thì cập nhật skill tổng quát (không vá riêng video), kiểm bằng đoạn thử 15 s, ghi vào [lessons.md](references/lessons.md).

## Mục tiêu chất lượng (đọc trước khi viết kịch bản)
Phim phải có: **mở đầu giữ chân** ([hook.md](references/hook.md)), **nhân vật có chiều sâu** ([character-depth.md](references/character-depth.md) mục 7), **môi trường và cảnh quay đa dạng** ([shots.md](references/shots.md)), **kiến thức đọng lại** ([learning.md](references/learning.md)). Nguồn nghiên cứu và mức tin cậy: `references/research/`. Nhiều con số trong đó là quy ước chưa kiểm chứng: sau khi đăng, đối chiếu đồ thị giữ chân và ghi vào [lessons.md](references/lessons.md).

## Quy tắc xuyên suốt
- Điều chưa kiểm chứng **không đưa vào phim** như sự thật; hành vi nhóm là `[GIẢ ĐỊNH]`. Nguồn sa mạc đã kiểm chứng sẵn: US Army FM 21-76.
- **Lời dẫn, `Hành động:`, `Nơi:` phải khớp nhau** (lời nói "bốc đất lòng suối khô" thì cảnh ở `suoi_kho` và có người `bốc đất`). Check: `node skills/doodle-3d-story/scripts/check-script.mjs videos/NNN-slug/script.md`.
- Preview lộ thiếu thư viện (kit, việc, đạo cụ, sơ đồ) thì **sửa skill trước** ([extending.md](references/extending.md)), không vá riêng trong thư mục phim.
- Không kéo dài phần bằng lời thừa: thêm cảnh có cơ chế thật + thẻ nguồn.

## Kiểm tra skill / mở rộng
Sửa skill thì kiểm bằng **đoạn thử 15 s**, không dựng lại cả phim; thiếu thứ gì (địa điểm, việc, đạo cụ, sơ đồ minh hoạ, kit cảnh mới) thì **thêm vào thư viện skill** theo [extending.md](references/extending.md), không vá riêng trong thư mục phim.

## Giới hạn hiện tại (nói thẳng với người dùng)
- Bộ cảnh 3D là kit sa mạc: 2 trại, lòng suối khô, cồn cát, hẻm đá, giếng; đêm/ngày/hoàng hôn/bụi; chi tiết đất cát, đá, cỏ khô, hậu kỳ màu. Môi trường khác (miền đủ đầy, thành phố, rừng, nội thất) phải dựng thành kit mới. Đạo cụ 3D vẫn là khối đơn giản (chưa có model glTF).
- Việc có sẵn: đi, chạy, khiêng, kéo, nhặt/bốc đất, đặt, đào, đóng búa, uống, lau, nhìn, chỉ, ghi, ngồi, nằm, mừng, run, cãi, vẫy. Chưa có: leo, ném, ôm nhau, nấu ăn, cầm nhiều đạo cụ cùng lúc, nhân vật che khuất sau vật 3D (nhân vật SVG luôn nằm trên 3D).
- Sơ đồ minh hoạ mới có 1 mẫu (`bay-hoi`); cơ chế khác phải thêm mẫu.
- Chất lượng chuyển động phụ thuộc dòng `Hành động:`. Thiếu dòng này, bộ tự suy ra (từ khoá) chỉ cho một việc lặp lại cả cảnh: dùng để xem thử, không để xuất bản.
- Chỉ mới kiểm bằng đoạn thử 15-109 s; chưa có phim đầy đủ 10-15 phút dựng bằng engine mới (phim 001 phần 1 trong `p1/` vẫn là bản cũ).
- TTS giọng máy, ngữ điệu chưa nghe kiểm; Whisper có thể ghi sai chữ (chỉ lấy mốc).
- Thư mục `lib/` (Open Peeps, RGS CC0) và file mp4 tham khảo là tài nguyên người dùng đưa vào, **không còn dùng**.
