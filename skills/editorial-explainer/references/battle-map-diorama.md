# Bản đồ lịch sử và sa bàn trận đánh — cách vẽ đã duyệt (video Bạch Đằng 1288)

> **Cập nhật 05/12/2026 — đọc trước.** Chủ kênh đã nói phương pháp sa bàn nghiêng (loại B, diorama) và kiểu "Vox diorama" không hợp phong cách video, và bác cả bay 3D three.js. Với cảnh bản đồ mới, ưu tiên 2D/2.5D nhìn gần như 3D: hillshade nhiều hướng nhân với màu độ cao, đường đồng mức, hạt giấy, marker và tuyến vẽ phẳng; tránh nguồn ảnh Stamen/Stadia/MapTiler/EOX cho video kiếm tiền (cần giấy phép thương mại). Chỉ dùng loại A (bản đồ tổng quan thật) và loại C (mặt cắt giải thích) ở dưới, cùng phần "Căn cảnh theo giọng đọc". Không đề xuất lại diorama trừ khi chủ kênh yêu cầu.


Dùng khi video giải thích một trận đánh, chiến dịch hoặc tuyến di chuyển và cần "bản đồ có chuyển động". Kết quả đã được người dùng nhận xét: bản vẽ phẳng ban đầu "đơn sơ, thiếu thẩm mĩ"; bản làm lại theo các nguyên tắc dưới đây là bản đạt yêu cầu. Mã nguồn mẫu nằm ở `assets/map-toolkit/`.

## Bài học chính

1. **Hình phẳng tự vẽ trông đơn sơ.** Đa giác tô màu, hình tròn và mũi tên trên nền trơn không đủ. Thẩm mỹ đến từ: bản đồ địa lý thật, kết cấu (vân, hatch, sóng), chiều sâu (bóng đổ, phối cảnh) và sprite vẽ có chi tiết.
2. **Dùng dữ liệu địa lý thật khi cảnh là cấp vùng.** Natural Earth 1:10m (phạm vi công cộng) cho đường bờ, biên giới, sông lớn. Chiếu bằng `assets/map-toolkit/geo_project.py` (equirectangular có hiệu chỉnh cos vĩ độ, cắt vào khung, làm gọn nét) rồi ghép vào cảnh qua `build.py`. Tải dữ liệu vào một thư mục riêng ngoài dự án, chạy Python với `-I`, chỉ giữ lại JSON đã chiếu trong dự án. Không dùng OpenStreetMap trừ khi chấp nhận điều khoản ODbL.
3. **Cảnh cấp chiến trường không có dữ liệu địa lý đủ chi tiết** (cửa sông, bãi cọc). Dựng "sa bàn" có phối cảnh và ghi rõ là sơ đồ minh hoạ. Không giả vờ độ chính xác.
4. **Luôn ghi nhãn minh hoạ, giả định và nguồn trên màn hình.** Sơ đồ nào không theo tỉ lệ thì ghi "không theo tỉ lệ". Số do mình đặt thì gắn tag "GIẢ ĐỊNH CỦA MÌNH". Đường đi, vị trí cọc, hướng rút quân chỉ vẽ khi nguồn nói; nếu không thì vẽ sơ đồ và ghi rõ, hoặc bỏ.

## Ba loại cảnh và cách dựng

### A. Bản đồ tổng quan (thật)
- Biển kem `#e7dcc3`; sóng đồng tâm quanh bờ bằng 6 lần `stroke` của cùng một nhóm đất với độ rộng giảm dần, xen kẽ hai màu kem (46/38/29/22/14/8).
- Đất: nước ngoài xám nóng `#6b655a`, phần nước chủ thể đỏ `#8f2a22` + `feTurbulence` làm vân + pattern hatch chéo; viền kem mảnh theo biên; `feDropShadow` để đất "nổi" lên khỏi biển.
- Lưới kinh vĩ nét đứt rất nhạt, la bàn nhỏ, chip năm màu đỏ kiểu ảnh tham chiếu, chip địa danh vàng `#f0c230` viền đen.
- Camera: đặt `svgOrigin` trên nhóm "world", tween `scale` + `x`/`y` để đưa điểm cần xem về giữa khung. Khi zoom, thu nhỏ marker/chip bằng `scale` tương ứng để chúng không phình quá lớn; mờ bớt nhãn xa.
- Tuyến đi: nét kem dày trên nét đen mờ, vẽ bằng `stroke-dashoffset`; sprite tàu chạy theo đường bằng keyframes lấy mẫu `getPointAtLength` (xem mục kỹ thuật).

