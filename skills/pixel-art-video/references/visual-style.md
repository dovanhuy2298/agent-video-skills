# Phong cách pixel đã chốt

- **Lưới 240x135, phóng 8x nearest-neighbour** lên 1920x1080. Không làm mịn, không khử răng cưa, không gradient mượt: trời chia dải phẳng cong (arch), nước là vạch ngang nhấp nháy, bóng và ánh sáng bằng dithering (ô cờ).
- **Màu đi theo palette theo giờ**: day / sunset / night / dawn, chuyển mềm theo timeline. Mọi cảnh/actor/sprite chỉ dùng **vai trò màu** của palette (`sky`, `sea_top`, `leaf_*`, `bld_*`, `window`, `lamp`, `lum`, `dark`, `lit`...), không hard-code màu ngoài sprite, để mọi giờ đều đẹp.
- **Camera**: cố định hoặc `scroll` (cuộn cả thế giới, parallax theo lớp). Nhân vật đứng yên trên màn hình trong khi cảnh cuộn = đang đi bộ.
- **Zoom**: chỉ số nguyên (1, 2, 3...), cắt cứng, để mọi pixel luôn cùng kích thước; dùng để nhân vật nhỏ vẫn đọc được. Không zoom phân số.
- **Sprite**: JSON theo chỉ số màu (`#hex` bị tô theo `lum`, `!#hex` không bị tô như đèn lồng, `@vai_trò`). Animation đặt tên (`idle`, `walk`, `wave`, `sit`...).
- **Nhạc**: chiptune tự tổng hợp (pulse 12,5% arp, tam giác bass, pulse 25% lead, noise hi-hat, echo stereo), tempo theo mood, kết thúc tắt dần.
- **Cấm**: chép khung/sprite/nhạc của người khác; AI sinh ảnh cho khung hình; trộn kích thước pixel khác nhau trong một khung; nền gradient mượt.
- **Chữ** (tiêu đề, phụ đề, thumbnail): Be Vietnam Pro vẽ ở 1920x1080 sau khi phóng pixel (`captions`, `thumb`), viền đậm, có nền mờ cho phụ đề; dấu tiếng Việt không bị vỡ. Chữ không nằm trên lưới pixel.
