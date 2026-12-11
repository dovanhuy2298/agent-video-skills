# Nghiên cứu (bước 1 của [workflow.md](workflow.md))

Làm trước khi hỏi người dùng. Kết quả vào `research.md` của video. Mỗi mục ngắn, có bằng chứng.

## A. Phong cách tham chiếu (khi người dùng đưa video mẫu)
Phân tích file thật, đừng đoán:
1. `ffprobe`: độ phân giải, fps, thời lượng, codec, âm thanh.
2. Contact sheet 16 khung đều nhau (`ffmpeg -vf fps=1/N,scale=640:-1,tile=4x4`), rồi đọc ảnh. Ghi: mạch truyện/nhịp cảnh, thay đổi giờ trong ngày, camera (cố định/pan), kiểu vẽ (dải màu trời, vạch nước, bóng), số khung của sprite.
3. Khung gốc 1920x1080: ước lưới pixel (độ dài đoạn màu đồng nhất ngắn nhất) và số màu.
4. Chuyển động: lấy chuỗi khung cách 0,15 s để xem sprite đổi mấy khung.
5. Âm thanh: nhịp (tự tương quan đường bao), mức âm (`volumedetect`), dải tần. **Agent không nghe được**: chỉ báo số đo, không khẳng định "đúng chất".
Ghi hai cột: **học được** (kỹ thuật, bảng màu, nhịp) và **không sao chép** (nhân vật, bố cục cụ thể, giai điệu, tên). Bản quyền: chỉ tái hiện phong cách.

## B. Chủ đề / kiến thức (nếu video có nội dung thật)
Tra nguồn gốc (tài liệu chính thống), ghi thẻ nguồn + điều kiện của số liệu. Không tìm được nguồn thì không đưa vào như sự thật: bỏ hoặc `[GIẢ ĐỊNH]`. Video pixel thuần cảm xúc/nhạc nền thì mục này có thể bỏ.

## C. Nhạc
Mood, tempo, hợp âm chủ đạo phù hợp chủ đề; độ dài tính ra bằng `số hợp âm × 4 × 60 / tempo`. Nhạc luôn **tự tổng hợp từ spec** (không dùng bản có bản quyền).

## D. Thư viện hiện có và chỗ thiếu
Đọc `lib/pixel/` (scenes, actors, sprites, palette, music) và `lib/pixel/examples/`. Liệt kê cảnh/actor/sprite/palette mà ý tưởng cần nhưng chưa có → "danh sách thiếu" cho outline.

## E. Rủi ro
- **Nội dung lặp lại / sản xuất hàng loạt** (kiếm tiền): mỗi video phải có ý, truyện, cảnh, nhạc riêng.
- **Bản quyền asset**: CC0 hoặc có giấy phép thương mại, ghi nguồn.
- **Từ cấm** trong metadata (từ chỉ cái chết).
- **Chất lượng sprite**: nhân vật nhỏ/thô khi vẽ bằng code; cân nhắc asset sạch hoặc sprite lớn hơn.
