# Phỏng vấn chốt giả định (bước 1-2 của [workflow.md](workflow.md))

**Nghiên cứu trước, hỏi sau**: tra nguồn cho ý tưởng thô, ghi `research.md`, rồi đặt câu hỏi dựa trên đó (đừng hỏi điều tra cứu được). Đây là cổng A: kết thúc bằng "Chốt ý tưởng chưa?".

Hỏi theo vòng, tối đa 4 câu mỗi vòng, có mặc định. Dùng câu trả lời để điền **tờ giả định**; câu nào người dùng bỏ trống thì dùng mặc định và ghi "mặc định" vào tờ.

## Vòng 1: câu hỏi cốt lõi
1. **Câu hỏi video muốn trả lời** (một câu, đọc lên khán giả thấy tò mò). Nếu người dùng đưa chủ đề dài, rút gọn và hỏi lại: "Tựa này đúng ý bạn chưa?"
2. **Hai bên là ai**: số lượng, đặc điểm. "Ngốc" cụ thể là gì? (không biết kỹ năng, lười, ra quyết định tệ, hay chỉ thiếu kiến thức?) "Thông minh các lĩnh vực" là những lĩnh vực nào (liệt kê 3-5 vai: nước, nông nghiệp, y, cơ khí, tổ chức...). Mặc định: bên đông = người bình thường thiếu kỹ năng, bên ít = chuyên gia đa ngành.
3. **Hai hoàn cảnh**: nơi nào, tài nguyên thiếu/đủ ra sao (nước, thức ăn, chỗ ở, công cụ). Mặc định: không thanh đo; thành bại thể hiện bằng hành động và hệ quả trên hình.
4. **Thành bại nghĩa là gì**: sống sót, sung túc, xây được văn minh, hay hạnh phúc? Mặc định: nhóm nào có nước/thức ăn/chỗ ở ổn định hơn sau 1 năm (hoặc thời gian bạn chọn), kể bằng cảnh chứ không bằng điểm số.

## Vòng 1b: chiều sâu nhân vật (bắt buộc nếu một bên là "chuyên gia")
- **Danh sách vai và lĩnh vực** của từng chuyên gia (vd 20 người: vật lý, thủy văn, y học nhiệt, nông học, cơ khí, thực vật, điện, vật liệu, tổ chức...). Đề xuất sẵn một danh sách để người dùng sửa; mỗi lĩnh vực chọn một thứ "hiểu thật" để dạy trong phim.
- Với 4-6 vai nổi bật: **con mắt** (họ nhìn vấn đề thế nào), **điểm mù**, **câu cửa miệng**, ai va chạm với ai.
- **Độ sâu mong muốn**: mỗi phần đào sâu mấy cơ chế (mặc định: 2-3 cơ chế, mỗi cái một chuỗi Thấy→Hiểu→Cân nhắc→Làm→Hệ quả); chấp nhận chia thêm phần.
Ghi kết quả vào `cast.md` + `cast.json` (xem [character-depth.md](character-depth.md)).

## Vòng 2: luật chơi và chất liệu
5. **Luật**: có đổi người giữa hai bên không, có hợp tác/cạnh tranh nội bộ không, có sự kiện ngẫu nhiên (bão, bệnh) không, có kết thúc sớm không. Mặc định: không đổi người, 1-2 sự kiện đặt tay (không ngẫu nhiên) để kết quả lặp lại được.
6. **Thời gian mô phỏng** (tuần/tháng/năm/thế hệ) và **cú đảo** mong muốn (vd bên ít người thắng, rồi gặp vấn đề nhân lực). Mặc định: 1 năm, cú đảo ở giữa phim.
7. **Dữ kiện thật** muốn dựa vào (nghiên cứu về hợp tác nhóm, dân số tối thiểu để tự duy trì, nhu cầu nước/người/ngày...). Hứa ghi nguồn; nếu không có thì nói rõ là giả định.
8. **Độ nhạy cảm**: nhân vật "ngốc" có bị chế giễu không? Mặc định: hài nhẹ, không miệt thị; kết luận không kết tội nhóm nào.

## Vòng 3: hình thức
9. **Độ dài**: kịch bản luôn viết đầy đủ, không giới hạn; hỏi người dùng muốn **chia thành mấy phần/video** (mặc định **10-15 phút mỗi phần**, người dùng đã yêu cầu). **Ngang hay dọc** (16:9 hay 9:16; starter là 16:9).
10. **Giọng điệu** (hài, nghiêm túc kiểu phân tích, kể chuyện) và **giọng đọc** (dùng giọng cố định của kênh).
11. **Tựa/thumbnail định hướng** (nếu có). Không dùng từ chỉ cái chết (xem ghi nhớ dự án).

## Tờ giả định (ghi vào `brief.md`)
```
Câu hỏi: ...
Bên A: tên, số lượng, đặc điểm, vai trò | Bên B: ...
Hoàn cảnh A: ...  | Hoàn cảnh B: ...
Thành bại là: ...  Nhân vật chính (tên, lĩnh vực, con mắt, điểm mù, câu cửa miệng): ...   Danh sách chuyên gia & lĩnh vực: ...
Luật & sự kiện: ...         Thời gian: ...   Cú đảo: ...
Dữ kiện thật dùng: ...      Giả định tự đặt: ...
Độ dài / khổ: ...           Giọng điệu: ...
(mặc định đã dùng: ...)
```
Kết thúc: đọc lại tờ cho người dùng, hỏi "Chốt chưa?". Sửa → hỏi lại. Chỉ khi nghe "chốt/ok/duyệt" mới sang kịch bản.
