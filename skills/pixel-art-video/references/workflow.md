# Quy trình 10 bước, có cổng duyệt (bắt buộc theo thứ tự)

Nguyên tắc: **không sang bước sau khi người dùng chưa duyệt cổng của bước trước**. Mỗi cổng kết thúc bằng một câu hỏi duy nhất ("Chốt chưa?"). Preview chỉ là đoạn ngắn (15-30 s), **không bao giờ render cả video để xin ý kiến**. Hồ sơ nằm trong `videos/NNN-slug/`.

```
Ý tưởng thô ─► [1 Nghiên cứu] ─► [2 Thảo luận → brief]            ◄─ CỔNG A
 ─► [3 Kịch bản thô: outline] ─► [4 Preview thô]                   ◄─ CỔNG B
 ─► ┌─ [5 Spec chi tiết phần P] ─► [6 Preview ngắn] ─► [7 Trao đổi] ─┐ CỔNG C(P)
    └───────── lặp từng phần, và lặp trong phần nếu còn sửa ◄───────┘
 ─► [8 Render bản cuối] ─► [9 Thumbnail + gói đăng]                ◄─ CỔNG D
 ─► [10 Rút kinh nghiệm → cập nhật skill]
```

## 1. Nghiên cứu (từ ý tưởng thô)
Người dùng chỉ cần đưa 1-2 câu hoặc một video mẫu. Agent **tự nghiên cứu trước khi hỏi** theo [research.md](research.md), ghi `research.md`: phong cách tham chiếu học được gì, kiến thức thật (nếu có) kèm nguồn, thư viện còn thiếu gì, rủi ro. Chưa nghiên cứu thì chưa hỏi.

## 2. Thảo luận → `brief.md` (CỔNG A)
Hỏi theo [interview.md](interview.md): mỗi vòng ≤ 4 câu, câu nào cũng có mặc định "Khuyến nghị", câu hỏi dựa trên nghiên cứu (đừng hỏi điều tra cứu được). Điền tờ giả định, đọc lại, hỏi "Chốt ý tưởng chưa?". Sửa thì quay lại 1-2.

## 3. Kịch bản thô → `outline.md`
Theo mẫu trong `new-project.py`: bảng **nhịp theo thời gian** (giây | trạng thái cảnh & dải màu | nhân vật làm gì | nhạc), dàn nhân vật (tên, sprite, tính cách một dòng), danh sách cảnh/địa điểm, kế hoạch nhạc (tempo, hợp âm, lớp nào vào lúc nào), và **danh sách thiếu**: những gì engine chưa có mà outline cần (cảnh, actor, sprite, hợp âm, hiệu ứng). Mỗi mục thiếu là một việc sửa thư viện ở bước 4.

## 4. Preview thô (CỔNG B)
Mục đích: người dùng **thấy phong cách, nhân vật, bối cảnh, nhạc** trước khi viết spec chi tiết.
1. Lấy 3-5 khoảnh khắc tiêu biểu từ outline (mở đầu, mỗi cảnh/giờ chính, một khoảnh khắc cao trào), tổng 15-30 s.
2. Nếu outline cần thứ thư viện chưa có: **sửa `lib/pixel` trước** ([extending.md](extending.md)), kiểm bằng đoạn thử 15 s, rồi mới làm preview.
3. Viết `preview/spec.json`, `check` 0 lỗi, `sheet` tự xem, `render --from --to`.
4. Gửi MP4 + contact sheet kèm **checklist hỏi**: phong cách/màu có đúng ý chưa? nhân vật đọc được không (kích thước, diện mạo)? nhịp và chuyển động? nhạc (người dùng nghe)? thiếu thứ gì?
5. Trao đổi, sửa outline đến khi duyệt.

## 5. Spec chi tiết (từng phần)
Một phần một lần. Viết `pP/spec.json` bám sát outline: timeline palette, scene, actors, music. Dùng ví dụ gần nhất trong `lib/pixel/examples/` làm điểm xuất phát nhưng đổi theo ý riêng của video. `check` 0 lỗi (nhạc phủ đủ thời lượng), `outline outline.md SPEC` 0 lỗi (nhịp, dải màu, hành động, lớp nhạc trong outline phải khớp spec), rồi `sheet` và tự xem. Phần P+1 chỉ viết khi phần P đã qua cổng C.

## 6. Preview ngắn phần P
Chọn 1-3 đoạn **rủi ro nhất** (cảnh mới, nhân vật mới, đổi giờ trong ngày, cao trào) tổng 15-30 s: `render SPEC OUT.mp4 --from S --to S`. Không render cả phần.

## 7. Trao đổi (vòng lặp)
Người dùng xem và nhận xét. Agent ghi vào `feedback.md` (ngày, phần, điều đã sửa, điều từ chối + lý do), sửa spec (hoặc sửa thư viện nếu lỗi do engine), render lại **chỉ đoạn bị góp ý**, gửi lại. Lặp 5→6→7 đến khi duyệt. Nhận xét về nhạc: ghi lại nguyên văn, vì agent không nghe được.

## 8. Render bản cuối
Cả phần đã duyệt: theo [pipeline.md](pipeline.md). Xem lại MP4 đầu/giữa/cuối bằng `sheet`/`frame`.

## 9. Thumbnail + gói đăng (CỔNG D)
Thumbnail: chọn khung đẹp nhất bằng `frame SPEC OUT.png T`, rồi `thumb SPEC OUT.png T "TIÊU ĐỀ" --sub "..."` (chữ Be Vietnam Pro có viền, nền tối dần để dễ đọc; xem [visual-style.md](visual-style.md)). `publish.md`: **tiêu đề** (2-3 phương án, ≤ 70 ký tự, không từ chỉ cái chết), **mô tả** (đoạn móc, mục lục thời gian, nguồn nhạc/asset + giấy phép, khai báo nội dung tổng hợp/hoạt hình), hashtag (3-5) + tag (10-15), thumbnail đã chọn, ghi chú đăng. Gửi duyệt. Được tải lên Studio nhưng **hỏi lại trước khi bấm Publish**.

## 10. Rút kinh nghiệm → cập nhật skill
Sau khi bàn giao, **luôn hỏi**: "Có điều gì cần rút kinh nghiệm cho video tiếp theo để mình cập nhật skill không?" Gợi ý sẵn từ `feedback.md` (điều người dùng sửa ≥ 2 lần) và lỗi thư viện đã gặp, chia 3 nhóm: (a) thư viện thiếu, (b) cách viết spec/outline, (c) quy trình. Có → cập nhật skill **tổng quát, không theo riêng video**, kiểm bằng đoạn thử 15 s, ghi dòng vào [lessons.md](lessons.md). Không → ghi "không có" vào `notes.md`.
