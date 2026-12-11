# Thư viện (lib/toon)

## Nền (`bg.type`)
| type | tham số | dùng cho |
|---|---|---|
| color | color | nền trơn |
| gradient | top, bottom | trời/ấm áp |
| hearts | color | chuyện tình, chat, ngượng |
| hallway | wall, floor | hành lang trường, tủ locker |
| classroom | | lớp học, bảng xanh, đồng hồ |
| room | wall, sky | phòng nhà, cửa sổ |
| street | sky | phố |
| office | | văn phòng, họp |
| night | | ban đêm, trăng sao |
| kitchen | | bếp |

## Nhân vật
**peg** (búp bê con thoi): `look` = tên preset hoặc object ghi đè:
`preset` ti|thay|crush|me|boss|kid|friend, `outfit` hoodie|blazer|dress|shirt, `color`, `accent` (váy), `tie`, `hair` spiky|short|long|bun|cap|bald, `hair_color`, `glasses`, `skin` light|tan|dark.
Ví dụ: `"look":{"preset":"friend","hair":"cap","hair_color":"#3a5","glasses":true,"skin":"tan"}`.
Mood: `happy shock panic jaw deadpan neutral sad angry` (alias: dreamy→happy, dead→deadpan, scared→panic, surprised→shock, mad→angry). Miệng mở theo âm lượng khi nói (trừ shock/jaw/panic/deadpan/sad/angry có miệng riêng).
**cat / dog / mouse**: `"rig":"cat"` (mèo cam, có thể đi cùng peg); `s` ≈ 1.0-1.15.

## Widget (`layers[].type`)
| type | tham số chính |
|---|---|
| text | text, x, y, size, color, stroke, anchor c/l/r, at |
| stamp | như text nhưng to, viền dày, màu đỏ mặc định (chữ nhấn "40 NGƯỜI!") |
| card | box[x0,y0,x1,y1], fill, ow, rad, lines[{text,size,color}], gap, at (menu/toast/thẻ) |
| bubble | text, x,y (tâm), w, h, tail[tx,ty], size, fill, color, at (thoại) |
| phone | title, sub, avatar person/crush/thay/group, col, theme, messages[{text,side me/them,name,at,w,size}], typing{text,at,until}, dots{at,until}, seen{at,until,n} |
| rows | box, title, items[{name,avatar,col,at,hot,fill,ring,tag{text,color,dx,dy}}], row_h (danh sách/xếp hạng/ai thả tim) |
| hearts | at, n, base_y, x0, spread, color (tim bay) |
| counter | x,y, to, from, at, until, icon heart, size, prefix, suffix |
| ring | box hoặc x,y,rx,ry, color, at (khoanh đỏ nhấp nháy) |
| shape | kind rect/ell/poly/heart, box|x,y,rx,ry|pts, fill, outline, ow, rad, at |
| flash | at, dur, color, strength (nháy trắng chuyển cảnh) |

Messages của `phone` tự xếp dọc (mỗi tin cách 98 px); tin hiện khi tới `at`. Khung điện thoại chiếm x120-600, y150-790.

## SFX (`sfx[].kind`)
send, typing(n,every), pop, whoosh, shock, error, ding(f), count(n,every), tension(n,every), burst(n,every), sad, win, boom, dun, melody(notes[],step,dur,g), sweep(f0,f1,d,g), note(f,d,g), noise(d,g).

## Nhạc
`cheery` (vui, mặc định), `calm`, `tense` (căng, hồi hộp), `sad`, `none`. Chord loop + bass + strum, fade vào/ra. Tuỳ chỉnh bằng `chords:[[root,[f1,f2,f3]],...]`, `beat`.

## Ví dụ chạy được
- `lib/toon/examples/chat-nham-nhom/` — chat điện thoại, 1 giọng, đổi nền, bong bóng cuối.
- `lib/toon/examples/me-goi-ho-ten/` — hội thoại 2 nhân vật, 2 giọng, bong bóng + giấy + stamp.
Loại video mới nên bắt đầu từ ví dụ gần nhất (`new-project.py --example`).
