# Nghiên cứu: môi trường và cảnh quay cho phim sinh tồn 2D-trên-nền-3D (10-15 phút/phần)

Ghi chú độ tin cậy: nguồn phần lớn là blog/hướng dẫn thứ cấp. Mục "Suy luận" là tổng hợp của tôi, chưa có nguồn trực tiếp. Tỷ lệ ở mục 2 là gợi ý khởi điểm, cần thử và chỉnh.

## 1. Nguyên tắc (kèm nguồn)

**A. Môi trường tự kể chuyện**
1. "Show, don't tell": cho thấy dấu vết thay vì nói. Đạo cụ xếp lớp (rào đổ, ghi chú, vết cháy) gợi ra cả một câu chuyện. Mỗi chi tiết nhỏ cộng dồn thành bức tranh lớn. Nguồn: [Environmental storytelling - O'Reilly](https://www.oreilly.com/library/view/practical-game-design/9781787121799/409b8ffc-331e-45cd-89bb-3639f0565def.xhtml), [Cubebrush](https://www.cubebrush.co/blog/storytelling-in-environment-art-level-design)
2. Dấu vết thời gian: hao mòn, xuống cấp, trở lại cùng một địa điểm ở thời điểm khác để thấy việc nhân vật đã làm. Nguồn: [Fiveable](https://library.fiveable.me/history-of-video-games-as-art/unit-5/environmental-storytelling-narrative-architecture/study-guide/gHIn1w2XxrZKSwlt), [Gamedeveloper](https://gamedeveloper.com/design/environmental-storytelling)
3. Gợi câu hỏi cho người xem (vì sao xe chắn đường hầm?) để họ tự suy luận. Cảnh báo: đừng nhồi đạo cụ vô nghĩa, quá lố sẽ gây phiền. Nguồn: [Xamk](https://insider.xamk.fi/environmental-storytelling-let-the-level-do-the-talking/)
4. Âm thanh và ánh sáng cũng kể chuyện (tiếng gió, tiếng kẽo kẹt, ánh sáng dẫn mắt). Nguồn: [Gamasutra](https://gamasutra.com/audio/nitty-gritty-weaving-a-fetching-environmental-narrative-in-games)
5. Suy luận: môi trường PHẢI đổi theo hành động nhân vật (đào xong có hố, dựng xong có lều, lửa tàn thành than) và cảnh sau phải mang dấu vết cảnh trước (continuity state).

**B. Cỡ cảnh và nhịp cắt**
6. Quy trình wide -> medium -> close-up; cảnh toàn (establishing) chỉ vài giây, đầu cảnh, không lặp lại cho tới khi đổi địa điểm. Nguồn: [StudioBinder shots](https://studiobinder.com/blog/ultimate-guide-to-camera-shots/), [Adobe](https://www.adobe.com/creativecloud/video/discover/types-of-shots-in-films.html)
7. Cảnh trung làm đệm trước khoảnh khắc cần cận; cận/siêu cận mang trọng lượng cảm xúc. Nguồn: [Backstage](https://www.backstage.com/magazine/article/camera-shots-actors-should-know-11403/)
8. Insert/cut-in = cận một vật có sẵn trong cảnh (màn hình điện thoại, tay vặn dây) để chuyển thông tin. Nguồn: [Adobe](https://www.adobe.com/creativecloud/video/discover/types-of-shots-in-films.html)
9. Lưu ý: định nghĩa cỡ cảnh các nguồn không thống nhất, nên tự chốt bảng định nghĩa trong dự án (xem mục 2).
10. Kurzgesagt: kịch bản làm xương sống, sau đó chọn ẩn dụ hình ảnh và lên kế hoạch chuyển cảnh giữa các ý; giọng đọc quyết định thời lượng cảnh; kết hợp 2D phẳng với yếu tố 3D. Nguồn: [kurzgesagt.org/youtube](https://kurzgesagt.org/youtube/), [Kottke](https://kottke.org/20/02/how-to-make-a-kurzgesagt-video-in-just-1200-hours)
11. Primitive Technology: không lời, chỉ cho thấy quy trình làm; phụ đề ngắn dẫn các bước. Bài học: cảnh thao tác cụ thể (tay, vật liệu, kết quả) tự nó hấp dẫn. Nguồn: [Make:](https://makezine.com/article/home/the-mesmerizing-how-tos-of-primitive-technology/), [Archinect](https://www.archinect.com/news/article/149973347/back-to-basics-building-primitive-architecture-using-only-primitive-tools). Chưa tìm được nguồn phân tích kỹ thuật dựng của kênh này.

**C. Camera có chủ đích**
12. Hỏi "vì sao camera di chuyển?": chuyển động phải có động cơ (bám theo hành động nhân vật, lộ thông tin mới). Nguồn: [No Film School](https://nofilmschool.com/2018/06/key-good-camera-movement-motivation), [StudioBinder camera movements](https://studiobinder.com/blog/different-types-of-camera-movements-in-film)
13. Đẩy vào (push-in) = thân mật/căng thẳng; kéo ra (pull-out) = lộ bối cảnh hoặc nhấn cô độc; pan theo hành động; tilt tạo quy mô. Nguồn: StudioBinder (như trên).
14. Suy luận: kéo ra để lộ là công thức mạnh cho sinh tồn (cận tay nhóm lửa -> kéo ra thấy cả đoàn nhỏ bé giữa sa mạc).

**D. Màu và ánh sáng**
15. Color script: lập bảng màu theo từng cảnh để khớp mạch cảm xúc cả phim (Pixar); tông tối/xỉn cho nỗi buồn, sáng/rực cho vui. Nguồn: [Blender Studio color scripting](https://studio.blender.org/blog/color-scripting/), [TED Ideas](https://www.ted.com/ideas/how-color-helps-a-movie-tell-its-story/)
16. Có thể pre-light một bối cảnh cho sáng/trưa/chiều/đêm, chỉnh theo shot; luminance dùng để gợi cảm xúc. Nguồn: [Foundry - Inside Out 2](https://colorway.foundry.com/insights/film-tv/inside-out-2-lighting-creating-emotion-characters), [Tutsplus](https://photography.tutsplus.com/tutorials/how-lighting-in-an-animation-creates-mood-ambience-and-immerses-the-viewer--cms-41429)
17. Suy luận cho dự án: nền cảnh đêm cố định thì thời gian/cảm xúc phải do màu ánh sáng chỉ thị (lửa ấm = an toàn, xanh lạnh = nguy hiểm, trăng xuống/bình minh hồng = qua đêm), như Coco phải dùng màu thay thời tiết.

**E. Minh họa cơ chế khoa học**
18. Dùng ẩn dụ hình ảnh quen thuộc (Kurzgesagt: khối u = ngôi làng hỗn loạn); tách cảnh thành nhiều phần để chuyển động từng thành phần. Nguồn: kurzgesagt.org/youtube, [Medium](https://medium.com/@savytecharticles/animated-video-production-how-kurzgesagt-videos-are-made-and-why-they-are-so-fascinating-f2b8a8abe0a3)
19. Suy luận (Real Engineering/Alone chưa tìm được nguồn dựng cụ thể): cơ chế = inset/mặt cắt chồng lên cảnh đang diễn ra, có nhãn ngắn, mũi tên/hạt chuyển động, rồi trả về cảnh chính; số liệu to một dòng; đồ họa xuất hiện đúng lúc giọng nói nhắc.

## 2. Bảng loại cảnh quay -> khi dùng -> tỷ lệ (mỗi phần 10-15 phút)

Tỷ lệ theo thời lượng màn hình, tổng ~100%. Độ dài cảnh gợi ý: trung bình 4-8 giây, tránh >15 giây không đổi gì.

| Loại cảnh | Khi dùng | Tỷ lệ gợi ý |
|---|---|---|
| Toàn cực rộng / establishing | Đầu phần, đổi địa điểm, đổi ngày; 2-4 giây, kèm đồng hồ ngày | 8% |
| Toàn (cả nhóm + công trình) | Hành động tập thể, hiện tiến độ công trình, so sánh quy mô nhóm | 22% |
| Trung (1-3 nhân vật, đủ cơ thể) | Hành động chính (đào, khiêng, đóng búa), thoại/ra quyết định | 30% |
| Trung cận (ngực lên) | Phản ứng, tranh luận, đệm trước cận | 10% |
| Cận mặt | Khoảnh khắc cảm xúc: sợ, kiệt sức, nhẹ nhõm; tối đa vài lần/phần | 5% |
| Insert/siêu cận vật & tay | Dụng cụ, nước, lửa, nhiệt kế, mồi lửa, vết nứt; làm rõ "bước kỹ thuật" | 10% |
| Cutaway / mặt cắt / sơ đồ cơ chế | Giải thích khoa học (vì sao lửa bén, bẫy nước hoạt động, mất nước cơ thể) | 10% |
| Góc cao/bản đồ bố cục | Phân bổ khu vực, đường đi, khoảng cách; mở kết quả | 3% |
| Kéo ra để lộ (reveal) | Kết cảnh, khoảnh khắc "ôi nhỏ bé", lộ hậu quả | 2% |

Quy tắc kèm theo: mỗi địa điểm mới bắt đầu bằng rộng -> vào gần; mỗi cơ chế = 1 insert mở + 1 sơ đồ + 1 cảnh kết quả; không cắt 2 cảnh cùng cỡ liền nhau (đổi ít nhất một bậc cỡ hoặc góc).

## 3. Thư viện cảnh/kit cho phim sinh tồn

- **Địa điểm (mỗi cái có sáng/trưa/chiều/đêm):** trại chính, nguồn nước/ốc đảo (hoặc khô), bãi vật liệu, khu ngủ/lều, khu lửa, điểm quan sát cao, đường mòn, hang/bóng râm, điểm nguy hiểm (vực, bãi cát lún), "địa điểm đối lập" của nhóm B.
- **Thời tiết/thời gian:** nắng gắt, gió bụi, bão cát, sương sáng, mưa hiếm, sao đêm, trăng lên/xuống, bình minh/hoàng hôn, nóng méo không khí; bảng màu cho từng trạng thái cảm xúc (an toàn/căng/tuyệt vọng/hy vọng).
- **Trạng thái môi trường theo tiến độ (3-5 mức):** trại trống -> có móng -> khung -> mái -> hoàn thiện; hố đào sâu dần; đống củi giảm; than/tro tích tụ; dấu chân; bóng đổ dài ra theo giờ.
- **Đạo cụ:** dụng cụ (xẻng, rìu, dao, dây), vật tư (bạt, ván, bình, can), thực phẩm, lửa (mồi, than, khói), bẫy/lọc nước, bản đồ, đồng hồ/lịch vạch, quần áo thay đổi (bẩn, rách, quấn khăn), vật thể "báo hiệu" (xương khô, xe hỏng, cờ).
- **Hiệu ứng:** bụi, khói, tia lửa, hơi nước, mồ hôi/đỏ mặt, rung lắc, hạt trong sơ đồ, mũi tên động, vòng khoanh, nhãn số liệu, thanh trạng thái (nước/năng lượng/nhiệt), đồng hồ ngày, chuyển ngày bằng mờ + đổi sáng.
- **Kit camera:** bám ngang, đẩy vào, kéo ra lộ, pan theo hướng nhìn, tilt lên trời, cạnh xoay nhẹ quanh trại (parallax), lia nhanh (whip) chuyển địa điểm, giữ cố định (cho cảnh tĩnh/căng thẳng).
- **Kit sơ đồ (inset):** mặt cắt đất (hố, mạch nước), cơ thể (mất nước/nhiệt), nhiệt kế, đồ thị nhỏ, phép so sánh A/B chia đôi màn, timeline ngày.

## 4. Checklist 8-10 mục (trước khi chốt mỗi cảnh/phần)

1. Mỗi địa điểm mới có 1 establishing ngắn (2-4 giây) trước khi vào gần?
2. Có đủ ít nhất 5 cỡ cảnh khác nhau trong phần, không 2 cảnh liền cùng cỡ/góc?
3. Mỗi bước kỹ thuật được nhắc trong lời đọc có 1 insert/siêu cận hoặc sơ đồ khớp đúng lúc đọc?
4. Môi trường đã đổi theo việc nhân vật vừa làm (hố, lều, lửa, đống vật liệu) và cảnh sau giữ đúng trạng thái đó?
5. Có dấu vết thời gian rõ (ánh sáng, bóng, mức củi, đồng hồ ngày) để người xem biết đang giờ/ngày nào?
6. Màu/ánh sáng đang chỉ đúng cảm xúc và có thay đổi theo mạch (không cả phần một tông)?
7. Mọi chuyển động camera trả lời được "vì sao di chuyển?" (bám, lộ, nhấn)?
8. Không cảnh nào đứng yên không đổi >10-15 giây (có chuyển động nhân vật/hạt/camera trôi nhẹ)?
9. Cơ chế khoa học: ẩn dụ/mặt cắt có nhãn ngắn, xuất hiện đúng lúc, rồi trả về cảnh chính?
10. Đạo cụ trong khung đều có lý do (không rải đồ trang trí vô nghĩa), và có ít nhất 1 chi tiết "gợi câu hỏi/lịch sử" mỗi địa điểm?
