# Chiều sâu nhân vật: mỗi chuyên gia là một cách nhìn thế giới

Lỗi cần tránh: kể "chuyên gia làm đúng, đám đông làm sai" chung chung. Kiến thức phải **thuộc về một người cụ thể**, với lăng kính nghề của họ, và người xem **thấy được họ nghĩ ra nó như thế nào**. Ví dụ đích: nhà vật lý nhìn sa mạc và hỏi "nước đi đâu khi trời nóng?", biết nước bốc hơi rồi ngưng lại trên bề mặt mát, nên đào hố, đặt vật chứa, phủ tấm nhựa cho hơi nước đọng lại và chảy xuống.

## 1. Hồ sơ nhân vật (viết TRƯỚC kịch bản, lưu `videos/NNN-slug/cast.md`; dữ liệu máy đọc nằm trong `cast.json`)
Mỗi chuyên gia (và mỗi nhân vật chính bên đông) có đủ:
| Mục | Nội dung |
|---|---|
| Lĩnh vực | cụ thể (vật lý chất lỏng, thủy văn, cơ khí, y học nhiệt, nông học, thực vật...), ghi `domain` trong `cast.json` (hiện cạnh tên khi xuất hiện) |
| Con mắt | họ nhìn sa mạc ra điều gì mà người khác không thấy (câu hỏi quen thuộc của họ) |
| Nguyên lý lõi | 2-4 điều họ biết thật, mỗi điều kèm nguồn (xem knowledge.md) |
| Việc tay làm | thao tác cụ thể họ thực hiện với đồ cụ thể (để thành `Hành động:`) |
| Điểm mù | điều lĩnh vực của họ khiến họ bỏ sót hoặc đánh giá sai (ghi `blindspot`) |
| Cách nói | câu cửa miệng, ví dụ đời thường họ hay dùng để giải thích |
| Quan hệ | ai họ hay đồng ý/va chạm (tranh phân bổ nước giữa kỹ sư và bác sĩ...) |
Đừng giới thiệu cả 20 người cùng lúc: lộ dần, mỗi phần mở thêm vài người; ghi ai đã xuất hiện, ai còn "đất diễn" trong `state.md`.

## 2. Chuỗi suy luận nhìn thấy được (mỗi cảnh có kiến thức thật)
**Thấy → Hiểu → Cân nhắc → Làm → Hệ quả đo được (→ Sửa nếu sai)**
1. **Thấy**: quan sát cụ thể trong cảnh (đất lòng suối còn ẩm, cát nóng 50 °C, chai nước đọng sương).
2. **Hiểu**: nguyên lý nói bằng lời thường + một ví dụ đời thường (nồi nấu đọng hơi trên nắp).
3. **Cân nhắc**: nêu phương án khác và vì sao loại (đào giếng sâu tốn nước mồ hôi hơn nước thu được).
4. **Làm**: từng bước, đồ dùng cụ thể, người khác phụ giúp theo vai (thành dòng `Hành động:`).
5. **Hệ quả**: đo được, nói sau bao lâu và bao nhiêu (chỉ con số có nguồn; không có thì "chừng", đánh `[GIẢ ĐỊNH]`).
6. **Sửa**: lần đầu hay hỏng (bạt hở mép, hố nơi quá khô); chuyên gia thử-đo-sửa, không đúng ngay lần đầu.
Ghi vào dòng `Suy luận:` của cảnh (xem script-template.md); `check-script` yêu cầu nó khi cảnh có dòng Kiến thức mang nguồn thật.

## 3. Hai bên khác nhau ở CÁCH ĐẶT CÂU HỎI, không chỉ ở kết quả
- Bên đông: "Ai có nước? Mình khát!" → giải pháp trực giác (uống ngay, đào chỗ nào cũng được, ngồi ngoài nắng). Mỗi sai lầm có **lý do nghe hợp lý** (sợ thiếu nên uống hết sớm); đừng vẽ họ ngu vô cớ.
- Chuyên gia: "Nước đi đâu khi nóng? Cơ thể mất nước thế nào? Cái gì đo được trước?" → quan sát, đo, giả thuyết nhỏ, thử.
- Cảnh hay nhất là **cùng một vấn đề, hai cách tiếp cận** ngay cạnh nhau (hai trại, cùng giờ), thấy khác biệt bằng hình.

## 4. Chuyên gia cũng có giới hạn
- Điểm mù của lĩnh vực: nhà vật lý tối ưu bẫy hơi nước nhưng bỏ quên muối khoáng; bác sĩ lo mất nước nhưng chưa tính tới nhiệt độ đêm.
- Liên ngành va chạm: mỗi người kéo nguồn lực về vấn đề của mình, cần người điều phối (vai tổ chức) và dữ liệu để quyết (đo thay vì cãi).
- Cú đảo hay nhất xuất phát từ điểm mù này, không từ may rủi.

## 5. Độ sâu tăng dần theo phần
Mỗi phần đi sâu thêm một tầng: **phần 1** thấy và hiểu nguyên lý (ít chuyên gia, sâu), **phần sau** định lượng, giới hạn, tối ưu, liên ngành va chạm. Chấp nhận phim dài và chia thêm phần để đủ sâu; đừng nén nhiều chuyên gia vào một phần cho đủ số lượng.
- Mỗi cảnh cơ chế ~90-150 từ, một chuỗi suy luận trọn vẹn. Không dồn hai cơ chế vào một cảnh.
- Mỗi chuyên gia ≥ 2 cảnh có đất diễn qua các phần (một cảnh khám phá, một cảnh bị thử thách hoặc sửa sai).

