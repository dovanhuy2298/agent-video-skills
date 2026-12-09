# Quy trình 10 bước, có cổng duyệt (bắt buộc theo thứ tự)

Nguyên tắc: **không sang bước sau khi người dùng chưa duyệt cổng của bước trước**. Mỗi cổng kết thúc bằng một câu hỏi duy nhất ("Chốt chưa?"). Preview chỉ là đoạn ngắn, **không bao giờ dựng cả phần/cả phim để xin ý kiến**. Mọi hồ sơ nằm trong `videos/NNN-slug/`.

```
Ý tưởng thô ─► [1 Nghiên cứu + hỏi đáp] ─► [2 Ý tưởng chi tiết]  ◄─ CỔNG A
 ─► [3 Kịch bản thô] ─► [4 Preview kịch bản thô]                    ◄─ CỔNG B
 ─► ┌─ [5 Kịch bản chi tiết phần P] ─► [6 Preview ngắn phần P] ─► [7 Trao đổi] ─┐ CỔNG C(P)
    └──────────────── lặp cho từng phần, và lặp trong phần nếu còn sửa ◄────────┘
 ─► [8 Dựng bản cuối từng phần] ─► [9 Thumbnail + gói đăng]          ◄─ CỔNG D
 ─► [10 Rút kinh nghiệm → cập nhật skill]
```

## 1. Nghiên cứu + hỏi đáp (từ ý tưởng thô)
- Người dùng chỉ cần đưa 1-2 câu. Agent **tự nghiên cứu trước khi hỏi** (web/nguồn đã kiểm chứng, xem [knowledge.md](knowledge.md)): có cơ chế/số liệu thật nào, video tương tự đã làm gì, chỗ nào dễ sai sự thật. Ghi `research.md`: dữ kiện + thẻ nguồn, điều chưa kiểm chứng (đánh `[GIẢ ĐỊNH]`).
- Rồi hỏi theo [interview.md](interview.md) (vòng, tối đa 4 câu, câu nào cũng có mặc định "Khuyến nghị"). Câu hỏi phải dựa trên nghiên cứu (vd "FM 21-76 nói X, bạn muốn dùng làm luật sống còn không?"), không hỏi điều tra cứu được.

## 2. Ý tưởng chi tiết (CỔNG A)
Viết `brief.md` (tờ giả định trong interview.md) + `research.md`. Đọc lại tóm tắt, hỏi "Chốt ý tưởng chưa?". Sửa thì quay lại bước 1-2. Chỉ khi nghe "chốt/ok/duyệt" mới sang bước 3.

## 3. Kịch bản thô
`outline.md`: danh sách phần (mỗi phần = một video 10-15 phút), mỗi phần có: mục tiêu, 5-10 nhịp (beat) một dòng, cơ chế kiến thức chính + nguồn, cú đảo, móc cuối phần. Kèm `cast.md`/`cast.json` (nhân vật, lĩnh vực, con mắt, điểm mù, câu cửa miệng; xem [character-depth.md](character-depth.md)) và danh sách **địa điểm** sẽ xuất hiện. Chưa cần `Hành động:`.

