---
name: relief-map-video
description: Dựng video bản đồ lịch sử/chiến dịch bằng HyperFrames với địa hình thật (AWS Terrain Tiles) kiểu bản đồ nổi khối "relief 2.5D" nhìn gần như 3D, camera nghiêng bay theo lời dẫn, cờ, tuyến hành quân phát sáng, vòng khoanh, số liệu lớn, đồng hồ thời gian, có thể kèm giọng đọc. Dùng khi yêu cầu "bản đồ chiến dịch/hành quân", "history map animation", "map flyover", bản đồ địa hình có animation cho video lịch sử.
---

# Map History (relief 2.5D)

Một cảnh bản đồ liên tục: camera nghiêng bay từ toàn cảnh tới điểm nóng, các lớp chú thích hiện đúng nhịp lời dẫn. Dựng lại độc lập từ phân tích một video tham chiếu, không chứa mã hay asset của skill gốc ([phân tích](references/reference-analysis.md)). Chạy trên HyperFrames như skill `editorial-explainer` (quy ước lint/render/seek: `skills/editorial-explainer/references/hyperframes.md`). Schema kịch bản: [scenario-schema.md](references/scenario-schema.md).

## Chọn chế độ

| `terrain.style` | Hình | Khi dùng |
|---|---|---|
| `"relief"` (mặc định, **khuyến nghị**) | Bản đồ nổi khối: hillshade 4 hướng nhân lên màu độ cao, đường đồng mức, sương giấy ở rìa, mặt gần phẳng (`flat`). Mọi shading tính **trên từng pixel màn hình** nên luôn nét. | Chủ kênh đã chọn chế độ này. |
| (bỏ trống) | Địa hình 3D thật tô màu + chi tiết tiling. | **Đã bị loại** ("trông giả", mềm). Chỉ dùng khi chủ kênh yêu cầu lại. Đừng đề xuất lại. |

Không dùng kiểu diorama của `editorial-explainer` cho phim này, và không dùng tile có giấy phép trả phí (Stamen/Stadia, MapTiler, EOX) cho video bật kiếm tiền.

## Quy trình

1. **Beat sheet từ lời dẫn.** Mỗi câu → timecode, vị trí (lon/lat có nguồn), lớp cần hiện, camera đích. Dữ kiện (ngày, số liệu, vị trí đơn vị) phải có nguồn; cảnh minh họa ghi rõ "minh họa" ở `credit`. Không lấy scenario mẫu làm dữ kiện.
2. **Giọng đọc (tùy chọn).** Tạo bằng Docker `tts-local` (VieNeu cho tiếng Việt, Kokoro cho tiếng Anh), rồi:
   ```sh
   node <skill>/scripts/narration-beats.mjs narration.mp3 --offset 1     # mốc từng đoạn, đã cộng độ lùi 1 s
   node <skill>/scripts/add-narration.mjs <project> narration.mp3 --start 1
   ```
   Hình bám theo mốc này; chừa ≥ 3 s đuôi sau lời để camera lùi ra. Đã đo trên bản render: tiếng vào đúng `--start` (±0,1 s).
   Ghi chú tạo giọng trên Windows (Git Bash): đặt `MSYS_NO_PATHCONV=1` trước `docker compose run`, và dùng `-p ytb-agent-lab` để dùng lại cache mô hình thay vì tải lại.
3. **Tạo project + tải địa hình** một lệnh:
   ```sh
   node <skill>/scripts/new-project.mjs <thư-mục> --bbox W,S,E,N --zoom 8 [--install]
   ```
   bbox phải **rộng hơn mọi vùng camera nhìn tới** (mỗi chiều ≥ ~1,5× `dist` camera lớn nhất), không thì mép bản đồ lộ ra. Độ nét theo zoom:

   | zoom | m/điểm | dùng cho |
   |---|---|---|
   | 8 | ~580 | cả dải đất nước (~600 km), `dist` ≥ ~100 km |
   | 10 | ~150 | một tỉnh, `dist` ≥ ~50 km |
   | 12 | ~38 | cảnh cận ~20–60 km (bbox ≈ 0,9°×0,65° ≈ 99 ô) |

   Script từ chối >120 ô hoặc >4096 px. Muốn nét hơn thì thu hẹp bbox, đừng tăng zoom toàn cục. Dữ liệu ~30–38 m/điểm: camera sát hơn ~20 km (1080p) chỉ còn chi tiết tổng hợp, hình sẽ mềm.
   Sông/đường OSM là tùy chọn (`scripts/fetch-osm.mjs`, ODbL, Overpass hay trả 429); relief không cần.
