# Hành động: để nhân vật LÀM VIỆC trong môi trường

Phim hoạt hình đúng nghĩa = người **di chuyển trong thế giới 3D, cầm đạo cụ, làm việc, và môi trường đổi theo việc đó** (lều mọc dần, hố sâu dần, thùng được nhấc rồi đặt). Không còn "đứng thành hàng đổi mặt".

## Cách hoạt động
- `js/world.js`: toạ độ (x,z), các **điểm có tên** (`@lua`, `@kho`, `@leu1`, `@ho1`...), chỗ dựng lều, chỗ đào hố, thùng ở kho.
- `js/actor.js`: nhân vật có xương (nghiêng 3/4, lật hướng), **mọi chuyển động là hàm của thời gian** (không tween): đi/chạy khớp quãng đường (không trượt chân), đào, đóng búa, khiêng... Đạo cụ gắn vào tay/thân. Tự to-nhỏ theo xa gần (chiếu từ 3D).
- `js/director.js`: API `go/act/put/hide/cam/look`; việc nhấc/đặt/đào/đóng ghi lịch cho 3D.
- `js/scene.js`: vẽ môi trường, tiến độ lều/hố/thùng theo lịch, máy quay **bám nhân vật**.
- `scripts/build-story.mjs`: đọc `scenes.json` (từ `prep-part.mjs`) → sinh `js/data.js` + `js/story.js` (biên dịch `Hành động:` thành chuyển động, cắt máy quay mỗi ~7 s).

## Dòng `Hành động:` trong kịch bản (mỗi cảnh có nhân vật PHẢI có)
```
Hành động: Bảo nhặt thùng, khiêng thùng tới @leu1, đặt thùng; Tí đóng búa @leu1 9s; Hà ghi chép; Sáu uống nước 3s, lau mồ hôi lúc 5s
```
- `;` ngăn các nhân vật (chạy song song). `,` ngăn việc nối tiếp của một người. Bắt đầu mỗi cụm bằng **tên** (cho phép "Sáu" thay "Thím Sáu").
- `@điểm`: nơi đi tới/làm việc. `Ns`: thời lượng. `lúc Ns`: bắt đầu sau N giây từ đầu cảnh. Việc cuối không ghi thời lượng kéo dài hết cảnh.
- Việc (từ đồng nghĩa được nhận): **đi, chạy, khiêng/mang/vác, kéo, nhặt, đặt, đào/cuốc, đóng/búa/dựng, uống, lau (mồ hôi), nhìn, chỉ, ghi/đo, ngồi, nằm, mừng, run/lạnh, cãi, vẫy, đứng**.
- Vật cầm tự suy ra (đào→xẻng, "cuốc"→cuốc, đóng→búa, uống→chai, ghi→bảng, kéo→bao, khiêng→thùng); chỉ định bằng từ: thùng, can, bạt, bao, xẻng, cuốc, búa, xô, chai, bảng.
- `đào @ho1` làm hố ở `ho1` sâu dần (12 s công đào thì đầy); `đóng búa @leu1` dựng lều `leu1` (7 s công thì xong). Nhiều người cùng làm thì cộng công. `nhặt thùng` ở kho làm thùng 3D biến mất; `đặt thùng` đặt thùng 3D xuống chỗ đứng.
- Chạy `node scripts/check-script.mjs script.md`: báo LỖI nếu sai tên/việc/điểm; CẢNH BÁO nếu cảnh thiếu `Hành động:` hoặc <50% cảnh có việc thật.
- Thiếu dòng này, `build-story` tự suy ra từ lời dẫn (từ khoá). Chỉ dùng để xem thử: kết quả hay lặp một việc cả cảnh.

## Quy tắc viết hành động (để phim có hồn)
1. Mỗi cảnh ≥ 1 việc **thật** (đi/khiêng/đào/đóng/nhặt/đặt), không chỉ đứng nói. Cảnh >10 s: ≥ 2 việc nối tiếp hoặc 2 người làm khác nhau.
2. Hành động **là kiến thức**: cơ chế thật (đào hố bẫy hơi nước, căng bạt lấy bóng râm) phải thấy người ta làm từng bước, không chỉ nghe nói.
3. Hành động có hậu quả nhìn thấy (lều mọc, hố sâu, thùng chuyển chỗ), đó là thứ khiến người xem tin đây là thế giới thật.
4. Hai trại ở xa: mỗi cảnh chỉ một trại; đổi trại = cắt cảnh.

## Thẻ suy luận trên màn hình
Dòng `Suy luận:` của cảnh hiện thành các thẻ nối tiếp ở góc trên trái (THẤY → HIỂU → CÂN NHẮC → LÀM → HỆ QUẢ → SỬA), chia đều theo thời lượng cảnh, mỗi thẻ ≥ ~1,9 s; cảnh ngắn thì bỏ bớt thẻ ít quan trọng (Sửa, Hệ quả, Cân nhắc trước). Cảnh có `Suy luận:` thì không hiện chip nguồn ở góc; nguồn nằm ở dòng cuối phim (`--source`). Tựa phim chỉ hiện ~0,8-3,1 s để không đè thẻ.
- `đặt bạt` cạnh một hố đào (≤ ~4 đơn vị) = phủ tấm nhựa trong suốt lên miệng hố (có giọt nước đọng). Dùng cho bẫy hơi nước.
- Nhiều người cùng đi tới một điểm sẽ tự đứng giãn ra (ô đứng theo thứ tự trong cảnh); thẻ tên xếp chồng lệch, không đè nhau.