## 6. Kiểm kiến thức
Nguyên tắc ở [knowledge.md](knowledge.md) vẫn áp dụng: số liệu và cách làm phải có nguồn; thao tác chưa kiểm chứng thì không dạy như sự thật. Ví dụ bẫy hơi nước: nguồn `[FM21-76 ch.6]` (chọn chỗ đất ẩm, nắng cả ngày, cỡ 0,5-1 lít/24 giờ, cần nhiều bẫy mỗi người). Kích thước hố, loại nhựa, độ dốc chi tiết: tra thêm nguồn trước khi nêu, nếu không thì chỉ nói "cỡ" và đánh `[GIẢ ĐỊNH]`.

## Ví dụ một cảnh có chiều sâu (rút gọn)
```
### Cảnh 2.7 — kit: sa-mac-ngay — nhân vật: Lan, Minh
Lời dẫn: Lan ngồi xuống, bốc nắm đất lòng suối khô: ẩm, mát tay. Cô không hỏi nước ở đâu, mà hỏi: nước đi đâu khi nắng lên? Hơi nước vẫn có trong đất, chỉ cần một chỗ mát hơn để đọng lại.
Hình: Lan đào hố nông ở chỗ trũng, đặt cái ca ở giữa, Minh căng tấm nhựa lên miệng hố, đè mép bằng đất và đặt viên đá nhỏ ở giữa cho tấm nhựa võng xuống.
Biểu cảm: Lan trung tính -> vui; Minh bất ngờ -> vui.
Hành động: Lan nhặt xẻng, đào @ho1 8s, ngồi 2s; Minh nhặt bạt, đi @ho1, đóng búa @ho1 4s
Suy luận: Thấy: đất lòng suối còn ẩm. Hiểu: nắng làm hơi nước bốc lên, gặp tấm nhựa mát hơn thì đọng thành giọt (như hơi đọng trên nắp nồi). Cân nhắc: đào giếng sâu tốn mồ hôi hơn nước thu được. Làm: hố, ca ở giữa, nhựa phủ kín mép, đá ở giữa cho giọt chảy vào ca. Hệ quả: chừng nửa lít đến một lít sau một ngày, nên cần nhiều bẫy. Sửa: bẫy đầu hở mép, hơi thoát mất, phải đắp đất kín.
Kiến thức: Bẫy hơi nước dưới đất: chọn đất ẩm, nắng cả ngày, khoảng 0,5-1 lít sau 24 giờ. [FM21-76 ch.6]
```

## 7. Động cơ bên trong, nhận diện và đất diễn (bổ sung; nguồn: [research/research-character.md](research/research-character.md), phần lớn là hướng dẫn biên kịch)
Thêm vào hồ sơ mỗi nhân vật chủ đạo (ghi `cast.md`):
- **Nhận diện** (dàn đông dễ nhầm nhất): 1 dáng/silhouette, 1 màu + 1 phụ kiện không đổi, 1 **vật biểu tượng** (có thể mất/hỏng/được tặng, gánh cảm xúc cả phần), câu cửa miệng ≤ 6 từ đổi nghĩa theo arc; tên 2 âm tiết, không trùng vần đầu. Giới thiệu bằng **hành động**, không bằng tiểu sử; lặp tên + móc 3 lần trong 5 phút đầu.
- **Bên trong:** Want (mục tiêu ngoài, đo được), Need (điều phải chấp nhận), nỗi sợ gắn tình huống trong phim, khuyết điểm gây hậu quả thật (làm hỏng/trễ gì, khi nào). Muốn một cú đảo thì để nó xuất phát từ khuyết điểm/điểm mù này.
- **Ảnh hưởng lẫn nhau:** arc người này tạo áp lực cho người kia; xung đột theo trục (an toàn vs tốc độ, lý thuyết vs thực hành, công bằng vs hiệu quả) và **cả hai đều đúng một phần**.
- **Đất diễn:** 3-4 chủ đạo (phần nào cũng có), 5-6 thứ chính (luân phiên), còn lại là nền; nhóm 100 người chỉ dùng 5-8 đại diện. Phần 1 nêu tên đầy đủ ≤ 6-7 người; người mới vào khi cần kiến thức của họ. Mỗi phần: ≥1 nhân vật "bước lên" (quyết định + hậu quả), ≥1 xung đột hai người có kết quả, ≥1 khoảnh khắc cảm xúc từ vật biểu tượng/quan hệ. Ghi bảng nhân vật × phần trong `state.md`; chủ đạo không vắng >2 phần liền.
- **Đối xứng hai nhóm:** mỗi nhóm có ≥1 sai lầm đáng nhớ và ≥1 khoảnh khắc xuất sắc; thất bại có nguyên nhân thật (kỹ thuật/hành vi/cái tôi), không biếm họa.
- Mẹo: 10-20 giây "lý do tôi làm vậy" ngay trước một quyết định lớn để lộ vết thương/khuyết điểm (kiểu flashback rút gọn). Đây là kinh nghiệm biên kịch, chưa kiểm chứng riêng cho thể loại này.
Checklist: người xem gọi được ≥6 nhân vật chỉ nhờ móc (che tên)? mỗi phần có 1 arc nhỏ trọn vẹn (thử thách → lựa chọn → hậu quả → đổi nhỏ)? mỗi điểm kiến thức do đúng một người làm ra vì nghề/tính cách của họ?