4. **Viết `scenario.js`** (xem scenario mẫu và schema) và đặt `data-duration` của root trong `index.html` bằng `duration` (phải bằng nhau).
5. **Kiểm tra:** `npx hyperframes check .`, rồi `npx hyperframes snapshot . --at <các mốc beat>` và xem contact sheet. Một trọng tâm mỗi beat; mỗi cờ/tuyến hiện đúng lúc lời nhắc tới.
6. **Render:** `npx hyperframes render . -o renders/map.mp4 --fps 30 --workers 1 --crf 18` (GPU thật: 30 s 1080p ≈ 2–3 phút; crf 18 ≈ 57 MB, crf 14 ≈ 115 MB). Render ngắn thử bằng cách hạ tạm `data-duration`.
7. **Xem MP4 đầu ra**, không chỉ snapshot: mép bản đồ, chữ cắt/chồng, đầu và cuối phim, tiếng đúng nhịp (`ffmpeg -af silencedetect` trên MP4 so với mốc).

## Thiết kế hình (đã duyệt)

- Màu "vivid đậm": xanh lá `#4f9140` → vàng `#b9b04c` → nâu `#80512f` → kem; biển `#5f9fc4` (ghi đè bằng `terrain.reliefPalette`, tối đa 6 mốc, và `terrain.water`). Bản nhạt hơn đã bị bỏ.
- Chữ địa danh, số liệu, đồng hồ nằm trong **chip nền kem** (CSS `.relief ...` trong `index.html`) vì chữ trần khó đọc trên nền đậm. Số liệu đặt dưới (`y ≈ 80`), không để đè lên cờ.
- `rings.color` tối (vd `#7a1f18`) vì nền sáng. Tuyến `route`: `#c4161c`.
- Cờ phe: dùng biểu tượng trừu tượng (`red-banner`, `yellow-banner`) cho thời xa; `stripes-star`/`red-star` chỉ khi đúng thời kỳ. Màu phe nhất quán cả phim.
- Đồng bằng thấp: đặt `terrain.coastSmooth: 3` (texel) để vùng đất ~0 m không lấm tấm thành nước.

## Bẫy đã gặp (đã giải quyết, đừng phá)

- `window.__timelines` đăng ký **inline trong `index.html`**; `scene.js` chỉ gắn tween vào `window.__mapTL`.
- Không `document.write` ô địa hình: bộ biên dịch bỏ `data-duration` ("zero duration"). Ô là `<img class="tile">` tĩnh giữa `<!--TILES-->…<!--/TILES-->` (script fetch tự điền); giọng đọc giữa `<!--NARRATION-->…<!--/NARRATION-->`.
- Texture nướng rồi phóng to thì nhòe → relief dùng fragment shader đọc trực tiếp ô Terrarium (không dùng `bakeAlbedo` cho relief).
- three.js là bản UMD r149 (`assets/three.min.js`) để có global `THREE`; bản mới hơn không còn UMD.
- Font cần `@font-face` với `local()`. Đọc canvas cần cùng origin (HyperFrames phục vụ qua http; đừng mở `file://`).
- Khi sửa `scenario.js` bằng regex/script, chạy `node --check scenario.js` ngay: một dấu phẩy sai làm khung trống mà không có lỗi hiển thị.
- Máy chủ tĩnh tạm (`http-server`) cache 1 giờ; thêm `-c-1` khi debug.

## Nội dung và pháp lý

- Bản đồ là **minh họa có nguồn**. Credit: AWS Terrain Tiles (+ © OpenStreetMap contributors nếu dùng OSM). Tuyến hành quân vẽ minh họa phải ghi "không theo tỉ lệ".
- Vị trí đơn vị, ngày tháng, số liệu: có tài liệu; ghi nguồn khi chỉ một phía. Không dùng từ ngữ bị cấm trong metadata YouTube của dự án (xem bộ nhớ dự án).
- Giọng tổng hợp (TTS) phải khai báo là nội dung tổng hợp/AI theo chính sách hiện hành của YouTube khi đăng.
- Dữ liệu ảnh vệ tinh tùy chọn hợp pháp để dùng thương mại: Sentinel-2 L2A (Copernicus, qua AWS Earth Search), NASA GIBS; chưa tích hợp. EOX Sentinel-2 cloudless cần giấy phép thương mại.

## Đã kiểm thử / chưa

Đã: `check` đạt trên starter, snapshot, render 30 s 1080p có giọng đọc (tiếng khớp mốc), `new-project.mjs`/`narration-beats.mjs`/`add-narration.mjs` chạy trên Windows. Chưa: phim dài (>60 s), 4K, lớp phủ ảnh vệ tinh, Linux/macOS. `check` còn báo vài lỗi chữ chồng nhau/tương phản ở nhãn gần nhau; xem snapshot để quyết, rồi giãn thời điểm hiện nhãn.
