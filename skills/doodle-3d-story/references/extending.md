# Mở rộng skill cho kịch bản mới (không sửa theo từng phim)

Skill phải dùng lại được cho mọi ý tưởng "Nếu... thì sao?". Khi một kịch bản cần thứ chưa có, **thêm vào thư viện của skill**, không vá riêng trong thư mục phim. Mỗi mục dưới đây là một điểm mở rộng; sau khi thêm, chạy `check-script` và dựng đoạn thử 15 s (xem cuối trang).

## 1. Địa điểm mới (`Nơi:`)
Một nơi = điểm có tên + địa hình/đồ trang trí + mục trong danh mục.
1. `assets/starter/js/world.js`: thêm điểm vào `marks` (toạ độ x,z), thêm mục `places.<id> = { label, home: "<mark>", words: ["từ khoá trong lời dẫn", ...] }`. `words` dùng cho check chéo: lời dẫn nhắc từ đó thì `Nơi:` phải là id này.
2. `assets/starter/js/scene.js`: địa hình trong `hgt(x,z)` (khoét suối, cồn cát...), màu đỉnh trong vòng lặp tô màu, đồ trang trí trong khối "trang trí từng địa điểm". Giữ dải sân khấu `z > GZ-2` không có vật cao (nhân vật SVG luôn nằm trên 3D, không bị che).
3. Hiện có (kit sa mạc): `trai_a`, `trai_b`, `suoi_kho`, `con_cat`, `hem_da`, `gieng`. Kịch bản ở môi trường khác hẳn (thành phố, rừng, đảo...) là **kit mới**: copy `scene.js` thành bản mới, cùng hợp đồng `GL.update(t)`, rồi `build-story --refresh` không ghi đè nếu bạn đặt tên khác; ghi cách dùng vào visual-style.md.

## 2. Việc/đạo cụ mới
- Việc (tư thế): thêm hàm vào `ACTS` trong `actor.js` (+ `YAW`, `RATE` nếu cần), từ khoá vào `VERBS` trong `scripts/acts-grammar.mjs`, tên vào `VERB_NAMES`. Xem trước bằng `node scripts/pose-gallery.mjs` (ảnh các tư thế) trước khi dùng.
- Đạo cụ: thêm vào `ITEMS` trong `actor.js` (`at: "tay"|"than"|"keo"`), từ khoá vào `ITEM_WORDS`, việc mặc định cầm nó vào `DEFAULT_HOLD`.
- Việc mới tác động lên môi trường (đào, dựng, đặt đồ): thêm cách phản ứng trong `director.js` + `updDynamic` của `scene.js`.
- Check "lời nói đúng việc" nằm ở `check-script.mjs` (mảng `need`: [regex trong lời dẫn, việc phải có, nhãn]). Thêm cặp mới khi thêm việc có động từ rõ.

## 3. Khung minh hoạ cơ chế (`Minh họa:`)
Dùng cho **mọi** điều phim "dạy" mà người xem khó hình dung chỉ bằng nhìn nhân vật (cơ chế vật lý/hoá/sinh, sơ đồ nhân quả). Một sơ đồ = một hàm trong `assets/story-auto/inset.js`:
```js
const myDiagram = (svg, tl, a, len) => { /* vẽ SVG vào svg; mọi chuyển động là tween trên tl, bắt đầu từ a, dài len giây */ };
const TEMPLATES = { "bay-hoi": {...}, "id-moi": { title: "Tiêu đề mặc định", draw: myDiagram } };
```
Quy tắc: chỉ tween GSAP trên `tl` (không `onUpdate`/`setInterval`); phân tích theo `at(phân số của len)`; 4 bước chú thích tối đa, mỗi bước ≤ 40 ký tự (chữ ≥ 21 px trong khung 640×500); vòng lặp phải tính `repeat` từ thời lượng, không để lặp vô hạn; bám cơ chế **đúng nguồn** (thẻ `Kiến thức:` của cảnh). Khung hiện bên phải-trên rộng 620 px; chip Suy luận bên trái đã giới hạn 1120 px nên không chồng.
Id đã có: `bay-hoi`. Gợi ý sơ đồ tiếp theo khi kịch bản cần: lọc nước bằng cát/than, ngưng tụ/chưng cất, hệ lọc muối, bơm xi-phông, giữ ấm/cách nhiệt.

## 4. Chất lượng đồ hoạ môi trường
Điểm chuẩn (đã có trong `scene.js`, giữ khi thêm kit): hạt/gợn bề mặt đất bằng bump map không lặp, đá méo từ hình cầu thay vì khối đơn giản, cỏ khô dạng bụi lá có alpha thay gai nón, chuyển tông ấm/lạnh + vignette cuối chuỗi hậu kỳ, bloom, sương theo "look". Đừng quay lại khối hộp/nón phẳng. Chưa làm (khi cần nâng tiếp): SSAO, bóng của cỏ, model glTF CC0 cho lều/đạo cụ (đóng gói vào `assets/`, không tải khi render).

## 5. Đoạn thử 15 s (làm sau MỖI lần sửa skill, thay cho dựng cả phim)
1. Viết `script.md` 2 cảnh (đủ `Nơi:`, `Hành động:`, `Suy luận:`, `Minh họa:` nếu có cơ chế), `check-script` 0 lỗi.
2. `narrate` → `prep-part` → `build-story --refresh` (ghi đè bản mới của skill vào project) → `hyperframes snapshot --at ...` xem contact sheet.
3. Chỉ khi snapshot ổn mới `render --workers 4` đoạn thử (~30 s). **Không dựng lại cả phim để kiểm skill.**
4. Soi 6 điểm: (a) lời dẫn nói gì thì hình có đúng việc đó, đúng nơi; (b) nhân vật không chồng nhau/nhãn tên không đè; (c) chip không chạm khung minh hoạ; (d) môi trường có tương tác (hố/lều/bạt đổi theo việc); (e) phụ đề không bị cắt; (f) cảnh tối cuối phim đọc được.

## 6. Kiểm tua tuần tự (bắt lỗi chỉ lộ khi render từng khung)
`check` và snapshot nhảy cóc (vd 2, 4, 9, 16 s) có thể qua dù render hỏng (video đứng hình, nhấp nháy sau một chỗ cắt cảnh). Trước khi render mọi phim/preview có cảnh mới hoặc đổi địa điểm: tua tuần tự cả timeline và đếm lỗi. Mở project bằng một server tĩnh (`python -m http.server`), mở `index.html`, chạy trong console: `let e=0;for(let t=0;t<=window.DUR;t+=1/30){try{__tl.seek(t,false)}catch(x){e++;console.log(t,x.message)}}; e` → phải bằng 0. Nhớ nạp lại trang sau khi sửa `scene.js` (module bị cache). Sau render, đo độ sáng/độ khác khung liền kề bằng ffmpeg: không có đoạn khác 0 nhiều giây (đứng hình) hay chu kỳ lặp 4 khung (lỗi trạng thái theo worker).