## NPC đám đông (nhân vật phụ)
- Trong `scene.js`: `NPC_A` (100 người) và `NPC_B` (20 người) mỗi nhóm 3 mẫu vẽ nguệch như nhân vật chính, nhân bản ra nhiều (khác hướng, cỡ ±8%, vị trí). Mỗi mẫu có khung đứng + 4 khung bước, hai hướng; vẽ bằng canvas lúc nạp.
- Phần lớn đứng thở nhẹ; một phần (`walkFrac`) đi bộ qua lại với chu kỳ bước thật, lật hướng khi quay đầu. **Không nhún nhảy.** Có bóng dưới chân, màu ngả theo cảnh (đêm/ngày/hoàng hôn).
- Đổi diện mạo: sửa mảng `NPC_A`/`NPC_B` (shirt, hair = cap|bun|tuft|wrap, cloth). Đổi số lượng/độ đi lại: tham số `mkCrowd(n, mẫu, x, vùng z, walkFrac, cao)`. Biên độ `crowdA/crowdB` trong lịch = 0 thì không ai đi.

## Thêm việc / đạo cụ / điểm mới
- Việc mới: thêm hàm tư thế vào `ACTS` trong `actor.js` (+ `RATE`, `YAW`, và từ vựng trong `acts-grammar.mjs`). **Xem trước bằng bảng thử tư thế**: `node scripts/pose-gallery.mjs <project có node_modules>` rồi xem `contact-sheet.jpg` (sửa `assets/pose-gallery/gallery.js` để thêm ô).
- Đạo cụ mới: thêm vào `ITEMS` (at "tay" gắn cẳng tay, `grav:true` thì luôn treo thẳng; "than" gắn thân; "keo" kéo lê sau lưng).
- Điểm/chỗ làm mới: thêm vào `WORLD.marks` (+ `tentSites`/`digSites`).
- Bộ cảnh khác (ban ngày khác, nội thất): làm `scene.js` mới giữ hợp đồng `GL.update(t)`, `GL.project`, `GL.groundY`, `GL.lookName`.

## Bẫy đã gặp
- Nhân vật là SVG **luôn nằm trên 3D**: đừng đặt đá/vật cao ở dải trước nhân vật (z > GZ-2), sẽ nhìn như họ đứng trên nó. Đám đông 3D đã lùi ra sau dải này.
- Máy quay bám nhiều người đứng xa nhau sẽ lùi rất xa: nhóm quay bám chỉ gồm người ở cùng chỗ.
- `\b` của JavaScript không hiểu chữ có dấu: dùng regex Unicode (đã xử lý trong `acts-grammar.mjs`).
- Truy vấn vị trí quá khứ (máy quay làm mượt) dùng `compute` thuần, không được ghi đè trạng thái.
- **Render dùng `--workers 4`** (nhanh gấp ~10 lần so với `--workers 1`: 109 s phim = 2 phút 26 s).

## Địa điểm (`Nơi:`) — lời dẫn, hành động, cảnh phải khớp nhau
Mỗi cảnh ghi `Nơi: <id>` (xem `WORLD.places` trong `assets/starter/js/world.js`): `trai_a`, `trai_b`, `suoi_kho` (lòng suối khô nứt nẻ, cuội, cây khô), `con_cat` (cồn cát), `hem_da` (hẻm đá đỏ), `gieng`. Thiếu thì dựng suy từ từ khoá trong lời dẫn/hình, mặc định là trại.
- Nhân vật xuất hiện ở điểm nhà của nơi đó; đám NPC chỉ hiện ở trại (nơi xa thì chỉ có nhóm đi làm).
- `check-script` báo LỖI nếu lời dẫn nhắc "suối/cồn cát/hẻm đá/giếng" mà `Nơi:` khác, hoặc `Nơi:` không có trong danh mục; CẢNH BÁO nếu lời dẫn nói đào/đóng/khiêng/bốc đất/chạy/uống mà `Hành động:` không có việc đó.
- Hành động mới: `bốc đất`/`bóp`/`nắn`/`sờ` (cúi nhặt, cầm nắm đất `soil`). Muốn thêm địa điểm: thêm mark + mục trong `places` + địa hình/đồ trang trí trong `scene.js`.

## Khung minh hoạ cơ chế (`Minh họa:`)
Cảnh nào giải thích một cơ chế khoa học, thêm `Minh họa: <id> | <tiêu đề ngắn>` — một khung sơ đồ hoạt hình hiện ở góc phải-trên suốt cảnh, các bước 1→4 sáng lên lần lượt (hơi nước bốc lên, đọng giọt, nhỏ vào ca...). Người xem vừa nghe vừa thấy cơ chế.
- Id hiện có: `bay-hoi` (bẫy hơi nước: hố + tấm nhựa + ca). Danh sách nằm trong `TEMPLATES` của `assets/story-auto/inset.js`; `check-script` báo LỖI nếu id không có.
- Thêm sơ đồ mới: viết hàm `(svg, tl, a, len)` trong `inset.js` rồi đăng ký vào `TEMPLATES`. Chỉ dùng tween GSAP trên `tl` (không dùng setInterval/onUpdate) để tua/seek vẫn đúng.
- Cảnh nên dài ≥ 6 s; khung rộng 620 px, tránh để chip `Suy luận` dài chạm vào (chip nằm bên trái).