### B. Sa bàn nghiêng (diorama)
- Mặt sa bàn là một `div` 1000×620 chứa SVG, đặt `transform: matrix3d(...)` tính từ homography 4 điểm (plane → hình thang trên màn hình). Hàm `homography()` và `proj()` có trong `diorama-scene.example.src.html`. Khung gỗ và bóng đổ là đa giác ở lớp dưới (blur bằng filter).
- Địa hình trong mặt sa bàn: nền đất vân; đồi vẽ gạch (hachure) sinh bằng PRNG có seed; lau sậy dọc bờ; bùn là một lớp `stroke` rộng bên dưới lớp nước; nước hẹp lại khi triều xuống để lộ bùn; lòng sâu là nét tối ở giữa; dòng chảy là nét đứt trắng mờ có `dashoffset` chạy cả cảnh.
- **Sprite đứng** (tàu, cọc, ngọn lửa) nằm ở lớp SVG toạ độ màn hình phía trên, không bị phối cảnh làm méo. Vị trí = `proj(x, y)`, kích thước = độ phóng đại cục bộ `ls(x, y)` nhân hệ số. Lật hướng bằng `scaleX` âm khi quay đầu. Có bóng ellipse và vệt bọt nước dưới thân.
- Camera là phép `scale`/`translate` 2D trên nhóm bọc cả mặt sa bàn lẫn lớp sprite, cắt bằng một khung `overflow:hidden`.
- Phối cảnh vừa phải (đáy rộng ≈ 0,83, đỉnh ≈ 0,69 so với bề rộng mặt sa bàn) là đủ. Nghiêng mạnh hơn làm sprite khó đọc.

### C. Mặt cắt giải thích cơ chế
- Khung giấy có bóng; trên là khoảng trời nét đứt, dưới là các tầng đất (bùn, cát, sét) có vân và sỏi sinh bằng PRNG.
- Mực nước là một lớp gradient bán trong suốt phủ **lên trên** vật thể, để phần chìm dưới nước bị tô mờ. Mặt nước có hai ba đường sóng sin dịch ngang suốt cảnh, cùng tụt xuống theo mực nước.
- Vật thể vẽ đúng tỉ lệ cùng một đơn vị (ví dụ 1 m = 70 px) để va chạm có nghĩa: tàu tụt theo mặt nước cho đến khi đáy chạm đầu cọc rồi bị giữ lại và nghiêng.
- Đường kích thước (dimension line) phải vẽ **trên** lớp nước và đi theo vật thể, nếu không bị tô mờ.

## Sprite mẫu
`assets/map-toolkit/symbols.frag.svg` có tàu Nguyên (thân tối, tháp lái, hai buồm có nan), thuyền Việt (thân đỏ, buồm đỏ), ngọn lửa có gradient. Dùng `<use href="#yuan">` với gốc ở mực nước giữa thân. Quy ước màu: phe địa phương đỏ, phe ngoại tối/kem; giữ nhất quán giữa các cảnh.

## Kỹ thuật và lỗi hay gặp trong HyperFrames
- Trạng thái ẩn ban đầu đặt bằng `gsap.set` hoặc thuộc tính, **không** bằng `tl.set(...,0)` (lint cảnh báo, frame 0 hiện sai).
- Giấu đường vẽ dần: `fromTo(strokeDashoffset)` không đủ; đặt `stroke-dasharray` và `stroke-dashoffset` bằng `setAttribute` trước khi dựng timeline, nếu không đường hiện sẵn trước khi tới lượt (nét có `linecap` tròn còn để lại một chấm nhỏ).
- Không dùng `y:'-=8'` và `y:'+=8'` trong `fromTo` (ra giá trị khác kỳ vọng). Không đặt `svgOrigin` chỉ ở phần "to" của `fromTo` (làm dịch vị trí); đặt cả hai phía hoặc dùng `gsap.set` một lần.
- Sprite chạy theo đường: lấy mẫu `getPointAtLength` thành mảng keyframes `ease:'none'` (đã áp easing lên tỉ lệ độ dài trước), không dùng callback `onUpdate`. Đảo chiều thì đảo `scaleX`.
- Chữ trong SVG dùng đúng tên `font-family` đã khai trong `@font-face` của cảnh (ví dụ `BVP`); tên font hệ thống làm chữ rơi về Times.
- Chữ trên nền đỏ hoặc nền hoạ tiết cần chip kem phía sau; `hyperframes check` báo `contrast_aa_failure` nếu không.
- `hyperframes check --json` in thêm dòng `[INFO]` trước JSON; cắt từ ký tự `{` đầu tiên trước khi parse.
- Thứ tự snapshot nên chọn đúng thời điểm chuyển pha (trước/sau triều lên, triều xuống, phản công) rồi trích khung từ MP4 đã render để kiểm tra lần cuối.

