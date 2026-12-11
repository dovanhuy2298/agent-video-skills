# Schema `scenario.js`

`window.SCENARIO = {...}`. Giây cho mọi thời gian; `lon/lat` thập phân; khoảng cách km. Mọi mục đều tùy chọn trừ `width,height,duration,camera,terrain`. Scenario mẫu: `assets/starter/scenario.js` (relief, cuộc hành quân 1788-1789; chỉ để học cơ chế).

| Khóa | Nội dung |
|---|---|
| `compositionId, width, height, uiWidth, duration, seed` | khung phim; `duration` phải bằng `data-duration` của root; `seed` cố định cho nhiễu; `uiWidth` (mặc định = width) là bề rộng thiết kế của chữ/SVG, vd width 1920 + uiWidth 1280 giữ nguyên kích thước chữ |
| `credit` | dòng nguồn góc dưới trái (bắt buộc ghi nguồn dữ liệu và "minh họa/không theo tỉ lệ") |
| `terrain` (chung) | `style` (`"relief"` khuyến nghị), `exaggeration` (chiều cao lưới 3D), `shadeExag` (độ gắt bóng đồi; ~2,6 ở z11-12, ~6 ở z8), `water` (màu biển) |
| `terrain` (relief) | `flat` (hệ số độ cao thật của lưới, mặc định 0,25; 0,3–0,35 cho khung rộng), `reliefPalette: [[mét,"#hex"] x ≤6]` (mặc định "vivid đậm"), `coastSmooth` (texel, vd 3: làm mịn ranh giới biển để đồng bằng ~0 m không lấm tấm), `detail` (nhiễu chi tiết mịn; ~2–9, tăng ở zoom thấp), `contourStep`/`contourStrong` (m, đường đồng mức mảnh/đậm; z8 dùng 500/1000), `contourAlpha` (0–1) |
| `terrain` (3D cũ) | `palette: [[mét,"#hex"],...]`, `meshSegments` |
| `look` | `fov`, `haze` (màu sương/nền; relief dùng kem `#e6dcc2`), `fogFar` (bội của dist), `drift` (0 tắt trôi), `vignette` (0–1, mặc định 0,38), `grain` (0–1, mặc định 0,10) |
| `camera[]` | `{t, lon, lat, dist, heading, pitch, ease}`. `heading` 0=hướng Bắc, `pitch` 90=nhìn thẳng xuống (relief nên 50–65). Keyframe liền nhau cùng giá trị = giữ nguyên (hold). `ease`: inOut\|out\|in\|linear của đoạn kết thúc ở keyframe đó |
| `places[]` | địa danh `{text,lon,lat,from,to,size}` (chip nền kem ở relief) |
| `markers[]` | `{lon,lat,emblem,label,from,to,scale}`; `emblem`: `red-banner`, `yellow-banner` (trừu tượng), `stripes-star`, `red-star`, `plain`. Rơi xuống kèm nảy. `label` hiện ở relief |
| `bases[]` | vòng nâu trên mặt đất `{lon,lat,radiusKm,from,to}` |
| `routes[]` | `{style:"route"\|"arrow", points:[[lon,lat]...], from, drawSec, to, color, width}`. `route` = dải phát sáng + hạt chạy; `arrow` = nét đặc + đầu mũi tên. Kiểm tra điểm nằm trên đất bằng `window.__map.heightAt(lon,lat)` (mét; ≤0 là biển) |
| `rings[]` | vòng khoanh trên mặt đất `{lon,lat,radiusKm,from,to,color,drawSec,width}`, nằm đúng phối cảnh |
| `callouts[]` | dây nối từ điểm bản đồ tới nhãn màn hình `{lon,lat,text,x,y,from,to}` |
| `stats[]` | số lớn `{text,sub,from,to,x,y}` (x,y là % màn hình; ở relief đặt y≈80, chip nền kem) |
| `cards[]` | thẻ nhân vật `{title,sub,x,y,from,to}` (px) |
| `clock[]` | đồng hồ góc phải `{text,from,to}` (chip ở relief) |
| `dim[]` | làm tối toàn cảnh `{from,to,amount,fade}` |
| `scorch` | vết bom/cháy `{areas:[{lon,lat,radiusKm,count}], keys:[[t,opacity],...]}` (chỉ chế độ 3D cũ) |

## Quy ước nhịp

- Marker cách nhau 0,3–0,5 s khi lần lượt hiện; vòng khoanh ~1 s; vẽ route 2–6 s.
- Số lớn giữ ≥ 3 s để đọc. Nhãn gần nhau không hiện cùng lúc (lint báo chồng chữ).
- Đặt `from` của lớp trùng từ khóa trong lời dẫn, dùng mốc từ `scripts/narration-beats.mjs` (đã cộng `--offset`), không đoán.

## Mở rộng (chưa có trong starter, làm khi cần)

- **Emblem mới:** thêm SVG vào `EMBLEMS` trong `js/scene.js`; giữ tỉ lệ 36×24.
- **Máy bay/phương tiện:** sprite hoặc SVG đi dọc một `route` theo `t`; vị trí là hàm của t.
- **Đổi mùa/tông:** nội suy `haze`/palette theo `t` (uniform trong shader relief) hoặc phủ lớp màu CSS theo `dim`.
- **Ảnh vệ tinh làm màu nền:** Sentinel-2 L2A (Copernicus, AWS Earth Search) hợp pháp thương mại; cần ghép ảnh về lưới ô và nhân với hillshade trong shader. Chưa làm.
- **Nhiều giọng/nhạc/SFX:** thêm `<audio>` theo cú pháp HyperFrames (`editorial-explainer/references/audio-pipeline-qa.md`); không gọi play trong GSAP.
