# Phong cách hình ảnh (đã chốt với người dùng)

**Nhân vật vẽ nguệch 2D** (đầu tròn trắng, thân que, mắt kính/mũ/khăn, nét viền rung như vẽ tay, biểu cảm phong phú) **đặt trên nền 3D thật** (ánh sáng, bóng đổ, sương, lửa, trăng, bloom). Không thanh đo, không bảng số, không HUD: kiến thức nằm trong hành động, lời dẫn, và vài nhãn chữ ngắn.

Đã loại: SVG phẳng nhiều lớp (bản v1 của phim sa mạc), cắt giấy (giống "diorama" đã bị từ chối), vector kiểu Kurzgesagt (chưa chọn), nền AI sinh (chưa thử), video AI sinh. Ảnh tham khảo người dùng đưa: nhân vật nguệch có kính trên cảnh 3D ban đêm bên lửa trại.

## Thành phần (đều trong `assets/starter/js/`; chi tiết và cách dùng: [actions.md](actions.md))
- `world.js`: toạ độ thế giới, điểm có tên, chỗ dựng lều/đào hố, thùng ở kho.
- `actor.js`: nhân vật nguệch **có xương, nghiêng 3/4, lật hướng**, biểu cảm `neu/vui/bat/lanh`; việc: đi, chạy, khiêng, kéo, nhặt, đặt, đào, đóng búa, uống, lau, nhìn, chỉ, ghi, ngồi, nằm, mừng, run, cãi, vẫy. Đạo cụ: xẻng, cuốc, búa, thùng, can, xô, chai, bảng, bạt, bao. Mọi chuyển động là hàm của `G.t`.
- `director.js`: `Director()` → `put/go/act/hide/cam/look`; ghi lịch tác động lên 3D.
- `scene.js` (module): cảnh 3D sa mạc (2 trại, đêm/ngày/hoàng hôn/bụi), lều dựng dần, hố đào dần, thùng nhấc/đặt, máy quay bám nhân vật. Hợp đồng: `GL.update(t)` thuần theo `t`, `GL.project`, `GL.groundY`, `GL.lookName`.
- `story.js`: phim đầy đủ **không viết tay**: `scripts/build-story.mjs` sinh từ `scenes.json`. File starter là clip mẫu viết tay.

## Bộ cảnh (kit)
Hiện có sa mạc 2 trại + lòng suối khô, cồn cát, hẻm đá, giếng (đêm, ngày, hoàng hôn, bụi); cách thêm nơi/việc/sơ đồ: [extending.md](extending.md). Cảnh khác (lòng suối, miền đủ đầy, nội thất, mặt cắt) phải dựng thêm: module cùng hợp đồng, cùng FOV ~40°, một nguồn sáng chính + một nguồn ấm. Cảnh giải thích cơ chế hiện là bảng chữ (`panel`).

## Bẫy kỹ thuật đã gặp (đừng mắc lại)
- HyperFrames seek timeline có thể **chặn sự kiện**: `onUpdate` và `tl.call` không chạy. Chỉ **một** tween có plugin `rig` (đồng hồ `G.t` 0 → độ dài, trong `actor.js`); nó gọi `G._p.apply()` mỗi khung: tính tư thế mọi nhân vật theo `G.t`, dựng 3D, rồi đặt nhân vật lên màn hình. Không tween nhân vật bằng GSAP.
- Không tween transform SVG bằng GSAP với `svgOrigin`/`transformOrigin` trong nhóm lồng nhau; tự ghi thuộc tính `transform` trong `apply()`.
- Module (`scene.js`) tải sau script thường: `GL` có thể chưa tồn tại lúc `apply()` đầu, đã có `if (window.GL)`.
- Chữ/ nhãn ≥ 28 px; phụ đề dưới có dải tối; thẻ chữ cuối phim đặt ở nửa trên, đừng đè đầu nhân vật.


## Font
Mọi chữ (phụ đề, chip, bong bóng, chữ lớn, thumbnail) dùng **Be Vietnam Pro** (OFL), gắn bằng `@font-face` cục bộ từ `assets/fonts/` để render offline. Không dùng font vẽ tay: người dùng báo khó đọc tiếng Việt.
