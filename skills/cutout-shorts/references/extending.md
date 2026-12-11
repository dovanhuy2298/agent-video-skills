# Mở rộng thư viện

Nguyên tắc: thiếu gì thì thêm vào `lib/toon`, **không** vá riêng một spec. Xong thì chạy `check` + `sheet --fake` cho mọi `lib/toon/examples/*` rồi Read ảnh.

| cần thêm | sửa ở | cách |
|---|---|---|
| nền mới | `lib/toon/scenes.py` | hàm `bg_<tên>(c, t, p)`, vẽ kín 720x1280; tự vào `BGS` |
| widget mới | `lib/toon/widgets.py` | hàm `w_<tên>(c, x, p)`; `x.t` giây hiện tại, `x.tm(at)` đổi `dòng.phần` ra giây; tự vào `WIDGETS` |
| preset nhân vật | `rigs.PRESETS` | dict outfit/hair/màu; nếu cần outfit/tóc mới, thêm nhánh trong `peg()`/`_hair()` |
| mood mới | `rigs.MOODS` + `face()` | thêm mắt/mày/miệng |
| SFX | `lib/toon/audio.py` | hàm `_sfx_<tên>(m, at, p)` dùng `m.add/sweep/note/noise`; tự vào `SFX` |
| nhạc | `audio.MUSIC` | `{beat, chords}` |
| rig nhân vật mới (người cầm vật, đi bộ) | `rigs.py` | thêm hàm rồi nối trong `engine.draw_actor` |

## Bẫy khi vẽ (Cv)
- `c.rect()` **bỏ qua** transform `push()`: trong khối push dùng `c.rrect()` (có biến đổi). `txt()` nhận toạ độ thế giới, không tự theo push: truyền toạ độ tuyệt đối hoặc tính bằng `c.wpt`.
- `push(x,y,sx,sy,rot)` phải `pop()` đủ cặp; rot dương = nghiêng về phía trước.
- Scale âm (lật) làm viền âm: dùng `abs(scale)` cho độ dày viền.
- Hàm con trong một push: truyền toạ độ tuyệt đối khi đã push ở ngoài.
- Việc vẽ chạy trên 8 tiến trình; không dùng biến toàn cục ngẫu nhiên giữa các khung (kết quả phải là hàm thuần của `t`).
