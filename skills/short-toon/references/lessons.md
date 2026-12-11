# Bài học

- Mẫu video đầu (mèo bơ, chó + bác đưa thư): đồ hoạ ổn nhưng nội dung "nhảm", người dùng không thấy hút → chuyển sang storytime người, kèm khảo sát thực tế trước khi viết.
- Nhân vật thân tròn như quả bóng bị chê → dáng búp bê con thoi (peg, thân liền đầu, chi tiết ở trang phục), tham chiếu từ ảnh người dùng đưa. Không chép nhân vật video khác, chỉ học dáng.
- Chỉ xem **ảnh tĩnh** để sửa nhân vật; không render lại cả video chỉ để thử (người dùng ngắt lần đó).
- TTS: Docker cần `MSYS_NO_PATHCONV=1` trong Git Bash; mount thư mục dự án vào `/proj` và `lib/toon` vào `/toon`.
- Windows console cp1252: CLI đã ép stdout UTF-8; khi tự viết script in tiếng Việt cũng phải làm vậy.
- Bong bóng thoại có đuôi dài, nhọn trông xấu: đặt bong bóng sát đầu người nói (đuôi ≤ 200 px).
- Lớp (layer) cùng `z` vẽ theo thứ tự khai báo; chữ trên giấy/thẻ cần `z` cao hơn thẻ.
- Sau khi có TTS thật, thời điểm lệch so với `--fake` (±0.5 s): luôn chạy lại `sheet` không `--fake` trước khi gửi.
