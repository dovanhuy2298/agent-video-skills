# Cách viết kịch bản (đầy đủ, không giới hạn độ dài)

**Kịch bản phải viết đầy đủ từ đầu đến cuối.** Mỗi phần là một video 10-15 phút. Không rút gọn vì "video chỉ 15 giây" (phim mẫu 15 s chỉ là một đoạn nhỏ).

## Chia phần
- Mỗi `## Phần` là một video độc lập, nên dài **10-15 phút** (khoảng 2500-3700 từ lời dẫn; giọng đọc ~4,1 từ/giây, người dùng đã yêu cầu mỗi phần 10-15 phút). `check-script.mjs` cảnh báo khi một phần ngắn hơn 10 hoặc dài hơn 15 phút (ước tính 4,1 từ/giây, đã gồm quãng nghỉ; thêm ~3 s đuôi phim).
- Nếu thiếu thời lượng: thêm **cảnh có cơ chế thật** (con số, cách làm, hậu quả) và thẻ nguồn, không kéo dài lời. Mỗi cảnh ~60-110 từ.
- Chia ở chỗ có **khủng hoảng hoặc câu hỏi mở**, không chia giữa chừng một chuyển biến. Mỗi phần có:
  - **Tóm tắt phần trước** (2-3 câu, đọc ở đầu phần) và **móc cuối phần** (một câu hỏi/mối nguy để người xem muốn xem tiếp).
  - **Bảng trạng thái** cuối phần (ai còn gì, biết gì, đã lập luật gì) để phần sau không mâu thuẫn. Ghi vào `state.md`.
- Dựng từng phần thành một project riêng (`videos/NNN-slug/p1/`, `p2/`...). Cuối cùng có thể nối các phần bằng `ffmpeg concat` thành bản dài.
- Số phần tự quyết theo nội dung; hỏi người dùng nếu muốn gom/tách khác.

**Chiều sâu nhân vật (đọc [character-depth.md](character-depth.md) trước khi viết):** mỗi chuyên gia có lĩnh vực, con mắt, nguyên lý lõi, việc tay làm, điểm mù; mỗi cơ chế là một chuỗi suy luận nhìn thấy được của MỘT người, ghi ở dòng `Suy luận:`. Dài và chia nhiều phần để đủ sâu là chấp nhận được.

## Cấu trúc câu chuyện (rút từ video tham khảo, xem [reference-video-analysis.md](reference-video-analysis.md))
1. **Hook**: theo khuôn 60 giây ở [hook.md](hook.md) (cold open → giả định + cái giá → lời hứa + payoff nhỏ → `Treo:` câu hỏi lớn), mini-hook `Treo:` mỗi ~3 phút, móc cuối phần. Dạy kiến thức theo [learning.md](learning.md) (mỗi cảnh một cơ chế, `Nhớ:` ≤ 3 ý/phần, tổng kết truy hồi ở cảnh cuối). Cỡ cảnh/camera/môi trường: [shots.md](shots.md).
2. **Nhân vật có tên, lĩnh vực, tính cách, điểm mù, câu cửa miệng**, không phải đám đông vô danh. Lập hồ sơ cho từng chuyên gia trước (character-depth.md); kiến thức do ĐÚNG người có lĩnh vực đó khám phá và làm ra.
3. **Luật ngắn dễ nhớ** (vd "Giữ nước trước, tìm nước sau"), lặp 2-3 lần, nghĩa đổi ở cuối.
4. **Chạy theo mốc thời gian** (ngày/tuần/tháng/năm), hai bên cắt qua lại.
5. **Mỗi cảnh có một cơ chế thật** (hành động + lý do, nêu con số khi có nguồn). Đây là phần người xem "học được", không phải trang trí.
6. **Khủng hoảng giữa phim** làm lộ khác biệt; **xung đột xã hội** (ghen tị, đổ lỗi, chia phe) vì hành vi nhóm là lý do chính khiến bên đông thua hoặc thắng.
7. **Đảo chiều có lý do** (người "yếu" học từ sai lầm; người "mạnh" gặp vấn đề không giải quyết được bằng kỹ năng).
8. **Kết luận** trả lời đúng câu hỏi ở tựa, không kết tội nhóm nào; nói rõ đây là mô phỏng.

## Viết để người xem THẤY việc, không chỉ nghe
- Với mỗi cơ chế/kiến thức, hỏi: nhân vật **làm** gì để người xem thấy nó? Viết vào `Hành động:` (đào hố bẫy hơi nước, căng bạt, khiêng nước, ghi chép...). Cảnh "ba người đứng nói" chỉ dùng khi cãi nhau là nội dung.
- Mỗi cảnh ≥ 1 việc thật; cảnh dài >10 s: ≥ 2 việc nối tiếp hoặc 2 người làm việc khác nhau. Xem [actions.md](actions.md).

## Quy tắc nội dung
- Mọi sự kiện/số liệu thật có thẻ nguồn; hành vi nhóm và kết quả do kịch bản đặt ra phải gắn `[GIẢ ĐỊNH]` và phim nói rõ "mô phỏng".
- Không dùng từ chỉ cái chết trong tựa, lời, mô tả, thumbnail (ghi nhớ dự án). Nhân vật "rời cuộc chơi" bằng cách bỏ đi/mất tích/được cứu, không có hình ảnh gây sốc.
- Hài nhẹ, không miệt thị nhóm "ngốc": họ thiếu kiến thức, không thiếu giá trị.

## Quy trình
1. Viết `script.md` theo [script-template.md](script-template.md) (toàn bộ các phần, đủ cảnh).
2. `node scripts/check-script.mjs script.md` đến khi hết lỗi.
3. Gửi người dùng bản tóm tắt: danh sách phần (mỗi phần 3-5 dòng), bảng nguồn, các giả định lớn nhất, câu kết. Hỏi sửa gì. Lặp đến khi duyệt (**cổng 2**).
4. Chỉ sau cổng 2 mới tách `narration.txt` của từng phần (gộp các `Lời dẫn:` theo thứ tự) và dựng.

## Đa dạng địa điểm và khớp lời-hình-việc
- Một phần 10-15 phút không nên diễn ra trọn trong một chỗ: chia cảnh qua nhiều `Nơi:` (trại, lòng suối, cồn cát, hẻm đá, giếng...) theo việc cần làm (đi tìm nước ở suối, đào hố ở bờ suối, thăm dò ở hẻm đá, mang đồ về trại). Đi từ nơi này sang nơi khác là một cảnh có `đi` rõ ràng.
- Mỗi câu lời dẫn nêu một việc cụ thể thì phải có người làm đúng việc đó trong `Hành động:` ở đúng `Nơi:`; nếu chỉ nói về việc (suy nghĩ, tóm tắt) thì để nhân vật đứng/nhìn/ghi chứ đừng để hành động ngẫu nhiên.
- Cảnh dạy cơ chế khoa học: thêm `Minh họa:` để người xem thấy cơ chế, và để chuyên gia đúng lĩnh vực là người nói/làm ra nó.