## 4. Preview kịch bản thô (CỔNG B)
Mục đích: để người dùng **thấy nhân vật, bối cảnh, giọng điệu** trước khi viết chi tiết. Dài 30-60 giây, độ phân giải thấp được.
1. Chọn 3-5 cảnh tiêu biểu từ outline: cảnh giới thiệu hai bên, mỗi hoàn cảnh/địa điểm chính một cảnh, một cảnh có cơ chế (có `Minh họa:`) nếu có. Viết đủ trường (`Lời dẫn`, `Nơi`, `Hành động`...) vào `preview/script.md` (một `## Phần 0 — Preview`, `check-script` 0 lỗi).
2. **Preview thô phải gồm cold open + câu `Treo:`** để người dùng thấy cả cách giữ chân. Dựng: `prep-part.mjs ... --scenes <id,id,...>` → `narrate` → `build-story` → snapshot → render (cách làm ở [pipeline.md](pipeline.md#preview-ngắn)).
3. Gửi MP4 + contact sheet kèm **checklist hỏi**: nhân vật (diện mạo, tên, giọng) ổn chưa? bối cảnh/địa điểm đúng ý chưa? nhịp và giọng điệu? thiếu kit/việc/đạo cụ nào (nêu rõ để thêm vào skill)?
4. Nếu preview lộ thiếu thư viện (kit mới, việc mới): **sửa skill trước** ([extending.md](extending.md)), dựng lại preview 15 s rồi mới gửi. Trao đổi, sửa outline/cast đến khi duyệt.

## 5. Kịch bản chi tiết (từng phần, CỔNG C)
Mở đầu theo [hook.md](hook.md), dạy kiến thức theo [learning.md](learning.md), cỡ cảnh theo [shots.md](shots.md), nhân vật theo mục 7 của [character-depth.md](character-depth.md); `check-script` cảnh báo thiếu `Treo:`/`Nhớ:`/`Cỡ cảnh:` và báo lỗi nếu mở bằng chào hỏi. Chỉ viết **một phần một lần** (phần P), theo [script-craft.md](script-craft.md) + [script-template.md](script-template.md): đủ `Lời dẫn / Hình / Biểu cảm / Nơi / Hành động / Kiến thức / Suy luận / Minh họa`, 2.500-3.700 từ lời dẫn. `check-script.mjs` 0 lỗi rồi mới gửi. Phần P+1 chỉ viết khi phần P đã qua cổng C (để bài học từ phần P đổ vào phần sau).

## 6. Preview ngắn phần P
Không dựng cả phần. Chọn 2-4 cảnh **rủi ro nhất** của phần P (cảnh có việc mới, địa điểm mới, sơ đồ minh hoạ, cảnh cảm xúc/cú đảo), tổng 30-60 giây. Làm đúng như bước 4.2 nhưng với script thật của phần P (dùng `--scenes` trên `script.md` của phần).

## 7. Trao đổi (vòng lặp)
Người dùng xem preview, nhận xét. Agent: ghi nhận xét vào `feedback.md` (ngày, phần, điều đã sửa, điều từ chối + lý do), sửa kịch bản (hoặc sửa skill nếu lỗi do thư viện), dựng lại **chỉ các cảnh bị góp ý**, gửi lại. Lặp 5→6→7 đến khi người dùng nói duyệt phần P. Duyệt xong mới dựng bản cuối phần P (bước 8) rồi sang phần P+1 (quay lại bước 5).

## 8. Dựng bản cuối
Cả phần đã duyệt: dựng theo [pipeline.md](pipeline.md) (narrate → prep-part → build-story → check → snapshot → render `--workers 4` → xem MP4 đầu/giữa/cuối). Nối các phần nếu người dùng cần bản dài.

## 9. Thumbnail + gói đăng (CỔNG D)
Thumbnail tự làm ngay sau render ([thumbnail.md](thumbnail.md)). Rồi viết `videos/NNN-slug/pP/publish.md` gồm: **tiêu đề** (2-3 phương án, ≤ 70 ký tự, không từ chỉ cái chết), **mô tả** (đoạn móc, mục lục thời gian theo mốc cảnh, nguồn kiến thức, giả định lớn, khai báo nội dung hoạt hình/tổng hợp/giả lập), **hashtag** (3-5 trong mô tả) + **tag** (10-15), thumbnail đã chọn, phần kế tiếp/danh sách phát, ghi chú đăng. Gửi người dùng duyệt. Theo ghi nhớ dự án: được phép tải lên Studio nhưng **hỏi lại trước khi bấm Publish**.

## 10. Rút kinh nghiệm → cập nhật skill
Sau khi bàn giao (kể cả khi chưa đăng), **luôn hỏi**: "Có điều gì cần rút kinh nghiệm cho video tiếp theo để mình cập nhật skill không?" Gợi ý sẵn từ `feedback.md` các điều người dùng sửa ≥ 2 lần và các lỗi thư viện đã gặp, chia 3 nhóm: (a) thư viện thiếu (kit/việc/đạo cụ/sơ đồ), (b) cách viết kịch bản, (c) quy trình. Người dùng nói có → cập nhật skill **tổng quát, không theo riêng video** (đúng vị trí: `references/*.md`, `scripts/`, `assets/`), kiểm bằng đoạn thử 15 s ([extending.md](extending.md#5-đoạn-thử-15-s-làm-sau-mỗi-lần-sửa-skill-thay-cho-dựng-cả-phim)), ghi dòng vào `references/lessons.md` (ngày, video, bài học, đã sửa ở đâu). Nói không → ghi "không có" vào `notes.md`, kết thúc.
