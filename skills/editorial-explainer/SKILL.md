---
name: editorial-explainer
description: Dựng video tài liệu giải thích theo Editorial Explainer bằng HyperFrames (Hyperframe), với bản đồ, tài liệu highlight, ảnh cắt collage, typography và chất liệu giấy. Dùng khi yêu cầu Editorial Explainer, documentary explainer, chỉnh bản AI đỏ đã duyệt hoặc hoàn thiện âm thanh của phim này trong Premiere.
---

# Editorial Explainer

Dựng để người xem hiểu lập luận qua bằng chứng thị giác. Ưu tiên HyperFrames khi người dùng không đổi công cụ. Tên hiển thị **Editorial Explainer**; gọi bằng `$editorial-explainer`.

## Chọn đúng phạm vi

- Dựng mới hoặc sửa hình: dùng HyperFrames; đọc hướng dẫn kỹ thuật bên dưới.
- Sound design/finishing trong Premiere: đọc [Premiere audio finishing](references/premiere-audio-finishing.md), giữ nguyên picture và voice đã duyệt. Công cụ thư viện âm thanh không đồng nghĩa có API chỉnh timeline.
- Voice-only cleanup: gỡ/tắt toàn bộ SFX, BGM, ambience, cả audio nhúng trong footage; chỉ dùng voice gốc riêng biệt. Không thay giọng, tốc độ, cao độ, timing hay hình. Không tạo âm thanh thay thế.
- Lỗi render/mixing trên Windows: đọc [audio pipeline và QA](references/audio-pipeline-qa.md). Không né lỗi bằng bỏ audio hoặc tắt correctness check.

Yêu cầu hiện tại của người dùng quyết định chế độ. Không mặc định mọi phim cần nhạc/SFX; không dùng yêu cầu voice-only cũ để phủ định yêu cầu sound design mới.

## Chọn ngôn ngữ hình ảnh

Đọc [phân tích tham chiếu](references/reference-analysis.md). Bộ mẫu có bốn nhánh:
- **Evidence / map:** nền trắng hoặc biển navy, tài liệu thật, chữ đen, highlight xanh, nét nối và nhãn địa lý. Hợp luật, địa chính trị, dữ liệu.
- **Editorial collage:** nền vàng nhạt/chartreuse, ảnh cắt đen trắng, hình tròn xanh bạc hà, nhấn đỏ. Hợp lịch sử khoa học.
- **Archival scrapbook:** giấy kem cũ, báo/bản đồ mờ, mép rách, băng dính vàng đất, ảnh trắng đen viền giấy, chữ condensed. Hợp lịch sử và thể thao như train.mp4.

- **Red technology documentary (bản đã duyệt):** đỏ chủ đạo, nền kem/trắng ngà, charcoal và ảnh đen trắng; tài liệu highlight, collage có chiều sâu, camera theo lời dẫn. Đọc [quy chuẩn hình ảnh đã duyệt](references/approved-red-documentary.md). Không tự thêm xanh/mint/chartreuse vào nhánh này. Khi thêm stationery hoặc tiếp tục bản Pháp, đọc phần **Editorial collage tiết chế — bản Pháp V6 đã duyệt** và **Bàn giao voice-only và SFX riêng** trong reference đó; ưu tiên một vật dụng nhỏ mỗi khung, không dùng callout trang trí đường gấp khúc/chấm tròn.

- **Bản đồ lịch sử và sa bàn trận đánh (bản đã duyệt):** bản đồ thật từ Natural Earth, sa bàn nghiêng có phối cảnh, mặt cắt giải thích cơ chế, sprite tàu và cọc. Khi video giải thích một trận đánh, chiến dịch hay tuyến di chuyển, đọc [bản đồ lịch sử và sa bàn](references/battle-map-diorama.md) và dùng `assets/map-toolkit/`. Bản vẽ phẳng tự do bị đánh giá là đơn sơ; không quay lại cách đó. **Cập nhật 05/12/2026:** chủ kênh nói phương pháp sa bàn nghiêng (diorama) không hợp phong cách video và bác cả bay 3D bằng three.js; với cảnh bản đồ mới ưu tiên bản đồ 2D hoặc 2.5D nhìn gần như 3D (hillshade trên màu độ cao, đường đồng mức, hạt giấy), xem skill `relief-map-video` và ghi chú trong tài liệu dưới. Phần bản đồ thật từ Natural Earth, mặt cắt giải thích cơ chế và căn cảnh theo giọng đọc vẫn dùng được. Luôn ghi "sơ đồ minh hoạ" và "giả định" trên màn hình.

