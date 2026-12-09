# Bài học từ các video đã làm (bước 10 của workflow)

Mỗi dòng: ngày | video | bài học (tổng quát) | đã sửa ở đâu trong skill. Chỉ ghi điều áp dụng cho video sau, không ghi chi tiết riêng một phim.

| Ngày | Video | Bài học | Đã sửa ở |
|---|---|---|---|
| 2026-12-08 | (khởi tạo) | Quy trình cũ chỉ có 2 cổng và không có preview trung gian; người dùng phải đợi dựng nhiều mới thấy nhân vật/bối cảnh | workflow.md, `prep-part.mjs --scenes` |
| 2026-12-08 | (khởi tạo) | Phim cần giữ chân, sâu nhân vật, đa dạng cảnh quay, kiến thức đọng lại; các khuôn dựa trên nghiên cứu chưa kiểm chứng | hook.md, shots.md, learning.md, character-depth.md §7, `Cỡ cảnh:`/`Treo:`/`Nhớ:` trong check-script + engine |
| 2026-12-08 | preview-hook | Render đứng hình sau chỗ đổi cảnh: `camAt` đọc vị trí nhân vật ở quá khứ (t-0,22·j) khi nhân vật mới xuất hiện ngay lúc cắt → `null` → mọi lần seek sau đó ném lỗi. `hyperframes check` và snapshot nhảy cóc KHÔNG bắt được | `scene.js` camAt dùng vị trí hiện tại nếu quá khứ null; thêm bước "tua tuần tự" vào pipeline/extending |