## Quy trình đề xuất
1. Chốt các pha của câu chuyện và nguồn cho từng pha. Pha nào không có nguồn thì dựng sơ đồ và ghi rõ.
2. Chọn loại cảnh (A, B, C) theo từng pha: bối cảnh → A; trận địa → B; cơ chế → C.
3. Copy `assets/map-toolkit/` vào `film/tools/`, chạy `geo_project.py` nếu cần bản đồ thật, soạn `*.src.html`, chạy `build.py` để sinh `compositions/*.html`.
4. Lint, snapshot các thời điểm chính, sửa chip che nhau, chữ cắt, flame/sprite che thân tàu; render MP4 và xem khung trích.
5. Ghi nguồn dữ liệu bản đồ và giấy phép vào `assets-manifest.md`.

## Căn cảnh theo giọng đọc (đã dùng cho video Bạch Đằng, ~6 phút)
- Viết lời đọc thành từng câu một dòng trong `narration.json`: `{"s": <mã cảnh>, "show": <chữ hiển thị, dùng chữ số>, "tts": <chữ đọc, viết số bằng chữ>}`. Mỗi câu là một lần tổng hợp giọng nên có mốc thời gian chính xác; không cần Whisper để căn phụ đề.
- `docker/tts-local/synth_lines.py` cho `narration.wav` + `lines.json` (mỗi câu có `start`/`end`). `build_from_narration.py` gom câu theo mã cảnh, tính thời lượng từng cảnh, sinh `index.html`, đổi wav sang mp3, và sinh phụ đề SRT từ chữ `show` (chia theo dấu câu, tỉ lệ theo số ký tự). Cần kiểm tra số cảnh khớp danh sách `ORDER`.
- `narration-warp-lib.js`: mỗi cảnh thiết kế theo thời gian danh nghĩa rồi dùng `mkTL([[giâyDanhNghĩa, chỉSốCâu(, bù)], ...], giâyDanhNghĩaCuối)`; hàm uốn thời gian tuyến tính từng đoạn để sự kiện hình rơi đúng câu đọc tương ứng. Chỉ số câu có thể là số thực (ví dụ 3.65 = 65% giữa câu 3 và câu 4) để chỉ vào giữa câu. Tween ngắn (≤ 0,8 s) giữ nguyên độ dài; chỉ vị trí bắt đầu bị uốn. Hiệu ứng wipe chuyển cảnh dùng timeline gốc (`tl`), không uốn.
- Trước khi dựng: kiểm tra giọng bằng cách chạy Whisper (`docker/ai/align.py`) trên `narration.mp3` rồi so từng từ với `tts`. Whisper hay nhầm `tr`/`ch`, `d`/`gi`/`r`, và chuẩn hoá số (ví dụ "1288" thành "128"); đó chưa chắc là lỗi giọng. Chỉ coi là lỗi khi một câu bị mất cả đoạn hoặc tốc độ nói của dòng lệch hẳn (tính số âm tiết chia cho thời lượng, bình thường 4–5 âm tiết/giây). Vẫn phải nghe thử các chỗ có số và tên riêng.
- Sau khi render, trích khung từ MP4 ở đúng giây của các câu then chốt (lấy từ `lines.json`) để kiểm tra hình khớp lời. Âm lượng: trung bình sau render ≈ −21 dB; chuẩn hoá bằng `ffmpeg -af loudnorm=I=-16:TP=-1.5:LRA=11 -c:v copy`.