Nếu chỉ nói Editorial Explainer, chọn nhánh theo chủ đề và nêu ngắn gọn. Không ép mọi cảnh thành nền giấy vàng. Không thêm logo Vox hoặc tự nhận là tác phẩm của Vox.

## Từ lời thoại thành cảnh

1. Lấy script/voice, tỷ lệ khung, thời lượng và tài sản đã có. Chưa có voice thì dựng timing tạm và ghi rõ.
2. Mỗi beat ghi timecode → ý cần hiểu → bằng chứng → động tác dẫn mắt → hold → nối cảnh. Map trả lời ở đâu; highlight chỉ đúng câu; zoom tới chi tiết có ý nghĩa.
3. Tách lớp nền, tư liệu, chủ thể, chú thích và texture. Một trọng tâm mỗi cảnh; nhãn xuất hiện tuần tự.
4. Giữ vật thể hoặc hướng di chuyển qua cut khi có quan hệ nội dung. Hard cut khi đổi ý; wipe giấy khi chuyển chương scrapbook.
5. Thiết kế trạng thái nghỉ trước rồi thêm IN/hold/OUT. Đọc [motion recipes](references/motion-recipes.md); thông số là đề xuất, không phải keyframe gốc.

## Chất liệu và sự chính xác

- Ảnh lịch sử có nguồn; cutout PNG/WebP alpha giữ chi tiết cạnh. Không thay toàn bộ tư liệu bằng icon.
- Giấy/grain tương phản thấp, chữ sắc. Mép rách và băng dính chủ yếu dành cho scrapbook. Artefact nén MP4 không phải texture cần mô phỏng.
- Màu nhấn có vai trò nhất quán: điểm địa lý, từ khóa, vùng đọc.
- Sans đậm cho nhãn, condensed cho ngày tháng scrapbook, serif khi thuộc tư liệu/trích dẫn. Font có đủ dấu tiếng Việt và được phép đóng gói.
- Không bê lỗi nội dung tham chiếu vào phim mới: train.mp4 ghép ngày 1986 với huy hiệu 1982 và có bóng rổ trong chuỗi bóng đá. Kiểm tra theo script thật.
- Tách dữ kiện, minh họa và suy luận. Lưu nguồn tài sản trong manifest; không tạo trích dẫn giả cho đẹp.

## HyperFrames

Đọc [hướng dẫn kỹ thuật](references/hyperframes.md). Copy `assets/hyperframes-starter/` sang project mới. Mẫu minh họa giấy vào cảnh, zoom/highlight và route/callout; không phải phim hoàn chỉnh hay bản đồ thật. Không chỉnh starter dùng chung khi dựng phim.

Timeline hữu hạn, seek được tới mọi thời điểm; paused GSAP timeline đăng ký đúng composition ID. Không dùng timer, random mỗi render, animation theo wall-clock hoặc callback tạo nội dung ở giữa timeline. Asset local, phiên bản thư viện cố định trong lockfile. Project nhiều cảnh chia sub-composition theo schema bản đang cài.

## Kiểm tra và bàn giao

- **Thumbnail là bước bắt buộc ngay sau khi render xong video**, trước khi bàn giao: đọc [thumbnail](references/thumbnail.md), chạy `assets/thumbnail-toolkit/make_thumbnail.py` cho hai phương án (A/B), xem lại ảnh, ghi vào `publish-pack.md`. Không chờ người dùng nhắc.

- Chạy lint/check; xem đầu, giữa, cuối chuyển động, frame sát cut và frame cuối trước hết clip.
- Cùng một timestamp sau seek tiến/lùi/direct phải cho cùng hình ảnh.
- Render thử ngắn bằng HyperFrames và xem MP4: blank frame, mất font, crop, nét quá mảnh, giật cut. HTML mở được chưa chứng minh render thành công.
- Có voice thì kiểm tra cue đúng từ khóa và nhạc/SFX không che lời. Không kết luận âm thanh tham chiếu nếu chỉ xem frame.
- Bàn giao source, asset manifest và MP4 khi được yêu cầu; nêu đúng mức đã kiểm thử. Runtime bị chặn thì báo phần chưa test, không đổi công cụ rồi gọi là HyperFrames.

