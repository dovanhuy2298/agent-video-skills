# Bài học từ các video đã làm (bước 10 của workflow)

Mỗi dòng: ngày | video | bài học (tổng quát) | đã sửa ở đâu. Chỉ ghi điều áp dụng cho video sau.

| Ngày | Video | Bài học | Đã sửa ở |
|---|---|---|---|
| 2026-12-09 | (khởi tạo) | Viết mọi thứ cứng trong một file thì không tái dùng được và tốn token mỗi video | tách engine `lib/pixel` + spec JSON |
| 2026-12-09 | thử rừng/thành phố | Nhân vật 7x9 pixel gần như biến mất trong cảnh rộng; cần sprite lớn hơn hoặc zoom | (chưa sửa: ghi trong "Giới hạn" của SKILL.md) |
| 2026-12-09 | thử rừng | Vật cố định theo thế giới (lửa trại) trùng vị trí nhân vật ở một thời điểm; chỉ lộ khi xem khung lúc nhân vật dừng | checklist "tự xem" trong SKILL.md |
| 2026-12-09 | thử thành phố | Mặt trăng đặt sau toà nhà bị che một nửa trông như lỗi | checklist "tự xem" trong SKILL.md |
| 2026-12-09 | tách lớp trời | Refactor engine phải so khung cũ/mới; độ lệch 0.0 xác nhận không hồi quy | pipeline.md mục "Sau khi sửa thư viện" |
| 2026-12-09 | thêm sa mạc/vũ trụ/phòng | Vai trò màu mới nên tự suy ra từ một màu ban ngày (`DERIVED`), không sửa tay từng palette | palette.py |
| 2026-12-09 | thêm camera | Zoom phân số làm pixel không đều; chỉ cho số nguyên (cắt cứng) | render.py `_camera`, visual-style.md |
| 2026-12-09 | thêm outline check | Cổng B/C cần chứng minh outline và spec khớp nhau, nếu không outline chỉ là lời hứa | outline.py, workflow.md bước 5 |
| 2026-12-09 | thêm captions | Chữ có dấu tiếng Việt phải vẽ ở độ phân giải cuối, không trên lưới pixel | text.py |

