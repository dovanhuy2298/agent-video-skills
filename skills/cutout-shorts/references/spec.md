# Spec JSON

Toạ độ sân khấu 720x1280 (gốc góc trên-trái, y xuống dưới). Màu: `[r,g,b]` hoặc `"#rrggbb"`.
**Thời điểm** `at/from/to/until` = `dòng.phần` (số thực): `0` đầu dòng 0, `2.35` dòng 2 đã đọc 35%, `6` (= số dòng) là hết video. `check` báo thời điểm ngoài khoảng.

## Gốc
| khoá | ý nghĩa |
|---|---|
| `title`, `badge` | tên video; nhãn đỏ trên cùng (ví dụ `TÍ KỂ CHUYỆN · TẬP 3`), `""` để bỏ |
| `speed` | tốc độ giọng chung (mặc định 1.08; 1.1 hợp storytime) |
| `voices` | `{id:{pitch,speed?,color?}}`: pitch 1.0 giọng gốc, <1 trầm (bố/thầy 0.8-0.86), >1 cao (chuột 1.3). `color` = màu phụ đề của giọng đó |
| `lines` | `[{text,voice,caption_y?}]` mỗi dòng một nhịp. ≤ 16 từ/dòng, cả short 55-75 từ |
| `caption` | `{on:true,y:866,size:50,max_words:16}` |
| `music` | `{mood:cheery|calm|tense|sad|none,gain:0.5,beat?,chords?}` |
| `defs` | khối layer đặt tên, layer dùng `{"ref":"tên", ...đè}` |
| `camera` | keyframe `[{at,cx,cy,z,move?}]` (mặc định 360,640,1) |
| `shakes` | `[{at,dur,amp}]` rung màn hình |

## bg
Một object hoặc danh sách `[{at,type,...}]` (đổi nền cứng tại `at`). Kiểu và tham số: [library.md](library.md).

## actors
```json
{"id":"ti","rig":"peg","look":"ti","voice":"ti","x":360,"y":1215,"s":0.75,"pop":false,"from":0,"to":5,"z":10,
 "track":[{"at":0,"mood":"happy"},{"at":1.0,"mood":"shock","shake":0.6},{"at":5.0,"x":170,"y":1150,"s":0.95,"move":0.4}]}
```
- `rig`: `peg` (mặc định) | `cat` | `dog` | `mouse`. `look`: tên preset hoặc object (xem library.md).
- Gốc toạ độ ở **chân**. Chiều cao peg ≈ 380·s px (s=0.75 → ~285). y=1215 s=0.75 đứng gần đáy khung.
- `voice`: nhân vật này mở miệng khi dòng có `voice` trùng. Bỏ trống = câm.
- `pop`: nảy vào khi xuất hiện (mặc định true nếu `from`>0). `from`/`to`: lúc xuất hiện/biến mất.
- `track`: keyframe giữ-giá-trị. Thuộc tính: `mood x y s shake tilt nod flip`. Thêm `move` (giây) để trượt từ giá trị trước sang giá trị mới (chỉ với số).

## layers
Chung: `type`, `from`, `to` (mặc định luôn hiện), `z` (mặc định 0; actor là 10). `at` bên trong widget = lúc hiệu ứng nảy bắt đầu.
Widget và tham số: [library.md](library.md). `flash` là lớp phủ cuối, không theo `z`.

## sfx
`[{kind,at,...tham số}]` — danh sách kind trong library.md. SFX gắn vào mốc hình (vd. `send` đúng lúc tin hiện) chứ không gắn giây.

## Mẹo bố cục
- Ngăn trên (150-850): "bảng" nội dung (điện thoại, thẻ, bong bóng). Phụ đề ở 866 hoặc trên cùng. Nhân vật dưới (y≈1150-1215).
- Cảnh hội thoại: 2 nhân vật x≈190 và x≈540, s≈0.95, y=1150; bong bóng ở y≈560, đuôi `tail` trỏ xuống đỉnh đầu người nói (y≈790); phụ đề `caption.y=290`.
- Cắt cảnh: đổi `bg` + thêm `flash` ngắn tại điểm cắt; đổi vị trí nhân vật bằng keyframe `move`.
