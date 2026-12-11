# Phân tích video tham chiếu (preview-1280.mp4, trận Khe Sanh)

Nguồn phân tích: chính file video (90 s, 1280×720, 30 fps, H.264, không audio, không có cú cắt nào) và ảnh trang giới thiệu skill gốc ("History Map Animation", thẻ #HyperFrames #threejs #3d-animation #map). Không có mã nguồn skill gốc, nên cơ chế bên dưới là **suy luận từ hình ảnh**, được kiểm chứng bằng bản dựng lại trong skill này.

## Một cảnh liên tục, 5 lớp

| Lớp | Quan sát trong video | Cách làm trong skill |
|---|---|---|
| Địa hình | Núi/thung lũng 3D, màu nâu-cam khi nhìn xa, xanh rêu khi gần, bóng đồi rõ, sông và đường mảnh màu nhạt; chú thích "AWS Terrain Tiles, © OpenStreetMap" | Terrarium → lưới three.js + albedo nướng (`bakeAlbedo`) |
| Camera | Bay nghiêng từ toàn cảnh (Việt Nam–Lào–Quảng Trị) xuống Khe Sanh; có cảnh nhìn gần thẳng từ trên xuống (~42 s); lùi ra ở cuối. Có độ trôi nhẹ | `camera[]` keyframe, zoom nội suy log, drift sin nhỏ |
| Marker/đường | Cờ trên cột kèm nhãn nhỏ, vòng tròn nâu quanh căn cứ, tuyến đỏ có hạt sáng chạy dọc, mũi tên tiến quân (đỏ đặc, trắng sọc), vòng trắng khoanh vùng | `markers`, `bases`, `routes` (route/arrow), `rings` |
| Chữ | Địa danh serif small-caps rộng chữ; số lớn sans đậm có gạch đỏ ("6/2/1968", "~6.000", "> 78.338", "7/1968"); thẻ nhân vật nền xanh nhạt viền xanh; đồng hồ góc phải ("2–3/1968") | `places`, `stats`, `cards`, `clock` |
| Biến đổi theo thời gian | Cảnh tối đi khi lên số liệu; rừng bị loang đen dần sau các đợt bom; máy bay mờ lướt qua | `dim`, `scorch`; máy bay chưa có (xem mở rộng) |

Phủ: vignette tối ở viền, hạt phim nhẹ, nguồn dữ liệu ở góc dưới trái.

## Nhịp 90 s quan sát được (để học cấu trúc kể chuyện)

| Giây (xấp xỉ) | Hình | Vai trò |
|---|---|---|
| 0–5 | Toàn cảnh nâu, tuyến đỏ, nhãn Việt Nam/Lào/Quảng Trị | định vị |
| 5–15 | Camera xuống Khe Sanh, cờ lần lượt rơi xuống, vòng tròn khoanh căn cứ | giới thiệu bên phòng thủ |
| 15–30 | Mũi tên vẽ ra phía Trường Sơn, thẻ nhân vật, cờ phe đối diện vào từ rìa | lập luận so sánh/bối cảnh |
| 30–45 | Số lớn "~6.000", cảnh tối, ngày "6/2/1968", góc nhìn từ trên xuống một điểm | mốc sự kiện |
| 45–60 | Số lớn "> 78.338 tấn bom", máy bay lướt | quy mô |
| 60–80 | Đồng hồ "2–3/1968", zoom sát căn cứ, vòng công sự, rừng xỉn dần | diễn biến |
| 80–90 | "7/1968" kết cục, lùi camera ra toàn cảnh | kết |

Mẫu: cứ ~10–15 s một ý; mỗi ý dùng một chuyển động camera + 1–2 lớp mới, không cắt cảnh.

## Điều không suy ra được

Giọng, nhạc, SFX (video không có audio). Thông số chính xác (độ phóng đại, màu, easing) của skill gốc. Mức tương đồng hình ảnh trong skill này là xấp xỉ, không sao chép.
